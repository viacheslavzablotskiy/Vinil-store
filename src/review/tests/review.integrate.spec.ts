import test from 'node:test';
import assert from 'assert';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { NestApplication } from '@nestjs/core';
import { AppModule } from 'src/app.module';
import { ReviewService } from '../review.service';
import { ReviewEntity } from '../review.entity';
import { UserRole } from 'src/shared/types/request.user';

let app: NestApplication;
let dataSource: DataSource;
let reviewService: ReviewService;

test('Record Module', async (t) => {
    const module = await Test.createTestingModule({
        imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();

    dataSource = app.get(DataSource);
    reviewService = app.get(ReviewService);

    t.afterEach(async () => {
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 0;');
        await dataSource.query('TRUNCATE TABLE user_entity;');
        await dataSource.query('TRUNCATE TABLE vinyl_record_entity;');
        await dataSource.query('TRUNCATE TABLE review_entity');
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 1;');
    });

    t.after(async () => {
        await app.close();
    });

    await t.test('get review', async () => {
        await dataSource.query(`
        INSERT INTO user_entity (
            id, email, firstname, lastname, googleId,
            birthday, avatar, role, createdAt, updatedAt
        ) VALUES (
            '00000000-0000-0000-0000-000000000001', 'zlava.mag@gmail.com', 'zlava', 'mag',
            '101915867723648322129', NULL, 'avatars/1774029661734.jpg', 'ADMIN', NOW(), NOW()
        );
        `);
        await dataSource.query(`
        INSERT INTO vinyl_record_entity (
        id, name, userId, description, image, price, createdAt, updatedAt
        ) VALUES (
        '00000000-0000-0000-0000-000000000101', 'Dark Side of the Moon',
        '00000000-0000-0000-0000-000000000001', 'Legendary Pink Floyd album',
        NULL, 2999, NOW(), NOW()
        );
        `);

        await reviewService.createReview({
            comment: 'Nice',
            score: 5,
            userId: '00000000-0000-0000-0000-000000000001',
            vinylId: '00000000-0000-0000-0000-000000000101',
        });
        await reviewService.createReview({
            comment: 'Nice',
            score: 1,
            userId: '00000000-0000-0000-0000-000000000001',
            vinylId: '00000000-0000-0000-0000-000000000101',
        });
        const reviews = await reviewService.getReviews({
            limit: 10,
            page: 1,
            vinylId: '00000000-0000-0000-0000-000000000101',
        });
        assert.strictEqual(reviews.length, 2);
    });

    await t.test('create review', async () => {
        await dataSource.query(`
        INSERT INTO user_entity (
            id, email, firstname, lastname, googleId,
            birthday, avatar, role, createdAt, updatedAt
        ) VALUES (
            '00000000-0000-0000-0000-000000000001', 'zlava.mag@gmail.com', 'zlava', 'mag',
            '101915867723648322129', NULL, 'avatars/1774029661734.jpg', 'ADMIN', NOW(), NOW()
        );
        `);
        await dataSource.query(`
        INSERT INTO vinyl_record_entity (
        id, name, userId, description, image, price, createdAt, updatedAt
        ) VALUES (
        '00000000-0000-0000-0000-000000000101', 'Dark Side of the Moon',
        '00000000-0000-0000-0000-000000000001', 'Legendary Pink Floyd album',
        NULL, 2999, NOW(), NOW()
        );
        `);

        const createdRevid = await reviewService.createReview({
            comment: 'Nice',
            score: 5,
            userId: '00000000-0000-0000-0000-000000000001',
            vinylId: '00000000-0000-0000-0000-000000000101',
        });

        const review = await dataSource.getRepository(ReviewEntity).findOneBy({
            id: createdRevid.id,
        });

        assert.strictEqual(review!.score, 5);
        assert.strictEqual(
            review!.userId,
            '00000000-0000-0000-0000-000000000001'
        );
    });

    await t.test('update review', async () => {
        await dataSource.query(`
        INSERT INTO user_entity (
            id, email, firstname, lastname, googleId,
            birthday, avatar, role, createdAt, updatedAt
        ) VALUES (
            '00000000-0000-0000-0000-000000000001', 'zlava.mag@gmail.com', 'zlava', 'mag',
            '101915867723648322129', NULL, 'avatars/1774029661734.jpg', 'ADMIN', NOW(), NOW()
        );
        `);
        await dataSource.query(`
        INSERT INTO vinyl_record_entity (
        id, name, userId, description, image, price, createdAt, updatedAt
        ) VALUES (
        '00000000-0000-0000-0000-000000000101', 'Dark Side of the Moon',
        '00000000-0000-0000-0000-000000000001', 'Legendary Pink Floyd album',
        NULL, 2999, NOW(), NOW()
        );
        `);

        await dataSource.query(`
        INSERT INTO review_entity (
        id, comment, score, userId, vinylId, createdAt
        ) VALUES (
        '00000000-0000-0000-0000-000000000201',
        'Amazing record, great sound quality!',
        5,
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000101',
        NOW()
        );
        `);

        const updatedReview = await reviewService.updateReview(
            {
                comment: 'bad',
            },
            {
                id: '00000000-0000-0000-0000-000000000001',
                email: 'zlava.mag@gmail.com',
                role: UserRole.ADMIN,
            },
            '00000000-0000-0000-0000-000000000201'
        );

        assert.strictEqual(updatedReview.score, 5);
        assert.strictEqual(updatedReview.comment, 'bad');
    });

    await t.test('delete review', async () => {
        await dataSource.query(`
        INSERT INTO user_entity (
            id, email, firstname, lastname, googleId,
            birthday, avatar, role, createdAt, updatedAt
        ) VALUES (
            '00000000-0000-0000-0000-000000000001', 'zlava.mag@gmail.com', 'zlava', 'mag',
            '101915867723648322129', NULL, 'avatars/1774029661734.jpg', 'ADMIN', NOW(), NOW()
        );
        `);
        await dataSource.query(`
        INSERT INTO vinyl_record_entity (
        id, name, userId, description, image, price, createdAt, updatedAt
        ) VALUES (
        '00000000-0000-0000-0000-000000000101', 'Dark Side of the Moon',
        '00000000-0000-0000-0000-000000000001', 'Legendary Pink Floyd album',
        NULL, 2999, NOW(), NOW()
        );
        `);

        await dataSource.query(`
        INSERT INTO review_entity (
        id, comment, score, userId, vinylId, createdAt
        ) VALUES (
        '00000000-0000-0000-0000-000000000201',
        'Amazing record, great sound quality!',
        5,
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000101',
        NOW()
        );
        `);
        await reviewService.deleteReview(
            '00000000-0000-0000-0000-000000000201'
        );
        const review = await dataSource.getRepository(ReviewEntity).findOneBy({
            id: '00000000-0000-0000-0000-000000000201',
        });
        assert.strictEqual(review, null);
    });
});
