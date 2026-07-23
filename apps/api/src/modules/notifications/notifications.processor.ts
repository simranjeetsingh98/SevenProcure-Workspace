import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { PrismaService } from '../../common/prisma/prisma.service';
import { EmailService } from './channels/email.service';
import { ConfigService } from '@nestjs/config';

@Processor('notifications')
export class NotificationsProcessor {
  private readonly logger = new Logger(NotificationsProcessor.name);

  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
    private config: ConfigService,
  ) {}

  @Process('send')
  async handleSend(job: Job<{ notification: any; recipient: any }>) {
    const { notification, recipient } = job.data;

    try {
      if (notification.channel === 'EMAIL' && recipient.email) {
        await this.emailService.send(
          recipient.email,
          notification.title,
          this.buildHtml(notification),
        );
      }

      await this.prisma.notification.update({
        where: { id: notification.id },
        data: { isSent: true, sentAt: new Date() },
      });
    } catch (err) {
      await this.prisma.notification.update({
        where: { id: notification.id },
        data: { failedAt: new Date(), retryCount: { increment: 1 } },
      });
      throw err;
    }
  }

  private buildHtml(notification: any): string {
    return `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>${notification.title}</h2>
        <p>${notification.body}</p>
        <hr/>
        <p style="color: #999; font-size: 12px;">ProcureIQ Platform</p>
      </div>
    `;
  }
}
