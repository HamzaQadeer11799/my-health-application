import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1766127370417 implements MigrationInterface {
  name = 'Init1766127370417';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" RENAME COLUMN "device_token" TO "device_type"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" RENAME COLUMN "device_type" TO "device_token"`);
  }
}
