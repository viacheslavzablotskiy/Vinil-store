import test from 'node:test';
import assert from 'assert';
import { VinylRecordService } from '../record.service';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { VinylRecordEntity } from '../record.entity';
import { UserEntity } from 'src/user/user.entity';
import { DataSource } from 'typeorm';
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

test('Record Service', async (t) => {
    let recordService: VinylRecordService;

    const repositoryRecordMock = {
        create: sinon.stub(),
        save: sinon.stub(),
        preload: sinon.stub(),
        delete: sinon.stub(),
    };
    const repositoryUserMock = {
        findOne: sinon.stub(),
        findOneBy: sinon.stub(),
    };
    const dataSourceMock = {
        query: sinon.stub(),
    };
    const s3ServiceMock = {
        getSignUrl: sinon.stub(),
        uploadFile: sinon.stub(),
    };

    const app = await Test.createTestingModule({
        providers: [
            VinylRecordService,
            {
                provide: getRepositoryToken(VinylRecordEntity),
                useValue: repositoryRecordMock,
            },
            {
                provide: getRepositoryToken(UserEntity),
                useValue: repositoryUserMock,
            },
            {
                provide: DataSource,
                useValue: dataSourceMock,
            },
            {
                provide: S3Service,
                useValue: s3ServiceMock,
            },
        ],
    }).compile();

    t.afterEach(() => {
        sinon.restore();
    });

    recordService = app.get(VinylRecordService);

    await t.test(
        'getVinylRecords: returns mapped records with signed URLs',
        async () => {
            dataSourceMock.query.resolves([
                {
                    price: 10,
                    name: 'Record',
                    description: 'just record',
                    image: 'image-key',
                    recordAuthorName: 'zlava',
                    comment: 'Nice',
                    score: 5,
                    reviewAuthorName: 'vlad',
                    avgScore: 4.5,
                },
            ]);

            s3ServiceMock.getSignUrl = sinon.stub().resolves('signed-url');

            const result = await recordService.getVinylRecords({
                page: 1,
                limit: 10,
                sortColumn: 'price',
                sortOrder: 'ASC',
            });

            assert.strictEqual(result.length, 1);
            assert.strictEqual(result[0].image, 'signed-url');
        }
    );

    await t.test('get Record By Id', async (t) => {
        await t.test(
            'getRecrodById: returns record with signed image',
            async () => {
                dataSourceMock.query.resolves([
                    {
                        price: 10,
                        name: 'Record',
                        description: 'just record',
                        image: 'image-key',
                        recordAuthorName: 'zlava',
                        comment: 'Nice',
                        score: 5,
                        reviewAuthorName: 'vlad',
                        avgScore: 4.5,
                    },
                ]);

                s3ServiceMock.getSignUrl.resolves('signed-url');

                const result = await recordService.getRecrodById('123');

                assert.strictEqual(result.image, 'signed-url');
            }
        );

        await t.test('getRecordById: return null', async () => {
            dataSourceMock.query.resolves(null);

            await assert.rejects(async () => {
                (await recordService.getRecrodById('1'),
                    new NotFoundException(`User with id '1' does not exist`));
            });
        });
    });

    await t.test('create vinyl record', async (t) => {
        await t.test('createVinylRecord: success', async () => {
            repositoryUserMock.findOne.resolves(testUser);

            s3ServiceMock.uploadFile.resolves('vinyl-key');

            const created = {
                id: '1',
                name: 'Music',
                description: 'just music',
                price: 10,
                image: 'vinyl-key',
            };

            repositoryRecordMock.create.returns(created);
            repositoryRecordMock.save.resolves(created);

            const result = await recordService.createVinylRecord({
                userId: testUser.id,
                image: { originalname: 'photo.jpg' } as any,
                name: 'Music',
                description: 'just music',
                price: 10,
            });

            assert.deepStrictEqual(result, {
                authorName: testUser.firstname,
                name: 'Music',
                description: 'just music',
                price: 10,
                image: 'vinyl-key',
            });
        });

        await t.test('createVinylRecord: user not found', async () => {
            repositoryUserMock.findOne = sinon.stub().resolves(null);

            await assert.rejects(
                async () =>
                    await recordService.createVinylRecord({
                        userId: testUser.id,
                        image: { originalname: 'photo.jpg' } as any,
                        name: 'Music',
                        description: 'just music',
                        price: 10,
                    }),
                new NotFoundException(
                    `User with this id '${testUser.id}' does not exist`
                )
            );
        });
    });

    await t.test('update vinyl record', async (t) => {
        await t.test('updateVinylRecord: success', async () => {
            repositoryUserMock.findOneBy.resolves(testUser);

            s3ServiceMock.uploadFile.resolves('uploaded-key');

            const vinyl = {
                id: '1',
                name: '+/-',
                price: 10,
                description: 'Old desc',
                image: 'previous-key',
            };

            repositoryRecordMock.preload.resolves({
                ...vinyl,
                name: 'new name',
                price: 20,
                description: 'new description',
                image: 'uploaded-key',
            });

            repositoryRecordMock.save.resolves();

            const result = await recordService.updateVinylRecord({
                userId: testUser.id,
                vinylRecordId: '1',
                name: 'new name',
                price: 20,
                description: 'new description',
                image: { originalname: 'photo.jpg' } as any,
            });

            assert.deepStrictEqual(result, {
                authorName: testUser.firstname,
                name: 'new name',
                price: 20,
                description: 'new description',
                image: 'uploaded-key',
            });
        });

        await t.test('updateVinylRecord: user not found', async () => {
            repositoryUserMock.findOneBy = sinon.stub().resolves(null);

            await assert.rejects(
                () =>
                    recordService.updateVinylRecord({
                        userId: testUser.id,
                        vinylRecordId: '1',
                        name: 'new name',
                    }),
                new NotFoundException(`User with id '1' does not exist`)
            );
        });

        await t.test('updateVinylRecord: preload returns null', async () => {
            repositoryUserMock.findOneBy.resolves(testUser);
            repositoryRecordMock.preload.resolves(null);

            await assert.rejects(
                async () =>
                    await recordService.updateVinylRecord({
                        userId: testUser.id,
                        vinylRecordId: '1',
                        name: 'new name',
                    }),
                new BadRequestException('Input data is not valid')
            );
        });
    });

    await t.test('delete record', async (t) => {
        await t.test('deleteVinylRecord: corect flow', async () => {
            repositoryRecordMock.delete.resolves({ affected: 1 });

            await recordService.deleteVinylRecord('1');

            sinon.assert.calledWith(repositoryRecordMock.delete, { id: '1' });
        });

        await t.test('deleteVinylRecord: record not found', async () => {
            repositoryRecordMock.delete.resolves({ affected: 0 });

            await assert.rejects(
                async () => recordService.deleteVinylRecord('1'),
                new BadRequestException(`Record with id '1' does not exist`)
            );
        });
    });
});
