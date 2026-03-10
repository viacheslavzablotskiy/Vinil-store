import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LikeEntity } from './like.entity';
import { Repository } from 'typeorm';
import { PostEntity } from 'src/post/post.entity';

@Injectable()
export class LikeService {
    constructor(
        @InjectRepository(LikeEntity)
        private readonly repositoryLike: Repository<LikeEntity>,
        @InjectRepository(PostEntity)
        private readonly repositoryPost: Repository<PostEntity>
    ) {}

    async createLike(userId: string, postId: string): Promise<void> {
        try {
            const newLike = this.repositoryLike.create({
                user: { id: userId },
                post: { id: postId },
            });

            await this.repositoryLike.save(newLike);

            await this.repositoryPost.increment({ id: postId }, 'likeCount', 1);
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY' || error.errno === 1062) {
                throw new BadRequestException('User already liked this post');
            }
            throw error;
        }
    }

    async deleteLike(userId: string, postId: string): Promise<void> {
        const action = await this.repositoryLike.delete({
            post: { id: postId },
            user: { id: userId },
        });

        if (action.affected === 0) {
            throw new BadRequestException('User did not like this post');
        }

        await this.repositoryPost.decrement({ id: postId }, 'likeCount', 1);
    }
}
