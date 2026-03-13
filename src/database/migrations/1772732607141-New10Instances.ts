import { MigrationInterface, QueryRunner } from 'typeorm';

export class New10Instances1772732607141 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            INSERT INTO user_entity (id, firstname, lastname, email, password) VALUES
            ('a1f3c2d4-1111-4b22-9c33-aaaabbbb0001', 'JHON', 'Clark', 'zlava.mag@gmail.com', '11111111'),
            ('a1f3c2d4-1111-4b22-9c33-aaaabbbb0002', 'JHON', 'Clark', 'lava.mag@gmail.com', '11111111'),
            ('a1f3c2d4-1111-4b22-9c33-aaaabbbb0003', 'JHON', 'Clark', 'ava.mag@gmail.com', '11111111'),
            ('a1f3c2d4-1111-4b22-9c33-aaaabbbb0004', 'JHON', 'Clark', 'va.mag@gmail.com', '11111111'),
            ('a1f3c2d4-1111-4b22-9c33-aaaabbbb0005', 'JHON', 'Clark', 'a.mag@gmail.com', '11111111'),
            ('a1f3c2d4-1111-4b22-9c33-aaaabbbb0006', 'JHON', 'Clark', 'vlad.mag@gmail.com', '11111111'),
            ('a1f3c2d4-1111-4b22-9c33-aaaabbbb0007', 'JHON', 'Clark', 'vla.mag@gmail.com', '11111111'),
            ('a1f3c2d4-1111-4b22-9c33-aaaabbbb0008', 'JHON', 'Clark', 'vl.mag@gmail.com', '11111111'),
            ('a1f3c2d4-1111-4b22-9c33-aaaabbbb0009', 'JHON', 'Clark', 'v.mag@gmail.com', '11111111'),
            ('a1f3c2d4-1111-4b22-9c33-aaaabbbb0010', 'JHON', 'Clark', 'igor.mag@gmail.com', '11111111');
        `);

        await queryRunner.query(`
            INSERT INTO post_entity (id, userId, title, description, likeCount) VALUES
            ('b2f3c2d4-2222-4b22-9c33-bbbbcccc0001', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0001', 'Football', 'Just Post', 0),
            ('b2f3c2d4-2222-4b22-9c33-bbbbcccc0002', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0002', 'Football', 'Just Post', 0),
            ('b2f3c2d4-2222-4b22-9c33-bbbbcccc0003', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0003', 'Football', 'Just Post', 0),
            ('b2f3c2d4-2222-4b22-9c33-bbbbcccc0004', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0004', 'Football', 'Just Post', 0),
            ('b2f3c2d4-2222-4b22-9c33-bbbbcccc0005', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0005', 'Football', 'Just Post', 0),
            ('b2f3c2d4-2222-4b22-9c33-bbbbcccc0006', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0006', 'Football', 'Just Post', 0),
            ('b2f3c2d4-2222-4b22-9c33-bbbbcccc0007', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0007', 'Football', 'Just Post', 0),
            ('b2f3c2d4-2222-4b22-9c33-bbbbcccc0008', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0008', 'Football', 'Just Post', 0),
            ('b2f3c2d4-2222-4b22-9c33-bbbbcccc0009', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0009', 'Football', 'Just Post', 0),
            ('b2f3c2d4-2222-4b22-9c33-bbbbcccc0010', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0010', 'Football', 'Just Post', 0);
        `);

        await queryRunner.query(`
            INSERT INTO like_entity (id, userId, postId) VALUES
            ('c3f3c2d4-3333-4b22-9c33-ccccdddd0001', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0001', 'b2f3c2d4-2222-4b22-9c33-bbbbcccc0001'),
            ('c3f3c2d4-3333-4b22-9c33-ccccdddd0002', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0001', 'b2f3c2d4-2222-4b22-9c33-bbbbcccc0002'),
            ('c3f3c2d4-3333-4b22-9c33-ccccdddd0003', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0002', 'b2f3c2d4-2222-4b22-9c33-bbbbcccc0001'),
            ('c3f3c2d4-3333-4b22-9c33-ccccdddd0004', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0003', 'b2f3c2d4-2222-4b22-9c33-bbbbcccc0003'),
            ('c3f3c2d4-3333-4b22-9c33-ccccdddd0005', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0004', 'b2f3c2d4-2222-4b22-9c33-bbbbcccc0006'),
            ('c3f3c2d4-3333-4b22-9c33-ccccdddd0006', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0006', 'b2f3c2d4-2222-4b22-9c33-bbbbcccc0004'),
            ('c3f3c2d4-3333-4b22-9c33-ccccdddd0007', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0007', 'b2f3c2d4-2222-4b22-9c33-bbbbcccc0001'),
            ('c3f3c2d4-3333-4b22-9c33-ccccdddd0008', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0003', 'b2f3c2d4-2222-4b22-9c33-bbbbcccc0001'),
            ('c3f3c2d4-3333-4b22-9c33-ccccdddd0009', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0008', 'b2f3c2d4-2222-4b22-9c33-bbbbcccc0001'),
            ('c3f3c2d4-3333-4b22-9c33-ccccdddd0010', 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0010', 'b2f3c2d4-2222-4b22-9c33-bbbbcccc0001');
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            'DELETE FROM user_entity WHERE email LIKE \'%.mag@gmail.com\';'
        ); // i have onDelete therefore like will be deleted right after user is deleted
    }
}
