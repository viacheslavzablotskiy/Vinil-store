import { NestApplication } from '@nestjs/core';
import test from 'node:test';
import assert from 'assert';
import { DataSource } from 'typeorm';
import { PurchaseService } from '../purchase.service';
import { AuthService } from 'src/auth/providers/auth.service';
import { VinylRecordService } from 'src/record/record.service';
import { Test } from '@nestjs/testing';
import { AppModule } from 'src/app.module';
import { VinylRecordEntity } from 'src/record/record.entity';

let app: NestApplication;
let dataSource: DataSource;
let purchaseService: PurchaseService;
let authService: AuthService;
let recordService: VinylRecordService;

test('Purchase Module', async (t) => {
    const module = await Test.createTestingModule({
        imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();

    dataSource = app.get(DataSource);
    authService = app.get(AuthService);
    purchaseService = app.get(PurchaseService);
    recordService = app.get(VinylRecordService);

    t.afterEach(async () => {
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 0;');
        await dataSource.query('TRUNCATE TABLE user_entity;');
        await dataSource.query('TRUNCATE TABLE vinyl_record_entity;');
        await dataSource.query('TRUNCATE TABLE purchase_entity;');
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 1;');
    });

    t.after(async () => {
        await app.close();
    });

    t.test('create purchase', async () => {
        await dataSource.query(`
        INSERT INTO user_entity (
            id, email, firstname, lastname, googleId,
            birthday, avatar, role, createdAt, updatedAt
        ) VALUES (
            '00000000-0000-0000-0000-000000000001', 'zlava.mag@gmail.com', 'zlava', 'mag',
            '101915867723648322129', NULL, 'avatars/1774029661734.jpg', 'ADMIN', NOW(), NOW()
        );
        `);
        await dataSource.query(`
        INSERT INTO vinyl_record_entity (
        id, name, userId, description, image, price, createdAt, updatedAt
        ) VALUES (
        '00000000-0000-0000-0000-000000000101', 'Dark Side of the Moon',
        '00000000-0000-0000-0000-000000000001', 'Legendary Pink Floyd album',
        NULL, 2999, NOW(), NOW()
        );
        `);
        const newPurchase = await purchaseService.createPurchase(
            '00000000-0000-0000-0000-000000000001',
            {
                vinylId: '00000000-0000-0000-0000-000000000101',
                quantity: 2,
            }
        );

        assert.ok(newPurchase);
    });
});
