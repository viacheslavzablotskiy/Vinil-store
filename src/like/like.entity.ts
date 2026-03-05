import { PostEntity } from 'src/post/post.entity';
import { UserEntity } from 'src/user/user.entity';
import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
@Index('IDX_POST_USER', ['user', 'post'], { unique: true })
export class LikeEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => UserEntity, (user) => user.likes, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user: UserEntity;

    @Column({ type: 'uuid' })
    userId: string;

    @Column({ type: 'uuid' })
    postId: string;

    @ManyToOne(() => PostEntity, (post) => post.likes, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'postId' })
    post: PostEntity;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;
}
