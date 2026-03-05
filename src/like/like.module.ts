import { Module, Post } from '@nestjs/common';
import { LikeService } from './like.service';
import { LikeController } from './like.controller';
import { AuthModule } from 'src/auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LikeEntity } from './like.entity';
import { PostEntity } from 'src/post/post.entity';

@Module({
    imports: [AuthModule, TypeOrmModule.forFeature([LikeEntity, PostEntity])],
    providers: [LikeService],
    controllers: [LikeController],
    exports: [],
})
export class LikeModule {}
