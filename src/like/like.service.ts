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
import { Like } from 'src/shared/types/like.types';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class LikeService {
    private async postIsExists(
        database: Database,
        postId: string
    ): Promise<void> {
        const exists = database.posts.some((post) => post.id === postId);
        if (!exists) {
            throw new NotFoundException(
                `Post with this id '${postId}' does not exist`
            );
        }
    }

    async createLike(userId: string, postId: string): Promise<void> {
        const database = await readDataFromFile();
        await this.postIsExists(database, postId);

        const alreadyLiked = database.likes.some(
            (like) => like.userId === userId && like.postId === postId
        );
        if (alreadyLiked)
            throw new BadRequestException(
                'You already added like to this post'
            );
        const newLike: Like = {
            id: uuidv4(),
            userId: userId,
            postId: postId,
            createdAt: new Date().toISOString(),
        };

        database.likes.push(newLike);
        await writeDataInFile(database);
    }

    async deleteLike(userId: string, postId: string): Promise<void> {
        const database: Database = await readDataFromFile();
        await this.postIsExists(database, postId);

        const currentLike = database.likes.some(
            (like) => like.userId === userId && like.postId === postId
        );
        if (!currentLike)
            throw new BadRequestException('You dont liked this post');

        database.likes = database.likes.filter(
            (like) => like.userId !== userId || like.postId !== postId
        );

        await writeDataInFile(database);
    }
}
