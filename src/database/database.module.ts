import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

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
                migrations: ['dist/src/database/migrations/*.{js,.ts}'],
                autoLoadEntities: true,
                migrationsTableName: 'migrationsApp',
                migrationsRun: true,
                synchronize: false,
                logging: true,
            }),
        }),
    ],
    exports: [TypeOrmModule],
})
export class DatabaseModule {}
