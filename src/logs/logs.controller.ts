import { Controller, Get, UseGuards } from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { Roles } from 'src/common/common.decorator';
import { RolesGuards } from 'src/common/common.guard';
import logger from 'src/shared/utils/logger';
import { LogsService } from './logs.service';

@ApiTags('Logs')
@UseGuards(JwtAuthGuard, RolesGuards)
@Roles(['ADMIN'])
@Controller('logs')
export class LogsController {
    constructor(private readonly logsService: LogsService) {}

    @ApiOperation({ summary: 'show logs', description: 'logs about whole app' })
    @ApiBearerAuth('auth-jwt')
    @ApiResponse({
        status: 200,
        type: String,
        description: 'You successfully recieved all logs',
    })
    @Get()
    async showLogs(): Promise<string[]> {
        const response = await this.logsService.getSystemLogs();
        logger.info('You successfully recieved all logs');
        return response;
    }
}
