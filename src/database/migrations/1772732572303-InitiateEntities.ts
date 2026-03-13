import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitiateEntities1772732572303 implements MigrationInterface {
    name = 'InitiateEntities1772732572303';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            "CREATE TABLE `post_entity` (`id` varchar(36) NOT NULL, `userId` varchar(255) NOT NULL, `title` varchar(255) NOT NULL, `description` varchar(255) NOT NULL, `likeCount` int NOT NULL DEFAULT '0', `createdAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (`id`)) ENGINE=InnoDB"
        );
        await queryRunner.query(
            'CREATE TABLE `like_entity` (`id` varchar(36) NOT NULL, `userId` varchar(255) NOT NULL, `postId` varchar(255) NOT NULL, `createdAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), UNIQUE INDEX `IDX_POST_USER` (`userId`, `postId`), PRIMARY KEY (`id`)) ENGINE=InnoDB'
        );
        await queryRunner.query(
            'CREATE TABLE `user_entity` (`id` varchar(36) NOT NULL, `firstname` varchar(255) NOT NULL, `lastname` varchar(255) NOT NULL, `email` varchar(255) NOT NULL, `password` varchar(255) NOT NULL, UNIQUE INDEX `IDX_EMAIL` (`email`), PRIMARY KEY (`id`)) ENGINE=InnoDB'
        );
        await queryRunner.query(
            'ALTER TABLE `post_entity` ADD CONSTRAINT `FK_5e32998d7ac08f573cde04fbfa5` FOREIGN KEY (`userId`) REFERENCES `user_entity`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION'
        );
        await queryRunner.query(
            'ALTER TABLE `like_entity` ADD CONSTRAINT `FK_a21b292185d6c43197f299e16b6` FOREIGN KEY (`userId`) REFERENCES `user_entity`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION'
        );
        await queryRunner.query(
            'ALTER TABLE `like_entity` ADD CONSTRAINT `FK_c2d3ddc21242e4d0d5fcb98e737` FOREIGN KEY (`postId`) REFERENCES `post_entity`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION'
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            'ALTER TABLE `like_entity` DROP FOREIGN KEY `FK_c2d3ddc21242e4d0d5fcb98e737`'
        );
        await queryRunner.query(
            'ALTER TABLE `like_entity` DROP FOREIGN KEY `FK_a21b292185d6c43197f299e16b6`'
        );
        await queryRunner.query(
            'ALTER TABLE `post_entity` DROP FOREIGN KEY `FK_5e32998d7ac08f573cde04fbfa5`'
        );
        await queryRunner.query('DROP INDEX `IDX_EMAIL` ON `user_entity`');
        await queryRunner.query('DROP TABLE `user_entity`');
        await queryRunner.query('DROP INDEX `IDX_POST_USER` ON `like_entity`');
        await queryRunner.query('DROP TABLE `like_entity`');
        await queryRunner.query('DROP TABLE `post_entity`');
    }
}
