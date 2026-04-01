import test from 'node:test';
import assert from 'node:assert';
import { UserService } from '../user.service';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserEntity } from '../user.entity';
import { PurchaseEntity } from 'src/purchase/purchase.entity';
import { ReviewEntity } from 'src/review/review.entity';
import { S3Service } from 'src/common/s3.service';
import sinon from 'sinon';
import { UserRole } from 'src/shared/types/request.user';
import { BadRequestException, NotFoundException } from '@nestjs/common';

const testUser = {
    id: '1',
    firstname: 'zlava',
    lastname: 'vlad',
    birthday: new Date('02-03-2002'),
    email: 'zlava.mag@gmail.com',
    googleId: '123',
    avatar: 'avatarKey',
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
};

test('User service', async (t) => {
    let userService: UserService;

    const repositoryUserMock = {
        findOneBy: sinon.stub(),
        preload: sinon.stub(),
        delete: sinon.stub(),
        save: sinon.stub(),
    };
    const repositoryPurchaseMock = {
        findBy: sinon.stub(),
    };
    const repositoryReviewMock = {
        findBy: sinon.stub(),
    };
    const s3ServiceMock = {
        getSignUrl: sinon.stub(),
        uploadFile: sinon.stub(),
    };

    const app = await Test.createTestingModule({
        providers: [
            UserService,
            {
                provide: getRepositoryToken(UserEntity),
                useValue: repositoryUserMock,
            },
            {
                provide: getRepositoryToken(PurchaseEntity),
                useValue: repositoryPurchaseMock,
            },
            {
                provide: getRepositoryToken(ReviewEntity),
                useValue: repositoryReviewMock,
            },
            {
                provide: S3Service,
                useValue: s3ServiceMock,
            },
        ],
    }).compile();

    userService = app.get(UserService);

    t.afterEach(() => {
        sinon.restore();
    });

    await t.test('userByid method', async (t) => {
        await t.test('getUserById: correct flow', async () => {
            repositoryUserMock.findOneBy.resolves(testUser);

            repositoryReviewMock.findBy.resolves([
                { id: 1, userId: testUser.id },
            ]);
            repositoryPurchaseMock.findBy.resolves([
                { id: 2, userId: testUser.id },
            ]);

            s3ServiceMock.getSignUrl.resolves('signed-avatar-url');

            const result = await userService.getUserById('1');

            assert.deepStrictEqual(result, {
                firstname: testUser.firstname,
                lastname: testUser.lastname,
                avatar: 'signed-avatar-url',
                birthday: testUser.birthday,
                reviews: [{ id: 1, userId: testUser.id }],
                purchases: [{ id: 2, userId: testUser.id }],
            });
        });

        await t.test('getUserById: user not found', async () => {
            repositoryUserMock.findOneBy.resolves(null);

            assert.rejects(
                async () => await userService.getUserById('1'),
                new NotFoundException(`User with this id '1' does not exist`)
            );
        });
    });

    await t.test('update user method', async (t) => {
        await t.test('updateUser: update with image', async () => {
            const data = {
                userId: testUser.id,
                firstname: 'new name',
                image: { originalname: 'photo.jpg' },
            };

            s3ServiceMock.uploadFile.resolves('avatar-key');
            s3ServiceMock.getSignUrl.resolves('signed-url');

            repositoryUserMock.preload.resolves({
                id: testUser.id,
                firstname: 'new name',
                avatar: 'avatar-key',
                birthday: '2000-01-01',
            });

            repositoryUserMock.save.resolves(null);

            const result = await userService.updateUser(data as any, testUser);

            assert.deepStrictEqual(result, {
                id: testUser.id,
                firstname: 'new name',
                avatar: 'signed-url',
                birthday: '2000-01-01',
            });
        });

        await t.test(
            'updateUser: if user want to update foregin profile',
            async () => {
                const data = {
                    userId: testUser.id,
                    firstname: 'new name',
                    image: { originalname: 'photo.jpg' },
                };

                const currentUser = {
                    id: '2',
                    email: 'igor.mag@gmail.com',
                    role: UserRole.USER,
                };

                await assert.rejects(
                    async () =>
                        await userService.updateUser(data as any, currentUser),
                    new BadRequestException('You cant update another profile')
                );
            }
        );

        await t.test('update User: invalid data', async () => {
            const data = {
                userId: testUser.id,
                firstname: 'new name',
                image: { originalname: 'photo.jpg' },
            };

            s3ServiceMock.uploadFile.resolves('avatar-key');

            repositoryUserMock.preload.resolves(null);

            await assert.rejects(
                async () => await userService.updateUser(data as any, testUser),
                new BadRequestException('Data is not valid')
            );
        });
    });

    await t.test('delete user method', async (t) => {
        await t.test('delete user: correct flow', async () => {
            repositoryUserMock.delete.resolves({});

            await userService.deleteUser('1', testUser);

            sinon.assert.calledWith(repositoryUserMock.delete, { id: '1' });
        });

        await t.test('delete user: user is not author', async () => {
            await assert.rejects(async () => {
                (await userService.deleteUser('2', testUser),
                    new BadRequestException('You cant delete another profile'));
            });
        });
    });
});
