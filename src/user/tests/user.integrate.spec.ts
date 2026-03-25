import test from 'node:test';
import assert from 'assert';
import { Test } from '@nestjs/testing';
import { AppModule } from 'src/app.module';
import { NestApplication } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { UserService } from '../user.service';
import { AuthService } from 'src/auth/providers/auth.service';
import { UserEntity } from '../user.entity';

let app: NestApplication;
let dataSource: DataSource;
let userService: UserService;
let authService: AuthService;

test('User module', async (t) => {
    const module = await Test.createTestingModule({
        imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();

    dataSource = app.get(DataSource);
    userService = app.get(UserService);
    authService = app.get(AuthService);

    t.afterEach(async () => {
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 0;');
        await dataSource.query('TRUNCATE TABLE user_entity;');
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 1;');
    });

    t.after(async () => {
        await app.close();
    });

    await t.test('getuserById', async () => {
        const result = await authService.login({
            googleId: '101915867723648322129',
            firstname: 'zlava',
            lastname: 'mag',
            avatar: 'https://lh3.googleusercontent.com/a/ACg8ocKzJVVK77QIxt6GnBCVxJPLrajiSiiLAxGKTOgAzePT0tILTztx=s96-c',
            email: 'zlava.mag@gmail.com',
        });
        const user = await userService.getUserById(result.user.id);

        assert.strictEqual(user.firstname, result.user.firstname);
    });

    await t.test('update user', async () => {
        const result = await authService.login({
            googleId: '101915867723648322129',
            firstname: 'zlava',
            lastname: 'mag',
            avatar: 'https://lh3.googleusercontent.com/a/ACg8ocKzJVVK77QIxt6GnBCVxJPLrajiSiiLAxGKTOgAzePT0tILTztx=s96-c',
            email: 'zlava.mag@gmail.com',
        });

        const updatedUser = await userService.updateUser(
            {
                firstname: 'new firstname',
                lastname: 'new lastname',
                userId: result.user.id,
            },
            { ...result.user }
        );

        assert.strictEqual(updatedUser.firstname, 'new firstname');
        assert.strictEqual(updatedUser.lastname, 'new lastname');
    });

    await t.test('delet user', async () => {
        const result = await authService.login({
            googleId: '101915867723648322129',
            firstname: 'zlava',
            lastname: 'mag',
            avatar: 'https://lh3.googleusercontent.com/a/ACg8ocKzJVVK77QIxt6GnBCVxJPLrajiSiiLAxGKTOgAzePT0tILTztx=s96-c',
            email: 'zlava.mag@gmail.com',
        });

        await userService.deleteUser(result.user.id, result.user);

        const isExsits = await dataSource.getRepository(UserEntity).findOneBy({
            id: result.user.id,
        });

        assert.strictEqual(isExsits, null);
    });
});
