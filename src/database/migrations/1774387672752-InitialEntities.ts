import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialEntities1774387672752 implements MigrationInterface {
    name = 'InitialEntities1774387672752'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`review_entity\` (\`id\` varchar(36) NOT NULL, \`comment\` text NULL, \`score\` int NOT NULL, \`userId\` varchar(255) NOT NULL, \`vinylId\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`vinyl_record_entity\` (\`id\` varchar(36) NOT NULL, \`name\` varchar(255) NOT NULL, \`userId\` varchar(255) NULL, \`description\` varchar(255) NOT NULL, \`image\` varchar(255) NULL, \`price\` int NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`purchase_entity\` (\`id\` varchar(36) NOT NULL, \`vinylId\` varchar(255) NOT NULL, \`userId\` varchar(255) NOT NULL, \`quantity\` int NOT NULL DEFAULT '1', \`status\` enum ('PENDING', 'PAID', 'CANCELED', 'FAILED') NOT NULL DEFAULT 'PENDING', \`totalPrice\` int NOT NULL, \`stripePaymentIntentId\` varchar(255) NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`user_entity\` (\`id\` varchar(36) NOT NULL, \`email\` varchar(255) NOT NULL, \`firstname\` varchar(255) NULL, \`lastname\` varchar(255) NULL, \`googleId\` varchar(255) NOT NULL, \`birthday\` date NULL, \`avatar\` varchar(255) NULL, \`role\` enum ('USER', 'ADMIN') NOT NULL DEFAULT 'USER', \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IND_EMAIL\` (\`email\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`review_entity\` ADD CONSTRAINT \`FK_ceb4e109201f618032fa5483d3f\` FOREIGN KEY (\`userId\`) REFERENCES \`user_entity\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`review_entity\` ADD CONSTRAINT \`FK_7e04a3398df8976f69882c85eeb\` FOREIGN KEY (\`vinylId\`) REFERENCES \`vinyl_record_entity\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`vinyl_record_entity\` ADD CONSTRAINT \`FK_6697691c10e5b7f1a22a0daba7c\` FOREIGN KEY (\`userId\`) REFERENCES \`user_entity\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`purchase_entity\` ADD CONSTRAINT \`FK_25f22acb69a80af34660bd9657f\` FOREIGN KEY (\`userId\`) REFERENCES \`user_entity\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`purchase_entity\` ADD CONSTRAINT \`FK_5aff578ee553b96f7440ec94bcb\` FOREIGN KEY (\`vinylId\`) REFERENCES \`vinyl_record_entity\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`purchase_entity\` DROP FOREIGN KEY \`FK_5aff578ee553b96f7440ec94bcb\``);
        await queryRunner.query(`ALTER TABLE \`purchase_entity\` DROP FOREIGN KEY \`FK_25f22acb69a80af34660bd9657f\``);
        await queryRunner.query(`ALTER TABLE \`vinyl_record_entity\` DROP FOREIGN KEY \`FK_6697691c10e5b7f1a22a0daba7c\``);
        await queryRunner.query(`ALTER TABLE \`review_entity\` DROP FOREIGN KEY \`FK_7e04a3398df8976f69882c85eeb\``);
        await queryRunner.query(`ALTER TABLE \`review_entity\` DROP FOREIGN KEY \`FK_ceb4e109201f618032fa5483d3f\``);
        await queryRunner.query(`DROP INDEX \`IND_EMAIL\` ON \`user_entity\``);
        await queryRunner.query(`DROP TABLE \`user_entity\``);
        await queryRunner.query(`DROP TABLE \`purchase_entity\``);
        await queryRunner.query(`DROP TABLE \`vinyl_record_entity\``);
        await queryRunner.query(`DROP TABLE \`review_entity\``);
    }

}
