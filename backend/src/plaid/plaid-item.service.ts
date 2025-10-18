import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlaidItem } from './entities/plaid-item.entity';

@Injectable()
export class PlaidItemService {
  private readonly logger = new Logger(PlaidItemService.name);

  constructor(
    @InjectRepository(PlaidItem)
    private plaidItemRepository: Repository<PlaidItem>,
  ) {}

  async create(userId: number, itemId: string, accessToken: string, institutionId?: string, institutionName?: string): Promise<PlaidItem> {
    const plaidItem = this.plaidItemRepository.create({
      userId,
      itemId,
      accessToken,
      institutionId,
      institutionName,
    });

    return this.plaidItemRepository.save(plaidItem);
  }

  async findByItemId(itemId: string): Promise<PlaidItem | null> {
    return this.plaidItemRepository.findOne({
      where: { itemId, isActive: true },
    });
  }

  async findByUserId(userId: number): Promise<PlaidItem[]> {
    return this.plaidItemRepository.find({
      where: { userId, isActive: true },
    });
  }

  async updateAccessToken(itemId: string, newAccessToken: string): Promise<void> {
    await this.plaidItemRepository.update(
      { itemId },
      { accessToken: newAccessToken }
    );
  }

  async deactivateItem(itemId: string): Promise<void> {
    await this.plaidItemRepository.update(
      { itemId },
      { isActive: false }
    );
  }

  async deleteItem(itemId: string): Promise<void> {
    await this.plaidItemRepository.delete({ itemId });
  }
}
