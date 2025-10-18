import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  create(@Body() createTransactionDto: CreateTransactionDto) {
    return this.transactionsService.create(createTransactionDto);
  }

  @Get()
  findAll(@Request() req) {
    // Assuming user ID is available in request (from auth middleware)
    const userId = req.user?.userId || 1; // Fallback for testing
    return this.transactionsService.findAll(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    const userId = req.user?.userId || 1; // Fallback for testing
    return this.transactionsService.findOne(+id, userId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTransactionDto: UpdateTransactionDto, @Request() req) {
    const userId = req.user?.userId || 1; // Fallback for testing
    return this.transactionsService.update(+id, updateTransactionDto, userId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    const userId = req.user?.userId || 1; // Fallback for testing
    return this.transactionsService.remove(+id, userId);
  }

  @Post('sync-plaid')
  async syncFromPlaid(@Body() body: { accessToken: string; cursor?: string }, @Request() req) {
    const userId = req.user?.userId || 1; // Fallback for testing
    return this.transactionsService.syncTransactionsFromPlaid(userId, body.accessToken, body.cursor);
  }
}
