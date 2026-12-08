import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  let service: BookingsService;

  const mockTx = {
    space: {
      findUnique: jest.fn(),
    },
    booking: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  };

  const mockPrismaService = {
    $transaction: jest.fn(async (callback: (tx: typeof mockTx) => unknown) =>
      callback(mockTx),
    ),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it('throws ConflictException when requested time slot overlaps an existing confirmed booking', async () => {
    mockTx.space.findUnique.mockResolvedValue({
      id: 1,
      name: 'Quiet Reading Room',
    });
    mockTx.booking.findFirst.mockResolvedValue({ id: 42 });

    await expect(
      service.create(10, {
        spaceId: 1,
        date: '2026-12-15',
        startTime: '10:00',
        endTime: '12:00',
      }),
    ).rejects.toThrow(ConflictException);

    expect(mockTx.booking.findFirst).toHaveBeenCalledWith({
      where: {
        spaceId: 1,
        date: '2026-12-15',
        status: BookingStatus.CONFIRMED,
        startTime: { lt: '12:00' },
        endTime: { gt: '10:00' },
      },
      select: { id: true },
    });
    expect(mockTx.booking.create).not.toHaveBeenCalled();
  });

  it('creates a confirmed booking when no overlapping booking exists', async () => {
    const createdBooking = {
      id: 7,
      userId: 10,
      spaceId: 1,
      date: '2026-12-15',
      startTime: '14:00',
      endTime: '16:00',
      status: BookingStatus.CONFIRMED,
      space: {
        id: 1,
        name: 'Quiet Reading Room',
        capacity: 24,
        description: 'Silent individual study desks.',
      },
    };

    mockTx.space.findUnique.mockResolvedValue({
      id: 1,
      name: 'Quiet Reading Room',
    });
    mockTx.booking.findFirst.mockResolvedValue(null);
    mockTx.booking.create.mockResolvedValue(createdBooking);

    const result = await service.create(10, {
      spaceId: 1,
      date: '2026-12-15',
      startTime: '14:00',
      endTime: '16:00',
    });

    expect(result).toEqual(createdBooking);
    expect(mockTx.booking.create).toHaveBeenCalledWith({
      data: {
        userId: 10,
        spaceId: 1,
        date: '2026-12-15',
        startTime: '14:00',
        endTime: '16:00',
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: true,
      },
    });
  });
});
