import { Module } from '@nestjs/common';
import { SocketGateway } from './socket.gateway';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@common/database/entities/user.entity';
import { LoggerModule } from '@common/logger/logger.module';

@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature([User]), LoggerModule],
  providers: [SocketGateway],
  exports: [SocketGateway],
})
export class SocketModule {}
