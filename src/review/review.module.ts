import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonModule } from 'src/common/common.module';
import { VinylRecordEntity } from 'src/record/record.entity';
import { UserEntity } from 'src/user/user.entity';
import { ReviewService } from './review.service';
import { ReviewController } from './review.controller';
import { ReviewEntity } from './review.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([ReviewEntity, VinylRecordEntity, UserEntity]),
        CommonModule,
        AuthModule,
    ],
    controllers: [ReviewController],
    providers: [ReviewService],
    exports: [],
})
export class ReviewModule {}
