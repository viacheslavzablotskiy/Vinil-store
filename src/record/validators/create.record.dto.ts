import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsString } from 'class-validator';

export class CreateRecordDto {
    @IsString()
    name: string;

    @IsString()
    description: string;

    @Type(() => Number)
    @IsNumber()
    price: number;
}

export class ResponseCreateRecordDto {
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
