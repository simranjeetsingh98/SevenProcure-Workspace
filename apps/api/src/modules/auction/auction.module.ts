import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { AuctionController } from './auction.controller';
import { AuctionService } from './auction.service';
import { AuctionGateway } from './auction.gateway';
import { AuctionEngine } from './auction.engine';
import { AuctionProcessor } from './auction.processor';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'auction' }),
  ],
  controllers: [AuctionController],
  providers: [AuctionService, AuctionGateway, AuctionEngine, AuctionProcessor],
  exports: [AuctionService],
})
export class AuctionModule {}
