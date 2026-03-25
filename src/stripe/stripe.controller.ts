import { Controller, Inject, Post, Req, UseGuards } from '@nestjs/common';
import { StripeService } from './strip.service';
import { type Request } from 'express';

@Controller('stripe')
export class StripeWebHookController {
    constructor(private readonly stripService: StripeService) {}

    @Post('webhook')
    async handlewebHook(@Req() req: Request): Promise<boolean> {
        const sig = req.headers['stripe-signature'] as string;
        const response = await this.stripService.handleWebHook(req, sig);
        return response;
    }
}
