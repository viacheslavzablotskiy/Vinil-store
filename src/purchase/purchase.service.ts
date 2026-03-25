import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PurchaseEntity } from './purchase.entity';
import { Repository } from 'typeorm';
import myEmitter from 'src/shared/utils/email.notification';
import { ConfigService } from '@nestjs/config';
import { UserEntity } from 'src/user/user.entity';
import { CreatePurchaseDto } from './validators/create.purchase.dto';
import { PaymentStatus } from 'src/shared/types/payment.type';
import { VinylRecordEntity } from 'src/record/record.entity';
import { StripeService } from 'src/stripe/strip.service';

@Injectable()
export class PurchaseService {
    constructor(
        @InjectRepository(PurchaseEntity)
        private readonly repositoryPurchase: Repository<PurchaseEntity>,
        @InjectRepository(UserEntity)
        private readonly repositoryUser: Repository<UserEntity>,
        @InjectRepository(VinylRecordEntity)
        private readonly repositoryRecord: Repository<VinylRecordEntity>,
        private readonly config: ConfigService,
        private readonly stripService: StripeService
    ) {}

    async createPurchase(
        userId: string,
        dto: CreatePurchaseDto
    ): Promise<{ clientSecret: string | null }> {
        const currentUser = await this.repositoryUser.findOne({
            where: { id: userId },
        });
        const currentVinylRecord = await this.repositoryRecord.findOneBy({
            id: dto.vinylId,
        });
        if (!currentUser)
            throw new NotFoundException(
                `User with id '${userId}' does not exist`
            );
        if (!currentVinylRecord)
            throw new NotFoundException(
                `Vinyl Record with id '${dto.vinylId}' does not exist`
            );

        const newPurchase = this.repositoryPurchase.create({
            userId,
            vinylId: dto.vinylId,
            quantity: dto.quantity,
            totalPrice: dto.quantity * currentVinylRecord.price,
            status: PaymentStatus.PENDING,
        });
        const purchase = await this.repositoryPurchase.save(newPurchase);

        const intent = await this.stripService.createPaymentIntent(
            newPurchase.totalPrice,
            purchase.id
        );
        console.log(intent.id);

        purchase.stripePaymentIntentId = intent.id;

        await this.repositoryPurchase.save(purchase);

        myEmitter.emit(
            this.config.get<string>('EMAIL_CHANNEL_NAME', ''),
            currentUser
        );

        return { clientSecret: intent.client_secret };
    }
}
