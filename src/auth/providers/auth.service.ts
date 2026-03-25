import {
    BadRequestException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { TokenService } from './auth.token.service';
import {
    InnerTokenData,
    InnerUser,
    UserRole,
} from 'src/shared/types/request.user';
import { UserEntity } from 'src/user/user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { S3Service } from 'src/common/s3.service';
import { log } from 'console';

type TokenData = {
    accessToken: string;
    refreshToken: string;
};

export type LoginDataType = { user: UserEntity } & TokenData;

@Injectable()
export class AuthService {
    constructor(
        private readonly tokenService: TokenService,
        @InjectRepository(UserEntity)
        private readonly repositoryUser: Repository<UserEntity>,
        private readonly s3Service: S3Service
    ) {}

    private async getTokens(
        id: string,
        email: string,
        role: UserRole
    ): Promise<TokenData> {
        const [accessToken, refreshToken] = await Promise.all([
            this.tokenService.generateAccessToken({
                id,
                email,
                role,
            }),
            this.tokenService.generateRefreshToken({
                id,
                email,
                role,
            }),
        ]);
        return { accessToken, refreshToken };
    }

    async login(data: InnerUser): Promise<LoginDataType> {
        if (!data.email) {
            throw new BadRequestException('Google did not provide an email');
        }

        if (!data.firstname || !data.lastname) {
            throw new BadRequestException('Google did not provide a full name');
        }

        if (!data.avatar) {
            throw new BadRequestException('Google did not provide a avatar');
        }
        console.log(data.avatar);

        const isExist = await this.repositoryUser.findOneBy({
            googleId: data.googleId,
        });
        if (isExist) {
            const tokenData = await this.getTokens(
                isExist.id,
                isExist.email,
                isExist.role
            );
            return {
                user: isExist,
                ...tokenData,
            };
        }

        const avatarKey = await this.s3Service.uploadFileFromUrl(
            data.avatar,
            'avatars'
        );

        const newUser = this.repositoryUser.create({
            googleId: data.googleId,
            email: data.email,
            firstname: data.firstname,
            lastname: data.lastname,
            avatar: avatarKey,
        });

        const savedUser = await this.repositoryUser.save(newUser);
        const tokenData = await this.getTokens(
            savedUser.id,
            savedUser.email,
            newUser.role
        );
        return {
            user: savedUser,
            ...tokenData,
        };
    }

    async newToken(refreshToken: string): Promise<{ accessToken: string }> {
        if (!refreshToken)
            throw new UnauthorizedException('Refresh token missing');
        const tokenData =
            await this.tokenService.getTokenDataFromRefreshToken<InnerTokenData>(
                refreshToken
            );
        const newAccessToken = await this.tokenService.generateAccessToken({
            id: tokenData.id,
            email: tokenData.email,
            role: tokenData.role,
        });
        return {
            accessToken: newAccessToken,
        };
    }
}
