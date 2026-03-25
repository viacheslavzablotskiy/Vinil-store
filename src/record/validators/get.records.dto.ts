import { Type } from 'class-transformer';
import {
    IsIn,
    IsInt,
    IsNumber,
    IsOptional,
    IsString,
    Min,
    ValidateNested,
} from 'class-validator';

export class GetRecordsQuery {
    @IsOptional()
    @IsIn(['price', 'name', 'authorName'])
    sortColumn?: 'price' | 'name' | 'authorName' = 'price';

    @IsOptional()
    @IsIn(['ASC', 'DESC'])
    sortOrder?: 'ASC' | 'DESC' = 'DESC';

    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    authorName?: string;

    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @Type(() => Number)
    @IsInt()
    @Min(10)
    limit: number = 10;
}

export class ResponseGetRecordDto {
    @IsInt()
    price: number;

    @IsString()
    name: string;

    @IsString()
    description: string;

    @IsString()
    recordAuthorName: string;

    @IsNumber()
    avgScore: number;

    @IsString()
    comment: string;

    @IsString()
    image: string | null;

    @IsString()
    reviewAuthorName: string;

    @IsInt()
    score: number;
}
