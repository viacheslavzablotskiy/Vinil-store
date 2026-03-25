import { Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { type Response, type Request } from 'express';
import { InnerUser } from 'src/shared/types/request.user';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { ConfigService } from '@nestjs/config';
import logger from 'src/shared/utils/logger';
import { NewTokenResponseDto } from './validators/new.token.dto';
import { AuthService, LoginDataType } from './providers/auth.service';
import { Roles } from 'src/common/common.decorator';
import { RolesGuards } from 'src/common/common.guard';

@ApiTags('Auth')
@Roles(['USER', 'ADMIN'])
@Controller('/auth')
export class AuthController {
    constructor(
        private readonly config: ConfigService,
        private readonly authService: AuthService
    ) {}

    @Get('google')
    @UseGuards(AuthGuard('google'))
    async googleAuth() {}

    @Get('google/redirect')
    @UseGuards(AuthGuard('google'))
    async googleRedirect(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response
    ): Promise<LoginDataType> {
        const userData = req.user as InnerUser;
        const response = await this.authService.login(userData);

        res.cookie(
            this.config.get<string>('COOKIE_NAME', ''),
            response.refreshToken,
            {
                httpOnly: true,
                sameSite: 'strict',
                secure: true,
                path: '/',
            }
        );

        return response;
    }

    @ApiOperation({ summary: 'log out', description: 'log out' })
    @ApiBearerAuth('auth-jwt')
    @ApiResponse({
        status: 200,
        description: 'You was successfully logged out of the system',
    })
    @UseGuards(JwtAuthGuard, RolesGuards)
    @Post('/logout')
    async logout(@Res({ passthrough: true }) res: Response): Promise<string> {
        res.clearCookie(this.config.get<string>('COOKIE_NAME', ''), {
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
    async newToken(@Req() req: Request): Promise<{ accessToken: string }> {
        const refreshToken: string =
            req.cookies[this.config.get<string>('COOKIE_NAME', '')];
        const response = this.authService.newToken(refreshToken);
        logger.info('New access token was successfully created');
        return response;
    }
}
