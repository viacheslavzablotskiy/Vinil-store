import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../providers/auth.service';
import { TokenService } from '../providers/auth.token.service';
import * as passwordUtil from '../../shared/utils/hashed.functions';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserEntity } from 'src/user/user.entity';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
    BadRequestException,
    HttpException,
    HttpStatus,
    UnauthorizedException,
} from '@nestjs/common';

jest.mock('../../shared/utils/hashed.functions', () => ({
    getHashedPassword: jest.fn(),
    comparePasswords: jest.fn(),
}));

const mockJWTService = {
    signAsync: jest.fn(),
    verifyAsync: jest.fn(),
};

const mockConfigService = {
    get: jest.fn(),
};

const mockUserRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
};

describe('AuthModule', () => {
    let authService: AuthService;
    let tokenService: TokenService;

    beforeEach(async () => {
        const app: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                TokenService,
                {
                    provide: getRepositoryToken(UserEntity),
                    useValue: mockUserRepository,
                },
                {
                    provide: ConfigService,
                    useValue: mockConfigService,
                },
                {
                    provide: JwtService,
                    useValue: mockJWTService,
                },
            ],
        }).compile();

        authService = app.get<AuthService>(AuthService);
        tokenService = app.get<TokenService>(TokenService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('login method', () => {
        it('successfull login', async () => {
            (passwordUtil.comparePasswords as jest.Mock).mockResolvedValue(
                true
            );
            jest.spyOn(tokenService, 'generateAccessToken').mockResolvedValue(
                'access token'
            );
            jest.spyOn(tokenService, 'generateRefreshToken').mockResolvedValue(
                'refresh token'
            );
            mockUserRepository.findOne.mockResolvedValue({
                id: 1,
                firstname: 'zlava',
                lastname: 'mag',
                email: 'zlava.mag@gmail.com',
                password: '111111111',
            });

            const loginData = await authService.login({
                email: 'zlava.mag@gmail.com',
                password: '111111111',
            });

            expect(passwordUtil.comparePasswords).toHaveBeenCalled();
            expect(tokenService.generateAccessToken).toHaveBeenCalled();
            expect(tokenService.generateRefreshToken).toHaveBeenCalled();
            expect(passwordUtil.comparePasswords).toHaveBeenCalledWith(
                '111111111',
                '111111111'
            );
            expect(tokenService.generateAccessToken).toHaveBeenCalledWith({
                id: 1,
                email: 'zlava.mag@gmail.com',
            });
            expect(tokenService.generateRefreshToken).toHaveBeenCalledWith({
                id: 1,
                email: 'zlava.mag@gmail.com',
            });
            expect(mockUserRepository.findOne).toHaveBeenCalledWith({
                select: ['id', 'email', 'firstname', 'lastname', 'password'],
                where: { email: 'zlava.mag@gmail.com' },
            });
            expect(loginData).toEqual({
                user: {
                    firstname: 'zlava',
                    lastname: 'mag',
                    email: 'zlava.mag@gmail.com',
                },
                accessToken: 'access token',
                refreshToken: 'refresh token',
            });
        });

        it('User dooes not exist', async () => {
            mockUserRepository.findOne.mockResolvedValue(undefined);

            await expect(
                authService.login({ email: 'zlava', password: '' })
            ).rejects.toThrow(
                new HttpException(
                    'User with this email \'zlava\' does not exist',
                    HttpStatus.NOT_FOUND
                )
            );
        });

        it('Invalid Password', async () => {
            (passwordUtil.comparePasswords as jest.Mock).mockReturnValue(false);
            mockUserRepository.findOne.mockResolvedValue({
                id: 1,
                firstname: 'zlava',
                lastname: 'mag',
                email: 'zlava.mag@gmail.com',
                password: '1111111111',
            });

            await expect(
                authService.login({ email: 'zlava', password: '11111111' })
            ).rejects.toThrow(
                new BadRequestException('Invalid password or email')
            );
        });
    });

    describe('register method', () => {
        it('successfull register', async () => {
            (passwordUtil.getHashedPassword as jest.Mock).mockResolvedValue(
                'hashed123'
            );
            mockUserRepository.create.mockReturnValue({
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
                password: 'hashed123',
            });

            mockUserRepository.save.mockResolvedValue(undefined);

            const registerData = await authService.register({
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
                password: '11111111',
            });

            expect(passwordUtil.getHashedPassword).toHaveBeenCalledWith(
                '11111111'
            );

            expect(mockUserRepository.create).toHaveBeenCalledWith({
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
                password: 'hashed123',
            });

            expect(mockUserRepository.save).toHaveBeenCalled();

            expect(registerData).toEqual({
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
            });
        });

        it('User already exists', async () => {
            (passwordUtil.getHashedPassword as jest.Mock).mockResolvedValue(
                'hashed123'
            );
            mockUserRepository.create.mockReturnValue({
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
                password: 'hashed123',
            });

            mockUserRepository.save.mockRejectedValue({
                code: 'ER_DUP_ENTRY',
                errno: 1062,
            });

            await expect(
                authService.register({
                    firstname: 'zlava',
                    lastname: 'vlad',
                    email: 'zlava.mag@gmail.com',
                    password: '11111111',
                })
            ).rejects.toThrow(
                new BadRequestException('User with this email already exists')
            );
        });
    });

    describe('new Token method', () => {
        it('seccussful recieve the access token', async () => {
            jest.spyOn(
                tokenService,
                'getTokenDataFromRefreshToken'
            ).mockResolvedValue({ id: 1, email: 'zlava.mag@gmail.com' });
            jest.spyOn(tokenService, 'generateAccessToken').mockResolvedValue(
                'access token'
            );

            const newToken = await authService.newToken('just some token');

            expect(
                tokenService.getTokenDataFromRefreshToken
            ).toHaveBeenCalledWith('just some token');
            expect(tokenService.generateAccessToken).toHaveBeenCalledWith({
                id: 1,
                email: 'zlava.mag@gmail.com',
            });

            expect(newToken).toEqual({
                accessToken: 'access token',
            });
        });

        it('if you dont have the refresh token', async () => {
            await expect(authService.newToken('')).rejects.toThrow(
                new UnauthorizedException('Refresh token missing')
            );
        });
    });

    describe('generate access token', () => {
        it('should return access token', async () => {
            mockJWTService.signAsync.mockResolvedValue('access-token');

            const token = await tokenService.generateAccessToken({
                email: 'zlava.mag@gmail.com',
                id: 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0001',
            });

            expect(token).toEqual('access-token');
        });
    });

    describe('generate refresh token', () => {
        it('should return refresh token', async () => {
            mockConfigService.get
                .mockResolvedValue('refresh secret')
                .mockResolvedValue('10m');

            mockJWTService.signAsync.mockResolvedValue('refresh token');

            const token = await tokenService.generateRefreshToken({
                email: 'zlava.mag@gmail.com',
                id: 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0001',
            });

            expect(token).toEqual('refresh token');

            expect(mockConfigService.get).toHaveBeenCalledWith(
                'JWT_REFRESH_SECRET'
            );
            expect(mockConfigService.get).toHaveBeenCalledWith(
                'JWT_EXPIRES_IN_REFRESH_TOKEN'
            );
        });
    });

    describe('verify refresh token', () => {
        it('should get data from refresh token', async () => {
            mockJWTService.verifyAsync.mockResolvedValue({
                email: 'zlava.mag@gmail.com',
                id: 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0001',
            });
            mockConfigService.get.mockReturnValue('refresh secret');

            const tokeData =
                await tokenService.getTokenDataFromRefreshToken(
                    'refresh token'
                );

            expect(mockConfigService.get).toHaveBeenCalledWith(
                'JWT_REFRESH_SECRET',
                ''
            );

            expect(mockJWTService.verifyAsync).toHaveBeenCalledWith(
                'refresh token',
                {
                    secret: 'refresh secret',
                }
            );

            expect(tokeData).toEqual({
                email: 'zlava.mag@gmail.com',
                id: 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0001',
            });
        });
    });

    describe('get data from access token', () => {
        it('should return data from access token', async () => {
            mockJWTService.verifyAsync.mockResolvedValue({
                email: 'zlava.mag@gmail.com',
                id: 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0001',
            });
            mockConfigService.get.mockReturnValue('access secret');

            const tokeData =
                await tokenService.getTokenDataFromAccessToken('access token');

            expect(mockConfigService.get).toHaveBeenCalledWith(
                'JWT_ACCESS_SECRET',
                ''
            );

            expect(mockJWTService.verifyAsync).toHaveBeenCalledWith(
                'access token',
                {
                    secret: 'access secret',
                }
            );

            expect(tokeData).toEqual({
                email: 'zlava.mag@gmail.com',
                id: 'a1f3c2d4-1111-4b22-9c33-aaaabbbb0001',
            });
        });
    });
});
