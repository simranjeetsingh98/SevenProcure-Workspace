import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { AuctionEngine } from './auction.engine';

@Processor('auction')
export class AuctionProcessor {
  private readonly logger = new Logger(AuctionProcessor.name);

  constructor(private readonly auctionEngine: AuctionEngine) {}

  @Process('schedule-close')
  async handleScheduleClose(job: Job<{ auctionId: string }>) {
    this.logger.log(`Closing auction ${job.data.auctionId}`);
    try {
      await this.auctionEngine.closeAuction(job.data.auctionId);
    } catch (err) {
      this.logger.error(`Failed to close auction ${job.data.auctionId}`, err);
      throw err;
    }
  }

  @Process('auto-start')
  async handleAutoStart(job: Job<{ auctionId: string; userId: string }>) {
    this.logger.log(`Auto-starting auction ${job.data.auctionId}`);
    try {
      await this.auctionEngine.startAuction(job.data.auctionId, job.data.userId);
    } catch (err) {
      this.logger.error(`Failed to auto-start auction ${job.data.auctionId}`, err);
      throw err;
    }
  }
}
