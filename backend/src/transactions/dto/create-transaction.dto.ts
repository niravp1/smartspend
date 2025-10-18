import { IsString, IsNumber, IsOptional, IsDateString, IsBoolean } from 'class-validator';

export class CreateTransactionDto {
  @IsNumber()
  userId: number;

  @IsOptional()
  @IsNumber()
  categoryId?: number;

  @IsString()
  itemPurchased: string;

  @IsNumber()
  cost: number;

  @IsOptional()
  @IsDateString()
  time?: Date;

  @IsOptional()
  @IsString()
  plaidTransactionId?: string;

  @IsOptional()
  @IsString()
  plaidAccountId?: string;

  @IsOptional()
  @IsString()
  plaidCategory?: string;

  @IsOptional()
  @IsBoolean()
  isPending?: boolean;
}
