import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './user.entity';
import { VinylRecordEntity } from 'src/record/record.entity';
import { ReviewEntity } from 'src/review/review.entity';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { CommonModule } from 'src/common/common.module';
import { AuthModule } from 'src/auth/auth.module';
import { PurchaseEntity } from 'src/purchase/purchase.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            UserEntity,
            VinylRecordEntity,
            ReviewEntity,
            PurchaseEntity,
        ]),
        CommonModule,
        AuthModule,
    ],
    controllers: [UserController],
    providers: [UserService],
    exports: [],
})
export class UserModule {}
