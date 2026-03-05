import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIdProperty1772655555913 implements MigrationInterface {
    name = 'AddIdProperty1772655555913'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`post_entity\` DROP FOREIGN KEY \`FK_5e32998d7ac08f573cde04fbfa5\``);
        await queryRunner.query(`ALTER TABLE \`post_entity\` CHANGE \`userId\` \`userId\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`like_entity\` DROP FOREIGN KEY \`FK_a21b292185d6c43197f299e16b6\``);
        await queryRunner.query(`ALTER TABLE \`like_entity\` DROP FOREIGN KEY \`FK_c2d3ddc21242e4d0d5fcb98e737\``);
        await queryRunner.query(`DROP INDEX \`IDX_POST_USER\` ON \`like_entity\``);
        await queryRunner.query(`ALTER TABLE \`like_entity\` CHANGE \`userId\` \`userId\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`like_entity\` CHANGE \`postId\` \`postId\` int NOT NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX \`IDX_POST_USER\` ON \`like_entity\` (\`userId\`, \`postId\`)`);
        await queryRunner.query(`ALTER TABLE \`post_entity\` ADD CONSTRAINT \`FK_5e32998d7ac08f573cde04fbfa5\` FOREIGN KEY (\`userId\`) REFERENCES \`user_entity\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`like_entity\` ADD CONSTRAINT \`FK_a21b292185d6c43197f299e16b6\` FOREIGN KEY (\`userId\`) REFERENCES \`user_entity\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`like_entity\` ADD CONSTRAINT \`FK_c2d3ddc21242e4d0d5fcb98e737\` FOREIGN KEY (\`postId\`) REFERENCES \`post_entity\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`like_entity\` DROP FOREIGN KEY \`FK_c2d3ddc21242e4d0d5fcb98e737\``);
        await queryRunner.query(`ALTER TABLE \`like_entity\` DROP FOREIGN KEY \`FK_a21b292185d6c43197f299e16b6\``);
        await queryRunner.query(`ALTER TABLE \`post_entity\` DROP FOREIGN KEY \`FK_5e32998d7ac08f573cde04fbfa5\``);
        await queryRunner.query(`DROP INDEX \`IDX_POST_USER\` ON \`like_entity\``);
        await queryRunner.query(`ALTER TABLE \`like_entity\` CHANGE \`postId\` \`postId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`like_entity\` CHANGE \`userId\` \`userId\` int NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX \`IDX_POST_USER\` ON \`like_entity\` (\`userId\`, \`postId\`)`);
        await queryRunner.query(`ALTER TABLE \`like_entity\` ADD CONSTRAINT \`FK_c2d3ddc21242e4d0d5fcb98e737\` FOREIGN KEY (\`postId\`) REFERENCES \`post_entity\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`like_entity\` ADD CONSTRAINT \`FK_a21b292185d6c43197f299e16b6\` FOREIGN KEY (\`userId\`) REFERENCES \`user_entity\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`post_entity\` CHANGE \`userId\` \`userId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`post_entity\` ADD CONSTRAINT \`FK_5e32998d7ac08f573cde04fbfa5\` FOREIGN KEY (\`userId\`) REFERENCES \`user_entity\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
