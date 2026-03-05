import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Req,
    UseGuards,
} from '@nestjs/common';
import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiParam,
    ApiBody,
} from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/auth.guard';
import { GetProfileResponseDto } from './validators/get.profile.dto';
import {
    UpdateProfilBodyDto,
    UpdateProfileResponseDto,
} from './validators/update.profile.dto';
import { CustomEndpointDataType, UserService } from './user.service';
import { type Request } from 'express';
import { version } from '../../package.json';
import logger from 'src/shared/utils/logger';

@ApiTags('Profile')
@UseGuards(AuthGuard)
@Controller('/v1/user')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @ApiBearerAuth('auth-jwt')
    @ApiOperation({ summary: 'My profile', description: 'Get my Profile' })
    @ApiResponse({
        type: GetProfileResponseDto,
        status: 200,
        description: 'You successfully reciev your profile',
    })
    @Get('')
    async getMyProfile(@Req() req: Request): Promise<GetProfileResponseDto> {
        const response = await this.userService.getUserById(req.user.id);
        logger.info(`You successfuly got your profile`);
        return response;
    }

    @ApiBearerAuth('auth-jwt')
    @ApiOperation({
        summary: 'Get Profile',
        description: 'Get some profile by Id',
    })
    @ApiParam({ name: 'userId', type: Number, description: 'Profile Id' })
    @ApiResponse({
        type: GetProfileResponseDto,
        status: 200,
        description: 'You successfully recieved some profile',
    })
    @Get('/:userId')
    async getProfileById(
        @Param('userId', new ParseIntPipe()) userId: number
    ): Promise<GetProfileResponseDto> {
        const response = await this.userService.getUserById(userId);
        logger.info(`User with id '${userId}' was successfully  recieved`);

        return response;
    }

    @ApiBearerAuth('auth-jwt')
    @ApiOperation({
        summary: 'Update Profile',
        description: 'Update my own profile',
    })
    @ApiBody({ type: UpdateProfilBodyDto })
    @ApiResponse({
        type: UpdateProfileResponseDto,
        status: 200,
        description: 'You successfully updated profile',
    })
    @Patch('')
    async updateProfile(
        @Body() updateData: UpdateProfilBodyDto,
        @Req() req: Request
    ): Promise<UpdateProfileResponseDto> {
        const response = await this.userService.updateMyProfile({
            userId: req.user.id,
            ...updateData,
        });
        logger.info(`Profile '${response.email}' was successfully updated`);
        return response;
    }

    @ApiBearerAuth('auth-jwt')
    @ApiOperation({ summary: 'Just health point' })
    @ApiResponse({
        status: 200,
        description: 'You sucessfully recieved health endpoint',
    })
    @Get('health')
    getHealth(): string {
        return `Version id ${version}`;
    }

    @ApiBearerAuth('auth-jwt')
    @ApiOperation({
        summary: 'Get data',
        description: 'Get user with his first posts',
    })
    @ApiResponse({ status: 200, description: 'You successfuly recieved it' })
    @Get('users/first-post')
    async getUserAndPost(): Promise<CustomEndpointDataType[]> {
        return this.userService.getUserWithHisFirstPost();
    }
}
