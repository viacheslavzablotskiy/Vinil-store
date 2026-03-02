import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InnerTokenData } from 'src/shared/types/token.types';
import { type StringValue } from 'ms';

@Injectable()
export class TokenService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService
    ) {}

    async generateAccessToken(data: InnerTokenData): Promise<string> {
        return this.jwtService.signAsync(data);
    }

    async generateRefreshToken(data: InnerTokenData): Promise<string> {
        return this.jwtService.signAsync(data, {
            secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
            expiresIn: this.configService.get<StringValue>(
                'JWT_EXPIRES_IN_REFRESH_TOKEN'
            ),
        });
    }

    async getTokenDataFromRefreshToken<T>(refreshToken: string): Promise<T> {
        return this.jwtService.verifyAsync(refreshToken, {
            secret: this.configService.get<string>('JWT_REFRESH_SECRET', ''),
        }) as T;
    }

    async getTokenDataFromAccessToken<T>(accessToken: string): Promise<T> {
        return this.jwtService.verifyAsync(accessToken, {
            secret: this.configService.get<string>('JWT_ACCESS_SECRET', ''),
        }) as T;
    }
}
