import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1761816187870 implements MigrationInterface {
  name = 'Init1761816187870';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "vital_samples" ADD "isUsed" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "vital_samples" DROP COLUMN "isUsed"`);
  }
}
