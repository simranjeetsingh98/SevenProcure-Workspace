import { Module } from '@nestjs/common';
import { PurchaserequestsController } from './purchase-requests.controller';
import { PurchaserequestsService } from './purchase-requests.service';

@Module({
  controllers: [PurchaserequestsController],
  providers: [PurchaserequestsService],
  exports: [PurchaserequestsService],
})
export class PurchaserequestsModule {}
