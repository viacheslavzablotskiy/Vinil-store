import { IsString } from 'class-validator';

export class NewTokenResponseDto {
    @IsString()
    accessToken: string;
}
