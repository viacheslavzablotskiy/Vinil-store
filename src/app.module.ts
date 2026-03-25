import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { RecordModule } from './record/record.module';
import { ReviewModule } from './review/review.module';
import { PurchaseModule } from './purchase/purchase.module';
import { CommonModule } from './common/common.module';
import { StripeModule } from './stripe/strip.module';
import { LogsModule } from './logs/logs.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        CommonModule,
        DatabaseModule,
        AuthModule,
        UserModule,
        RecordModule,
        ReviewModule,
        PurchaseModule,
        StripeModule,
        LogsModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {}
