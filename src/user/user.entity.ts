import { LikeEntity } from 'src/like/like.entity';
import { PostEntity } from 'src/post/post.entity';
import {
    Column,
    Entity,
    Index,
    OneToMany,
    PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class UserEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ nullable: false })
    firstname: string;

    @Column({ nullable: false })
    lastname: string;

    @Index('IDX_EMAIL', { unique: true })
    @Column({ nullable: false })
    email: string;

    @Column({ nullable: false, select: false })
    password: string;

    @OneToMany(() => PostEntity, (post) => post.user)
    posts: PostEntity[];

    @OneToMany(() => LikeEntity, (like) => like.user)
    likes: LikeEntity[];
}
