import { NestFactory } from '@nestjs/core';
import { AppModule } from './infrastructure/nestjs/module/app.module';
import { SeedService } from './infrastructure/nestjs/seed/seed.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Configurar CORS
  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:3002'], // URLs do frontend
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  
  // Execução opcional do seed se variável de ambiente SEED=true
  if (process.env.SEED === 'true') {
    const seed = app.get(SeedService);
    await seed.run(process.env.SEED_FULL === 'true');
  }

  await app.listen(3001);
  console.log('Backend rodando na porta 3001');
}
bootstrap();
