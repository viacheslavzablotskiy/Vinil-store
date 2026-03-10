import { Test, TestingModule } from '@nestjs/testing';
import { LikeService } from '../like.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LikeEntity } from '../like.entity';
import { PostEntity } from 'src/post/post.entity';
import { BadRequestException } from '@nestjs/common';

const mockLikeRepository = {
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
};

const mockPostRepository = {
    increment: jest.fn(),
    decrement: jest.fn(),
};

describe('LikeModule', () => {
    let likeService: LikeService;

    beforeAll(async () => {
        const app: TestingModule = await Test.createTestingModule({
            providers: [
                LikeService,
                {
                    provide: getRepositoryToken(LikeEntity),
                    useValue: mockLikeRepository,
                },
                {
                    provide: getRepositoryToken(PostEntity),
                    useValue: mockPostRepository,
                },
            ],
        }).compile();

        likeService = app.get(LikeService);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('create new like', () => {
        it('successful way to delete like', async () => {
            mockLikeRepository.delete.mockResolvedValue({ affected: 1 });
            mockPostRepository.decrement.mockResolvedValue(undefined);

            await likeService.deleteLike('111', '222');

            expect(mockLikeRepository.delete).toHaveBeenCalledWith({
                post: { id: '222' },
                user: { id: '111' },
            });

            expect(mockPostRepository.decrement).toHaveBeenCalledWith(
                { id: '222' },
                'likeCount',
                1
            );
        });

        it('like already exists', async () => {
            mockLikeRepository.create.mockReturnValue({
                id: 'erngwng2oing2o2o2ijo2ij32',
                userId: 'ermgioermoergmeogrieg',
                postId: 'gergeorgeorieogieijr',
                createdAt: '2017 ....',
            });

            mockLikeRepository.save.mockRejectedValue({
                code: 'ER_DUP_ENTRY',
                errno: 1062,
            });

            await expect(
                likeService.createLike('111111111', '22222222222')
            ).rejects.toThrow(
                new BadRequestException('User already liked this post')
            );
        });
    });

    describe('delete the like', () => {
        it('successful way to delete like', async () => {
            mockLikeRepository.delete.mockResolvedValue({ affected: 1 });
            mockPostRepository.decrement.mockResolvedValue(undefined);

            await likeService.deleteLike('111111', '222222');

            expect(mockLikeRepository.delete).toHaveBeenCalledWith({
                post: { id: '222222' },
                user: { id: '111111' },
            });

            expect(mockPostRepository.decrement).toHaveBeenCalledWith(
                { id: '222222' },
                'likeCount',
                1
            );
        });

        it('should throw if like does not exist', async () => {
            mockLikeRepository.delete.mockResolvedValue({ affected: 0 });

            await expect(
                likeService.deleteLike('111111', '222222')
            ).rejects.toThrow('User did not like this post');
        });
    });
});
