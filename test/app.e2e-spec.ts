import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { SeedService } from '../src/seed/seed.service';

interface AuthBody {
  accessToken: string;
}

interface ProductsBody {
  items: unknown[];
}

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  let seedService: SeedService;

  jest.setTimeout(30000);

  beforeAll(async () => {
    process.env.DB_TYPE = 'sqljs';
    process.env.JWT_SECRET = 'test-secret';
    process.env.NODE_ENV = 'test';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    seedService = moduleFixture.get(SeedService);
    await seedService.seed();
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('/api/health (GET)', () => {
    return request(app.getHttpServer()).get('/api/health').expect(200);
  });

  it('registers, logs in, and reads the product catalog', async () => {
    const registerResponse = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'E2E Student',
        email: 'e2e@shopsphere.com',
        password: 'StrongPass123!',
        address: 'Jaipur, Rajasthan',
      })
      .expect(201);

    expect((registerResponse.body as AuthBody).accessToken).toBeDefined();

    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'e2e@shopsphere.com',
        password: 'StrongPass123!',
      })
      .expect(201);

    const { accessToken } = loginResponse.body as AuthBody;

    const productsResponse = await request(app.getHttpServer())
      .get('/api/products')
      .expect(200);

    expect(
      (productsResponse.body as ProductsBody).items.length,
    ).toBeGreaterThan(0);

    await request(app.getHttpServer())
      .get('/api/cart')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
  });
});
