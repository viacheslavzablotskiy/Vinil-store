import test from 'node:test';
import assert from 'assert';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserRole } from 'src/shared/types/request.user';
import sinon from 'sinon';
import { ConfigService } from '@nestjs/config';
import { StripeService } from 'src/stripe/strip.service';
import { PurchaseEntity } from 'src/purchase/purchase.entity';
import { BadRequestException } from '@nestjs/common';

test('Purchase Service', async (t) => {
    let stripeService: StripeService;

    const repositoryPurchaseMock = {
        update: sinon.stub(),
    };
    const configServiceMock = {
        get: sinon.stub(),
    };
    const stripeMock = {
        webhooks: {
            constructEvent: sinon.stub(),
        },
        paymentIntents: {
            create: sinon.stub(),
        },
    };
    const app = await Test.createTestingModule({
        providers: [
            StripeService,
            {
                provide: getRepositoryToken(PurchaseEntity),
                useValue: repositoryPurchaseMock,
            },
            {
                provide: ConfigService,
                useValue: configServiceMock,
            },
            {
                provide: 'STRIPE_CLIENT',
                useValue: stripeMock,
            },
        ],
    }).compile();

    t.afterEach(() => {
        sinon.restore();
    });

    stripeService = app.get(StripeService);

    await t.test('createPaymentIntent method', async () => {
        const intent = { id: 'pi_123', client_secret: 'secret_123' };
        stripeMock.paymentIntents.create.resolves(intent);

        const result = await stripeService.createPaymentIntent(10, '1');

        assert.deepStrictEqual(result, intent);
        sinon.assert.calledWith(stripeMock.paymentIntents.create, {
            amount: 1000,
            currency: 'usd',
            metadata: { purchaseId: '1' },
        });
    });

    await t.test('handle webhook', async (t) => {
        await t.test('handleWebHook: correct flow', async () => {
            const fakeIntent = {
                id: 'pi_123',
                client_secret: 'secret_123',
                metadata: { purchaseId: '1' },
            };

            const fakeEvent = {
                type: 'payment_intent.succeeded',
                data: { object: fakeIntent },
            };

            stripeMock.webhooks.constructEvent.returns(fakeEvent);
            configServiceMock.get.returns('webhook-secret');

            const result = await stripeService.handleWebHook(
                { body: {} } as any,
                'signature'
            );

            assert.strictEqual(result, true);
            sinon.assert.calledWith(
                repositoryPurchaseMock.update,
                { id: '1' },
                { status: 'PAID' }
            );
        });

        await t.test('handleWebHook: throws on invalid signature', async () => {
            stripeMock.webhooks.constructEvent.throws(
                new BadRequestException('Invalid signature')
            );
            configServiceMock.get.returns('webhook-secret');

            const req: any = { body: {} };

            await assert.rejects(
                async () =>
                    await stripeService.handleWebHook(req, 'bad-signature'),
                new BadRequestException('Invalid signature')
            );
        });
    });
});
