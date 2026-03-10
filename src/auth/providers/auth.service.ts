import {
    BadRequestException,
    HttpException,
    HttpStatus,
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import { TokenService } from './auth.token.service';
import { LoginBodyDto, LoginResponseDto } from '../validators/login.dto';
import {
    RegisterBodyDto,
    RegisterResponseDto,
} from '../validators/register.dto';
import { NewTokenResponseDto } from '../validators/new_token.dto';
import {
    comparePasswords,
    getHashedPassword,
} from 'src/shared/utils/hashed.functions';
import { InnerTokenData } from 'src/shared/types/token.types';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from 'src/user/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class AuthService {
    constructor(
        private readonly tokenService: TokenService,
        @InjectRepository(UserEntity)
        private readonly repositoryUser: Repository<UserEntity>
    ) {}

    async login(
        data: LoginBodyDto
    ): Promise<LoginResponseDto & { refreshToken: string }> {
        const currentUser = await this.repositoryUser.findOne({
            select: ['id', 'email', 'firstname', 'lastname', 'password'],
            where: { email: data.email },
        });
        if (!currentUser)
            throw new HttpException(
                `User with this email '${data.email}' does not exist`,
                HttpStatus.NOT_FOUND
            );

        const isMatch = await comparePasswords(
            data.password,
            currentUser.password
        );
        if (!isMatch)
            throw new BadRequestException('Invalid password or email');

        const [accessToken, refreshToken] = await Promise.all([
            this.tokenService.generateAccessToken({
                id: currentUser.id,
                email: currentUser.email,
            }),
            this.tokenService.generateRefreshToken({
                id: currentUser.id,
                email: currentUser.email,
            }),
        ]);

        return {
            user: {
                firstname: currentUser.firstname,
                lastname: currentUser.lastname,
                email: currentUser.email,
            },
            refreshToken: refreshToken,
            accessToken: accessToken,
        };
    }

    async register(data: RegisterBodyDto): Promise<RegisterResponseDto> {
        const password = await getHashedPassword(data.password);
        const newUser = this.repositoryUser.create({
            firstname: data.firstname,
            lastname: data.lastname,
            email: data.email,
            password: password,
        });

        try {
            await this.repositoryUser.save(newUser);
            return {
                firstname: newUser.firstname,
                lastname: newUser.lastname,
                email: newUser.email,
            };
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY' || error.errno === 1062) {
                throw new BadRequestException(
                    'User with this email already exists'
                );
            }
            throw error;
        }
    }

    async newToken(refreshToken: string): Promise<NewTokenResponseDto> {
        if (!refreshToken)
            throw new UnauthorizedException('Refresh token missing');
        const tokenData =
            await this.tokenService.getTokenDataFromRefreshToken<InnerTokenData>(
                refreshToken
            );
        const newAccessToken = await this.tokenService.generateAccessToken({
            id: tokenData.id,
            email: tokenData.email,
        });
        return {
            accessToken: newAccessToken,
        };
    }
}
