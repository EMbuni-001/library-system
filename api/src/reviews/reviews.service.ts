import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

const MAX_REVIEWS_PER_BOOK = 12;
const SIMILARITY_THRESHOLD = 0.7;

function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function isTooSimilar(candidate: string, existing: string): boolean {
  const wordsA = normalizeWords(candidate);
  const wordsB = normalizeWords(existing);

  if (wordsA.length === 0 || wordsB.length === 0) {
    return false;
  }

  if (wordsA.join(' ') === wordsB.join(' ')) {
    return true;
  }

  const setA = new Set(wordsA);
  const setB = new Set(wordsB);
  let intersection = 0;

  for (const word of setA) {
    if (setB.has(word)) {
      intersection += 1;
    }
  }

  const union = setA.size + setB.size - intersection;
  const similarity = union === 0 ? 0 : intersection / union;
  return similarity > SIMILARITY_THRESHOLD;
}

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(bookId: number, userId: number, dto: CreateReviewDto) {
    const sanitizedComment = stripHtmlTags(dto.comment);

    if (!sanitizedComment) {
      throw new BadRequestException(
        'Review comment cannot be empty after removing HTML tags',
      );
    }

    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
      select: { id: true },
    });

    if (!book) {
      throw new NotFoundException(`Book #${bookId} not found`);
    }

    const existingReviews = await this.prisma.review.findMany({
      where: { bookId },
      select: {
        id: true,
        userId: true,
        comment: true,
      },
    });

    if (existingReviews.some((review) => review.userId === userId)) {
      throw new BadRequestException('You have already reviewed this book');
    }

    if (existingReviews.length >= MAX_REVIEWS_PER_BOOK) {
      throw new BadRequestException(
        `This book has reached the maximum limit of ${MAX_REVIEWS_PER_BOOK} reviews`,
      );
    }

    const hasSimilarReview = existingReviews.some((review) =>
      isTooSimilar(sanitizedComment, review.comment),
    );

    if (hasSimilarReview) {
      throw new BadRequestException(
        'This review is too similar to an existing review. Please write a unique review.',
      );
    }

    return this.prisma.review.create({
      data: {
        bookId,
        userId,
        rating: dto.rating,
        comment: sanitizedComment,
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
  }
}
