import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1765799992784 implements MigrationInterface {
  name = 'Init1765799992784';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "daily_feeling_status" ADD "notificationSentAt" TIMESTAMP WITH TIME ZONE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "daily_feeling_status" DROP COLUMN "notificationSentAt"`);
  }
}
