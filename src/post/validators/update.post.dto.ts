import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdatePostBodyDto {
    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    description?: string;
}

export class UpdatePostResponseDto {
    @IsString()
    title: string;

    @IsString()
    description: string;

    @IsString()
    authorName: string;

    @IsString()
    createdAt: string;

    @IsBoolean()
    isLiked: boolean;

    @IsNumber()
    likeCount: number;
}
