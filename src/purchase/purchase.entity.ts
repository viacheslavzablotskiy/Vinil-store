import { VinylRecordEntity } from 'src/record/record.entity';
import { PaymentStatus } from 'src/shared/types/payment.type';
import { UserEntity } from 'src/user/user.entity';
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

@Entity()
export class PurchaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => UserEntity, (user) => user.purchases, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'userId' })
    user: UserEntity;

    @ManyToOne(() => VinylRecordEntity, (record) => record.purchases, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'vinylId' })
    vinyl: VinylRecordEntity;

    @Column({ type: 'uuid' })
    vinylId: string;

    @Column({ type: 'uuid' })
    userId: string;

    @Column({ type: 'int', default: 1 })
    quantity: number;

    @Column({
        type: 'enum',
        enum: PaymentStatus,
        default: PaymentStatus.PENDING,
    })
    status: PaymentStatus;

    @Column({ type: 'int' })
    totalPrice: number;

    @Column({ type: 'varchar', nullable: true })
    stripePaymentIntentId: string;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;
}
