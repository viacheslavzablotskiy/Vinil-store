import { Transform, Type } from 'class-transformer';
import {
    IsDate,
    IsDateString,
    IsOptional,
    IsString,
    IsUUID,
} from 'class-validator';

export class UpdateUserDto {
    @IsOptional()
    @IsString()
    firstname?: string;

    @IsOptional()
    @IsString()
    lastname?: string;

    @IsOptional()
    @Transform(({ value }) => (value === '' ? undefined : value))
    @IsDateString()
    birthday?: string;
}

export class UpdateUserResponseDto {
    @IsUUID()
    id: string;

    @IsString()
    firstname: string;

    @IsString()
    lastname: string;

    @IsString()
    avatar: string;

    @IsDateString()
    birthday: Date;
}
