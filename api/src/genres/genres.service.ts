import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';

function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.genre.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { books: true },
        },
      },
    });
  }

  async findOne(id: number) {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: {
        _count: {
          select: { books: true },
        },
      },
    });

    if (!genre) {
      throw new NotFoundException(`Genre #${id} not found`);
    }

    return genre;
  }

  async create(dto: CreateGenreDto) {
    const slug = dto.slug || toSlug(dto.name);
    if (!slug) {
      throw new BadRequestException('A valid genre slug could not be derived');
    }

    await this.ensureUniqueNameAndSlug(dto.name, slug);

    return this.prisma.genre.create({
      data: {
        name: dto.name,
        slug,
      },
    });
  }

  async update(id: number, dto: UpdateGenreDto) {
    const existing = await this.findOne(id);
    const nextName = dto.name ?? existing.name;
    const nextSlug = dto.slug ?? (dto.name ? toSlug(dto.name) : existing.slug);

    await this.ensureUniqueNameAndSlug(nextName, nextSlug, id);

    return this.prisma.genre.update({
      where: { id },
      data: {
        name: nextName,
        slug: nextSlug,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    const linkedBooksCount = await this.prisma.book.count({
      where: { genreId: id },
    });

    if (linkedBooksCount > 0) {
      throw new BadRequestException(
        'Cannot delete a genre that still has books assigned to it',
      );
    }

    await this.prisma.genre.delete({ where: { id } });
    return { deleted: true, id };
  }

  private async ensureUniqueNameAndSlug(
    name: string,
    slug: string,
    excludeId?: number,
  ): Promise<void> {
    const duplicate = await this.prisma.genre.findFirst({
      where: {
        OR: [{ name }, { slug }],
        ...(excludeId !== undefined ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException('A genre with this name or slug already exists');
    }
  }
}
