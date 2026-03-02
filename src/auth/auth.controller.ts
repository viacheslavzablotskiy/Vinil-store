import { Body, Controller, Post, Req, Res, UseGuards } from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiBody,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { LoginBodyDto, LoginResponseDto } from './validators/login.dto';
import {
    RegisterBodyDto,
    RegisterResponseDto,
} from './validators/register.dto';
import { NewTokenResponseDto } from './validators/new_token.dto';
import { AuthGuard } from './auth.guard';
import { ValidationPipe } from 'src/shared/custom-tools/custom.pipe';
import { AuthService } from './providers/auth.service';
import { type Request, type Response } from 'express';
import { ConfigService } from '@nestjs/config';
import logger from 'src/shared/utils/logger';

@ApiTags('Auth')
@Controller('/v1/auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly congifureService: ConfigService
    ) {}

    @ApiOperation({ summary: 'register', description: 'Create new User' })
    @ApiBody({ type: RegisterBodyDto })
    @ApiResponse({
        status: 201,
        description: 'User was successfully created',
    })
    @Post('/register')
    async register(
        @Body() registerData: RegisterBodyDto
    ): Promise<RegisterResponseDto> {
        const response = await this.authService.register(registerData);

        logger.info(
            `User was '${response.firstname} ${response.lastname}' successfully created `
        );

        return response;
    }

    @ApiOperation({ summary: 'Log in', description: 'Login in the system' })
    @ApiBody({ type: LoginBodyDto })
    @ApiResponse({
        type: LoginResponseDto,
        status: 200,
        description: 'You was sucessfully logged in',
    })
    @Post('/login')
    async login(
        @Body() loginData: LoginBodyDto,
        @Res({ passthrough: true }) res: Response
    ): Promise<LoginResponseDto> {
        const response = await this.authService.login(loginData);
        res.cookie(
            this.congifureService.get<string>('COOKIE_NAME', ''),
            response.refreshToken,
            {
                httpOnly: true,
                sameSite: 'strict',
                secure: true,
                path: '/',
            }
        );

        logger.info(`${response.user.email} was successfully logged in`);

        return {
            user: response.user,
            accessToken: response.accessToken,
        };
    }

    @ApiOperation({ summary: 'Logout', description: 'Log out of the system' })
    @ApiBearerAuth('auth-jwt')
    @ApiResponse({
        status: 200,
        description: 'You was successfully logged out of the system',
    })
    @UseGuards(AuthGuard)
    @Post('/logout')
    async logout(@Res() res: Response): Promise<string> {
        res.clearCookie(this.congifureService.get<string>('COOKIE_NAME', ''), {
            httpOnly: true,
            sameSite: 'strict',
            secure: true,
            path: '/',
        });
        logger.info('You has successfully logged out');
        return 'You was successfully logged out of the system';
    }

    @ApiOperation({
        summary: 'New token',
        description: 'Get new token due to expriration of previous one',
    })
    @ApiResponse({
        type: NewTokenResponseDto,
        status: 200,
        description: 'You successfully got recieved new token',
    })
    @Post('/new_token')
    async newToken(@Req() req: Request): Promise<NewTokenResponseDto> {
        const refreshToken: string =
            req.cookies[this.congifureService.get<string>('COOKIE_NAME', '')];
        const response = this.authService.newToken(refreshToken);
        logger.info('New access token was successfully created');
        return response;
    }
}
