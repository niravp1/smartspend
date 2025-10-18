import { Controller, Post, Body, Logger, HttpCode, HttpStatus } from '@nestjs/common';
import { TransactionsService } from '../transactions/transactions.service';
import { PlaidService } from '../plaid/plaid.service';
import { PlaidItemService } from '../plaid/plaid-item.service';

interface PlaidWebhookPayload {
  webhook_type: string;
  webhook_code: string;
  item_id: string;
  user_id?: string;
  error?: {
    error_type: string;
    error_code: string;
    error_message: string;
  };
  new_transactions?: number;
  removed_transactions?: string[];
  modified_transactions?: string[];
}

@Controller('webhooks')
export class WebhooksController {
  private readonly logger = new Logger(WebhooksController.name);

  constructor(
    private readonly transactionsService: TransactionsService,
    private readonly plaidService: PlaidService,
    private readonly plaidItemService: PlaidItemService,
  ) {}

  @Post('plaid')
  @HttpCode(HttpStatus.OK)
  async handlePlaidWebhook(@Body() payload: PlaidWebhookPayload) {
    this.logger.log(`Received Plaid webhook: ${payload.webhook_type} - ${payload.webhook_code}`);

    try {
      switch (payload.webhook_type) {
        case 'TRANSACTIONS':
          await this.handleTransactionsWebhook(payload);
          break;
        case 'ITEM':
          await this.handleItemWebhook(payload);
          break;
        default:
          this.logger.warn(`Unhandled webhook type: ${payload.webhook_type}`);
      }
    } catch (error) {
      this.logger.error('Error processing Plaid webhook:', error);
      throw error;
    }

    return { status: 'success' };
  }

  private async handleTransactionsWebhook(payload: PlaidWebhookPayload) {
    const { webhook_code, item_id, new_transactions, removed_transactions, modified_transactions } = payload;

    this.logger.log(`Transaction webhook received: ${webhook_code} for item ${item_id}`);

    try {
      // Get the Plaid item to find the user and access token
      const plaidItem = await this.plaidItemService.findByItemId(item_id);
      if (!plaidItem) {
        this.logger.warn(`No Plaid item found for item_id: ${item_id}`);
        return;
      }

      // Handle new transactions
      if (new_transactions && new_transactions > 0) {
        this.logger.log(`New transactions detected: ${new_transactions} transactions for item ${item_id}`);
        
        // Sync new transactions from Plaid
        const result = await this.transactionsService.syncTransactionsFromPlaid(
          plaidItem.userId,
          plaidItem.accessToken
        );
        
        this.logger.log(`Synced ${result.synced} new transactions for user ${plaidItem.userId}`);
      }

      // Handle removed transactions
      if (removed_transactions && removed_transactions.length > 0) {
        this.logger.log(`Removed transactions detected: ${removed_transactions.length} transactions for item ${item_id}`);
        
        // Remove transactions from database
        for (const transactionId of removed_transactions) {
          const transaction = await this.transactionsService.findByPlaidTransactionId(transactionId, plaidItem.userId);
          if (transaction) {
            await this.transactionsService.remove(transaction.transactionId, plaidItem.userId);
            this.logger.log(`Removed transaction ${transactionId} for user ${plaidItem.userId}`);
          }
        }
      }

      // Handle modified transactions
      if (modified_transactions && modified_transactions.length > 0) {
        this.logger.log(`Modified transactions detected: ${modified_transactions.length} transactions for item ${item_id}`);
        
        // For modified transactions, we need to fetch the updated data from Plaid
        // This would require implementing a method to get specific transactions by ID
        // For now, we'll log the detection
        this.logger.log(`Would update ${modified_transactions.length} modified transactions for user ${plaidItem.userId}`);
      }

    } catch (error) {
      this.logger.error(`Error processing transaction webhook for item ${item_id}:`, error);
      throw error;
    }
  }

  private async handleItemWebhook(payload: PlaidWebhookPayload) {
    const { webhook_code, item_id, error } = payload;

    switch (webhook_code) {
      case 'ERROR':
        this.logger.error(`Plaid item error for ${item_id}:`, error);
        break;

      case 'NEW_ACCOUNTS_AVAILABLE':
        this.logger.log(`New accounts available for item ${item_id}`);
        break;

      case 'PENDING_EXPIRATION':
        this.logger.warn(`Pending expiration for item ${item_id}`);
        break;

      case 'USER_PERMISSION_REVOKED':
        this.logger.warn(`User permission revoked for item ${item_id}`);
        break;

      case 'WEBHOOK_UPDATE_ACKNOWLEDGED':
        this.logger.log(`Webhook update acknowledged for item ${item_id}`);
        break;

      default:
        this.logger.warn(`Unhandled item webhook code: ${webhook_code}`);
    }
  }
}
