import { MigrationInterface, QueryRunner } from "typeorm";

export class MakeSessionDescriptionNullable1796700000000 implements MigrationInterface {
    name = 'MakeSessionDescriptionNullable1796700000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sessions" ALTER COLUMN "description" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`UPDATE "sessions" SET "description" = '' WHERE "description" IS NULL`);
        await queryRunner.query(`ALTER TABLE "sessions" ALTER COLUMN "description" SET NOT NULL`);
    }

}
