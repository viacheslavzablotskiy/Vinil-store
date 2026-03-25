import test from 'node:test';
import assert from 'node:assert';
import sinon from 'sinon';
import { AuthService } from '../providers/auth.service';
import { Test } from '@nestjs/testing';
import { TokenService } from '../providers/auth.token.service';
import { S3Service } from 'src/common/s3.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserEntity } from 'src/user/user.entity';
import { UserRole } from 'src/shared/types/request.user';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

const testUser = {
    id: '1',
    firstname: 'zlava',
    lastname: 'vlad',
    birthday: new Date('02-03-2002'),
    email: 'zlava.mag@gmail.com',
    googleId: '123',
    avatar: 'avatarKey',
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
};

test('AuthService', async (t) => {
    let authService: AuthService;
    let tokenService: TokenService;

    const s3ServiceMock = {
        uploadFileFromUrl: sinon.stub(),
    };
    const repositoryUserMock = {
        findOneBy: sinon.stub(),
        save: sinon.stub(),
        create: sinon.stub(),
    };
    const jwtServiceMock = {
        signAsync: sinon.stub(),
        verifyAsync: sinon.stub(),
    };
    const configServiceMock = {
        get: sinon.stub(),
    };

    const app = await Test.createTestingModule({
        providers: [
            AuthService,
            TokenService,
            { provide: S3Service, useValue: s3ServiceMock },
            {
                provide: getRepositoryToken(UserEntity),
                useValue: repositoryUserMock,
            },
            { provide: JwtService, useValue: jwtServiceMock },
            { provide: ConfigService, useValue: configServiceMock },
        ],
    }).compile();

    t.afterEach(() => {
        sinon.restore();
    });

    authService = app.get(AuthService);
    tokenService = app.get(TokenService);

    await t.test('login method', async (t) => {
        await t.test('login: if does not exists', async () => {
            sinon
                .stub(tokenService, 'generateAccessToken')
                .resolves('access-token');
            sinon
                .stub(tokenService, 'generateRefreshToken')
                .resolves('refresh-token');
            repositoryUserMock.findOneBy.resolves(null);
            repositoryUserMock.save.resolves(testUser as UserEntity);
            repositoryUserMock.create.callsFake(
                (
                    data = {
                        firstname: 'zlava',
                        lastname: 'vlad',
                        email: 'zlava.mag@gmail.com',
                        googleId: '123',
                        avatar: 'avatarKey',
                    }
                ) =>
                    ({
                        ...data,
                        id: '1',
                        birthday: new Date('02-03-2002'),
                        role: UserRole.USER,
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    }) as UserEntity
            );
            s3ServiceMock.uploadFileFromUrl.resolves('avatarKey');

            const result = await authService.login({
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
                googleId: '123',
                avatar: 'avatarKey',
            });

            assert.strictEqual(result.accessToken, 'access-token');
            assert.strictEqual(result.refreshToken, 'refresh-token');
        });

        await t.test('login: if exists', async () => {
            sinon
                .stub(tokenService, 'generateAccessToken')
                .resolves('access-token');
            sinon
                .stub(tokenService, 'generateRefreshToken')
                .resolves('refresh-token');
            repositoryUserMock.findOneBy.resolves(testUser as UserEntity);

            const result = await authService.login({
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
                googleId: '123',
                avatar: 'avatarKey',
            });

            assert.strictEqual(result.accessToken, 'access-token');
            assert.strictEqual(result.refreshToken, 'refresh-token');
        });

        await t.test('login: not having email', async () => {
            await assert.rejects(
                async () =>
                    await authService.login({
                        firstname: 'zlava',
                        lastname: 'vlad',
                        email: null,
                        googleId: '123',
                        avatar: 'avatarKey',
                    }),
                new BadRequestException('Google did not provide an email')
            );
        });

        await t.test('login: not having first name or last name', async () => {
            await assert.rejects(
                async () =>
                    await authService.login({
                        firstname: 'zlava',
                        lastname: null,
                        email: 'zlava.mag@gmail.com',
                        googleId: '123',
                        avatar: 'avatarKey',
                    }),
                new BadRequestException('Google did not provide a full name')
            );
        });

        await t.test('login: not having avatar image', async () => {
            await assert.rejects(
                async () =>
                    await authService.login({
                        firstname: 'zlava',
                        lastname: 'vlad',
                        email: 'zlava.mag@gmail.com',
                        googleId: '123',
                        avatar: null,
                    }),
                new BadRequestException('Google did not provide a avatar')
            );
        });
    });

    await t.test('new Token method', async (t) => {
        await t.test('new Token: valid way', async () => {
            sinon
                .stub(tokenService, 'generateAccessToken')
                .resolves('access-token');
            sinon.stub(tokenService, 'getTokenDataFromRefreshToken').resolves({
                id: '1',
                email: 'zlava.mag@gmail.com',
                role: 'USER',
            });

            const result = await authService.newToken('refresh-token');

            assert.strictEqual(result.accessToken, 'access-token');
        });

        await t.test('new Token: invalid cookie', async () => {
            assert.rejects(
                async () => await authService.newToken(''),
                new UnauthorizedException('Refresh token missing')
            );
        });
    });

    await t.test('Token service', async (t) => {
        await t.test('new Access Token', async () => {
            jwtServiceMock.signAsync.resolves('access-token');

            const result = await tokenService.generateAccessToken({
                id: '1',
                email: 'zlava.mag@gmail.com',
                role: UserRole.USER,
            });

            assert.strictEqual(result, 'access-token');
        });

        await t.test('new Refresh Token', async () => {
            jwtServiceMock.signAsync.resolves('refresh-token');
            configServiceMock.get
                .withArgs('JWT_REFRESH_SECRET')
                .returns('refresh-token')
                .withArgs('JWT_EXPIRES_IN_REFRESH_TOKEN')
                .returns('7d');

            const result = await tokenService.generateRefreshToken({
                id: '1',
                email: 'zlava.mag@gmail.com',
                role: UserRole.USER,
            });

            assert.strictEqual(result, 'refresh-token');
        });

        await t.test('get data from access token', async () => {
            jwtServiceMock.verifyAsync.resolves({
                id: '1',
                email: 'zlava.mag@gmail.com',
                role: UserRole.USER,
            });
            configServiceMock.get
                .withArgs('JWT_ACCESS_SECRET')
                .returns('access-secret');

            const result =
                await tokenService.getTokenDataFromAccessToken('access-token');

            assert.deepStrictEqual(result, {
                id: '1',
                email: 'zlava.mag@gmail.com',
                role: UserRole.USER,
            });
        });

        await t.test('get data from refresh token', async () => {
            jwtServiceMock.verifyAsync.resolves({
                id: '1',
                email: 'zlava.mag@gmail.com',
                role: UserRole.USER,
            });
            configServiceMock.get
                .withArgs('JWT_REFRESH_SECRET')
                .resolves('refresh-secret');

            const result =
                await tokenService.getTokenDataFromRefreshToken(
                    'refresh-token'
                );

            assert.deepStrictEqual(result, {
                id: '1',
                email: 'zlava.mag@gmail.com',
                role: UserRole.USER,
            });
        });
    });
});
