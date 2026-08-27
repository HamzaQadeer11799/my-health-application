import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config({ path: `.env` });

export const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'postgres',
  database: process.env.DB_NAME || 'hr_anomaly',
  entities: ['dist/**/*.entity.js'],
  migrations: ['dist/libs/common/database/migrations/*.js'],
  ssl:
    process.env.NODE_ENV !== 'development'
      ? {
          rejectUnauthorized: false,
        }
      : false,
  synchronize: false,
  logging: true,
});
