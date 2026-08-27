import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1768198427623 implements MigrationInterface {
  name = 'Init1768198427623';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "is_watch_connected" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "watch_connection_updated_at" TIMESTAMP WITH TIME ZONE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "watch_connection_updated_at"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "is_watch_connected"`);
  }
}
