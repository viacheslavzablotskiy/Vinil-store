import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import test from 'node:test';
import { AppModule } from 'src/app.module';
import { DataSource } from 'typeorm';
import { AuthService } from '../providers/auth.service';
import assert from 'node:assert';
import { UserEntity } from 'src/user/user.entity';

let app: INestApplication;
let dataSource: DataSource;
let authService: AuthService;

test('AuthModule', async (t) => {
    const module = await Test.createTestingModule({
        imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();

    dataSource = app.get(DataSource);
    authService = app.get(AuthService);

    t.afterEach(async () => {
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 0;');
        await dataSource.query('TRUNCATE TABLE user_entity;');
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 1;');
    });

    t.after(async () => {
        await app.close();
    });

    await t.test('login', async () => {
        const result = await authService.login({
            googleId: '101915867723648322129',
            firstname: 'zlava',
            lastname: 'mag',
            avatar: 'https://lh3.googleusercontent.com/a/ACg8ocKzJVVK77QIxt6GnBCVxJPLrajiSiiLAxGKTOgAzePT0tILTztx=s96-c',
            email: 'zlava.mag@gmail.com',
        });
        const user = await dataSource
            .getRepository(UserEntity)
            .findOneBy({ email: result.user.email });
        assert.strictEqual(result.user.email, 'zlava.mag@gmail.com');
        assert.ok(user);
    });

    await t.test('new token', async () => {
        const result = await authService.login({
            googleId: '101915867723648322129',
            firstname: 'zlava',
            lastname: 'mag',
            avatar: 'https://lh3.googleusercontent.com/a/ACg8ocKzJVVK77QIxt6GnBCVxJPLrajiSiiLAxGKTOgAzePT0tILTztx=s96-c',
            email: 'zlava.mag@gmail.com',
        });
        const newToken = await authService.newToken(result.refreshToken);

        assert.ok(newToken);
    });
});
