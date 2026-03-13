import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from '../user.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserEntity } from '../user.entity';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { myEmitter } from '../../shared/utils/event.email';
import { BadRequestException, NotFoundException } from '@nestjs/common';

jest.mock('../../shared/utils/event.email', () => ({
    myEmitter: {
        emit: jest.fn(),
    },
}));

const mockUserRepository = {
    findOneBy: jest.fn(),
    preload: jest.fn(),
    save: jest.fn(),
};

const mockConfigService = {
    get: jest.fn(),
};

const mockDataSource = {
    query: jest.fn(),
};

describe('User module', () => {
    let userService: UserService;

    beforeEach(async () => {
        jest.clearAllMocks();

        const app: TestingModule = await Test.createTestingModule({
            providers: [
                UserService,
                {
                    provide: getRepositoryToken(UserEntity),
                    useValue: mockUserRepository,
                },
                {
                    provide: ConfigService,
                    useValue: mockConfigService,
                },
                {
                    provide: DataSource,
                    useValue: mockDataSource,
                },
            ],
        }).compile();

        userService = app.get(UserService);
    });

    describe('get user by id', () => {
        it('it should return user by id', async () => {
            mockUserRepository.findOneBy.mockResolvedValue({
                id: '3j23nj2n3k2j3n2kjn32k3jn32kj',
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
            });

            const reslult = await userService.getUserById(
                '3j23nj2n3k2j3n2kjn32k3jn32kj'
            );

            expect(reslult).toEqual({
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
            });

            expect(mockUserRepository.findOneBy).toHaveBeenCalledWith({
                id: '3j23nj2n3k2j3n2kjn32k3jn32kj',
            });
        });

        it('it should throw errro due to not fundign user', async () => {
            mockUserRepository.findOneBy.mockResolvedValue(null);

            await expect(
                userService.getUserById('wr3n3nkjn3k')
            ).rejects.toThrow(
                new NotFoundException(
                    'User with id \'wr3n3nkjn3k\' does not exist'
                )
            );
        });
    });

    describe('update profile', () => {
        it('shuold successfully update the profile', async () => {
            const dto = {
                id: 'wewkwpefkwepwok22',
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
            };
            const { firstname, lastname, id, email } = dto;

            mockUserRepository.preload.mockResolvedValue(dto);
            mockConfigService.get.mockReturnValue('EMAIL_CHANNEL');
            mockUserRepository.save.mockResolvedValue(undefined);

            const result = await userService.updateMyProfile({
                firstname,
                lastname,
                userId: id,
            });

            expect(mockUserRepository.preload).toHaveBeenCalledWith({
                id: 'wewkwpefkwepwok22',
                firstname,
                lastname,
            });

            expect(myEmitter.emit).toHaveBeenCalledWith('EMAIL_CHANNEL', dto);
            expect(result).toEqual({
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.mag@gmail.com',
            });
        });

        it('should throw error if preload is null', async () => {
            mockUserRepository.preload.mockResolvedValue(null);

            await expect(
                userService.updateMyProfile({
                    userId: 'wewkwpefkwepwok22',
                    firstname: 'zlava',
                    lastname: 'vlad',
                })
            ).rejects.toThrow(new BadRequestException('Invalid data'));
        });
    });

    describe('should return people with his first post', () => {
        it('get this data', async () => {
            const dto = {
                firstname: 'zlava',
                lastname: 'vlad',
                email: 'zlava.amg@gmail.com',
                title: 'football',
                description: 'just post',
                createdAt: new Date().toISOString(),
                likeCount: 5,
            };
            mockDataSource.query.mockResolvedValue(dto);
            const reslult = await userService.getUserWithHisFirstPost();

            expect(mockDataSource.query).toHaveBeenCalled();
            expect(reslult).toEqual(dto);
        });
    });
});
