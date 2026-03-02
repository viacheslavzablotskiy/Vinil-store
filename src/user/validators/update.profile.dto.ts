import { IsEmail, IsOptional, IsString } from 'class-validator';

export class UpdateProfilBodyDto {
    @IsOptional()
    @IsString()
    firstname?: string;

    @IsOptional()
    @IsString()
    lastname?: string;
}

export class UpdateProfileResponseDto {
    @IsString()
    firstname: string;

    @IsString()
    lastname: string;

    @IsEmail()
    email: string;
}
