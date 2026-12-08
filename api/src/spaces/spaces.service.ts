import { Injectable } from '@nestjs/common';
import { Space } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SpacesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Space[]> {
    return this.prisma.space.findMany({
      orderBy: { id: 'asc' },
    });
  }
}
