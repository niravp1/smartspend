import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlaidService } from './plaid.service';
import { PlaidItemService } from './plaid-item.service';
import { PlaidItem } from './entities/plaid-item.entity';
import { PlaidLinkController } from './plaid-link.controller';
import { TransactionsModule } from '../transactions/transactions.module';

@Module({
  imports: [TypeOrmModule.forFeature([PlaidItem]), TransactionsModule],
  controllers: [PlaidLinkController],
  providers: [PlaidService, PlaidItemService],
  exports: [PlaidService, PlaidItemService],
})
export class PlaidModule {}
