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
        const user = await authService.login({
            googleId: '101915867723648322129',
            firstname: 'zlava',
            lastname: 'mag',
            avatar: 'https://lh3.googleusercontent.com/a/ACg8ocKzJVVK77QIxt6GnBCVxJPLrajiSiiLAxGKTOgAzePT0tILTztx=s96-c',
            email: 'zlava.mag@gmail.com',
        });

        await recordService.createVinylRecord({
            name: 'title',
            description: 'just description',
            price: 10,
            userId: user.user.id,
            image: undefined,
        });
        const record = await dataSource
            .getRepository(VinylRecordEntity)
            .findOneBy({ userId: user.user.id });
        const newPurchase = await purchaseService.createPurchase(user.user.id, {
            vinylId: record!.id,
            quantity: 2,
        });

        assert.ok(newPurchase);
        assert.strictEqual(typeof record, 'object');
    });
});
