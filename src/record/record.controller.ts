import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
    Req,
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
    ApiQuery,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { Roles } from 'src/common/common.decorator';
import { RolesGuards } from 'src/common/common.guard';
import {
    GetRecordsQuery,
    ResponseGetRecordDto,
} from './validators/get.records.dto';
import logger from 'src/shared/utils/logger';
import { VinylRecordService } from './record.service';
import {
    CreateRecordDto,
    ResponseCreateRecordDto,
} from './validators/create.record.dto';
import { type Request } from 'express';
import { InnerTokenData } from 'src/shared/types/request.user';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import {
    ResponseUpdateRecordDto,
    UpdateRecordDto,
} from './validators/update.record.dto';
import { OptionalAuthGuard } from 'src/auth/guards/optional.auth.guard';

@ApiTags('Vinyl Record')
@Controller('vinyl-record')
export class VinylRecordController {
    constructor(private readonly recordService: VinylRecordService) {}

    @ApiOperation({
        summary: 'Get all records',
        description: 'get all records',
    })
    @ApiResponse({
        status: 200,
        description: 'you successfully recieved all records',
    })
    @ApiBearerAuth('auth-jwt')
    @UseGuards(OptionalAuthGuard)
    @Get()
    async getVinylRecords(
        @Query() parameters: GetRecordsQuery,
        @Req() req: Request
    ): Promise<ResponseGetRecordDto[]> {
        console.log(req.user);

        if (!req.user && (parameters.sortColumn || parameters.sortOrder)) {
            throw new BadRequestException(
                'You dont have permission to sort due to not authorization'
            );
        }
        const response = await this.recordService.getVinylRecords(parameters);
        logger.info('You successfully recieved all records');
        return response;
    }

    @ApiOperation({
        summary: 'Get Record',
        description: 'Get record by Id',
    })
    @ApiParam({
        name: 'vinylId',
        type: String,
        description: 'Id of the vinyl record',
    })
    @ApiResponse({
        status: 200,
        description: 'you successfully get record by Id',
    })
    @Get(':vinylId')
    async getRecord(
        @Param('vinylId') vinylId: string
    ): Promise<ResponseGetRecordDto> {
        const response = await this.recordService.getRecrodById(vinylId);
        logger.info('you successfully get record by Id');
        return response;
    }

    @ApiOperation({
        summary: 'Create records',
        description: 'Create new Record',
    })
    @ApiResponse({
        status: 200,
        description: 'You successfully created new record',
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                name: { type: 'string' },
                description: { type: 'string' },
                price: { type: 'number' },
                image: { type: 'string', format: 'binary' },
            },
        },
    })
    @ApiBearerAuth('auth-jwt')
    @UseGuards(JwtAuthGuard, RolesGuards)
    @Roles(['ADMIN'])
    @UseInterceptors(FileInterceptor('image'))
    @Post('create')
    async createVinylRecord(
        @UploadedFile() file: Express.Multer.File,
        @Body() data: CreateRecordDto,
        @Req() req: Request
    ): Promise<ResponseCreateRecordDto> {
        const { id } = req.user as InnerTokenData;
        const response = await this.recordService.createVinylRecord({
            ...data,
            userId: id,
            image: file,
        });
        logger.info('You successfully created new record');
        return response;
    }

    @ApiOperation({ summary: 'update record', description: 'update record' })
    @ApiParam({
        type: String,
        name: 'vinylId',
        description: 'vinyl Id for updating record',
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                name: { type: 'string', nullable: true },
                description: { type: 'string', nullable: true },
                price: { type: 'number', nullable: true },
                image: { type: 'string', format: 'binary', nullable: true },
            },
        },
    })
    @UseGuards(JwtAuthGuard, RolesGuards)
    @Roles(['ADMIN'])
    @ApiBearerAuth('auth-jwt')
    @UseInterceptors(FileInterceptor('image'))
    @Patch(':vinylId')
    async updateRecord(
        @Param('vinylId') vinylId: string,
        @UploadedFile() file: Express.Multer.File,
        @Body() dto: UpdateRecordDto,
        @Req() req: Request
    ): Promise<ResponseUpdateRecordDto> {
        const { id } = req.user as InnerTokenData;
        return this.recordService.updateVinylRecord({
            ...dto,
            userId: id,
            image: file,
            vinylRecordId: vinylId,
        });
    }

    @ApiOperation({ summary: 'delete record', description: 'delete record' })
    @ApiResponse({
        status: 200,
        description: 'You successfully deleted this record',
    })
    @ApiParam({
        type: String,
        name: 'vinylId',
        description: 'Vinyl Id for delete',
    })
    @UseGuards(JwtAuthGuard, RolesGuards)
    @Roles(['ADMIN'])
    @ApiBearerAuth('auth-jwt')
    @Delete(':vinylId')
    async deleteRecord(@Param('vinylId') vinylId: string): Promise<string> {
        await this.recordService.deleteVinylRecord(vinylId);
        logger.info('You successfully delete record');
        return 'You successfully delete record';
    }
}
