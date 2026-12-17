import { MigrationInterface, QueryRunner } from "typeorm";

export class MarkedAtAttendance1797509761129 implements MigrationInterface {
    name = 'MarkedAtAttendance1797509761129'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "attendance" DROP COLUMN "markedAt"`);
        await queryRunner.query(`ALTER TABLE "attendance" ADD "markedAt" TIMESTAMP NOT NULL DEFAULT now()`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "attendance" DROP COLUMN "markedAt"`);
        await queryRunner.query(`ALTER TABLE "attendance" ADD "markedAt" TIMESTAMP WITH TIME ZONE NOT NULL`);
    }

}
