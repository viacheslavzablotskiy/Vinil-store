import test from 'node:test';
import assert from 'assert';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { NestApplication } from '@nestjs/core';
import { AppModule } from 'src/app.module';
import { AuthService } from 'src/auth/providers/auth.service';
import { VinylRecordService } from 'src/record/record.service';
import { ReviewService } from '../review.service';
import { VinylRecordEntity } from 'src/record/record.entity';
import { ReviewEntity } from '../review.entity';

let app: NestApplication;
let dataSource: DataSource;
let recordService: VinylRecordService;
let reviewService: ReviewService;
let authService: AuthService;

test('Record Module', async (t) => {
    const module = await Test.createTestingModule({
        imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();

    dataSource = app.get(DataSource);
    recordService = app.get(VinylRecordService);
    authService = app.get(AuthService);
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
        const user = await authService.login({
            googleId: '101915867723648322129',
            firstname: 'zlava',
            lastname: 'mag',
            avatar: 'https://lh3.googleusercontent.com/a/ACg8ocKzJVVK77QIxt6GnBCVxJPLrajiSiiLAxGKTOgAzePT0tILTztx=s96-c',
            email: 'zlava.mag@gmail.com',
        });

        await recordService.createVinylRecord({
            name: 'title',
            description: 'just description',
            price: 10,
            userId: user.user.id,
            image: undefined,
        });
        const record = await dataSource
            .getRepository(VinylRecordEntity)
            .findOneBy({ userId: user.user.id });

        await reviewService.createReview({
            comment: 'Nice',
            score: 5,
            userId: user.user.id,
            vinylId: record!.id,
        });
        await reviewService.createReview({
            comment: 'Nice',
            score: 1,
            userId: user.user.id,
            vinylId: record!.id,
        });
        const reviews = await reviewService.getReviews({
            limit: 10,
            page: 1,
            vinylId: record!.id,
        });
        console.log(reviews);

        assert.strictEqual(reviews.length, 2);
    });

    await t.test('create review', async () => {
        const user = await authService.login({
            googleId: '101915867723648322129',
            firstname: 'zlava',
            lastname: 'mag',
            avatar: 'https://lh3.googleusercontent.com/a/ACg8ocKzJVVK77QIxt6GnBCVxJPLrajiSiiLAxGKTOgAzePT0tILTztx=s96-c',
            email: 'zlava.mag@gmail.com',
        });

        await recordService.createVinylRecord({
            name: 'title',
            description: 'just description',
            price: 10,
            userId: user.user.id,
            image: undefined,
        });
        const record = await dataSource
            .getRepository(VinylRecordEntity)
            .findOneBy({ userId: user.user.id });

        const createdRevid = await reviewService.createReview({
            comment: 'Nice',
            score: 5,
            userId: user.user.id,
            vinylId: record!.id,
        });

        const review = await dataSource.getRepository(ReviewEntity).findOneBy({
            id: createdRevid.id,
        });

        assert.strictEqual(review!.score, 5);
        assert.strictEqual(review!.userId, user.user.id);
    });

    await t.test('update review', async () => {
        const user = await authService.login({
            googleId: '101915867723648322129',
            firstname: 'zlava',
            lastname: 'mag',
            avatar: 'https://lh3.googleusercontent.com/a/ACg8ocKzJVVK77QIxt6GnBCVxJPLrajiSiiLAxGKTOgAzePT0tILTztx=s96-c',
            email: 'zlava.mag@gmail.com',
        });

        await recordService.createVinylRecord({
            name: 'title',
            description: 'just description',
            price: 10,
            userId: user.user.id,
            image: undefined,
        });
        const record = await dataSource
            .getRepository(VinylRecordEntity)
            .findOneBy({ userId: user.user.id });

        const createdRevid = await reviewService.createReview({
            comment: 'Nice',
            score: 5,
            userId: user.user.id,
            vinylId: record!.id,
        });
        const updatedReview = await reviewService.updateReview(
            {
                comment: 'bad',
            },
            { ...user.user },
            createdRevid.id
        );

        assert.strictEqual(updatedReview.score, 5);
        assert.strictEqual(updatedReview.comment, 'bad');
    });

    await t.test('delete review', async () => {
        const user = await authService.login({
            googleId: '101915867723648322129',
            firstname: 'zlava',
            lastname: 'mag',
            avatar: 'https://lh3.googleusercontent.com/a/ACg8ocKzJVVK77QIxt6GnBCVxJPLrajiSiiLAxGKTOgAzePT0tILTztx=s96-c',
            email: 'zlava.mag@gmail.com',
        });

        await recordService.createVinylRecord({
            name: 'title',
            description: 'just description',
            price: 10,
            userId: user.user.id,
            image: undefined,
        });
        const record = await dataSource
            .getRepository(VinylRecordEntity)
            .findOneBy({ userId: user.user.id });

        const createdRevid = await reviewService.createReview({
            comment: 'Nice',
            score: 5,
            userId: user.user.id,
            vinylId: record!.id,
        });
        await reviewService.deleteReview(createdRevid.id);
        const review = await dataSource.getRepository(ReviewEntity).findOneBy({
            id: createdRevid.id,
        });
        assert.strictEqual(review, null);
    });
});
