import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { BookingStatus, Role } from '@prisma/client';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

interface InMemoryBooking {
  id: number;
  userId: number;
  spaceId: number;
  date: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
}

describe('Bookings (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let patronToken: string;

  const spaces = [
    {
      id: 1,
      name: 'Quiet Reading Room',
      capacity: 24,
      description: 'Silent individual study desks.',
    },
  ];

  const users = [
    {
      id: 1,
      name: 'Patron One',
      email: 'patron1@example.com',
      role: Role.PATRON,
    },
  ];

  let bookings: InMemoryBooking[] = [];
  let nextBookingId = 1;

  const mockPrismaTx = {
    user: {
      findUnique: jest.fn(async ({ where }: { where: { id?: number } }) => {
        return users.find((u) => u.id === where.id) ?? null;
      }),
    },
    space: {
      findUnique: jest.fn(async ({ where }: { where: { id?: number } }) => {
        return spaces.find((s) => s.id === where.id) ?? null;
      }),
    },
    booking: {
      findFirst: jest.fn(
        async ({
          where,
        }: {
          where: {
            spaceId: number;
            date: string;
            status: BookingStatus;
            startTime: { lt: string };
            endTime: { gt: string };
          };
        }) => {
          return (
            bookings.find(
              (b) =>
                b.spaceId === where.spaceId &&
                b.date === where.date &&
                b.status === where.status &&
                b.startTime < where.startTime.lt &&
                b.endTime > where.endTime.gt,
            ) ?? null
          );
        },
      ),
      create: jest.fn(
        async ({
          data,
        }: {
          data: Omit<InMemoryBooking, 'id'>;
        }) => {
          const created: InMemoryBooking = {
            id: nextBookingId++,
            ...data,
          };
          bookings.push(created);
          return {
            ...created,
            space: spaces.find((s) => s.id === created.spaceId) ?? null,
          };
        },
      ),
    },
  };

  const mockPrismaService = {
    ...mockPrismaTx,
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $transaction: jest.fn(
      async (callback: (tx: typeof mockPrismaTx) => unknown) =>
        callback(mockPrismaTx),
    ),
  };

  beforeAll(async () => {
    process.env.JWT_SECRET =
      process.env.JWT_SECRET || 'test-jwt-secret-key-at-least-32-chars';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    jwtService = moduleFixture.get(JwtService);
    patronToken = jwtService.sign({
      sub: users[0].id,
      email: users[0].email,
      role: users[0].role,
    });
  });

  beforeEach(() => {
    bookings = [];
    nextBookingId = 1;
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns 401 when creating a booking without a token', async () => {
    await request(app.getHttpServer())
      .post('/bookings')
      .send({
        spaceId: 1,
        date: '2026-12-20',
        startTime: '10:00',
        endTime: '12:00',
      })
      .expect(401);
  });

  it('returns 409 Conflict when booking an overlapping time slot for the same space and date', async () => {
    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({
        spaceId: 1,
        date: '2026-12-20',
        startTime: '10:00',
        endTime: '12:00',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({
        spaceId: 1,
        date: '2026-12-20',
        startTime: '11:00',
        endTime: '13:00',
      })
      .expect(409);

    // Adjacent boundary slot (12:00-14:00) should succeed
    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({
        spaceId: 1,
        date: '2026-12-20',
        startTime: '12:00',
        endTime: '14:00',
      })
      .expect(201);
  });
});
