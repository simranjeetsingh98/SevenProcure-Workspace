import { Module } from '@nestjs/common';
import { PurchaseordersController } from './purchase-orders.controller';
import { PurchaseordersService } from './purchase-orders.service';

@Module({
  controllers: [PurchaseordersController],
  providers: [PurchaseordersService],
  exports: [PurchaseordersService],
})
export class PurchaseordersModule {}
