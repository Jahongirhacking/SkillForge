import { MigrationInterface, QueryRunner } from "typeorm";

export class GenerateSlug1796811100598 implements MigrationInterface {
    name = 'GenerateSlug1796811100598'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sessions" ALTER COLUMN "description" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "reviews" ADD CONSTRAINT "CHK_95f618459718d3991be51ee26a" CHECK (rating >= 1 AND rating <=5)`);
        await queryRunner.query(`ALTER TABLE "workshops" ADD CONSTRAINT "CHK_d48cab636fbbe9fec15cc9012b" CHECK (price > 0)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "workshops" DROP CONSTRAINT "CHK_d48cab636fbbe9fec15cc9012b"`);
        await queryRunner.query(`ALTER TABLE "reviews" DROP CONSTRAINT "CHK_95f618459718d3991be51ee26a"`);
        await queryRunner.query(`ALTER TABLE "sessions" ALTER COLUMN "description" SET NOT NULL`);
    }

}
