import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { ReviewEntity } from './review.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { GetQueryReview } from './validators/get.review.dto';
import { CreateReviewDto } from './validators/create.review.dto';
import { UpdateReviewDto } from './validators/update.review.dto';
import { InnerTokenData } from 'src/shared/types/request.user';

@Injectable()
export class ReviewService {
    constructor(
        @InjectRepository(ReviewEntity)
        private readonly repositoryReview: Repository<ReviewEntity>
    ) {}

    async getReviews(
        data: GetQueryReview & { vinylId: string }
    ): Promise<ReviewEntity[]> {
        const offset = (data.page - 1) * data.limit;
        const reviews = await this.repositoryReview.find({
            where: {
                vinylId: data.vinylId,
            },
            take: data.limit,
            skip: offset,
        });
        return reviews;
    }

    async createReview(
        data: CreateReviewDto & { userId: string; vinylId: string }
    ): Promise<ReviewEntity> {
        const newReview = this.repositoryReview.create({
            ...data,
        });
        const response = await this.repositoryReview.save(newReview);
        return response;
    }

    async deleteReview(reviewId: string): Promise<void> {
        await this.repositoryReview.delete({
            id: reviewId,
        });
    }

    async updateReview(
        data: UpdateReviewDto,
        currentUser: InnerTokenData,
        vinylId: string
    ): Promise<ReviewEntity> {
        const currentReview = await this.repositoryReview.findOneBy({
            id: vinylId,
        });
        if (!currentReview) {
            throw new NotFoundException(
                `Tere is not review with this id: '${vinylId}'`
            );
        }
        if (
            currentReview.userId !== currentUser.id &&
            currentUser.role === 'USER'
        ) {
            throw new BadRequestException('You cant update not your review');
        }
        if (data.comment !== undefined) currentReview.comment = data.comment;
        if (data.score !== undefined) currentReview.score = data.score;
        return await this.repositoryReview.save(currentReview);
    }
}
