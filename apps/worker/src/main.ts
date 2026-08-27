import { NestFactory } from '@nestjs/core';
import { WorkerModule } from './worker.module';

async function bootstrap() {
  await NestFactory.createApplicationContext(WorkerModule);
  console.log('🚀 Worker microservice started — listening to BullMQ jobs...');
}

void bootstrap();
