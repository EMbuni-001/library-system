import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.startTime >= dto.endTime) {
      throw new BadRequestException('endTime must be later than startTime');
    }

    return this.prisma.$transaction(async (tx) => {
      const space = await tx.space.findUnique({
        where: { id: dto.spaceId },
        select: { id: true, name: true },
      });

      if (!space) {
        throw new NotFoundException(`Study space #${dto.spaceId} not found`);
      }

      // Overlap check: existing.startTime < newEnd AND existing.endTime > newStart
      const conflict = await tx.booking.findFirst({
        where: {
          spaceId: dto.spaceId,
          date: dto.date,
          status: BookingStatus.CONFIRMED,
          startTime: { lt: dto.endTime },
          endTime: { gt: dto.startTime },
        },
        select: { id: true },
      });

      if (conflict) {
        throw new ConflictException(
          `${space.name} is already booked during ${dto.startTime}-${dto.endTime} on ${dto.date}`,
        );
      }

      return tx.booking.create({
        data: {
          userId,
          spaceId: dto.spaceId,
          date: dto.date,
          startTime: dto.startTime,
          endTime: dto.endTime,
          status: BookingStatus.CONFIRMED,
        },
        include: {
          space: true,
        },
      });
    });
  }

  async findMyBookings(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: {
        space: true,
      },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
    });
  }

  async findAllForAdmin() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
    });
  }
}
