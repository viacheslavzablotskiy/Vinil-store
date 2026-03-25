import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiBody,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { RolesGuards } from 'src/common/common.guard';
import { ReviewService } from './review.service';
import { GetQueryReview } from './validators/get.review.dto';
import { Roles } from 'src/common/common.decorator';
import { ReviewEntity } from './review.entity';
import {
    CreateReviewDto,
    ResponseReviewDto,
} from './validators/create.review.dto';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { type Request } from 'express';
import { InnerTokenData } from 'src/shared/types/request.user';
import logger from 'src/shared/utils/logger';
import { UpdateReviewDto } from './validators/update.review.dto';

@ApiTags('Review')
@Controller('review')
export class ReviewController {
    constructor(private readonly reviewService: ReviewService) {}

    @ApiOperation({ summary: 'Get reviews' })
    @ApiParam({
        name: 'vinylId',
        type: String,
        description: 'id of the record',
    })
    @ApiQuery({ type: GetQueryReview, description: 'pagination properties' })
    @ApiResponse({
        status: 200,
        isArray: true,
        type: ResponseReviewDto,
        description: 'You succefully recieved all reviews',
    })
    @Get(':vinylId')
    async getReviews(
        @Query() dto: GetQueryReview,
        @Param('vinylId') vinylId: string
    ): Promise<ReviewEntity[]> {
        const respones = await this.reviewService.getReviews({
            ...dto,
            vinylId,
        });
        logger.info('You succefully recieved all reviews');
        return respones;
    }

    @ApiOperation({
        summary: 'Create review',
        description: 'create new review',
    })
    @ApiBody({ type: CreateReviewDto })
    @ApiResponse({
        status: 200,
        description: 'you successfully created review',
        type: ResponseReviewDto,
    })
    @UseGuards(JwtAuthGuard, RolesGuards)
    @ApiBearerAuth('auth-jwt')
    @Roles(['USER', 'ADMIN'])
    @Post(':vinylId')
    async createReview(
        @Param('vinylId') vinylId: string,
        @Body() dto: CreateReviewDto,
        @Req() req: Request
    ): Promise<ReviewEntity> {
        const { id } = req.user as InnerTokenData;
        const response = await this.reviewService.createReview({
            ...dto,
            userId: id,
            vinylId,
        });
        logger.info('you successfully created review');
        return response;
    }

    @ApiOperation({ summary: 'update review', description: 'update review' })
    @ApiBody({ type: UpdateReviewDto })
    @ApiResponse({
        status: 200,
        type: ResponseReviewDto,
        description: 'you successfully updated',
    })
    @ApiBearerAuth('auth-jwt')
    @UseGuards(JwtAuthGuard, RolesGuards)
    @Roles(['USER', 'ADMIN'])
    @Patch(':vinylId')
    async updateReview(
        @Param('vinylId') vinylId: string,
        @Req() req: Request,
        @Body() dto: UpdateReviewDto
    ): Promise<ReviewEntity> {
        const respones = await this.reviewService.updateReview(
            dto,
            req.user as InnerTokenData,
            vinylId
        );
        logger.info('you successfully updated');
        return respones;
    }

    @ApiOperation({ summary: 'delete review', description: 'delete review' })
    @ApiResponse({
        status: 200,
        description: 'You successfully deleted review',
    })
    @UseGuards(JwtAuthGuard, RolesGuards)
    @Roles(['ADMIN'])
    @ApiBearerAuth('auth-jwt')
    @Delete(':reviewId')
    async deleteReview(@Param('reviewId') reviewId: string): Promise<void> {
        await this.reviewService.deleteReview(reviewId);
        logger.info('You successfully deleted review');
    }
}
