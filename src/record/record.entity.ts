import { PurchaseEntity } from 'src/purchase/purchase.entity';
import { ReviewEntity } from 'src/review/review.entity';
import { UserEntity } from 'src/user/user.entity';
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

@Entity()
export class VinylRecordEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ nullable: false })
    name: string;

    @ManyToOne(() => UserEntity, (user) => user.records, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'userId' })
    user: UserEntity;

    @Column({ nullable: true, type: 'uuid' })
    userId: string;

    @Column({ nullable: false })
    description: string;

    @Column({ type: 'varchar', nullable: true })
    image: string;

    @Column({ type: 'int' })
    price: number;

    @OneToMany(() => ReviewEntity, (review) => review.vinyl)
    reviews: ReviewEntity[];

    @OneToMany(() => PurchaseEntity, (purchase) => purchase.vinyl)
    purchases: PurchaseEntity[];

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;
}
