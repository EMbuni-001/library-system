import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { Role } from '@prisma/client';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Books (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let patronToken: string;
  let librarianToken: string;

  const users = [
    {
      id: 1,
      name: 'Chief Librarian',
      email: 'librarian@example.com',
      role: Role.LIBRARIAN,
    },
    {
      id: 2,
      name: 'Patron One',
      email: 'patron1@example.com',
      role: Role.PATRON,
    },
  ];

  const genres = [
    {
      id: 1,
      name: 'African & Diaspora Fiction',
      slug: 'african-diaspora-fiction',
    },
  ];

  const books: Array<{
    id: number;
    title: string;
    author: string;
    isbn: string;
    coverImage: string | null;
    totalCopies: number;
    availableCopies: number;
    genreId: number;
    createdAt: Date;
  }> = [];

  const mockPrismaService = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    user: {
      findUnique: jest.fn(async ({ where }: { where: { id?: number } }) => {
        return users.find((u) => u.id === where.id) ?? null;
      }),
    },
    genre: {
      findUnique: jest.fn(async ({ where }: { where: { id?: number } }) => {
        return genres.find((g) => g.id === where.id) ?? null;
      }),
    },
    book: {
      findFirst: jest.fn(
        async ({
          where,
        }: {
          where: { isbn?: string; id?: { not?: number } };
        }) => {
          return (
            books.find(
              (b) =>
                b.isbn === where.isbn &&
                (where.id?.not === undefined || b.id !== where.id.not),
            ) ?? null
          );
        },
      ),
      create: jest.fn(
        async ({
          data,
        }: {
          data: {
            title: string;
            author: string;
            isbn: string;
            coverImage: string | null;
            totalCopies: number;
            availableCopies: number;
            genreId: number;
          };
        }) => {
          const created = {
            id: books.length + 1,
            createdAt: new Date(),
            ...data,
          };
          books.push(created);
          return {
            ...created,
            genre: genres.find((g) => g.id === created.genreId) ?? null,
          };
        },
      ),
    },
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
    librarianToken = jwtService.sign({
      sub: users[0].id,
      email: users[0].email,
      role: users[0].role,
    });
    patronToken = jwtService.sign({
      sub: users[1].id,
      email: users[1].email,
      role: users[1].role,
    });
  });

  afterAll(async () => {
    await app.close();
  });

  const payload = {
    title: 'Petals of Blood',
    author: "Ngugi wa Thiong'o",
    isbn: '978-0143039174',
    totalCopies: 3,
    availableCopies: 3,
    genreId: 1,
  };

  it('POST /books returns 401 without an authorization token', async () => {
    await request(app.getHttpServer())
      .post('/books')
      .send(payload)
      .expect(401);
  });

  it('POST /books returns 403 when authenticated as PATRON', async () => {
    await request(app.getHttpServer())
      .post('/books')
      .set('Authorization', `Bearer ${patronToken}`)
      .send(payload)
      .expect(403);
  });

  it('POST /books returns 201 when authenticated as LIBRARIAN', async () => {
    const response = await request(app.getHttpServer())
      .post('/books')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send(payload)
      .expect(201);

    expect(response.body).toMatchObject({
      title: payload.title,
      author: payload.author,
      isbn: payload.isbn,
      genreId: payload.genreId,
    });
  });
});
