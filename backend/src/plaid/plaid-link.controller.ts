import { Controller, Post, Body, Get, Param, UseGuards, Request } from '@nestjs/common';
import { PlaidItemService } from './plaid-item.service';
import { PlaidService } from './plaid.service';
import { TransactionsService } from '../transactions/transactions.service';

@Controller('plaid')
export class PlaidLinkController {
  constructor(
    private readonly plaidItemService: PlaidItemService,
    private readonly plaidService: PlaidService,
    private readonly transactionsService: TransactionsService,
  ) {}

  /**
   * Store a Plaid item after successful Link flow
   * This endpoint would be called after the user completes the Plaid Link flow
   */
  @Post('link-token')
  async createLinkToken(@Request() req) {
    // In a real implementation, you would:
    // 1. Generate a link token using Plaid's /link/token/create endpoint
    // 2. Return the link token to the frontend
    // 3. The frontend would use this to initialize Plaid Link
    
    // This is a placeholder - implement based on your frontend needs
    return {
      message: 'Link token creation not implemented',
      note: 'Implement Plaid Link token generation here'
    };
  }

  /**
   * Store Plaid item after successful exchange
   * This would be called after the user completes Link and you have the public token
   */
  @Post('exchange-token')
  async exchangePublicToken(
    @Body() body: { publicToken: string; institutionId?: string; institutionName?: string },
    @Request() req
  ) {
    const userId = req.user?.userId || 1; // Get from auth middleware

    try {
      // In a real implementation, you would:
      // 1. Exchange the public token for an access token using Plaid's /item/public_token/exchange
      // 2. Get the item_id from the response
      // 3. Store the item in the database

      // Placeholder implementation
      const mockItemId = `item_${Date.now()}`;
      const mockAccessToken = `access_${Date.now()}`;

      const plaidItem = await this.plaidItemService.create(
        userId,
        mockItemId,
        mockAccessToken,
        body.institutionId,
        body.institutionName
      );

      return {
        success: true,
        itemId: plaidItem.itemId,
        message: 'Plaid item created successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get all Plaid items for a user
   */
  @Get('items')
  async getUserItems(@Request() req) {
    const userId = req.user?.userId || 1;
    return this.plaidItemService.findByUserId(userId);
  }

  /**
   * Sync transactions for a specific Plaid item
   */
  @Post('sync/:itemId')
  async syncTransactions(@Param('itemId') itemId: string, @Request() req) {
    const userId = req.user?.userId || 1;

    try {
      const plaidItem = await this.plaidItemService.findByItemId(itemId);
      if (!plaidItem) {
        return { error: 'Plaid item not found' };
      }

      const result = await this.transactionsService.syncTransactionsFromPlaid(
        userId,
        plaidItem.accessToken
      );

      return {
        success: true,
        synced: result.synced,
        nextCursor: result.nextCursor
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get account information for a Plaid item
   */
  @Get('accounts/:itemId')
  async getAccounts(@Param('itemId') itemId: string, @Request() req) {
    const userId = req.user?.userId || 1;

    try {
      const plaidItem = await this.plaidItemService.findByItemId(itemId);
      if (!plaidItem) {
        return { error: 'Plaid item not found' };
      }

      const accounts = await this.plaidService.getAccountInfo(plaidItem.accessToken);
      return accounts;
    } catch (error) {
      return {
        error: error.message
      };
    }
  }

  /**
   * Deactivate a Plaid item
   */
  @Post('deactivate/:itemId')
  async deactivateItem(@Param('itemId') itemId: string, @Request() req) {
    try {
      await this.plaidItemService.deactivateItem(itemId);
      return { success: true, message: 'Item deactivated successfully' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}
