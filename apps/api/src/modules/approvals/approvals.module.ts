import { Module } from '@nestjs/common';
import { ApprovalsController } from './approvals.controller';
import { ApprovalsService } from './approvals.service';
import { ApprovalScheduler } from './approval.scheduler';

@Module({
  controllers: [ApprovalsController],
  providers: [ApprovalsService, ApprovalScheduler],
  exports: [ApprovalsService],
})
export class ApprovalsModule {}
