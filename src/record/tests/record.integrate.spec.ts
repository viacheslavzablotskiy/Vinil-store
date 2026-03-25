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
        await recordService.createVinylRecord({
            name: 'title',
            description: 'just description',
            price: 10,
            userId: user.user.id,
            image: undefined,
        });
        await recordService.createVinylRecord({
            name: 'title',
            description: 'just description',
            price: 10,
            userId: user.user.id,
            image: undefined,
        });
        const records = await recordService.getVinylRecords({
            limit: 10,
            page: 1,
        });

        console.log(records);

        assert.strictEqual(records.length, 3);
        assert.strictEqual(records[0].name, 'title');
        assert.strictEqual(records[0].description, 'just description');
        assert.strictEqual(records[0].price, 10);
    });

    await t.test('get record by id', async () => {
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
            .findOneBy({
                userId: user.user.id,
            });

        const recordById = await recordService.getRecrodById(record!.id);

        assert.strictEqual(recordById.name, 'title');
        assert.strictEqual(recordById.price, 10);
    });

    await t.test('create new record', async () => {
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
            .findOneBy({
                userId: user.user.id,
            });

        const recordById = await recordService.getRecrodById(record!.id);

        assert.strictEqual(recordById.name, 'title');
        assert.strictEqual(recordById.price, 10);
    });

    await t.test('update record', async () => {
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
            .findOneBy({
                userId: user.user.id,
            });

        const updatedRecord = await recordService.updateVinylRecord({
            price: 30,
            userId: user.user.id,
            vinylRecordId: record!.id,
        });

        assert.strictEqual(updatedRecord.price, 30);
        assert.strictEqual(updatedRecord.name, 'title');
    });

    await t.test('delete record', async () => {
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
            .findOneBy({
                userId: user.user.id,
            });

        await recordService.deleteVinylRecord(record!.id);

        const record1 = await dataSource
            .getRepository(VinylRecordEntity)
            .findOneBy({
                id: record!.id,
            });

        assert.strictEqual(record1, null);
    });
});
