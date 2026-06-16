import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { SeedService } from '../seed/seed.service';

async function runSeed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const seedService = app.get(SeedService);
    const result = await seedService.seed();
    console.log(result);
  } finally {
    await app.close();
  }
}

void runSeed();
