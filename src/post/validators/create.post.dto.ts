import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsString } from 'class-validator';

export class CreatePostBodyDto {
    @ApiProperty({ example: 'Football' })
    @IsString()
    title: string;

    @ApiProperty({ example: 'Just Post' })
    @IsString()
    description: string;
}

export class CreatePostResponseDto extends CreatePostBodyDto {
    @IsString()
    authorName: string;

    @IsNumber()
    likeCount: number;

    @IsBoolean()
    isLiked: boolean;

    @IsString()
    createdAt: string;
}
