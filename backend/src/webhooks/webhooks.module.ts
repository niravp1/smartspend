import { Module } from '@nestjs/common';
import { WebhooksController } from './webhooks.controller';
import { TransactionsModule } from '../transactions/transactions.module';
import { PlaidModule } from '../plaid/plaid.module';

@Module({
  imports: [TransactionsModule, PlaidModule],
  controllers: [WebhooksController],
})
export class WebhooksModule {}
