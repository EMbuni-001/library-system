
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

export interface BookListQuery {
  genreId?: number;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

const ACTIVE_BORROW_STATUSES: BorrowStatus[] = [
  BorrowStatus.REQUESTED,
  BorrowStatus.APPROVED,
  BorrowStatus.BORROWED,
  BorrowStatus.OVERDUE,
];

function computeAverageRating(ratings: Array<{ rating: number }>): number {
  if (ratings.length === 0) {
    return 0;
  }
  const sum = ratings.reduce((acc, item) => acc + item.rating, 0);
  return Number((sum / ratings.length).toFixed(1));
}

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: BookListQuery) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 50));
    const skip = (page - 1) * limit;

    const where: Prisma.BookWhereInput = {};

    if (query.genreId !== undefined) {
      where.genreId = query.genreId;
    }

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.BookOrderByWithRelationInput[] =
      query.sort === 'author'
        ? [{ author: 'asc' }, { title: 'asc' }]
        : [{ title: 'asc' }];

    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          genre: true,
          reviews: {
            select: { rating: true },
          },
        },
      }),
      this.prisma.book.count({ where }),
    ]);

    const data = books.map(({ reviews, ...book }) => ({
      ...book,
      averageRating: computeAverageRating(reviews),
      reviewCount: reviews.length,
    }));

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findTrending() {
    const books = await this.prisma.book.findMany({
      take: 5,
      orderBy: [
        { borrowRequests: { _count: 'desc' } },
        { createdAt: 'desc' },
      ],
      include: {
        genre: true,
        reviews: { select: { rating: true } },
        _count: {
          select: { borrowRequests: true },
        },
      },
    });

    return books.map(({ reviews, _count, ...book }) => ({
      ...book,
      borrowCount: _count.borrowRequests,
      averageRating: computeAverageRating(reviews),
      reviewCount: reviews.length,
    }));
  }

  async findNewArrivals() {
    const books = await this.prisma.book.findMany({
      take: 8,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: {
        genre: true,
        reviews: { select: { rating: true } },
      },
    });

    return books.map(({ reviews, ...book }) => ({
      ...book,
      averageRating: computeAverageRating(reviews),
      reviewCount: reviews.length,
    }));
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        genre: true,
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        },
      },
    });

    if (!book) {
      throw new NotFoundException(`Book #${id} not found`);
    }

    return {
      ...book,
      averageRating: computeAverageRating(book.reviews),
      reviewCount: book.reviews.length,
    };
  }

  async create(dto: CreateBookDto) {
    await this.ensureGenreExists(dto.genreId);
    await this.ensureUniqueIsbn(dto.isbn);

    const totalCopies = dto.totalCopies ?? 1;
    const availableCopies = dto.availableCopies ?? totalCopies;

    if (availableCopies > totalCopies) {
      throw new BadRequestException(
        'availableCopies cannot exceed totalCopies',
      );
    }

    return this.prisma.book.create({
      data: {
        title: dto.title,
        author: dto.author,
        isbn: dto.isbn,
        coverImage: dto.coverImage || null,
        totalCopies,
        availableCopies,
        genreId: dto.genreId,
      },
      include: {
        genre: true,
      },
    });
  }

  async update(id: number, dto: UpdateBookDto) {
    const existing = await this.prisma.book.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Book #${id} not found`);
    }

    if (dto.genreId !== undefined) {
      await this.ensureGenreExists(dto.genreId);
    }

    if (dto.isbn !== undefined && dto.isbn !== existing.isbn) {
      await this.ensureUniqueIsbn(dto.isbn, id);
    }

    const nextTotal = dto.totalCopies ?? existing.totalCopies;
    const nextAvailable = dto.availableCopies ?? existing.availableCopies;

    if (nextAvailable > nextTotal) {
      throw new BadRequestException(
        'availableCopies cannot exceed totalCopies',
      );
    }

    return this.prisma.book.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.author !== undefined ? { author: dto.author } : {}),
        ...(dto.isbn !== undefined ? { isbn: dto.isbn } : {}),
        ...(dto.coverImage !== undefined
          ? { coverImage: dto.coverImage || null }
          : {}),
        totalCopies: nextTotal,
        availableCopies: nextAvailable,
        ...(dto.genreId !== undefined ? { genreId: dto.genreId } : {}),
      },
      include: {
        genre: true,
      },
    });
  }

  async remove(id: number) {
    const existing = await this.prisma.book.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException(`Book #${id} not found`);
    }

    const activeBorrowCount = await this.prisma.borrowRequest.count({
      where: {
        bookId: id,
        status: { in: ACTIVE_BORROW_STATUSES },
      },
    });

    if (activeBorrowCount > 0) {
      throw new BadRequestException(
        'Cannot delete a book with active borrow requests',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.review.deleteMany({ where: { bookId: id } });
      await tx.borrowRequest.deleteMany({ where: { bookId: id } });
      await tx.book.delete({ where: { id } });
    });

    return { deleted: true, id };
  }

  private async ensureGenreExists(genreId: number): Promise<void> {
    const genre = await this.prisma.genre.findUnique({
      where: { id: genreId },
      select: { id: true },
    });

    if (!genre) {
      throw new NotFoundException(`Genre #${genreId} not found`);
    }
  }

  private async ensureUniqueIsbn(
    isbn: string,
    excludeId?: number,
  ): Promise<void> {
    const duplicate = await this.prisma.book.findFirst({
      where: {
        isbn,
        ...(excludeId !== undefined ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(`A book with ISBN "${isbn}" already exists`);
    }
  }
}