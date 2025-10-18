import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('plaid_items')
export class PlaidItem {
  @PrimaryGeneratedColumn('identity', { name: 'plaid_item_id' })
  plaidItemId: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ type: 'varchar', length: 255, unique: true, name: 'item_id' })
  itemId: string; // Plaid's item_id

  @Column({ type: 'text', name: 'access_token' })
  accessToken: string; // Plaid's access token

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'institution_id' })
  institutionId?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'institution_name' })
  institutionName?: string;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive: boolean;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
