import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { ReviewsService } from './reviews.service';

describe('ReviewsService', () => {
  let service: ReviewsService;

  const mockPrismaService = {
    book: {
      findUnique: jest.fn(),
    },
    review: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
  });

  it('rejects an exact duplicate or highly similar review with BadRequestException', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue({ id: 1 });
    mockPrismaService.review.findMany.mockResolvedValue([
      {
        id: 10,
        userId: 2,
        comment:
          'Compelling storytelling with unforgettable characters and rich historical context.',
      },
    ]);

    await expect(
      service.create(1, 3, {
        rating: 5,
        comment:
          'Compelling storytelling with unforgettable characters and rich historical detail.',
      }),
    ).rejects.toThrow(
      new BadRequestException(
        'This review is too similar to an existing review. Please write a unique review.',
      ),
    );

    expect(mockPrismaService.review.create).not.toHaveBeenCalled();
  });

  it('rejects a second review from the same user on the same book', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue({ id: 1 });
    mockPrismaService.review.findMany.mockResolvedValue([
      {
        id: 10,
        userId: 5,
        comment: 'Original thoughtful review by patron five.',
      },
    ]);

    await expect(
      service.create(1, 5, {
        rating: 4,
        comment: 'Completely different second attempt by same patron.',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects new reviews when the book already has 12 reviews', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue({ id: 1 });
    mockPrismaService.review.findMany.mockResolvedValue(
      Array.from({ length: 12 }, (_, idx) => ({
        id: idx + 1,
        userId: idx + 10,
        comment: `Unique review number ${idx + 1} with distinct perspective.`,
      })),
    );

    await expect(
      service.create(1, 99, {
        rating: 5,
        comment: 'A fresh thirteenth perspective on this classic novel.',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('strips HTML tags to prevent XSS and creates a unique review', async () => {
    const savedReview = {
      id: 15,
      bookId: 1,
      userId: 4,
      rating: 5,
      comment: 'Bold pacing and memorable prose throughout.',
      createdAt: new Date(),
      user: { id: 4, name: 'David Kamau' },
    };

    mockPrismaService.book.findUnique.mockResolvedValue({ id: 1 });
    mockPrismaService.review.findMany.mockResolvedValue([
      {
        id: 10,
        userId: 2,
        comment:
          'Compelling storytelling with unforgettable characters and rich historical context.',
      },
    ]);
    mockPrismaService.review.create.mockResolvedValue(savedReview);

    const result = await service.create(1, 4, {
      rating: 5,
      comment:
        '<script>alert("xss")</script><b>Bold</b> pacing and memorable prose throughout.',
    });

    expect(mockPrismaService.review.create).toHaveBeenCalledWith({
      data: {
        bookId: 1,
        userId: 4,
        rating: 5,
        comment: 'Bold pacing and memorable prose throughout.',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
    expect(result).toEqual(savedReview);
  });
});
