import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../common/prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class ApprovalScheduler {
  private readonly logger = new Logger(ApprovalScheduler.name);

  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async checkOverdueApprovals() {
    const overdueSteps = await this.prisma.approvalStep.findMany({
      where: {
        status: 'IN_PROGRESS',
        dueDate: { lt: new Date() },
        isEscalated: false,
      },
      include: { approval: true },
    });

    for (const step of overdueSteps) {
      await this.prisma.approvalStep.update({
        where: { id: step.id },
        data: { isEscalated: true },
      });

      await this.prisma.approvalRequest.update({
        where: { id: step.approvalId },
        data: { status: 'ESCALATED', escalatedAt: new Date() },
      });

      this.eventEmitter.emit('notification.send', {
        type: 'APPROVAL_REQUIRED',
        referenceId: step.approvalId,
        approverId: step.approverId,
        tenantId: step.approval.tenantId,
        isEscalation: true,
        data: {
          title: step.approval.title,
          overdueBy: Math.round((Date.now() - step.dueDate!.getTime()) / 3600000),
        },
      });
    }

    if (overdueSteps.length > 0) {
      this.logger.log(`Escalated ${overdueSteps.length} overdue approval steps`);
    }
  }

  @Cron('0 9 * * *')
  async sendDailyReminders() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const pendingSteps = await this.prisma.approvalStep.findMany({
      where: {
        status: 'IN_PROGRESS',
        dueDate: { lte: tomorrow, gte: new Date() },
      },
      include: { approval: true },
    });

    for (const step of pendingSteps) {
      this.eventEmitter.emit('notification.send', {
        type: 'APPROVAL_REQUIRED',
        referenceId: step.approvalId,
        approverId: step.approverId,
        tenantId: step.approval.tenantId,
        isReminder: true,
        data: { title: step.approval.title, dueDate: step.dueDate },
      });
    }
  }
}
