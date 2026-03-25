import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { type Request } from 'express';
import { PurchaseEntity } from 'src/purchase/purchase.entity';
import { PaymentStatus } from 'src/shared/types/payment.type';
import Stripe from 'stripe';
import { Repository } from 'typeorm';

@Injectable()
export class StripeService {
    constructor(
        @Inject('STRIPE_CLIENT') private readonly stripe: Stripe,
        @InjectRepository(PurchaseEntity)
        private readonly repositoryPurchase: Repository<PurchaseEntity>,
        private readonly config: ConfigService
    ) {}

    async createPaymentIntent(amount: number, purchaseId: string) {
        return this.stripe.paymentIntents.create({
            amount: Math.round(amount * 100),
            currency: 'usd',
            metadata: { purchaseId: purchaseId },
        });
    }

    async handleWebHook(req: Request, signature: string): Promise<boolean> {
        let event: Stripe.Event;
        try {
            event = this.stripe.webhooks.constructEvent(
                req.body,
                signature,
                this.config.get<string>('STRIPE_WEBHOOK_SECRET', '')
            );
        } catch (error) {
            throw new BadRequestException('Invalid signature');
        }

        if (event.type === 'payment_intent.succeeded') {
            const intent = event.data.object as Stripe.PaymentIntent;
            const purchaseId = intent.metadata.purchaseId;
            await this.repositoryPurchase.update(
                { id: purchaseId },
                { status: PaymentStatus.PAID }
            );
        }

        return true;
    }
}
