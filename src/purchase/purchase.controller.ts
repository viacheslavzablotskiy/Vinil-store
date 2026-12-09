import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiBody,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { type Request } from 'express';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { Roles } from 'src/common/common.decorator';
import { RolesGuards } from 'src/common/common.guard';
import {
    CreatePurchaseDto,
    CreatePurchaseResponseDto,
} from './validators/create.purchase.dto';
import { PurchaseService } from './purchase.service';
import { InnerTokenData } from 'src/shared/types/request.user';
import logger from 'src/shared/utils/logger';
import { type PaymentData } from './purchase.service';

@ApiTags('Purchase')
@UseGuards(JwtAuthGuard, RolesGuards)
@Roles(['USER', 'ADMIN'])
@Controller('purchase')
export class PurchaseController {
    constructor(private readonly purchaseService: PurchaseService) {}

    @ApiOperation({
        summary: 'create purchase',
        description: 'create purchase',
    })
    @ApiBody({ type: CreatePurchaseDto })
    @ApiResponse({
        status: 200,
        type: CreatePurchaseResponseDto,
        description: 'purchase was successfully completed',
    })
    @ApiBearerAuth('auth-jwt')
    @Post()
    async createPurchase(
        @Req() req: Request,
        @Body() dto: CreatePurchaseDto
    ): Promise<{ clientSecret: string | null }> {
        const { id } = req.user as InnerTokenData;
        const resposne: { clientSecret: string | null } =
            await this.purchaseService.createPurchase(id, dto);
        logger.info('purchase was successfully completed');
        return resposne;
    }

    @ApiOperation({ summary: 'get payment info' })
    @ApiResponse({
        status: 200,
        description: 'you successfully recieved payment info',
    })
    @ApiBearerAuth('auth-jwt')
    @Get()
    async getInfo(@Req() req: Request): Promise<PaymentData> {
        const userData = req.user as InnerTokenData;
        const response = await this.purchaseService.getPaymentInfo(userData);
        logger.info('you successfully recieved payment info');
        return response;
    }
}
