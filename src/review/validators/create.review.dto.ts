import { IsDateString, IsInt, IsString, Max, Min } from 'class-validator';

export class CreateReviewDto {
    @IsString()
    comment: string;

    @IsInt()
    @Min(1)
    @Max(5)
    score: number = 1;
}

export class ResponseReviewDto {
    @IsString()
    id: string;

    @IsString()
    comment: string;

    @IsInt()
    score: number;

    @IsString()
    userId: string;

    @IsString()
    vinylId: string;

    @IsDateString()
    createdAt: Date;
}
