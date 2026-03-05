import {
    Controller,
    Delete,
    Param,
    Post,
    UseGuards,
    Req,
    ParseIntPipe,
} from '@nestjs/common';
import {
    ApiOperation,
    ApiParam,
    ApiResponse,
    ApiTags,
    ApiBearerAuth,
} from '@nestjs/swagger';
import { type Request } from 'express';
import { AuthGuard } from 'src/auth/auth.guard';
import { LikeService } from './like.service';
import logger from 'src/shared/utils/logger';

@ApiTags('Like')
@UseGuards(AuthGuard)
@Controller('/v1/post/')
export class LikeController {
    constructor(private readonly likeService: LikeService) {}

    @ApiOperation({
        summary: 'Create Like',
        description: 'Add like to the existed post',
    })
    @ApiBearerAuth('auth-jwt')
    @ApiResponse({
        status: 201,
        description: 'You successfuly add like to the post',
    })
    @ApiParam({ name: 'postId', type: Number, description: 'Post Id' })
    @Post('/:postId/like')
    async createLike(
        @Param('postId', new ParseIntPipe()) postId: number,
        @Req() req: Request
    ): Promise<string> {
        await this.likeService.createLike(req.user.id, postId);
        logger.info(`You successfuly add like to the '${postId}'`);
        return `You successfuly add like to the '${postId}'`;
    }

    @ApiOperation({
        summary: 'Create Like',
        description: 'Add like to the existed post',
    })
    @ApiParam({ name: 'postId', type: Number, description: 'Post Id' })
    @ApiBearerAuth('auth-jwt')
    @ApiResponse({
        status: 200,
        description: 'You successfuly remove like from the post',
    })
    @Delete('/:postId/like')
    async deleteLike(
        @Param('postId', new ParseIntPipe()) postId: number,
        @Req() req: Request
    ): Promise<string> {
        await this.likeService.deleteLike(req.user.id, postId);
        logger.info(`You successfuly remove like from '${postId}' post`);
        return `You successfuly remove like`;
    }
}
