import {
    IsString,
    ValidateNested,
    IsNumber,
    IsBoolean,
    IsOptional,
    IsInt,
    Min,
    IsEnum,
    IsDateString,
    IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum TimeFilterEnum {
    LAST_HOUR = '1h',
    LAST_DAY = '1d',
    LAST_WEEK = '7d',
}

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
    createdAt: Date;

    @IsBoolean()
    isLiked: boolean;
}

export class getPostQuery {
    @IsOptional()
    @IsString()
    sortColumn?: string = 'createdAt';

    @IsOptional()
    @IsIn(['ASC', 'DESC'])
    sortOrder?: 'ASC' | 'DESC' = 'DESC';

    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    minLikes?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    maxLikes?: number;

    @IsOptional()
    @IsString()
    titleName?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    limit: number = 20;
}

export class GetAllPostsResponseDto {
    @ValidateNested({ each: true })
    @Type(() => PostBodyDto)
    posts: PostBodyDto[];
}

export class GetMyPostsResponseDto extends GetAllPostsResponseDto {}

export class GetPostByIdResponseDto extends PostBodyDto {}
