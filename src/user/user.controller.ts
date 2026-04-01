import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Req,
    Res,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiBody,
    ApiConsumes,
    ApiOperation,
    ApiParam,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { Roles } from 'src/common/common.decorator';
import { RolesGuards } from 'src/common/common.guard';
import { UserService } from './user.service';
import { UserResponseDto } from './validators/get.users.dto';
import {
    UpdateUserDto,
    UpdateUserResponseDto,
} from './validators/edit.user.dto';
import logger from 'src/shared/utils/logger';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { type Response, type Request } from 'express';
import { InnerTokenData } from 'src/shared/types/request.user';
import { FileInterceptor } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';

@ApiTags('User')
@UseGuards(JwtAuthGuard, RolesGuards)
@Roles(['ADMIN'])
@Controller('user')
export class UserController {
    constructor(
        private readonly userService: UserService,
        private readonly config: ConfigService
    ) {}

    @ApiOperation({
        summary: 'Get profile',
        description: 'get profile by userId',
    })
    @ApiParam({ name: 'userId', type: String, description: 'Id of the user' })
    @ApiResponse({
        status: 200,
        type: UserResponseDto,
        description: 'You successfully recieved profile',
    })
    @ApiBearerAuth('auth-jwt')
    @Roles(['USER'])
    @Get(':userId')
    async getProfile(
        @Param('userId') userId: string
    ): Promise<UserResponseDto> {
        const response = await this.userService.getUserById(userId);
        logger.info('You successfully recieved profile');
        return response;
    }

    @ApiOperation({
        summary: 'Edit profile',
        description: 'update user',
    })
    @ApiBearerAuth('auth-jwt')
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                firstname: { type: 'string', nullable: true },
                lastname: { type: 'string', nullable: true },
                birthday: {
                    type: 'string',
                    format: 'date-time',
                    nullable: true,
                },
                image: { type: 'string', format: 'binary', nullable: true },
            },
        },
    })
    @UseInterceptors(FileInterceptor('image'))
    @ApiResponse({
        status: 200,
        type: UpdateUserResponseDto,
        description: 'you successfully update user',
    })
    @ApiParam({ name: 'userId', type: String, description: 'Id of the user' })
    @UseGuards(JwtAuthGuard, RolesGuards)
    @Roles(['USER'])
    @Patch(':userId')
    async updateUser(
        @UploadedFile() file: Express.Multer.File,
        @Param('userId') userId: string,
        @Body() dto: UpdateUserDto,
        @Req() req: Request
    ): Promise<UpdateUserResponseDto> {
        const response = await this.userService.updateUser(
            { ...dto, userId: userId, image: file },
            req.user as InnerTokenData
        );
        logger.info('you successfully update user');
        return response;
    }

    @ApiOperation({ summary: 'delete user', description: 'delete user' })
    @ApiBearerAuth('auth-jwt')
    @ApiParam({ name: 'userId', type: String, description: 'Id of the user' })
    @ApiResponse({ status: 200, description: 'You successfully deleted user' })
    @Roles(['USER'])
    @Delete(':userId')
    async deleteUser(
        @Param('userId') userId: string,
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response
    ): Promise<void> {
        await this.userService.deleteUser(userId, req.user as InnerTokenData);

        res.clearCookie(this.config.get<string>('COOKIE_NAME', ''), {
            httpOnly: true,
            sameSite: 'strict',
            secure: true,
            path: '/',
        });
        logger.info('You has successfully delete user');
    }
}
