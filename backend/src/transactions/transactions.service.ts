import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from './entities/transaction.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { PlaidTransactionDto } from './dto/plaid-transaction.dto';
import { PlaidService } from '../plaid/plaid.service';

@Injectable()
export class TransactionsService {
  private readonly logger = new Logger(TransactionsService.name);

  constructor(
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    private plaidService: PlaidService,
  ) {}

  async create(createTransactionDto: CreateTransactionDto): Promise<Transaction> {
    const transaction = this.transactionRepository.create(createTransactionDto);
    return this.transactionRepository.save(transaction);
  }

  async findAll(userId: number): Promise<Transaction[]> {
    return this.transactionRepository.find({
      where: { userId },
      order: { time: 'DESC' },
    });
  }

  async findOne(id: number, userId: number): Promise<Transaction> {
    return this.transactionRepository.findOne({
      where: { transactionId: id, userId },
    });
  }

  async update(id: number, updateTransactionDto: UpdateTransactionDto, userId: number): Promise<Transaction> {
    await this.transactionRepository.update(
      { transactionId: id, userId },
      updateTransactionDto,
    );
    return this.findOne(id, userId);
  }

  async remove(id: number, userId: number): Promise<void> {
    await this.transactionRepository.delete({ transactionId: id, userId });
  }

  async syncTransactionsFromPlaid(userId: number, accessToken: string, cursor?: string): Promise<{ synced: number, nextCursor?: string }> {
    try {
      const { transactions, nextCursor } = await this.plaidService.getNewTransactions(accessToken, cursor);
      
      let syncedCount = 0;
      
      for (const plaidTransaction of transactions) {
        // Check if transaction already exists
        const existingTransaction = await this.transactionRepository.findOne({
          where: { 
            plaidTransactionId: plaidTransaction.transaction_id,
            userId 
          },
        });

        if (!existingTransaction) {
          // Create new transaction from Plaid data
          const transactionData: CreateTransactionDto = {
            userId,
            itemPurchased: plaidTransaction.name,
            cost: Math.abs(plaidTransaction.amount), // Plaid uses negative for debits
            time: new Date(plaidTransaction.date),
            plaidTransactionId: plaidTransaction.transaction_id,
            plaidAccountId: plaidTransaction.account_id,
            plaidCategory: plaidTransaction.category?.[0] || null,
            isPending: plaidTransaction.pending,
          };

          await this.create(transactionData);
          syncedCount++;
        }
      }

      this.logger.log(`Synced ${syncedCount} new transactions for user ${userId}`);
      return { synced: syncedCount, nextCursor };
    } catch (error) {
      this.logger.error(`Error syncing transactions for user ${userId}:`, error);
      throw error;
    }
  }

  async updateTransactionFromPlaid(userId: number, plaidTransactionId: string, plaidData: PlaidTransactionDto): Promise<Transaction> {
    const existingTransaction = await this.transactionRepository.findOne({
      where: { 
        plaidTransactionId,
        userId 
      },
    });

    if (existingTransaction) {
      const updateData: UpdateTransactionDto = {
        itemPurchased: plaidData.name,
        cost: Math.abs(plaidData.amount),
        time: new Date(plaidData.date),
        plaidCategory: plaidData.category?.[0] || null,
        isPending: plaidData.pending,
      };

      return this.update(existingTransaction.transactionId, updateData, userId);
    }

    // If transaction doesn't exist, create it
    const createData: CreateTransactionDto = {
      userId,
      itemPurchased: plaidData.name,
      cost: Math.abs(plaidData.amount),
      time: new Date(plaidData.date),
      plaidTransactionId: plaidData.transaction_id,
      plaidAccountId: plaidData.account_id,
      plaidCategory: plaidData.category?.[0] || null,
      isPending: plaidData.pending,
    };

    return this.create(createData);
  }

  async findByPlaidTransactionId(plaidTransactionId: string, userId: number): Promise<Transaction> {
    return this.transactionRepository.findOne({
      where: { plaidTransactionId, userId },
    });
  }
}
