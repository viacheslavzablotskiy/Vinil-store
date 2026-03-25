import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PurchaseEntity } from 'src/purchase/purchase.entity';
import { VinylRecordEntity } from 'src/record/record.entity';
import { ReviewEntity } from 'src/review/review.entity';
import { UserEntity } from 'src/user/user.entity';

@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                type: 'mysql',
                host: config.get<string>('DB_HOST'),
                port: config.get<number>('DB_PORT'),
                username: config.get<string>('DB_USER'),
                database: config.get<string>('DB_NAME'),
                password: config.get<string>('DB_PASSWORD'),
                entities: [
                    UserEntity,
                    ReviewEntity,
                    VinylRecordEntity,
                    PurchaseEntity,
                ],
                synchronize: false,
                logging: true,
            }),
        }),
    ],
    exports: [TypeOrmModule],
})
export class DatabaseModule {}
