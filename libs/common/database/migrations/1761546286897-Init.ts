import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1761546286897 implements MigrationInterface {
  name = 'Init1761546286897';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "personalized_thresholds" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" character varying NOT NULL, "baseline_snapshot_id" character varying, "parameter" character varying NOT NULL, "minThreshold" double precision, "maxThreshold" double precision, "riskyDelta" double precision, "criticalDelta" double precision, "computed_at" TIMESTAMP NOT NULL DEFAULT now(), "context" jsonb, "userId" uuid, "baselineSnapshotId" uuid, CONSTRAINT "PK_06ce408ab6d8f421eed6ac33da0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3aa0a0d23ca9f5121a6275b05f" ON "personalized_thresholds" ("user_id", "parameter") `,
    );
    await queryRunner.query(
      `ALTER TABLE "personalized_thresholds" ADD CONSTRAINT "FK_d4b1c449f276614ef3dc59a5c2a" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "personalized_thresholds" ADD CONSTRAINT "FK_682cbf9f42795684c4d3a31cdd6" FOREIGN KEY ("baselineSnapshotId") REFERENCES "baseline_snapshots"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "personalized_thresholds" DROP CONSTRAINT "FK_682cbf9f42795684c4d3a31cdd6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "personalized_thresholds" DROP CONSTRAINT "FK_d4b1c449f276614ef3dc59a5c2a"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_3aa0a0d23ca9f5121a6275b05f"`);
    await queryRunner.query(`DROP TABLE "personalized_thresholds"`);
  }
}
