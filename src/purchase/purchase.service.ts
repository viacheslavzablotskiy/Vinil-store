import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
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
import { DataSource } from 'typeorm';
import { InnerTokenData } from 'src/shared/types/request.user';

export interface PaymentData {
    totalPurchasedVinyls: number;
    totalSpent: number;
    mostExpensiveVinyl?: {
        id: string;
        name: string;
        authorName: string;
        price: number;
    };
}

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
        private readonly stripService: StripeService,
        private readonly dataSource: DataSource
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

    async getPaymentInfo(data: InnerTokenData): Promise<PaymentData> {
        const sql = `
        SELECT
        (
            SELECT COUNT(p2.id) FROM purchase_entity p2 WHERE p2.status='PAID' AND p2.userId = ?) AS totalPurchasedVinyls,
        (
            SELECT SUM(p2.totalPrice) FROM purchase_entity p2 WHERE p2.status='PAID' AND p2.userId = ?) AS totalSpent,
        (
            SELECT MAX(p2.createdAt) FROM purchase_entity p2 WHERE p2.status='PAID' AND p2.userId = ?) AS lastPurchaseDate,

        (
            SELECT
            v.price

            FROM purchase_entity p3
            LEFT JOIN vinyl_record_entity v ON v.id = p3.vinylId
            LEFT JOIN user_entity u ON u.id = v.userId
            WHERE p3.status='PAID' AND p3.userId = ?
            ORDER BY v.price DESC
            LIMIT 1
        ) AS mostExpensiveVinyl
        FROM purchase_entity p
        WHERE p.status='PAID' AND p.userId = ?
        `;

        const sqlData: PaymentData[] = await this.dataSource.query(sql, [
            data.id,
            data.id,
            data.id,
            data.id,
            data.id,
        ]);
        if (!sqlData) {
            throw new BadRequestException('SQL error');
        }

        console.log(sqlData[0]);

        return sqlData[0];
    }
}

//         const sql = `SELECT
//     (SELECT COUNT(p2.id) FROM purchase_entity p2
//      WHERE p2.status = 'PAID' AND p2.userId = ?) AS totalPurchasedVinyls,

//     (SELECT SUM(p2.totalPrice) FROM purchase_entity p2
//      WHERE p2.status = 'PAID' AND p2.userId = ?) AS totalSpent,

//     (SELECT MAX(p2.createdAt) FROM purchase_entity p2
//      WHERE p2.status = 'PAID' AND p2.userId = ?) AS lastPurchaseDate,

//     (SELECT JSON_OBJECT(
//         'id', v.id,
//         'name', v.name,
//         'authorName', u.firstname,
//         'price', v.price
//      )
//      FROM purchase_entity p3
//      LEFT JOIN vinyl_record_entity v ON v.id = p3.vinylId
//      LEFT JOIN user_entity u ON u.id = v.userId
//      WHERE p3.status = 'PAID' AND p3.userId = ?
//      ORDER BY v.price DESC
//      LIMIT 1) AS mostExpensiveVinyl
// FROM DUAL;`;
//         const sql = `WITH stats AS (
//     SELECT
//         COUNT(*) OVER() AS totalPurchasedVinyls,
//         SUM(p.totalPrice) OVER() AS totalSpent,
//         MAX(p.createdAt) OVER() AS lastPurchaseDate,
//         p.id,
//         p.totalPrice,
//         v.id AS vinylId,
//         v.name AS vinylName,
//         u.firstname AS authorName,
//         ROW_NUMBER() OVER(ORDER BY p.totalPrice DESC) AS price_rank
//     FROM purchase_entity p
//     LEFT JOIN vinyl_record_entity v ON v.id = p.vinylId
//     LEFT JOIN user_entity u ON u.id = v.userId
//     WHERE p.status = 'PAID' AND p.userId = ?
// )
// SELECT DISTINCT
//     totalPurchasedVinyls,
//     totalSpent,
//     lastPurchaseDate,
//     JSON_OBJECT(
//         'id', FIRST_VALUE(vinylId) OVER(ORDER BY CASE WHEN price_rank = 1 THEN 0 ELSE 1 END),
//         'name', FIRST_VALUE(vinylName) OVER(ORDER BY CASE WHEN price_rank = 1 THEN 0 ELSE 1 END),
//         'authorName', FIRST_VALUE(authorName) OVER(ORDER BY CASE WHEN price_rank = 1 THEN 0 ELSE 1 END),
//         'price', FIRST_VALUE(totalPrice) OVER(ORDER BY CASE WHEN price_rank = 1 THEN 0 ELSE 1 END)
//     ) AS mostExpensiveVinyl
// FROM stats
// WHERE price_rank = 1
// LIMIT 1;`;
