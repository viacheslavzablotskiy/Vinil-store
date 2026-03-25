import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString } from 'class-validator';

export class UpdateRecordDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @Type(() => Number)
    @IsOptional()
    @IsInt()
    price?: number;
}

export class ResponseUpdateRecordDto {
    @IsString()
    name: string;

    @IsString()
    description: string;

    @IsInt()
    price: number;

    @IsString()
    image: string;

    @IsString()
    authorName: string;
}
