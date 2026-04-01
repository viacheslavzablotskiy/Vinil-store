import test from 'node:test';
import assert from 'assert';
import { Test } from '@nestjs/testing';
import { AppModule } from 'src/app.module';
import { NestApplication } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { UserService } from '../user.service';
import { UserEntity } from '../user.entity';
import { UserRole } from 'src/shared/types/request.user';

let app: NestApplication;
let dataSource: DataSource;
let userService: UserService;

test('User module', async (t) => {
    const module = await Test.createTestingModule({
        imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();

    dataSource = app.get(DataSource);
    userService = app.get(UserService);

    t.afterEach(async () => {
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 0;');
        await dataSource.query('TRUNCATE TABLE user_entity;');
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 1;');
    });

    t.after(async () => {
        await app.close();
    });

    await t.test('getuserById', async () => {
        await dataSource.query(`
        INSERT INTO user_entity (
            id, email, firstname, lastname, googleId,
            birthday, avatar, role, createdAt, updatedAt
        ) VALUES (
            '00000000-0000-0000-0000-000000000001', 'zlava.mag@gmail.com', 'zlava', 'mag',
            '101915867723648322129', NULL, 'avatars/1774029661734.jpg', 'ADMIN', NOW(), NOW()
        );
        `);
        const user = await userService.getUserById(
            '00000000-0000-0000-0000-000000000001'
        );

        assert.strictEqual(user.firstname, 'zlava');
    });

    await t.test('update user', async () => {
        await dataSource.query(`
        INSERT INTO user_entity (
            id, email, firstname, lastname, googleId,
            birthday, avatar, role, createdAt, updatedAt
        ) VALUES (
            '00000000-0000-0000-0000-000000000001', 'zlava.mag@gmail.com', 'zlava', 'mag',
            '101915867723648322129', NULL, 'avatars/1774029661734.jpg', 'ADMIN', NOW(), NOW()
        );
        `);

        const updatedUser = await userService.updateUser(
            {
                firstname: 'new firstname',
                lastname: 'new lastname',
                userId: '00000000-0000-0000-0000-000000000001',
            },
            {
                id: '00000000-0000-0000-0000-000000000001',
                email: 'zlava.mag@gmail.com',
                role: UserRole.ADMIN,
            }
        );

        assert.strictEqual(updatedUser.firstname, 'new firstname');
        assert.strictEqual(updatedUser.lastname, 'new lastname');
    });

    await t.test('delet user', async () => {
        await dataSource.query(`
        INSERT INTO user_entity (
            id, email, firstname, lastname, googleId,
            birthday, avatar, role, createdAt, updatedAt
        ) VALUES (
            '00000000-0000-0000-0000-000000000001', 'zlava.mag@gmail.com', 'zlava', 'mag',
            '101915867723648322129', NULL, 'avatars/1774029661734.jpg', 'ADMIN', NOW(), NOW()
        );
        `);

        await userService.deleteUser('00000000-0000-0000-0000-000000000001', {
            id: '00000000-0000-0000-0000-000000000001',
            email: 'zlava.mag@gmail.com',
            role: UserRole.ADMIN,
        });

        const isExsits = await dataSource.getRepository(UserEntity).findOneBy({
            id: '00000000-0000-0000-0000-000000000001',
        });

        assert.strictEqual(isExsits, null);
    });
});
