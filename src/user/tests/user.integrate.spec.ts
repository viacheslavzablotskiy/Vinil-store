import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { UserEntity } from '../user.entity';
import { PostEntity } from 'src/post/post.entity';
import { LikeEntity } from 'src/like/like.entity';
import { UserModule } from '../user.module';
import { UserService } from '../user.service';

describe('UserModule', () => {
    let app: TestingModule;
    let userService: UserService;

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
                UserModule,
            ],
        }).compile();

        userService = app.get(UserService);
    });

    afterEach(async () => {
        const dataSource = app.get(DataSource);

        await dataSource.query('SET FOREIGN_KEY_CHECKS = 0;');
        await dataSource.query('TRUNCATE TABLE post_entity');
        await dataSource.query('TRUNCATE TABLE user_entity');
        await dataSource.query('SET FOREIGN_KEY_CHECKS = 1;');
    });

    afterAll(async () => {
        await app.close();
    });

    it('it should be get user by id', async () => {
        const userRepo = app.get<Repository<UserEntity>>(
            getRepositoryToken(UserEntity)
        );

        const newUser = await userRepo.save(
            userRepo.create({
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
                password: '11111111',
            })
        );

        const getUser = await userService.getUserById(newUser.id);

        expect(getUser?.firstname).toEqual(newUser.firstname);
    });

    it('it should update profile', async () => {
        const dto = {
            firstname: 'zlav',
            lastname: 'vla',
        };

        const userRepo = app.get<Repository<UserEntity>>(
            getRepositoryToken(UserEntity)
        );

        const newUser = await userRepo.save(
            userRepo.create({
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
                password: '11111111',
            })
        );

        const updatedUser = await userService.updateMyProfile({
            ...dto,
            userId: newUser.id,
        });

        expect(updatedUser.firstname).toEqual(dto.firstname);
        expect(updatedUser.lastname).toEqual(dto.lastname);
    });

    it('it should return custom endpoint', async () => {
        const userRepo = app.get<Repository<UserEntity>>(
            getRepositoryToken(UserEntity)
        );
        const postRepo = app.get<Repository<PostEntity>>(
            getRepositoryToken(PostEntity)
        );
        const likeRepo = app.get<Repository<LikeEntity>>(
            getRepositoryToken(LikeEntity)
        );
        const newUser = await userRepo.save(
            userRepo.create({
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
                password: '11111111',
            })
        );
        const newPost = await postRepo.save(
            postRepo.create({
                title: 'footbal',
                description: 'just post',
                user: newUser,
                likeCount: 0,
            })
        );

        await likeRepo.save(
            likeRepo.create({
                post: newPost,
                user: newUser,
            })
        );

        const result = await userService.getUserWithHisFirstPost();

        expect(result).toEqual([
            {
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
                title: 'footbal',
                description: 'just post',
                likeCount: '1',
                createdAt: newPost.createdAt,
            },
        ]);
    });
});
