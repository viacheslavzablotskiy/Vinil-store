import { Type } from 'class-transformer';
import {
    IsDateString,
    IsNumber,
    IsOptional,
    IsString,
    IsUUID,
    Min,
} from 'class-validator';

export class CreatePurchaseDto {
    @IsUUID()
    vinylId: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    quantity: number = 1;
}

export class CreatePurchaseResponseDto {
    @IsString()
    clientSecret: string | null;
}
