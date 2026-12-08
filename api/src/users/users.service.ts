import { Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus, BorrowStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface UserProfileStats {
  activeBorrowsCount: number;
  upcomingBookingsCount: number;
  totalAmountDueKsh: number;
}

export interface UserProfileResponse {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt: Date;
  stats: UserProfileStats;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: number): Promise<UserProfileResponse> {
    const todayIsoDate = new Date().toISOString().slice(0, 10);

    const [user, activeBorrowsCount, upcomingBookingsCount, fineAggregate] =
      await Promise.all([
        this.prisma.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
          },
        }),
        // Count loans currently checked out or overdue
        this.prisma.borrowRequest.count({
          where: {
            userId,
            status: {
              in: [BorrowStatus.BORROWED, BorrowStatus.OVERDUE],
            },
          },
        }),
        // Count confirmed study space bookings from today onward
        this.prisma.booking.count({
          where: {
            userId,
            status: BookingStatus.CONFIRMED,
            date: { gte: todayIsoDate },
          },
        }),
        // Sum accrued KSh fines across non-cancelled borrow requests
        this.prisma.borrowRequest.aggregate({
          where: {
            userId,
            status: { not: BorrowStatus.CANCELLED },
          },
          _sum: {
            fineAmount: true,
          },
        }),
      ]);

    if (!user) {
      throw new NotFoundException('User account not found');
    }

    const rawFineTotal = fineAggregate._sum.fineAmount ?? 0;

    return {
      ...user,
      stats: {
        activeBorrowsCount,
        upcomingBookingsCount,
        totalAmountDueKsh: Number(rawFineTotal.toFixed(2)),
      },
    };
  }
}
