import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthDataService } from './health-data.service';
import { HealthDataController } from './health-data.controller';
import { LoggerModule } from '@common/logger/logger.module';
import { HealthData } from '@common/database/entities/health-data.entity';
import { SocketModule } from '@common/sockets/socket.module';

@Module({
  imports: [TypeOrmModule.forFeature([HealthData]), LoggerModule, SocketModule],
  controllers: [HealthDataController],
  providers: [HealthDataService],
  exports: [HealthDataService],
})
export class HealthDataModule {}
