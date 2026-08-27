import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const typeOrmConfig = async (
  configService: ConfigService,
): Promise<TypeOrmModuleOptions> => {
  const env = configService.get<string>('NODE_ENV') || 'development';
  const isDev = env === 'development';
  return {
    type: 'postgres',
    host: configService.get<string>('DB_HOST'),
    port: configService.get<number>('DB_PORT') || 5432,
    username: configService.get<string>('DB_USER'),
    password: configService.get<string>('DB_PASS'),
    database: configService.get<string>('DB_NAME'),
    ssl: !isDev
      ? {
          rejectUnauthorized: false,
        }
      : false,
    entities: ['dist/**/*.entity.js'],
    migrations: ['dist/libs/common/database/migrations/*.js'],
    synchronize: false,
    logging: false,
    migrationsRun: !isDev ? true : false,
  };
};
