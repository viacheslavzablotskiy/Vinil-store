import test from 'node:test';
import assert from 'assert';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserRole } from 'src/shared/types/request.user';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PurchaseService } from '../purchase.service';
import { PurchaseEntity } from '../purchase.entity';
import sinon from 'sinon';
import { UserEntity } from 'src/user/user.entity';
import { VinylRecordEntity } from 'src/record/record.entity';
import { StripeModule } from 'src/stripe/strip.module';
import { ConfigService } from '@nestjs/config';
import myEmitter from 'src/shared/utils/email.notification';
import { StripeService } from 'src/stripe/strip.service';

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

test('Purchase Service', async (t) => {
    let purchaseService: PurchaseService;

    const repositoryRecordMock = {
        findOneBy: sinon.stub(),
    };
    const repositoryUserMock = {
        findOne: sinon.stub(),
    };
    const repositoryPurchaseMock = {
        create: sinon.stub(),
        save: sinon.stub(),
    };
    const configServiceMock = {
        get: sinon.stub(),
    };
    const stripServiceMock = {
        createPaymentIntent: sinon.stub(),
    };
    const app = await Test.createTestingModule({
        providers: [
            PurchaseService,
            {
                provide: getRepositoryToken(PurchaseEntity),
                useValue: repositoryPurchaseMock,
            },
            {
                provide: getRepositoryToken(UserEntity),
                useValue: repositoryUserMock,
            },
            {
                provide: getRepositoryToken(VinylRecordEntity),
                useValue: repositoryRecordMock,
            },
            {
                provide: StripeService,
                useValue: stripServiceMock,
            },
            {
                provide: ConfigService,
                useValue: configServiceMock,
            },
        ],
    }).compile();

    t.afterEach(() => {
        sinon.restore();
    });

    purchaseService = app.get(PurchaseService);

    await t.test('create purchase', async (t) => {
        await t.test('createPurchase: success', async () => {
            const testRecord = { id: '1', price: 10 };
            sinon.stub(myEmitter, 'emit').returns(true);
            repositoryUserMock.findOne.resolves(testUser);
            repositoryRecordMock.findOneBy.resolves(testRecord);

            const newPurchase = {
                id: '1',
                userId: testUser.id,
                vinylId: testRecord.id,
                quantity: 2,
                totalPrice: 20,
                status: 'PENDING',
            };

            repositoryPurchaseMock.create.returns(newPurchase);
            repositoryPurchaseMock.save.onFirstCall().resolves(newPurchase);

            const intent = { id: 'pi_123', client_secret: 'secret_123' };
            stripServiceMock.createPaymentIntent.resolves(intent);

            repositoryPurchaseMock.save.onSecondCall().resolves({
                ...newPurchase,
                stripePaymentIntentId: intent.id,
            });

            configServiceMock.get.returns('EMAIL_CHANNEL');

            const result = await purchaseService.createPurchase(testUser.id, {
                vinylId: testRecord.id,
                quantity: 2,
            });

            assert.deepStrictEqual(result, { clientSecret: 'secret_123' });

            sinon.assert.calledWith(
                stripServiceMock.createPaymentIntent,
                20,
                '1'
            );
        });

        await t.test('createPurchase: user not found', async () => {
            repositoryUserMock.findOne.resolves(null);

            await assert.rejects(
                async () =>
                    await purchaseService.createPurchase('1', {
                        vinylId: '1',
                        quantity: 1,
                    })
            );
        });

        await t.test('createPurchase: vinyl not found', async () => {
            repositoryUserMock.findOne.resolves(testUser);
            repositoryRecordMock.findOneBy.resolves(null);

            await assert.rejects(() =>
                purchaseService.createPurchase('u1', {
                    vinylId: '1',
                    quantity: 1,
                })
            );
        });
    });
});
