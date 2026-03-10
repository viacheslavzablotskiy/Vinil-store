import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { PostEntity } from 'src/post/post.entity';
import { UserEntity } from 'src/user/user.entity';
import { LikeEntity } from '../like.entity';
import { LikeModule } from '../like.module';
import { LikeService } from '../like.service';
import { DataSource, Repository } from 'typeorm';

describe('LikeModule', () => {
    let app: TestingModule;
    let likeService: LikeService;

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
                LikeModule,
            ],
        }).compile();

        likeService = app.get(LikeService);
    });

    afterEach(async () => {
        const dataSource = app.get(DataSource);

        await dataSource.query('SET FOREIGN_KEY_CHECKS = 0;');
        await dataSource.query('TRUNCATE TABLE like_entity');
        await dataSource.query('TRUNCATE TABLE post_entity');
        await dataSource.query('TRUNCATE TABLE user_entity');

        await dataSource.query('SET FOREIGN_KEY_CHECKS = 1;');
    });

    afterAll(async () => {
        await app.close();
    });

    it('it should create new like', async () => {
        const userRepo = app.get<Repository<UserEntity>>(
            getRepositoryToken(UserEntity)
        );
        const postRepo = app.get<Repository<PostEntity>>(
            getRepositoryToken(PostEntity)
        );
        const newUser = await userRepo.save(
            userRepo.create({
                firstname: 'zlava',
                lastname: 'mag',
                email: 'zlava.mag@gmail.com',
                password: '111111111',
            })
        );

        const newPost = await postRepo.save(
            postRepo.create({
                title: 'Football',
                description: 'Just post',
                likeCount: 0,
                user: newUser,
            })
        );
        await likeService.createLike(newUser.id, newPost.id);

        const updatedPost = await postRepo.findOneBy({ id: newPost.id });

        expect(updatedPost?.likeCount).toEqual(1);
    });

    it('it should delete like form the post', async () => {
        const userRepo = app.get<Repository<UserEntity>>(
            getRepositoryToken(UserEntity)
        );
        const postRepo = app.get<Repository<PostEntity>>(
            getRepositoryToken(PostEntity)
        );

        const newUser = userRepo.create({
            firstname: 'zlava',
            lastname: 'mag',
            email: 'zlava.mag@gmail.com',
            password: '111111111',
        });
        await userRepo.save(newUser);
        const newPost = postRepo.create({
            title: 'Football',
            description: 'Just post',
            likeCount: 0,
            user: newUser,
        });
        await postRepo.save(newPost);

        await likeService.createLike(newUser.id, newPost.id);

        await likeService.deleteLike(newUser.id, newPost.id);

        const updatedPost = await postRepo.findOneBy({ id: newPost.id });

        expect(updatedPost?.likeCount).toEqual(0);
    });
});
