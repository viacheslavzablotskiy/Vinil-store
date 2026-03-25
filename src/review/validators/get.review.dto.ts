import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class GetQueryReview {
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @Type(() => Number)
    @IsInt()
    @Min(10)
    limit: number = 10;
}
