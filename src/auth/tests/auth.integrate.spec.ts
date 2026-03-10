import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/user/user.entity';
import { AuthModule } from '../auth.module';
import { AuthService } from '../providers/auth.service';
import { TokenService } from '../providers/auth.token.service';
import { DataSource } from 'typeorm';
import { PostEntity } from 'src/post/post.entity';
import { LikeEntity } from 'src/like/like.entity';

describe('AuthModule', () => {
    let app: TestingModule;
    let authService: AuthService;
    let tokenService: TokenService;

    beforeAll(async () => {
        app = await Test.createTestingModule({
            imports: [
                ConfigModule.forRoot({
                    isGlobal: true,
                }),
                TypeOrmModule.forFeature([UserEntity, LikeEntity, PostEntity]),
                TypeOrmModule.forRootAsync({
                    inject: [ConfigService],
                    useFactory: async (config: ConfigService) => ({
                        type: 'mysql',
                        host: config.get<string>('DB_HOST_TEST'),
                        port: config.get<number>('DB_PORT_TEST'),
                        username: config.get<string>('DB_USER_TEST'),
                        database: config.get<string>('DB_NAME_TEST'),
                        password: config.get<string>('DB_PASSWORD_TEST'),
                        entities: [UserEntity, PostEntity, LikeEntity],
                        migrations: ['src/database/migrations/*.{ts}'],
                        autoLoadEntities: true,
                        migrationsTableName: 'migrationsApp',
                        migrationsRun: true,
                        synchronize: false,
                        logging: true,
                    }),
                }),
                AuthModule,
            ],
        }).compile();

        authService = app.get(AuthService);
        tokenService = app.get(TokenService);
    });

    afterEach(async () => {
        const dataSource = app.get(DataSource);

        await dataSource.query('SET FOREIGN_KEY_CHECKS = 0;');
        await dataSource.query('TRUNCATE TABLE user_entity');
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 1;');
    });

    afterAll(async () => {
        await app.close();
    });

    it('it should register new user', async () => {
        const result = await authService.register({
            firstname: 'Jhon',
            lastname: 'Clark',
            email: 'zom.mag@gmail.com',
            password: '11111111',
        });

        expect(result).toEqual({
            firstname: 'Jhon',
            lastname: 'Clark',
            email: 'zom.mag@gmail.com',
        });
    });

    it('it should login user', async () => {
        await authService.register({
            firstname: 'Jhon',
            lastname: 'Clark',
            email: 'zom.mag@gmail.com',
            password: '11111111',
        });

        const result = await authService.login({
            email: 'zom.mag@gmail.com',
            password: '11111111',
        });

        expect(result).toHaveProperty('accessToken');
        expect(result).toHaveProperty('refreshToken');
        expect(result.user.email).toEqual('zom.mag@gmail.com');
    });

    it('to get new access token', async () => {
        await authService.register({
            firstname: 'Jhon',
            lastname: 'Clark',
            email: 'zom.mag@gmail.com',
            password: '11111111',
        });

        const loginUser = await authService.login({
            email: 'zom.mag@gmail.com',
            password: '11111111',
        });

        const newToken = await authService.newToken(loginUser.refreshToken);

        expect(newToken).toHaveProperty('accessToken');
    });
});
