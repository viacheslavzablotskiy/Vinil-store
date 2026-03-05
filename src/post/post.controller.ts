import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';
import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
    ApiBody,
    ApiResponse,
    ApiParam,
    ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/auth.guard';
import { PostService } from './post.service';
import {
    CreatePostBodyDto,
    CreatePostResponseDto,
} from './validators/create.post.dto';
import {
    UpdatePostBodyDto,
    UpdatePostResponseDto,
} from './validators/update.post.dto';
import {
    GetAllPostsResponseDto,
    GetMyPostsResponseDto,
    GetPostByIdResponseDto,
    PostAllBodyDto,
} from './validators/get.post.dto';
import { type Request } from 'express';
import logger from 'src/shared/utils/logger';

@ApiTags('Post')
@UseGuards(AuthGuard)
@Controller('/v1/post')
export class PostController {
    constructor(private readonly postService: PostService) {}

    @ApiBearerAuth('auth-jwt')
    @ApiOperation({ summary: 'Create Post' })
    @ApiBody({ type: CreatePostBodyDto })
    @ApiResponse({
        type: CreatePostResponseDto,
        status: 201,
        description: 'Post was succesfully created',
    })
    @Post('')
    async createPost(
        @Body() regiserData: CreatePostBodyDto,
        @Req() req: Request
    ): Promise<CreatePostResponseDto> {
        const response = await this.postService.createPost({
            userId: req.user.id,
            ...regiserData,
        });
        logger.info(`Post '${response.title}' was successfully created`);
        return response;
    }

    @ApiBearerAuth('auth-jwt')
    @ApiOperation({
        summary: 'Update Post',
        description: 'Update already existed Post',
    })
    @ApiParam({ name: 'postId', type: Number, description: 'Post Id' })
    @ApiBody({ type: UpdatePostBodyDto })
    @ApiResponse({
        type: UpdatePostResponseDto,
        status: 200,
        description: 'Post was successfuly updated',
    })
    @Patch('/:postId')
    async updatePost(
        @Body() updateData: UpdatePostBodyDto,
        @Param('postId', new ParseIntPipe()) postId: number,
        @Req() req: Request
    ): Promise<UpdatePostResponseDto> {
        const response = await this.postService.updatePost({
            postId: postId,
            userId: req.user.id,
            ...updateData,
        });
        logger.info(`Post '${response.title}' was succesfully updated`);
        return response;
    }

    @ApiBearerAuth('auth-jwt')
    @ApiOperation({
        summary: 'delete Post',
        description: 'delete already existed post',
    })
    @ApiParam({ name: 'postId', type: Number, description: 'Post Id' })
    @ApiResponse({
        status: 200,
        description: 'Post was successfuly removed',
        type: GetPostByIdResponseDto,
    })
    @Delete('/:postId')
    async deletePost(
        @Param('postId', new ParseIntPipe()) postId: number,
        @Req() req: Request
    ): Promise<string> {
        await this.postService.deletePost(postId, req.user.id);
        logger.info(`Post '${postId}' was successfully deleted`);
        return 'Post was successfuly removed';
    }

    @ApiBearerAuth('auth-jwt')
    @ApiOperation({
        summary: 'Get posts',
        description: 'Get all post that this platform stores',
    })
    @ApiResponse({
        type: GetAllPostsResponseDto,
        status: 200,
        description: 'You was suuccessfully recieved all posts',
    })
    @Get('/all/posts')
    async getAllPosts(
        @Req() req: Request,
        @Query() parameters: PostAllBodyDto
    ): Promise<GetAllPostsResponseDto> {
        const response = this.postService.getAllPosts({
            ...parameters,
            userId: req.user.id,
        });
        logger.info('You successfully recieved all posts');
        return response;
    }

    @ApiBearerAuth('auth-jwt')
    @ApiOperation({ summary: 'Get Post', description: 'Get only my posts' })
    @ApiResponse({ type: GetMyPostsResponseDto })
    @Get('/me/posts')
    async getMyPosts(
        @Req() req: Request,
        @Query() parameters: PostAllBodyDto
    ): Promise<GetMyPostsResponseDto> {
        const response = await this.postService.getMyPosts({
            ...parameters,
            userId: req.user.id,
        });
        logger.info('You successfully recieved all my posts');
        return response;
    }
}
