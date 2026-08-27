import { Global, Module } from '@nestjs/common';
import { ConfigService } from './config.service';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
@Global()
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true, // 👈 makes ConfigService available everywhere
    }),
  ],
  providers: [ConfigService],
  exports: [ConfigService],
})
export class ConfigModule {}
