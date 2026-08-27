import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1765695844983 implements MigrationInterface {
  name = 'Init1765695844983';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" ADD "fcm_token" text`);
    await queryRunner.query(
      `ALTER TABLE "daily_feeling_status" ALTER COLUMN "isWell" DROP NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "daily_feeling_status" ALTER COLUMN "isWell" SET NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "fcm_token"`);
  }
}
