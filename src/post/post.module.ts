import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { PostService } from './post.service';
import { PostController } from './post.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostEntity } from './post.entity';
import { UserEntity } from 'src/user/user.entity';
import { LikeEntity } from 'src/like/like.entity';

@Module({
    imports: [
        AuthModule,
        TypeOrmModule.forFeature([PostEntity, UserEntity, LikeEntity]),
    ],
    providers: [PostService],
    controllers: [PostController],
    exports: [],
})
export class PostModule {}
