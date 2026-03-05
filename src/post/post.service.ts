import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import {
    CreatePostBodyDto,
    CreatePostResponseDto,
} from './validators/create.post.dto';
import {
    UpdatePostBodyDto,
    UpdatePostResponseDto,
} from './validators/update.post.dto';
import { User } from 'src/shared/types/user.types';
import {
    GetAllPostsResponseDto,
    GetMyPostsResponseDto,
    getPostQuery,
    PostBodyDto,
    TimeFilterEnum,
} from './validators/get.post.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { PostEntity } from './post.entity';
import {
    Between,
    MoreThanOrEqual,
    LessThanOrEqual,
    LessThan,
    Like,
    MoreThan,
    Repository,
} from 'typeorm';
import { UserEntity } from 'src/user/user.entity';
import { LikeEntity } from 'src/like/like.entity';

@Injectable()
export class PostService {
    constructor(
        @InjectRepository(PostEntity)
        private readonly repositoryPost: Repository<PostEntity>,
        @InjectRepository(UserEntity)
        private readonly repositoryUser: Repository<UserEntity>,
        @InjectRepository(LikeEntity)
        private readonly repositoryLike: Repository<LikeEntity>
    ) {}

    private async isLikedPost(
        posts: PostEntity[],
        userId: string
    ): Promise<GetAllPostsResponseDto> {
        const likesOfUser = await this.repositoryLike.findBy({
            user: { id: userId },
        });
        const likedPostsByUser = new Set(
            likesOfUser.map((like) => like.postId)
        );
        const users = await this.repositoryUser.find();
        const usersNames = new Map<string, User>(
            users.map((user) => [user.id, user])
        );

        const resultsPosts = posts.map((currentPost) => {
            const resultPost: PostBodyDto = {
                title: currentPost.title,
                description: currentPost.description,
                createdAt: currentPost.createdAt,
                authorName:
                    usersNames.get(currentPost.userId)?.firstname || 'Unknown',
                isLiked: likedPostsByUser.has(currentPost.id),
                likeCount: currentPost.likeCount,
            };
            return resultPost;
        });
        return { posts: resultsPosts };
    }

    getOrderBy(sortColumn: string, sortOrder: 'ASC' | 'DESC') {
        const data = { [sortColumn]: sortOrder };
        return data;
    }

    getWhere(data: getPostQuery) {
        const where: any = {};

        if (data.minLikes !== undefined && data.maxLikes !== undefined) {
            where.likeCount = Between(data.minLikes, data.maxLikes);
        } else if (data.maxLikes !== undefined) {
            where.likeCount = LessThan(data.maxLikes);
        } else if (data.minLikes !== undefined) {
            where.likeCount = MoreThan(data.minLikes);
        }

        if (data.titleName) {
            where.title = Like(`%${data.titleName}%`);
        }
        if (data.startDate && data.endDate) {
            where.createdAt = Between(
                new Date(data.startDate),
                new Date(data.endDate)
            );
        } else if (data.startDate) {
            where.createdAt = MoreThanOrEqual(new Date(data.startDate));
        } else if (data.endDate) {
            where.createdAt = LessThanOrEqual(new Date(data.endDate));
        }

        return where;
    }

    async createPost(
        data: CreatePostBodyDto & { userId: string }
    ): Promise<CreatePostResponseDto> {
        const { userId, ...otherData } = data;
        const currentUser = await this.repositoryUser.findOneBy({
            id: userId,
        });

        if (!currentUser)
            throw new NotFoundException(
                `User with this id '${data.userId}' does not exist`
            );
        const newPost = this.repositoryPost.create({
            ...otherData,
            user: { id: userId },
            likeCount: 0,
        });
        await this.repositoryPost.save(newPost);
        return {
            title: newPost.title,
            description: newPost.description,
            likeCount: newPost.likeCount,
            createdAt: newPost.createdAt,
            authorName: currentUser.firstname,
            isLiked: false,
        };
    }

    async updatePost(
        data: UpdatePostBodyDto & { userId: string; postId: string }
    ): Promise<UpdatePostResponseDto> {
        const { userId, postId, ...otherData } = data;
        const currentUser = await this.repositoryUser.findOneBy({
            id: userId,
        });

        if (!currentUser) {
            throw new NotFoundException(
                `User with id '${data.userId}' does not exist`
            );
        }
        const currentPost = await this.repositoryPost.preload({
            id: postId,
            ...otherData,
        });

        if (!currentPost || currentPost.userId !== userId) {
            throw new BadRequestException(
                'You are not author of this post or daata is not valid'
            );
        }
        const isLiked = await this.repositoryLike.findOne({
            where: { post: { id: postId }, user: { id: userId } },
        });

        await this.repositoryPost.save(currentPost);

        return {
            title: currentPost.title,
            description: currentPost.description,
            authorName: currentUser.firstname,
            createdAt: currentPost.createdAt,
            isLiked: isLiked ? true : false,
            likeCount: currentPost.likeCount,
        };
    }

    async deletePost(postId: string, userId: string): Promise<void> {
        const deletePost = await this.repositoryPost.delete({
            id: postId,
            user: { id: userId },
        });

        if (deletePost.affected === 0) {
            throw new BadRequestException(
                `Post with id '${postId}' does not exist`
            );
        }
    }

    async getPostById(postId: string, userId: string): Promise<PostBodyDto> {
        const currentPost = await this.repositoryPost.findOneBy({
            id: postId,
        });
        if (!currentPost) {
            throw new NotFoundException(
                `Post with id '${postId}' does not exist`
            );
        }
        const currentUser = await this.repositoryUser.findOneBy({
            id: userId,
        });

        if (!currentUser) {
            throw new NotFoundException(
                `User with id '${userId}' does not exist`
            );
        }

        const isLiked = await this.repositoryLike.findOne({
            where: { post: { id: postId }, user: { id: userId } },
        });

        return {
            title: currentPost.title,
            description: currentPost.description,
            authorName: currentUser.firstname,
            createdAt: currentPost.createdAt,
            isLiked: isLiked ? true : false,
            likeCount: currentPost.likeCount,
        };
    }

    async getAllPosts(
        data: getPostQuery & { userId: string }
    ): Promise<GetAllPostsResponseDto> {
        const offset = (data.page - 1) * data.limit;
        const order = this.getOrderBy(
            data.sortColumn ?? 'createdAt',
            data.sortOrder ?? 'DESC'
        );
        const whereData = this.getWhere(data);
        const posts = await this.repositoryPost.find({
            where: whereData,
            skip: offset,
            take: data.limit,
            order: order,
        });
        console.log(posts);

        return this.isLikedPost(posts, data.userId);
    }

    async getMyPosts(
        data: getPostQuery & { userId: string }
    ): Promise<GetMyPostsResponseDto> {
        const offset = (data.page - 1) * data.limit;
        const order = this.getOrderBy(
            data.sortColumn ?? 'createdAt',
            data.sortOrder ?? 'DESC'
        );
        const whereData = this.getWhere(data);
        const posts = await this.repositoryPost.find({
            where: { user: { id: data.userId }, ...whereData },
            skip: offset,
            take: data.limit,
            order: order,
        });
        return this.isLikedPost(posts, data.userId);
    }
}
