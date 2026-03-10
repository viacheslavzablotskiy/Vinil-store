import { Test, TestingModule } from '@nestjs/testing';
import { PostModule } from '../post.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/user/user.entity';
import { PostEntity } from '../post.entity';
import { LikeEntity } from 'src/like/like.entity';
import { DataSource, Repository } from 'typeorm';
import { PostService } from '../post.service';

describe('PostModule', () => {
    let app: TestingModule;
    let postService: PostService;

    beforeAll(async () => {
        app = await Test.createTestingModule({
            imports: [
                ConfigModule.forRoot({ isGlobal: true }),
                TypeOrmModule.forFeature([UserEntity, PostEntity, LikeEntity]),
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
                PostModule,
            ],
        }).compile();

        postService = app.get(PostService);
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

    it('should create new post', async () => {
        const userRepo = app.get<Repository<UserEntity>>(
            getRepositoryToken(UserEntity)
        );

        const newUser = await userRepo.save(
            userRepo.create({
                firstname: 'zlava',
                lastname: 'mag',
                email: 'logan.mag@gmail.com',
                password: '111111111',
            })
        );
        const result = await postService.createPost({
            title: 'Football',
            description: 'Just post',

            userId: newUser.id,
        });

        expect(result.title).toEqual('Football');
        expect(result.authorName).toEqual(newUser.firstname);
    });

    it('should update post', async () => {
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
                email: 'g.mag@gmail.com',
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
        const result = await postService.updatePost({
            title: 'Footbal',
            description: 'just possss',
            userId: newUser.id,
            postId: newPost.id,
        });

        expect(result.title).toEqual('Footbal');
        expect(result.description).toEqual('just possss');
    });

    it('should delete posts', async () => {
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
                email: 'g.mag@gmail.com',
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

        await postService.deletePost(newPost.id, newUser.id);
        const result = await postRepo.findOne({
            where: { id: newPost.id },
        });

        expect(result).toEqual(null);
    });

    it('should return post by id', async () => {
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
                email: 'g.mag@gmail.com',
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

        const result = await postService.getPostById(newPost.id, newUser.id);

        expect(result.title).toEqual('Football');
        expect(result.description).toEqual('Just post');
    });

    it('should return all posts', async () => {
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
                email: 'goal.mag@gmail.com',
                password: '111111111',
            })
        );

        const newUser2 = await userRepo.save(
            userRepo.create({
                firstname: 'vlad',
                lastname: 'mag',
                email: 'logan.mag@gmail.com',
                password: '111111111',
            })
        );

        await postRepo.save(
            postRepo.create({
                title: 'Football',
                description: 'Just post',
                likeCount: 0,
                user: newUser,
            })
        );

        await postRepo.save(
            postRepo.create({
                title: 'Football',
                description: 'Just post',
                likeCount: 0,
                user: newUser2,
            })
        );
        const result = await postService.getAllPosts({
            limit: 10,
            page: 1,
            userId: newUser.id,
        });

        expect(result.posts.length).toEqual(2);
    });

    it('should return all posts', async () => {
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
                email: 'g.mag@gmail.com',
                password: '111111111',
            })
        );

        const newUser2 = await userRepo.save(
            userRepo.create({
                firstname: 'v',
                lastname: 'g',
                email: 'l.mag@gmail.com',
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

        const newPost2 = await postRepo.save(
            postRepo.create({
                title: 'Football',
                description: 'Just post',
                likeCount: 0,
                user: newUser2,
            })
        );
        const result = await postService.getMyPosts({
            limit: 10,
            page: 1,
            userId: newUser.id,
        });

        expect(result.posts.length).toEqual(1);
        expect(result.posts[0].authorName).toEqual('zlava');
    });
});
