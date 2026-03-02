import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsString, MinLength, ValidateNested } from 'class-validator';

export class LoginBodyDto {
    @ApiProperty({ example: 'zlava.mag@gmail.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: '11111111' })
    @IsString()
    @MinLength(8)
    password: string;
}

export class UserBodyDto {
    @IsString()
    firstname: string;

    @IsString()
    lastname: string;

    @IsEmail()
    email: string;
}

export class LoginResponseDto {
    @ValidateNested()
    @Type(() => UserBodyDto)
    user: UserBodyDto;

    @IsString()
    accessToken: string;
}
