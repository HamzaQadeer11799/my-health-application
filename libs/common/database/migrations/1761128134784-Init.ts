import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1761128134784 implements MigrationInterface {
  name = 'Init1761128134784';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "step_minutes" ("id" SERIAL NOT NULL, "batch_id" character varying NOT NULL, "user_id" character varying NOT NULL, "value" integer NOT NULL, "recorded_at" TIMESTAMP WITH TIME ZONE NOT NULL, "batchId" uuid, CONSTRAINT "PK_56034aec6371ac4871d86db1462" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_db2113893e1c81cde365e9a292" ON "step_minutes" ("user_id", "recorded_at") `,
    );
    await queryRunner.query(
      `CREATE TABLE "daylight_minutes" ("id" SERIAL NOT NULL, "batch_id" character varying NOT NULL, "user_id" character varying NOT NULL, "value" integer NOT NULL, "recorded_at" TIMESTAMP WITH TIME ZONE NOT NULL, "batchId" uuid, CONSTRAINT "PK_e6643d696d4706829f7634a477d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9bcb043ae8da4116758b2d05d8" ON "daylight_minutes" ("user_id", "recorded_at") `,
    );
    await queryRunner.query(
      `CREATE TABLE "sleep_segments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "batch_id" character varying NOT NULL, "user_id" character varying NOT NULL, "start_ts" TIMESTAMP WITH TIME ZONE NOT NULL, "end_ts" TIMESTAMP WITH TIME ZONE NOT NULL, "stage" character varying NOT NULL, "meta" jsonb, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "batchId" uuid, CONSTRAINT "PK_35ed4f9be80da3b4bd8c0598855" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c7d51992d62ade4a50d1c69eca" ON "sleep_segments" ("user_id", "start_ts", "end_ts") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."daily_batches_platform_enum" AS ENUM('IOS', 'ANDROID', 'OTHER')`,
    );
    await queryRunner.query(
      `CREATE TABLE "daily_batches" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" character varying NOT NULL, "source" character varying, "platform" "public"."daily_batches_platform_enum", "source_timezone" character varying, "day_id" character varying, "status" character varying, "gate" character varying, "version" integer, "action" character varying, "generated_at_iso" TIMESTAMP, "utc_range_start" TIMESTAMP, "utc_range_end" TIMESTAMP, "checksum" character varying, "raw_json" jsonb NOT NULL, "summary" jsonb, "device_meta" jsonb, "ingested_at" TIMESTAMP NOT NULL DEFAULT now(), "steps_total" integer, "rhr_bpm" integer, "sleep_efficiency_pct" double precision, "hrv_sdnn_ms_median" double precision, "userId" uuid, "deviceId" uuid, CONSTRAINT "PK_fb7dddf2a9abf927ca3e90851f4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4f8a62ad7659c4ccffd7702193" ON "daily_batches" ("user_id", "day_id") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."anomaly_events_risk_level_enum" AS ENUM('low', 'risky', 'critical')`,
    );
    await queryRunner.query(
      `CREATE TABLE "anomaly_events" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" character varying NOT NULL, "batch_id" character varying, "device_id" character varying, "detected_at" TIMESTAMP WITH TIME ZONE NOT NULL, "parameters" jsonb NOT NULL, "baseline_reference" jsonb, "deviation" jsonb, "risk_level" "public"."anomaly_events_risk_level_enum" NOT NULL DEFAULT 'risky', "triggered_by" character varying, "duration_seconds" integer, "context" jsonb, "notified" boolean NOT NULL DEFAULT false, "user_response" jsonb, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, "batchId" uuid, "deviceId" uuid, CONSTRAINT "PK_0752f992b16e60cf7d49d614976" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e8624ba0fa10f2c318f2dec5bc" ON "anomaly_events" ("risk_level") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c939fd688fb46ed3928bb0abef" ON "anomaly_events" ("user_id", "detected_at") `,
    );
    await queryRunner.query(
      `CREATE TABLE "notifications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" character varying NOT NULL, "anomaly_event_id" character varying, "device_id" character varying, "channel" character varying, "content" jsonb NOT NULL, "sent_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "delivered" boolean NOT NULL DEFAULT false, "delivery_meta" jsonb, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, "anomalyEventId" uuid, "deviceId" uuid, CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_350cc9d1b068af7e42f8864385" ON "notifications" ("user_id", "sent_at") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."devices_platform_enum" AS ENUM('IOS', 'ANDROID', 'OTHER')`,
    );
    await queryRunner.query(
      `CREATE TABLE "devices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" character varying, "provider" character varying, "platform" "public"."devices_platform_enum", "device_identifier" character varying, "model" character varying, "bundle" character varying, "system_version" character varying, "firmware_version" character varying, "last_seen" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "PK_b1514758245c12daf43486dd1f0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_5e9bee993b4ce35c3606cda194" ON "devices" ("user_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "baseline_percentiles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "baseline_snapshot_id" character varying NOT NULL, "parameter" character varying NOT NULL, "p10" double precision, "p25" double precision, "median" double precision, "p75" double precision, "p90" double precision, "sample_count" integer, "baselineSnapshotId" uuid, CONSTRAINT "PK_7d7516a5e2d5ca4834dd6c5aa95" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6020ee734e1ac01c8fdc852811" ON "baseline_percentiles" ("baseline_snapshot_id", "parameter") `,
    );
    await queryRunner.query(
      `CREATE TABLE "baseline_snapshots" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" character varying NOT NULL, "snapshot_type" character varying NOT NULL, "computed_at" TIMESTAMP NOT NULL DEFAULT now(), "valid_from" TIMESTAMP WITH TIME ZONE, "valid_to" TIMESTAMP WITH TIME ZONE, "metadata" jsonb, "userId" uuid, CONSTRAINT "PK_caff19a0e2af648ee146d964f0a" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_81f78f2a6f5e92301ebb708f50" ON "baseline_snapshots" ("user_id", "computed_at") `,
    );
    await queryRunner.query(
      `CREATE TABLE "daily_checks" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" character varying NOT NULL, "check_date" date NOT NULL, "felt_normal" boolean NOT NULL, "source" character varying, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "UQ_f075b0dfd3d72300e6aa990ae53" UNIQUE ("user_id", "check_date"), CONSTRAINT "PK_e3618c660240b9e47c133963460" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "audit_logs" ("id" BIGSERIAL NOT NULL, "user_id" character varying, "action" character varying NOT NULL, "meta" jsonb, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "PK_1bb179d048bbc581caa3b013439" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2f68e345c05e8166ff9deea1ab" ON "audit_logs" ("user_id", "created_at") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_gender_enum" AS ENUM('MALE', 'FEMALE', 'OTHER')`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying, "password" character varying NOT NULL, "dob" TIMESTAMP NOT NULL, "gender" "public"."users_gender_enum", "height_cm" double precision, "weight_kg" double precision, "blood_type" character varying, "medical_notes" jsonb, "routines" jsonb, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "vital_samples" ("id" SERIAL NOT NULL, "user_id" character varying NOT NULL, "batch_id" character varying, "parameter" character varying NOT NULL, "value" double precision NOT NULL, "unit" character varying, "recorded_at" TIMESTAMP NOT NULL, "context" jsonb, "ingested_at" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, "batchId" uuid, CONSTRAINT "PK_3ba3c3239fed8f3f3ecb261522c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_76a326d0861537d1d001b52515" ON "vital_samples" ("recorded_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3d86118dd70d83699e2ec311f3" ON "vital_samples" ("user_id", "parameter", "recorded_at") `,
    );
    await queryRunner.query(
      `CREATE TABLE "threshold_profiles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying, "description" text, "rules_json" jsonb NOT NULL, "active" boolean NOT NULL DEFAULT true, "created_by" character varying, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_49b0b0f81bd60fc19d589808da9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7881eaa8263e1049f8245460a2" ON "threshold_profiles" ("active") `,
    );
    await queryRunner.query(
      `CREATE TABLE "day_summaries" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" character varying NOT NULL, "day_id" character varying NOT NULL, "summary_json" jsonb NOT NULL, "computed_at" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "PK_b530b0458cb0a91b392652681dc" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1b55f927ec87a288255d4be6ed" ON "day_summaries" ("user_id", "day_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "step_minutes" ADD CONSTRAINT "FK_21c22a29598beea5060737cc02a" FOREIGN KEY ("batchId") REFERENCES "daily_batches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "daylight_minutes" ADD CONSTRAINT "FK_0ca79a527a52ac2463c644d918e" FOREIGN KEY ("batchId") REFERENCES "daily_batches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sleep_segments" ADD CONSTRAINT "FK_1b2c6f971a35c5eab839b589414" FOREIGN KEY ("batchId") REFERENCES "daily_batches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "daily_batches" ADD CONSTRAINT "FK_eec04eb2bad866e5224dbc72af5" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "daily_batches" ADD CONSTRAINT "FK_ec04494ae3f760afa296ac04fd3" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "anomaly_events" ADD CONSTRAINT "FK_c98fad50cd04b84deb740bb5cd4" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "anomaly_events" ADD CONSTRAINT "FK_53eada0af4b2f0e5da308e957eb" FOREIGN KEY ("batchId") REFERENCES "daily_batches"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "anomaly_events" ADD CONSTRAINT "FK_f75fb35c70e186abf27add48176" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD CONSTRAINT "FK_692a909ee0fa9383e7859f9b406" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD CONSTRAINT "FK_ff98cdd7f9e8d6fed184d4a99ca" FOREIGN KEY ("anomalyEventId") REFERENCES "anomaly_events"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD CONSTRAINT "FK_e474018575697774263adb98ae8" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" ADD CONSTRAINT "FK_e8a5d59f0ac3040395f159507c6" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "baseline_percentiles" ADD CONSTRAINT "FK_791ad7754ada612d560fdf50e41" FOREIGN KEY ("baselineSnapshotId") REFERENCES "baseline_snapshots"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "baseline_snapshots" ADD CONSTRAINT "FK_9e04f969fdcf35f311bce729c41" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "daily_checks" ADD CONSTRAINT "FK_6d71425b644e14f626319da22d8" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_logs" ADD CONSTRAINT "FK_cfa83f61e4d27a87fcae1e025ab" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "vital_samples" ADD CONSTRAINT "FK_316b386a3d7af1e5aef655e8acf" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "vital_samples" ADD CONSTRAINT "FK_88a85c3209cd3b1d644b4368fea" FOREIGN KEY ("batchId") REFERENCES "daily_batches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "day_summaries" ADD CONSTRAINT "FK_a3cd505f4a02f7a9f25b18ded10" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "day_summaries" DROP CONSTRAINT "FK_a3cd505f4a02f7a9f25b18ded10"`,
    );
    await queryRunner.query(
      `ALTER TABLE "vital_samples" DROP CONSTRAINT "FK_88a85c3209cd3b1d644b4368fea"`,
    );
    await queryRunner.query(
      `ALTER TABLE "vital_samples" DROP CONSTRAINT "FK_316b386a3d7af1e5aef655e8acf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_logs" DROP CONSTRAINT "FK_cfa83f61e4d27a87fcae1e025ab"`,
    );
    await queryRunner.query(
      `ALTER TABLE "daily_checks" DROP CONSTRAINT "FK_6d71425b644e14f626319da22d8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "baseline_snapshots" DROP CONSTRAINT "FK_9e04f969fdcf35f311bce729c41"`,
    );
    await queryRunner.query(
      `ALTER TABLE "baseline_percentiles" DROP CONSTRAINT "FK_791ad7754ada612d560fdf50e41"`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" DROP CONSTRAINT "FK_e8a5d59f0ac3040395f159507c6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP CONSTRAINT "FK_e474018575697774263adb98ae8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP CONSTRAINT "FK_ff98cdd7f9e8d6fed184d4a99ca"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP CONSTRAINT "FK_692a909ee0fa9383e7859f9b406"`,
    );
    await queryRunner.query(
      `ALTER TABLE "anomaly_events" DROP CONSTRAINT "FK_f75fb35c70e186abf27add48176"`,
    );
    await queryRunner.query(
      `ALTER TABLE "anomaly_events" DROP CONSTRAINT "FK_53eada0af4b2f0e5da308e957eb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "anomaly_events" DROP CONSTRAINT "FK_c98fad50cd04b84deb740bb5cd4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "daily_batches" DROP CONSTRAINT "FK_ec04494ae3f760afa296ac04fd3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "daily_batches" DROP CONSTRAINT "FK_eec04eb2bad866e5224dbc72af5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sleep_segments" DROP CONSTRAINT "FK_1b2c6f971a35c5eab839b589414"`,
    );
    await queryRunner.query(
      `ALTER TABLE "daylight_minutes" DROP CONSTRAINT "FK_0ca79a527a52ac2463c644d918e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "step_minutes" DROP CONSTRAINT "FK_21c22a29598beea5060737cc02a"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_1b55f927ec87a288255d4be6ed"`);
    await queryRunner.query(`DROP TABLE "day_summaries"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_7881eaa8263e1049f8245460a2"`);
    await queryRunner.query(`DROP TABLE "threshold_profiles"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_3d86118dd70d83699e2ec311f3"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_76a326d0861537d1d001b52515"`);
    await queryRunner.query(`DROP TABLE "vital_samples"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."users_gender_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_2f68e345c05e8166ff9deea1ab"`);
    await queryRunner.query(`DROP TABLE "audit_logs"`);
    await queryRunner.query(`DROP TABLE "daily_checks"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_81f78f2a6f5e92301ebb708f50"`);
    await queryRunner.query(`DROP TABLE "baseline_snapshots"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_6020ee734e1ac01c8fdc852811"`);
    await queryRunner.query(`DROP TABLE "baseline_percentiles"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_5e9bee993b4ce35c3606cda194"`);
    await queryRunner.query(`DROP TABLE "devices"`);
    await queryRunner.query(`DROP TYPE "public"."devices_platform_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_350cc9d1b068af7e42f8864385"`);
    await queryRunner.query(`DROP TABLE "notifications"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_c939fd688fb46ed3928bb0abef"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_e8624ba0fa10f2c318f2dec5bc"`);
    await queryRunner.query(`DROP TABLE "anomaly_events"`);
    await queryRunner.query(`DROP TYPE "public"."anomaly_events_risk_level_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_4f8a62ad7659c4ccffd7702193"`);
    await queryRunner.query(`DROP TABLE "daily_batches"`);
    await queryRunner.query(`DROP TYPE "public"."daily_batches_platform_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_c7d51992d62ade4a50d1c69eca"`);
    await queryRunner.query(`DROP TABLE "sleep_segments"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_9bcb043ae8da4116758b2d05d8"`);
    await queryRunner.query(`DROP TABLE "daylight_minutes"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_db2113893e1c81cde365e9a292"`);
    await queryRunner.query(`DROP TABLE "step_minutes"`);
  }
}
