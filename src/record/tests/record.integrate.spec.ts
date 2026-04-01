import test from 'node:test';
import assert from 'assert';
import { VinylRecordService } from '../record.service';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { NestApplication } from '@nestjs/core';
import { AppModule } from 'src/app.module';
import { AuthService } from 'src/auth/providers/auth.service';
import { VinylRecordEntity } from '../record.entity';

let app: NestApplication;
let dataSource: DataSource;
let recordService: VinylRecordService;
let authService: AuthService;

test('Record Module', async (t) => {
    const module = await Test.createTestingModule({
        imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();

    dataSource = app.get(DataSource);
    recordService = app.get(VinylRecordService);
    authService = app.get(AuthService);

    t.afterEach(async () => {
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 0;');
        await dataSource.query('TRUNCATE TABLE user_entity;');
        await dataSource.query('TRUNCATE TABLE vinyl_record_entity;');
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 1;');
    });

    t.after(async () => {
        await app.close();
    });

    await t.test('get records', async () => {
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
        const records = await recordService.getVinylRecords({
            limit: 10,
            page: 1,
        });

        console.log(records);

        assert.strictEqual(records[0].name, 'Dark Side of the Moon');
        assert.strictEqual(
            records[0].description,
            'Legendary Pink Floyd album'
        );
        assert.strictEqual(records[0].price, 2999);
    });

    await t.test('get record by id', async () => {
        await dataSource.query(`
        INSERT INTO user_entity (
            id, email, firstname, lastname, googleId,
            birthday, avatar, role, createdAt, updatedAt
        ) VALUES (
            '00000000-0000-0000-0000-000000000001', 'zlava.mag@gmail.com', 'zlava', 'mag',
            '101915867723648322129', NULL, 'avatars/1774029661734.jpg', 'ADMIN', NOW(), NOW()
        );
        `);

        await recordService.createVinylRecord({
            name: 'title',
            description: 'just description',
            price: 10,
            userId: '00000000-0000-0000-0000-000000000001',
            image: undefined,
        });

        const record = await dataSource
            .getRepository(VinylRecordEntity)
            .findOneBy({
                userId: '00000000-0000-0000-0000-000000000001',
            });

        const recordById = await recordService.getRecrodById(record!.id);

        assert.strictEqual(recordById.name, 'title');
        assert.strictEqual(recordById.price, 10);
    });

    await t.test('create new record', async () => {
        await dataSource.query(`
        INSERT INTO user_entity (
            id, email, firstname, lastname, googleId,
            birthday, avatar, role, createdAt, updatedAt
        ) VALUES (
            '00000000-0000-0000-0000-000000000001', 'zlava.mag@gmail.com', 'zlava', 'mag',
            '101915867723648322129', NULL, 'avatars/1774029661734.jpg', 'ADMIN', NOW(), NOW()
        );
        `);

        await recordService.createVinylRecord({
            name: 'title',
            description: 'just description',
            price: 10,
            userId: '00000000-0000-0000-0000-000000000001',
            image: undefined,
        });

        const record = await dataSource
            .getRepository(VinylRecordEntity)
            .findOneBy({
                userId: '00000000-0000-0000-0000-000000000001',
            });

        const recordById = await recordService.getRecrodById(record!.id);

        assert.strictEqual(recordById.name, 'title');
        assert.strictEqual(recordById.price, 10);
    });

    await t.test('update record', async () => {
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

        const updatedRecord = await recordService.updateVinylRecord({
            price: 30,
            userId: '00000000-0000-0000-0000-000000000001',
            vinylRecordId: '00000000-0000-0000-0000-000000000101',
        });

        assert.strictEqual(updatedRecord.price, 30);
        assert.strictEqual(updatedRecord.name, 'Dark Side of the Moon');
    });

    await t.test('delete record', async () => {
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

        await recordService.deleteVinylRecord(
            '00000000-0000-0000-0000-000000000101'
        );

        const record1 = await dataSource
            .getRepository(VinylRecordEntity)
            .findOneBy({
                id: '00000000-0000-0000-0000-000000000101',
            });

        assert.strictEqual(record1, null);
    });
});
