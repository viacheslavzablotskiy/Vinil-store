import { IsString, ValidateNested, IsNumber, IsBoolean } from 'class-validator';
import { CreatePostResponseDto } from './create.post.dto';
import { Type } from 'class-transformer';

export class PostBodyDto {
    @IsString()
    title: string;

    @IsString()
    description: string;

    @IsString()
    authorName: string;

    @IsNumber()
    likeCount: number;

    @IsString()
    createdAt: string;

    @IsBoolean()
    isLiked: boolean;
}

export class GetAllPostsResponseDto {
    @ValidateNested({ each: true })
    @Type(() => PostBodyDto)
    posts: PostBodyDto[];
}

export class GetMyPostsResponseDto extends GetAllPostsResponseDto {}

export class GetPostByIdResponseDto extends PostBodyDto {}
