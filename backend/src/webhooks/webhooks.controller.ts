import { Controller, Post, Body, Logger, HttpCode, HttpStatus } from '@nestjs/common';
import { TransactionsService } from '../transactions/transactions.service';
import { PlaidService } from '../plaid/plaid.service';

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
    const { webhook_code, item_id, new_transactions } = payload;

    this.logger.log(`Transaction webhook received: ${webhook_code} for item ${item_id}`);

    // For real-time transaction detection, we focus on new transactions
    if (new_transactions && new_transactions > 0) {
      this.logger.log(`New transactions detected: ${new_transactions} transactions for item ${item_id}`);
      
      // TODO: In a real implementation, you would:
      // 1. Get the access token for this item_id from your database
      // 2. Call Plaid's /transactions/sync endpoint to get the new transactions
      // 3. Process and store the new transactions
      
      // For now, we just log the detection
      this.logger.log(`Would sync ${new_transactions} new transactions for item ${item_id}`);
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
