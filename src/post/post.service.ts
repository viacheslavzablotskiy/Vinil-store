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
    PostAllBodyDto,
    PostBodyDto,
    PostSortEnum,
    TimeFilterEnum,
} from './validators/get.post.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { PostEntity } from './post.entity';
import {
    Between,
    FindOptionsOrder,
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
        userId: number
    ): Promise<GetAllPostsResponseDto> {
        const likesOfUser = await this.repositoryLike.findBy({
            user: { id: userId },
        });
        const likedPostsByUser = new Set(
            likesOfUser.map((like) => like.postId)
        );
        const users = await this.repositoryUser.find();
        const usersNames = new Map<number, User>(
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

    getSortedBy(property: PostSortEnum): FindOptionsOrder<PostEntity> {
        const order: FindOptionsOrder<PostEntity> = {};

        switch (property) {
            case PostSortEnum.NEW:
                order.createdAt = 'DESC';
                break;
            case PostSortEnum.OLD:
                order.createdAt = 'ASC';
                break;
            default:
                order.likeCount = 'DESC';
        }
        return order;
    }

    getTimeBy(date: TimeFilterEnum): Date {
        const time = new Date();

        switch (date) {
            case TimeFilterEnum.LAST_DAY:
                time.setDate(time.getDate() - 1);
                break;
            case TimeFilterEnum.LAST_WEEK:
                time.setDate(time.getDate() - 7);
                break;
            default:
                time.setHours(time.getHours() - 1);
        }

        return time;
    }

    getWhere(data: PostAllBodyDto) {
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

        if (data.time) {
            where.createdAt = MoreThan(this.getTimeBy(data.time));
        }
        return where;
    }

    async createPost(
        data: CreatePostBodyDto & { userId: number }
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
        data: UpdatePostBodyDto & { userId: number; postId: number }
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

    async deletePost(postId: number, userId: number): Promise<void> {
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

    async getPostById(postId: number, userId: number): Promise<PostBodyDto> {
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
        data: PostAllBodyDto & { userId: number }
    ): Promise<GetAllPostsResponseDto> {
        const offset = (data.page - 1) * data.limit;
        const order = this.getSortedBy(data.sort);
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
        data: PostAllBodyDto & { userId: number }
    ): Promise<GetMyPostsResponseDto> {
        const offset = (data.page - 1) * data.limit;
        const order = this.getSortedBy(data.sort);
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
