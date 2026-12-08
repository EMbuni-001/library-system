import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  // Open the PostgreSQL connection pool when the module starts
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  // Close the PostgreSQL connection pool cleanly on shutdown
  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
