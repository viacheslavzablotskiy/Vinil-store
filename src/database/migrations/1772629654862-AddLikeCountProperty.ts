import { MigrationInterface, QueryRunner } from "typeorm";

export class AddLikeCountProperty1772629654862 implements MigrationInterface {
    name = 'AddLikeCountProperty1772629654862'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`post_entity\` ADD \`likeCount\` int NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`post_entity\` DROP COLUMN \`likeCount\``);
    }

}
