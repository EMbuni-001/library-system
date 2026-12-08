import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowRequest, BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowStatusDto } from './dto/update-borrow-status.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DURATION_DAYS = 14;
const ACTIVE_BORROW_STATUSES: BorrowStatus[] = [
  BorrowStatus.REQUESTED,
  BorrowStatus.APPROVED,
  BorrowStatus.BORROWED,
  BorrowStatus.OVERDUE,
];

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: number,
    dto: CreateBorrowRequestDto,
  ): Promise<BorrowRequest[]> {
    const requestedBookIds = Array.from(
      new Set([
        ...(dto.bookIds ?? []),
        ...(dto.bookId !== undefined ? [dto.bookId] : []),
      ]),
    );

    if (requestedBookIds.length === 0) {
      throw new BadRequestException(
        'Provide either bookId or a non-empty bookIds array',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const books = await tx.book.findMany({
        where: { id: { in: requestedBookIds } },
      });

      if (books.length !== requestedBookIds.length) {
        const foundIds = new Set(books.map((book) => book.id));
        const missingIds = requestedBookIds.filter((id) => !foundIds.has(id));
        throw new NotFoundException(
          `Book(s) not found for ID(s): ${missingIds.join(', ')}`,
        );
      }

      const unavailableBook = books.find((book) => book.availableCopies <= 0);
      if (unavailableBook) {
        throw new BadRequestException(
          `"${unavailableBook.title}" currently has no available copies`,
        );
      }

      const existingActive = await tx.borrowRequest.findFirst({
        where: {
          userId,
          bookId: { in: requestedBookIds },
          status: { in: ACTIVE_BORROW_STATUSES },
        },
        select: { bookTitle: true },
      });

      if (existingActive) {
        throw new ConflictException(
          `You already have an active borrow request for "${existingActive.bookTitle}"`,
        );
      }

      const createdRequests: BorrowRequest[] = [];
      for (const book of books) {
        const created = await tx.borrowRequest.create({
          data: {
            userId,
            bookId: book.id,
            bookTitle: book.title,
            bookAuthor: book.author,
            status: BorrowStatus.REQUESTED,
          },
        });
        createdRequests.push(created);
      }

      return createdRequests;
    });
  }

  async findMyRequests(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: {
          select: {
            id: true,
            isbn: true,
            coverImage: true,
            availableCopies: true,
            totalCopies: true,
          },
        },
      },
      orderBy: { requestDate: 'desc' },
    });
  }

  async findAllForAdmin() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: {
          select: {
            id: true,
            isbn: true,
            availableCopies: true,
            totalCopies: true,
          },
        },
      },
      orderBy: { requestDate: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowStatusDto) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.borrowRequest.findUnique({
        where: { id },
        include: { book: true },
      });

      if (!existing) {
        throw new NotFoundException(`Borrow request #${id} not found`);
      }

      if (
        existing.status === BorrowStatus.RETURNED ||
        existing.status === BorrowStatus.CANCELLED
      ) {
        throw new BadRequestException(
          `Cannot modify a borrow request that is already ${existing.status}`,
        );
      }

      if (dto.status === existing.status) {
        return existing;
      }

      if (dto.status === BorrowStatus.APPROVED) {
        if (existing.status !== BorrowStatus.REQUESTED) {
          throw new BadRequestException(
            'Only REQUESTED borrow requests can be approved',
          );
        }

        return tx.borrowRequest.update({
          where: { id },
          data: { status: BorrowStatus.APPROVED },
        });
      }

      if (dto.status === BorrowStatus.BORROWED) {
        if (
          existing.status !== BorrowStatus.REQUESTED &&
          existing.status !== BorrowStatus.APPROVED
        ) {
          throw new BadRequestException(
            'Only REQUESTED or APPROVED requests can be marked BORROWED',
          );
        }

        // Atomically guard against race conditions when decrementing availableCopies
        const updatedBook = await tx.book.updateMany({
          where: {
            id: existing.bookId,
            availableCopies: { gt: 0 },
          },
          data: {
            availableCopies: { decrement: 1 },
          },
        });

        if (updatedBook.count === 0) {
          throw new BadRequestException(
            `"${existing.bookTitle}" has no available copies left`,
          );
        }

        const dueDate = new Date(
          Date.now() + LOAN_DURATION_DAYS * 24 * 60 * 60 * 1000,
        );

        return tx.borrowRequest.update({
          where: { id },
          data: {
            status: BorrowStatus.BORROWED,
            dueDate,
          },
        });
      }

      if (dto.status === BorrowStatus.RETURNED) {
        if (
          existing.status !== BorrowStatus.BORROWED &&
          existing.status !== BorrowStatus.OVERDUE
        ) {
          throw new BadRequestException(
            'Only BORROWED or OVERDUE requests can be marked RETURNED',
          );
        }

        const returnDate = new Date();
        const fineAmount = existing.dueDate
          ? calculateFine(existing.dueDate, returnDate)
          : 0;

        await tx.book.updateMany({
          where: {
            id: existing.bookId,
            availableCopies: { lt: existing.book.totalCopies },
          },
          data: {
            availableCopies: { increment: 1 },
          },
        });

        return tx.borrowRequest.update({
          where: { id },
          data: {
            status: BorrowStatus.RETURNED,
            returnDate,
            fineAmount,
          },
        });
      }

      // Remaining allowed status is CANCELLED
      if (
        existing.status !== BorrowStatus.REQUESTED &&
        existing.status !== BorrowStatus.APPROVED
      ) {
        throw new BadRequestException(
          'Checked-out books must be marked RETURNED rather than CANCELLED',
        );
      }

      return tx.borrowRequest.update({
        where: { id },
        data: { status: BorrowStatus.CANCELLED },
      });
    });
  }
}
