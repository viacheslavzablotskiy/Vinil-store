import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import {
    readDataFromFile,
    writeDataInFile,
} from 'src/shared/repository/file.function';
import { Database } from 'src/shared/types/database.types';
import { Post } from 'src/shared/types/post.types';
import { v4 as uuidv4 } from 'uuid';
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
    PostBodyDto,
} from './validators/get.post.dto';

@Injectable()
export class PostService {
    private async isLikedPost(
        database: Database,
        posts: Post[],
        userId: string
    ): Promise<GetAllPostsResponseDto> {
        const likedPostsByUser = new Set(
            database.likes
                .filter((like) => like.userId === userId)
                .map((like) => like.postId)
        );

        const likeCountMap = new Map<string, number>();

        for (const like of database.likes) {
            const currentPost = likeCountMap.get(like.postId);
            if (!currentPost) {
                likeCountMap.set(like.postId, 1);
            } else {
                likeCountMap.set(like.postId, currentPost + 1);
            }
        }

        const usersNames = new Map<string, User>(
            database.users.map((user) => [user.id, user])
        );

        const resultsPosts = posts.map((currentPost) => {
            const resultPost: PostBodyDto = {
                title: currentPost.title,
                description: currentPost.description,
                createdAt: currentPost.createdAt,
                authorName:
                    usersNames.get(currentPost.authorId)?.firstname ||
                    'Unknown',
                isLiked: likedPostsByUser.has(currentPost.id),
                likeCount: likeCountMap.get(currentPost.id) || 0,
            };
            return resultPost;
        });
        return { posts: resultsPosts };
    }
    async createPost(
        data: CreatePostBodyDto & { authorId: string }
    ): Promise<CreatePostResponseDto> {
        const database: Database = await readDataFromFile();
        const currentUser = database.users.find(
            (user) => user.id === data.authorId
        );
        if (!currentUser)
            throw new NotFoundException(
                `User with this id '${data.authorId}' does not exist`
            );
        const newPost: Post = {
            id: uuidv4(),
            title: data.title,
            description: data.description,
            createdAt: new Date().toISOString(),
            authorId: data.authorId,
            likeCount: 0,
        };

        database.posts.push(newPost);
        await writeDataInFile(database);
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
        data: UpdatePostBodyDto & { userId: string; postid: string }
    ): Promise<UpdatePostResponseDto> {
        const database: Database = await readDataFromFile();
        const currentPost: Post | undefined = database.posts.find(
            (post) => post.id === data.postid
        );

        if (!currentPost) {
            throw new NotFoundException(
                `Post with id '${data.postid}' does not exist`
            );
        }

        const currentUser: User | undefined = database.users.find(
            (user) => user.id === data.userId
        );

        if (!currentUser) {
            throw new NotFoundException(
                `User with id '${data.userId}' does not exist`
            );
        }

        if (currentPost.authorId !== data.userId) {
            throw new BadRequestException(
                'You dont have permission to change this post'
            );
        }

        if (data.title) currentPost.title = data.title;
        if (data.description) currentPost.description = data.description;

        await writeDataInFile(database);

        const likeCount = database.likes.filter(
            (likes) => likes.postId === currentPost.id
        ).length;
        const isLiked = database.likes.some(
            (like) =>
                like.postId === currentPost.id && like.userId && data.userId
        );

        return {
            title: currentPost.title,
            description: currentPost.description,
            authorName: currentUser.firstname,
            createdAt: currentPost.createdAt,
            isLiked: isLiked,
            likeCount: likeCount,
        };
    }

    async deletePost(postId: string, userId: string): Promise<void> {
        const database: Database = await readDataFromFile();
        const currentPost: Post | undefined = database.posts.find(
            (post) => post.id === postId
        );

        if (!currentPost) {
            throw new NotFoundException(
                `Post with id '${postId}' does not exist`
            );
        }

        if (currentPost.authorId !== userId) {
            throw new BadRequestException(
                'You dont have permission to change this post'
            );
        }

        database.posts = database.posts.filter(
            (post) => post.id !== currentPost.id
        );
        await writeDataInFile(database);
    }

    async getPostById(postId: string, userId: string): Promise<PostBodyDto> {
        const database: Database = await readDataFromFile();
        const currentPost: Post | undefined = database.posts.find(
            (post) => post.id === postId
        );
        if (!currentPost) {
            throw new NotFoundException(
                `Post with id '${postId}' does not exist`
            );
        }
        const currentUser: User | undefined = database.users.find(
            (user) => user.id === userId
        );

        if (!currentUser) {
            throw new NotFoundException(
                `User with id '${userId}' does not exist`
            );
        }

        const likeCount = database.likes.filter(
            (likes) => likes.postId === currentPost.id
        ).length;
        const isLiked = database.likes.some(
            (like) => like.postId === currentPost.id && like.userId && userId
        );

        return {
            title: currentPost.title,
            description: currentPost.description,
            authorName: currentUser.firstname,
            createdAt: currentPost.createdAt,
            isLiked: isLiked,
            likeCount: likeCount,
        };
    }

    async getAllPosts(userId: string): Promise<GetAllPostsResponseDto> {
        const database: Database = await readDataFromFile();
        return this.isLikedPost(database, database.posts, userId);
    }

    async getMyPosts(userId: string): Promise<GetMyPostsResponseDto> {
        const database: Database = await readDataFromFile();
        return this.isLikedPost(
            database,
            database.posts.filter((post) => post.authorId === userId),
            userId
        );
    }
}
