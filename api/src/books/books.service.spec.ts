import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { BooksService } from './books.service';

describe('BooksService', () => {
  let service: BooksService;

  const mockPrismaService = {
    book: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
  });

  it('returns paginated catalog results with averageRating and reviewCount', async () => {
    mockPrismaService.book.findMany.mockResolvedValue([
      {
        id: 1,
        title: 'Things Fall Apart',
        author: 'Chinua Achebe',
        isbn: '978-0385474542',
        coverImage: null,
        totalCopies: 5,
        availableCopies: 4,
        genreId: 1,
        createdAt: new Date(),
        genre: { id: 1, name: 'African & Diaspora Fiction', slug: 'african-diaspora-fiction' },
        reviews: [{ rating: 5 }, { rating: 4 }],
      },
    ]);
    mockPrismaService.book.count.mockResolvedValue(100);

    const result = await service.findAll({ page: 1, limit: 50 });

    expect(result.total).toBe(100);
    expect(result.page).toBe(1);
    expect(result.limit).toBe(50);
    expect(result.data[0].averageRating).toBe(4.5);
    expect(result.data[0].reviewCount).toBe(2);
  });

  it('throws NotFoundException when a book does not exist', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });
});
