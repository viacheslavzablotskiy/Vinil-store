import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VinylRecordEntity } from 'src/record/record.entity';
import { PurchaseController } from './purchase.controller';
import { PurchaseService } from './purchase.service';
import { AuthModule } from 'src/auth/auth.module';
import { UserEntity } from 'src/user/user.entity';
import { PurchaseEntity } from './purchase.entity';
import { StripeModule } from 'src/stripe/strip.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            PurchaseEntity,
            VinylRecordEntity,
            UserEntity,
        ]),
        AuthModule,
        StripeModule,
    ],
    controllers: [PurchaseController],
    providers: [PurchaseService],
    exports: [],
})
export class PurchaseModule {}
