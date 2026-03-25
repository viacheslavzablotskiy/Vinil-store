import { VinylRecordEntity } from 'src/record/record.entity';
import { UserEntity } from 'src/user/user.entity';
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class ReviewEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ nullable: true, type: 'text' })
    comment: string;

    @Column({ type: 'int' })
    score: number;

    @ManyToOne(() => UserEntity, (user) => user.reviews, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'userId' })
    user: UserEntity;

    @Column({ type: 'uuid' })
    userId: string;

    @ManyToOne(() => VinylRecordEntity, (record) => record.reviews, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'vinylId' })
    vinyl: VinylRecordEntity;

    @Column({ type: 'uuid' })
    vinylId: string;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;
}
