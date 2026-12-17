import { MigrationInterface, QueryRunner } from "typeorm";

export class CancelledAtNotNull1797508674676 implements MigrationInterface {
    name = 'CancelledAtNotNull1797508674676'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "enrollments" ALTER COLUMN "cancelledAt" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "enrollments" ALTER COLUMN "cancelledAt" SET NOT NULL`);
    }

}
