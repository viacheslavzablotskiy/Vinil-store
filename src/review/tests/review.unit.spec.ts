import test from 'node:test';
import assert from 'assert';
import { ReviewService } from '../review.service';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ReviewEntity } from '../review.entity';
import sinon from 'sinon';
import { UserRole } from 'src/shared/types/request.user';

test('Review service', async (t) => {
    let reviewService: ReviewService;

    const repositoryReviewMock = {
        find: sinon.stub(),
        create: sinon.stub(),
        save: sinon.stub(),
        delete: sinon.stub(),
        findOneBy: sinon.stub(),
    };

    const app = await Test.createTestingModule({
        providers: [
            ReviewService,
            {
                provide: getRepositoryToken(ReviewEntity),
                useValue: repositoryReviewMock,
            },
        ],
    }).compile();

    reviewService = app.get(ReviewService);

    t.afterEach(() => {
        sinon.restore();
    });

    await t.test('getReviews', async () => {
        repositoryReviewMock.find.resolves([{ id: 1 }, { id: 2 }]);

        const result = await reviewService.getReviews({
            vinylId: '1',
            page: 1,
            limit: 10,
        });

        sinon.assert.calledWith(repositoryReviewMock.find, {
            where: { vinylId: '1' },
            take: 10,
            skip: 0,
        });

        assert.deepStrictEqual(result, [{ id: 1 }, { id: 2 }]);
    });

    await t.test('createReview', async () => {
        const dto = {
            userId: '1',
            vinylId: '1',
            comment: 'Nice',
            score: 5,
        };

        repositoryReviewMock.create.returns({ ...dto, id: '1' });
        repositoryReviewMock.save.resolves({ ...dto, id: '1' });

        const result = await reviewService.createReview(dto as any);

        sinon.assert.calledWith(repositoryReviewMock.create, dto);
        sinon.assert.calledWith(repositoryReviewMock.save, { ...dto, id: '1' });

        assert.deepStrictEqual(result, { ...dto, id: '1' });
    });

    await t.test('deleteReview', async () => {
        repositoryReviewMock.delete.resolves({});

        await reviewService.deleteReview('1');

        sinon.assert.calledWith(repositoryReviewMock.delete, { id: '1' });
    });

    await t.test('update review', async (t) => {
        await t.test('updateReview', async () => {
            const review = {
                id: '1',
                vinylId: '1',
                userId: '1',
                comment: '+/-',
                score: 3,
            };

            repositoryReviewMock.findOneBy.resolves(review);
            repositoryReviewMock.save.resolves({
                ...review,
                comment: 'updated',
                score: 4,
            });

            const result = await reviewService.updateReview(
                { comment: 'updated', score: 4 },
                { id: '1', role: UserRole.ADMIN, email: 'zlava.mag@gmail.com' },
                '1'
            );

            assert.deepStrictEqual(result, {
                id: '1',
                vinylId: '1',
                userId: '1',
                comment: 'updated',
                score: 4,
            });
        });

        await t.test('updateReview: throw if review not found', async () => {
            repositoryReviewMock.findOneBy.resolves(null);

            await assert.rejects(
                async () =>
                    await reviewService.updateReview(
                        { comment: 'new' },
                        {
                            id: '1',
                            role: UserRole.ADMIN,
                            email: 'zlava.mag@gmail.com',
                        },
                        '1'
                    )
            );
        });

        await t.test('updateReview: throw if not owner', async () => {
            repositoryReviewMock.findOneBy.resolves({
                id: '1',
                userId: 'owner',
                comment: 'old',
                score: 3,
            });

            await assert.rejects(() =>
                reviewService.updateReview(
                    { comment: 'new' },
                    {
                        id: '2',
                        role: UserRole.USER,
                        email: 'zlava.mag@gmail.com',
                    },
                    '1'
                )
            );
        });
    });
});
