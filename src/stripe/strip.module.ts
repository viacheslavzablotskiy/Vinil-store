import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';
import { CommonModule } from 'src/common/common.module';
import { PurchaseEntity } from 'src/purchase/purchase.entity';
import Stripe from 'stripe';
import { StripeService } from './strip.service';
import { StripeWebHookController } from './stripe.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([PurchaseEntity]),
        AuthModule,
        CommonModule,
    ],
    controllers: [StripeWebHookController],
    providers: [
        StripeService,
        {
            provide: 'STRIPE_CLIENT',
            inject: [ConfigService],
            useFactory: async (confg: ConfigService) => {
                return new Stripe(confg.get<string>('STRIPE_SECRET_KEY', ''), {
                    apiVersion: '2026-02-25.clover',
                });
            },
        },
    ],
    exports: ['STRIPE_CLIENT', StripeService],
})
export class StripeModule {}
