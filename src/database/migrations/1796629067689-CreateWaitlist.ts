import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateWaitlist1796629067689 implements MigrationInterface {
    name = 'CreateWaitlist1796629067689'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."waitlist_status_enum" AS ENUM('WAITING', 'PROMOTED', 'CANCELLED')`);
        await queryRunner.query(`CREATE TABLE "waitlist" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "studentId" uuid NOT NULL, "workshopId" uuid NOT NULL, "position" integer NOT NULL, "status" "public"."waitlist_status_enum" NOT NULL DEFAULT 'WAITING', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_973cfbedc6381485681d6a6916c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "attendance" DROP COLUMN "enrollmentId"`);
        await queryRunner.query(`ALTER TABLE "attendance" ADD "enrollmentId" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "attendance" DROP COLUMN "sessionId"`);
        await queryRunner.query(`ALTER TABLE "attendance" ADD "sessionId" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "attendance" ADD CONSTRAINT "FK_5b9acff41f0a4f289f97d970a6e" FOREIGN KEY ("enrollmentId") REFERENCES "enrollments"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "attendance" ADD CONSTRAINT "FK_4b3ed2a2a22881087475bc2e597" FOREIGN KEY ("sessionId") REFERENCES "sessions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "attendance" DROP CONSTRAINT "FK_4b3ed2a2a22881087475bc2e597"`);
        await queryRunner.query(`ALTER TABLE "attendance" DROP CONSTRAINT "FK_5b9acff41f0a4f289f97d970a6e"`);
        await queryRunner.query(`ALTER TABLE "attendance" DROP COLUMN "sessionId"`);
        await queryRunner.query(`ALTER TABLE "attendance" ADD "sessionId" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "attendance" DROP COLUMN "enrollmentId"`);
        await queryRunner.query(`ALTER TABLE "attendance" ADD "enrollmentId" character varying NOT NULL`);
        await queryRunner.query(`DROP TABLE "waitlist"`);
        await queryRunner.query(`DROP TYPE "public"."waitlist_status_enum"`);
    }

}
