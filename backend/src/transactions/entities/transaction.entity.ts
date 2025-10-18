import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('identity', { name: 'transaction_id' })
  transactionId: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ name: 'category_id', nullable: true })
  categoryId?: number;

  @Column({ type: 'varchar', length: 255, name: 'item_purchased' })
  itemPurchased: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  cost: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  time: Date;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'plaid_category' })
  plaidCategory?: string;

  @Column({ type: 'varchar', length: 255, nullable: true, unique: true, name: 'plaid_transaction_id' })
  plaidTransactionId?: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'plaid_account_id' })
  plaidAccountId?: string;

  @Column({ type: 'boolean', default: false, name: 'is_pending' })
  isPending: boolean;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
