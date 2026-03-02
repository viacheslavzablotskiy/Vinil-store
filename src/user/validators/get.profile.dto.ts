import { IsEmail, IsString } from 'class-validator';

export class GetProfileResponseDto {
    @IsString()
    firstname: string;

    @IsString()
    lastname: string;

    @IsEmail()
    email: string;
}
