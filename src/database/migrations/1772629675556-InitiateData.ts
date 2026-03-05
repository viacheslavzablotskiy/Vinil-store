import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitiateData1772629675556 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE user_entity AUTO_INCREMENT = 1;`);
        await queryRunner.query(`ALTER TABLE post_entity AUTO_INCREMENT = 1;`);
        await queryRunner.query(`ALTER TABLE like_entity AUTO_INCREMENT = 1;`);

        await queryRunner.query(`
            INSERT INTO user_entity (firstname, lastname, email, password) VALUES
            ('JHON', 'Clark', 'zlava.mag@gmail.com', '11111111'),
            ('JHON', 'Clark', 'lava.mag@gmail.com', '11111111'),
            ('JHON', 'Clark', 'ava.mag@gmail.com', '11111111'),
            ('JHON', 'Clark', 'va.mag@gmail.com', '11111111'),
            ('JHON', 'Clark', 'a.mag@gmail.com', '11111111'),
            ('JHON', 'Clark', 'vlad.mag@gmail.com', '11111111'),
            ('JHON', 'Clark', 'vla.mag@gmail.com', '11111111'),
            ('JHON', 'Clark', 'vl.mag@gmail.com', '11111111'),
            ('JHON', 'Clark', 'v.mag@gmail.com', '11111111'),
            ('JHON', 'Clark', 'igor.mag@gmail.com', '11111111');
        `);

        await queryRunner.query(`
            INSERT INTO post_entity (userId, title, description, likeCount) VALUES 
            (1, 'Football', 'Just Post', 0),
            (2, 'Football', 'Just Post', 0),
            (3, 'Football', 'Just Post', 0),
            (4, 'Football', 'Just Post', 0),
            (5, 'Football', 'Just Post', 0),
            (6, 'Football', 'Just Post', 0),
            (7, 'Football', 'Just Post', 0),
            (8, 'Football', 'Just Post', 0),
            (9, 'Football', 'Just Post', 0),
            (10, 'Football', 'Just Post', 0);
        `);
        await queryRunner.query(`
        INSERT INTO like_entity (userid, postid) VALUES
            (1, 1),
            (1, 2),
            (2, 1),
            (3, 3),
            (4, 6),
            (6, 4),
            (7, 1),
            (3, 1),
            (8, 1),
            (10, 1);
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `DELETE FROM user_entity WHERE email LIKE '%.mag@gmail.com';`
        ); // i have onDelete therefore like will be deleted right after user is deleted
    }
}
