import { Type } from 'class-transformer';
import {
    IsDateString,
    IsInt,
    IsOptional,
    IsUUID,
    Max,
    Min,
    IsString,
    ValidateNested,
    IsDate,
} from 'class-validator';

export class ReviewDto {
    @IsOptional()
    @IsString()
    comment?: string;

    @IsInt()
    @Min(1)
    @Max(10)
    score: number;

    @IsUUID()
    userId: string;

    @IsUUID()
    vinylId: string;
}

export class PurchaseDto {
    @IsUUID()
    userId: string;

    @IsUUID()
    vinylId: string;
}

export class UserResponseDto {
    @IsString()
    firstname: string;

    @IsString()
    lastname: string;

    @IsString()
    avatar: string;

    @IsDate()
    birthday: Date;

    @ValidateNested({ each: true })
    @Type(() => ReviewDto)
    reviews: ReviewDto[];

    @ValidateNested({ each: true })
    @Type(() => PurchaseDto)
    purchases: PurchaseDto[];
}
