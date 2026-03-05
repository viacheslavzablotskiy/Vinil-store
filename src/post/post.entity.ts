import { LikeEntity } from 'src/like/like.entity';
import { UserEntity } from 'src/user/user.entity';
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class PostEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => UserEntity, (user) => user.posts, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user: UserEntity;

    @Column({ type: 'uuid' })
    userId: string;

    @OneToMany(() => LikeEntity, (like) => like.post)
    likes: LikeEntity[];

    @Column({ nullable: false })
    title: string;

    @Column({ nullable: false })
    description: string;

    @Column({ default: 0 })
    likeCount: number;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;
}
