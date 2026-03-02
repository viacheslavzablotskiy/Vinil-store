import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterBodyDto {
    @ApiProperty({ example: 'Jhon' })
    @IsString()
    firstname: string;

    @ApiProperty({ example: 'Clark' })
    @IsString()
    lastname: string;

    @ApiProperty({ example: 'zlava.mag@gmail.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: '11111111' })
    @IsString()
    @MinLength(8)
    password: string;
}

export class RegisterResponseDto {
    @IsString()
    firstname: string;

    @IsString()
    lastname: string;

    @IsEmail()
    email: string;
}
