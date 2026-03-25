import { PurchaseEntity } from 'src/purchase/purchase.entity';
import { VinylRecordEntity } from 'src/record/record.entity';
import { ReviewEntity } from 'src/review/review.entity';
import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { UserRole } from 'src/shared/types/request.user';
@Entity()
export class UserEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Index('IND_EMAIL', { unique: true })
    @Column({ nullable: false })
    email: string;

    @Column({ nullable: true })
    firstname: string;

    @Column({ nullable: true })
    lastname: string;

    @Column({ nullable: false })
    googleId: string;

    @Column({ type: 'date', nullable: true })
    birthday: Date;

    @Column({ nullable: true })
    avatar: string;

    @Column({
        type: 'enum',
        enum: UserRole,
        default: UserRole.USER,
    })
    role: UserRole;

    @OneToMany(() => ReviewEntity, (review) => review.user)
    reviews: ReviewEntity[];

    @OneToMany(() => PurchaseEntity, (purchase) => purchase.user)
    purchases: PurchaseEntity[];

    @OneToMany(() => VinylRecordEntity, (record) => record.user)
    records: VinylRecordEntity[];

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;
}
