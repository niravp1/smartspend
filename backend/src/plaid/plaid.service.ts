import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Configuration, PlaidApi, PlaidEnvironments, TransactionsGetRequest } from 'plaid';
import { PlaidTransactionDto } from '../transactions/dto/plaid-transaction.dto';

@Injectable()
export class PlaidService {
  private readonly logger = new Logger(PlaidService.name);
  private plaidClient: PlaidApi;

  constructor(private configService: ConfigService) {
    const configuration = new Configuration({
      basePath: PlaidEnvironments[this.configService.get<string>('PLAID_ENV') || 'sandbox'],
      baseOptions: {
        headers: {
          'PLAID-CLIENT-ID': this.configService.get<string>('PLAID_CLIENT_ID'),
          'PLAID-SECRET': this.configService.get<string>('PLAID_SECRET'),
        },
      },
    });

    this.plaidClient = new PlaidApi(configuration);
  }

  async getTransactions(accessToken: string, startDate: Date, endDate: Date): Promise<PlaidTransactionDto[]> {
    try {
      const request: TransactionsGetRequest = {
        access_token: accessToken,
        start_date: startDate,
        end_date: endDate,
      };

      const response = await this.plaidClient.transactionsGet(request);
      
      return response.data.transactions.map(transaction => ({
        transaction_id: transaction.transaction_id,
        account_id: transaction.account_id,
        amount: transaction.amount,
        date: transaction.date,
        name: transaction.name,
        category: transaction.category,
        pending: transaction.pending,
        merchant_name: transaction.merchant_name,
        iso_currency_code: transaction.iso_currency_code,
      }));
    } catch (error) {
      this.logger.error('Error fetching transactions from Plaid:', error);
      throw error;
    }
  }

  async getNewTransactions(accessToken: string, cursor?: string): Promise<{ transactions: PlaidTransactionDto[], nextCursor?: string }> {
    try {
      const request = {
        access_token: accessToken,
        cursor: cursor,
        count: 500, // Maximum allowed by Plaid
      };

      const response = await this.plaidClient.transactionsSync(request);
      
      const transactions = response.data.added.map(transaction => ({
        transaction_id: transaction.transaction_id,
        account_id: transaction.account_id,
        amount: transaction.amount,
        date: transaction.date,
        name: transaction.name,
        category: transaction.category,
        pending: transaction.pending,
        merchant_name: transaction.merchant_name,
        iso_currency_code: transaction.iso_currency_code,
      }));

      return {
        transactions,
        nextCursor: response.data.next_cursor,
      };
    } catch (error) {
      this.logger.error('Error syncing transactions from Plaid:', error);
      throw error;
    }
  }

  async getAccountInfo(accessToken: string) {
    try {
      const response = await this.plaidClient.accountsGet({
        access_token: accessToken,
      });

      return response.data.accounts;
    } catch (error) {
      this.logger.error('Error fetching account info from Plaid:', error);
      throw error;
    }
  }
}
