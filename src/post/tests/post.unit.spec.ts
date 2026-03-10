import { Test, TestingModule } from '@nestjs/testing';
import { PostService } from '../post.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PostEntity } from '../post.entity';
import { UserEntity } from 'src/user/user.entity';
import { LikeEntity } from 'src/like/like.entity';
import { BadRequestException, NotFoundException } from '@nestjs/common';

const mockPostRepository = {
    create: jest.fn(),
    save: jest.fn(),
    preload: jest.fn(),
    delete: jest.fn(),
    findByOne: jest.fn(),
    find: jest.fn(),
    findOneBy: jest.fn(),
};

const mockUserRepository = {
    find: jest.fn(),
    findOneBy: jest.fn(),
};

const mockLikeRepository = {
    findBy: jest.fn(),
    findOne: jest.fn(),
};

describe('PostModule', () => {
    let postService: PostService;

    beforeEach(async () => {
        jest.clearAllMocks();
        const app: TestingModule = await Test.createTestingModule({
            providers: [
                PostService,
                {
                    provide: getRepositoryToken(PostEntity),
                    useValue: mockPostRepository,
                },
                {
                    provide: getRepositoryToken(UserEntity),
                    useValue: mockUserRepository,
                },
                {
                    provide: getRepositoryToken(LikeEntity),
                    useValue: mockLikeRepository,
                },
            ],
        }).compile();

        postService = app.get(PostService);
    });

    describe('createPost', () => {
        it('successfully create post', async () => {
            mockUserRepository.findOneBy.mockResolvedValue({
                id: '1mi1on11ion1o1i1',
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
            });

            mockPostRepository.create.mockReturnValue({
                title: 'Football',
                description: 'Nice post',
                likeCount: 0,
                createdAt: new Date().toISOString(),
            });

            mockPostRepository.save.mockResolvedValue(undefined);

            const result = await postService.createPost({
                userId: '1mi1on11ion1o1i1',
                title: 'Football',
                description: 'Nice post',
            });

            expect(result.title).toBe('Football');
            expect(result.authorName).toBe('zlava');
            expect(result.isLiked).toBe(false);
            expect(mockPostRepository.save).toHaveBeenCalled();
        });

        it('if we have not found user', async () => {
            mockUserRepository.findOneBy.mockResolvedValue(null);

            await expect(
                postService.createPost({
                    userId: '3r23j2n32j23',
                    title: 'Football',
                    description: 'Nice post',
                })
            ).rejects.toThrow(
                new NotFoundException(
                    "User with this id '3r23j2n32j23' does not exist"
                )
            );
        });
    });

    describe('updatePost', () => {
        it('post was successfuly updated', async () => {
            mockUserRepository.findOneBy.mockResolvedValue({
                id: '1mi1on11ion1o1i1',
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
            });

            mockPostRepository.preload.mockResolvedValue({
                id: '223m23n2j23n3kj2n',
                userId: '1mi1on11ion1o1i1',
                title: 'Football2',
                description: 'just post',
                likeCount: 5,
                createdAt: new Date().toISOString(),
            });

            mockLikeRepository.findOne.mockResolvedValue(null);
            mockPostRepository.save.mockResolvedValue(undefined);

            const result = await postService.updatePost({
                userId: '1mi1on11ion1o1i1',
                postId: '223m23n2j23n3kj2n',
                title: 'Football2',
                description: 'just post',
            });

            expect(result.title).toEqual('Football2');
            expect(result.authorName).toBe('zlava');
            expect(result.isLiked).toBe(false);
        });

        it('if we have not found user', async () => {
            mockUserRepository.findOneBy.mockResolvedValue(null);

            await expect(
                postService.updatePost({
                    userId: '1mi1on11ion1o1i1',
                    postId: '223m23n2j23n3kj2n',
                    title: 'Football2',
                    description: 'just post',
                })
            ).rejects.toThrow(
                new NotFoundException(
                    "User with id '1mi1on11ion1o1i1' does not exist"
                )
            );
        });

        it('If user is not author', async () => {
            mockUserRepository.findOneBy.mockResolvedValue({
                id: '1mi1on11ion1o1i1',
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
            });

            mockPostRepository.preload.mockResolvedValue({
                id: '223m23n2j23n3kj2n',
                userId: '1mi1on11ion1o1i1',
                title: 'Football',
                description: 'just post',
                likeCount: 5,
                createdAt: new Date().toISOString(),
            });

            await expect(
                postService.updatePost({
                    userId: '1mi1on11ion1i1',
                    postId: '223m23n2j23n3kj2n',
                    title: 'Football',
                    description: 'just post',
                })
            ).rejects.toThrow(
                new BadRequestException(
                    'You are not author of this post or data is not valid'
                )
            );
        });
    });

    describe('deletePost', () => {
        it('post successfully deleted', async () => {
            mockPostRepository.delete.mockResolvedValue({ affected: 1 });

            await expect(
                postService.deletePost('223m23n2j23n3kj2n', '1mi1on11ion1o1i1')
            ).resolves.not.toThrow();

            expect(mockPostRepository.delete).toHaveBeenCalledWith({
                id: '223m23n2j23n3kj2n',
                user: { id: '1mi1on11ion1o1i1' },
            });
        });

        it('if post does not exist', async () => {
            mockPostRepository.delete.mockResolvedValue({ affected: 0 });

            await expect(
                postService.deletePost('223m23n2j23n3kj2n', '1mi1on11ion1o1i1')
            ).rejects.toThrow(
                new BadRequestException(
                    "Post with id '223m23n2j23n3kj2n' does not exist"
                )
            );
        });
    });

    describe('getOrderBy', () => {
        it('return needing sorting', () => {
            const result = postService.getOrderBy('createdAt', 'DESC');
            expect(result).toEqual({ createdAt: 'DESC' });
        });
    });

    describe('getWhere', () => {
        it('filter by min and max likes', () => {
            const result = postService.getWhere({
                minLikes: 1,
                maxLikes: 5,
                page: 1,
                limit: 20,
            });
            expect(result).toHaveProperty('likeCount');
        });

        it('filter by titlename', () => {
            const result = postService.getWhere({
                titleName: 'foo',
                page: 1,
                limit: 20,
            });
            expect(result).toHaveProperty('title');
        });

        it('filter by data', () => {
            const result = postService.getWhere({
                startDate: '2024-01-01',
                endDate: '2024-02-01',
                limit: 20,
                page: 1,
            });
            expect(result).toHaveProperty('createdAt');
        });
    });

    describe('getPostById', () => {
        it('get post', async () => {
            const post = {
                id: '223m23n2j23n3kj2n',
                title: 'Football',
                description: 'just post',
                createdAt: new Date().toISOString(),
                likeCount: 5,
            };

            const user = {
                id: '1mi1on11ion1o1i1',
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
            };

            mockPostRepository.findOneBy.mockResolvedValue(post);
            mockUserRepository.findOneBy.mockResolvedValue(user);
            mockLikeRepository.findOne.mockResolvedValue(null);

            const result = await postService.getPostById(
                '223m23n2j23n3kj2n',
                '1mi1on11ion1o1i1'
            );

            expect(result).toEqual({
                title: 'Football',
                description: 'just post',
                authorName: 'zlava',
                createdAt: post.createdAt,
                isLiked: false,
                likeCount: 5,
            });
        });

        it('post does not exist', async () => {
            mockPostRepository.findOneBy.mockResolvedValue(null);

            await expect(
                postService.getPostById('223m23n2j23n3kj2n', '1mi1on11ion1o1i1')
            ).rejects.toThrow(
                new NotFoundException(
                    "Post with id '223m23n2j23n3kj2n' does not exist"
                )
            );
        });

        it('user  does not exist', async () => {
            mockPostRepository.findOneBy.mockResolvedValue({
                id: '223m23n2j23n3kj2n',
                title: 'Football',
                description: 'just post',
                createdAt: new Date().toISOString(),
                likeCount: 5,
            });
            mockUserRepository.findOneBy.mockResolvedValue(null);

            await expect(
                postService.getPostById('223m23n2j23n3kj2n', '1mi1on11ion1o1i1')
            ).rejects.toThrow(
                new NotFoundException(
                    "User with id '1mi1on11ion1o1i1' does not exist"
                )
            );
        });

        it('if like is true', async () => {
            mockPostRepository.findOneBy.mockResolvedValue({
                id: '223m23n2j23n3kj2n',
                title: 'Football',
                description: 'just post',
                createdAt: new Date().toISOString(),
                likeCount: 5,
            });

            mockUserRepository.findOneBy.mockResolvedValue({
                id: '1mi1on11ion1o1i1',
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
            });

            mockLikeRepository.findOne.mockResolvedValue({
                id: '23tpeorgkperoke1',
                postId: '223m23n2j23n3kj2n',
                userId: '1mi1on11ion1o1i1',
            });

            const result = await postService.getPostById(
                '223m23n2j23n3kj2n',
                '1mi1on11ion1o1i1'
            );

            expect(result.isLiked).toBe(true);
        });
    });

    describe('getAllPosts', () => {
        it('get all posts', async () => {
            const posts = [
                {
                    id: '223m23n2j23n3kj2n',
                    userId: '1mi1on11ion1o1i1',
                    title: 'Football',
                    description: 'just post',
                    createdAt: new Date().toISOString(),
                    likeCount: 5,
                },
            ];
            mockPostRepository.find.mockResolvedValue(posts);
            mockLikeRepository.findBy.mockResolvedValue([]);
            mockUserRepository.find.mockResolvedValue([
                {
                    id: '1mi1on11ion1o1i1',
                    firstname: 'zlava',
                    lastname: 'vlad',
                    email: 'zlava.mag@gmail.com',
                },
            ]);

            const result = await postService.getAllPosts({
                page: 1,
                limit: 10,
                userId: '1mi1on11ion1o1i1',
            });

            expect(mockPostRepository.find).toHaveBeenCalled();
            expect(result.posts.length).toBe(1);
            expect(result.posts[0].authorName).toBe('zlava');
            expect(result.posts[0].isLiked).toBe(false);
        });

        it('retrun if posts we dont have', async () => {
            mockPostRepository.find.mockResolvedValue([]);
            mockLikeRepository.findBy.mockResolvedValue([]);
            mockUserRepository.find.mockResolvedValue([]);

            const result = await postService.getAllPosts({
                page: 1,
                limit: 10,
                userId: 'user1',
            });

            expect(result.posts).toEqual([]);
        });
    });

    describe('getMyPosts', () => {
        it('get all my posts', async () => {
            const posts = [
                {
                    id: '223m23n2j23n3kj2n',
                    userId: '1mi1on11ion1o1i1',
                    title: 'Football',
                    description: 'just post',
                    createdAt: new Date().toISOString(),
                    likeCount: 5,
                },
            ];

            mockPostRepository.find.mockResolvedValue(posts);
            mockLikeRepository.findBy.mockResolvedValue([]);
            mockUserRepository.find.mockResolvedValue([
                {
                    id: '1mi1on11ion1o1i1',
                    firstname: 'zlava',
                    lastname: 'vlad',
                    email: 'zlava.mag@gmail.com',
                },
            ]);

            const result = await postService.getMyPosts({
                page: 1,
                limit: 10,
                userId: '1mi1on11ion1o1i1',
            });

            expect(mockPostRepository.find).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({
                        user: { id: '1mi1on11ion1o1i1' },
                    }),
                })
            );

            expect(result.posts.length).toBe(1);
            expect(result.posts[0].authorName).toBe('zlava');
        });

        it('if we dont have posts', async () => {
            mockPostRepository.find.mockResolvedValue([]);
            mockLikeRepository.findBy.mockResolvedValue([]);
            mockUserRepository.find.mockResolvedValue([]);

            const result = await postService.getMyPosts({
                page: 1,
                limit: 10,
                userId: '1mi1on11ion1o1i1',
            });

            expect(result.posts).toEqual([]);
        });
    });
});
