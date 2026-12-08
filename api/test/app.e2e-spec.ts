
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  // Set up the application before running any tests in this file
  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  // Clean up and close the application after all tests finish
  afterAll(async () => {
    await app.close();
  });

  // This is the actual test that satisfies Jest's requirement
  it('should initialize the application successfully', () => {
    expect(app).toBeDefined();
  });

  // Optional: If your AppController has a root route (e.g., GET /), 
  // you can uncomment the test below and adjust the .expect() value.
  /*
  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200); // Change to 404 if you don't have a root route defined
  });
  */
});