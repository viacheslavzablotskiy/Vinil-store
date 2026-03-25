import { VinylRecordEntity } from 'src/record/record.entity';
import { UserRole } from 'src/shared/types/request.user';
import { UserEntity } from 'src/user/user.entity';
import { MigrationInterface, QueryRunner } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

export class InitialData1774387705062 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        const user1 = {
            id: uuidv4(),
            firstname: 'alex',
            lastname: 'mag',
            avatar: 'avatars/1774029661734.jpg',
            email: 'alex.mag@gmail.com',
            googleId: '123',
            birthday: new Date(),
            role: UserRole.ADMIN,
            createdAt: new Date(),
            updatedAt: new Date(),
        } as UserEntity;

        const user2: UserEntity = {
            id: uuidv4(),
            firstname: 'vlad',
            lastname: 'mag',
            avatar: 'avatars/1774029661734.jpg',
            email: 'vlad.mag@gmail.com',
            googleId: '1234',
            birthday: new Date(),
            role: UserRole.ADMIN,
            createdAt: new Date(),
            updatedAt: new Date(),
        } as UserEntity;

        const user3: UserEntity = {
            id: uuidv4(),
            firstname: 'igor',
            lastname: 'mag',
            avatar: 'avatars/1774029661734.jpg',
            email: 'igor.mag@gmail.com',
            googleId: '12',
            birthday: new Date(),
            role: UserRole.ADMIN,
            createdAt: new Date(),
            updatedAt: new Date(),
        } as UserEntity;
        const users = [user1.id, user2.id, user3.id];
        const titles = [
            'Blue Train',
            'Kind of Blue',
            'Abbey Road',
            'Back in Black',
        ];
        const descriptions = [
            'Classic jazz',
            'Legendary rock',
            'Vinyl edition',
        ];

        const record = Array.from({ length: 50 }).map(() => ({
            id: uuidv4(),
            userId: users[Math.floor(Math.random() * users.length)],
            name: titles[Math.floor(Math.random() * titles.length)],
            description:
                descriptions[Math.floor(Math.random() * descriptions.length)],
            image: null,
            price: Math.floor(Math.random() * 90) + 10,
            createdAt: new Date(),
            updatedAt: new Date(),
        }));

        await queryRunner.manager.insert('user_entity', [user1, user2, user3]);
        await queryRunner.manager.insert('vinyl_record_entity', record);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DELETE FROM user_entity');
        await queryRunner.query('DELETE FROM vinyl_record_entity');
    }
}
