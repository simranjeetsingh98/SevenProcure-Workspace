import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { OnEvent } from '@nestjs/event-emitter';
import { PrismaService } from '../../common/prisma/prisma.service';
import { NotificationChannel, NotificationType, UserRole } from '@prisma/client';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private prisma: PrismaService,
    @InjectQueue('notifications') private notifQueue: Queue,
  ) {}

  @OnEvent('notification.send')
  async handleNotificationEvent(payload: any) {
    await this.createAndSend(payload);
  }

  @OnEvent('approval.initiated')
  async onApprovalInitiated(payload: any) {
    await this.createAndSend({
      type: NotificationType.APPROVAL_REQUIRED,
      referenceId: payload.approvalId,
      tenantId: payload.tenantId,
      data: payload,
    });
  }

  @OnEvent('auction.started')
  async onAuctionStarted(payload: any) {
    const participants = await this.prisma.auctionParticipant.findMany({
      where: { auctionId: payload.auctionId },
      include: { supplier: { include: { users: true } } },
    });

    for (const participant of participants) {
      for (const su of participant.supplier.users) {
        await this.prisma.notification.create({
          data: {
            tenantId: await this.getTenantId(payload.auctionId, 'auction'),
            type: NotificationType.AUCTION_STARTED,
            channel: NotificationChannel.IN_APP,
            title: 'Auction has started',
            body: 'An auction you are registered for has started. Place your bids now.',
            data: { auctionId: payload.auctionId },
          },
        });
      }
    }
  }

  @OnEvent('auction.closed')
  async onAuctionClosed(payload: any) {
    const auction = await this.prisma.auction.findUnique({ where: { id: payload.auctionId } });
    if (!auction) return;

    const buyers = await this.prisma.user.findMany({
      where: {
        tenantId: auction.tenantId,
        role: { in: [UserRole.BUYER, UserRole.CATEGORY_MANAGER, UserRole.PROCUREMENT_HEAD] },
      },
      take: 10,
    });

    for (const buyer of buyers) {
      await this.createNotification({
        tenantId: auction.tenantId,
        userId: buyer.id,
        type: NotificationType.AUCTION_ENDED,
        channel: NotificationChannel.IN_APP,
        title: `Auction Closed: ${auction.title}`,
        body: `Auction ${auction.auctionNumber} has closed. Winner: ${payload.winner?.companyName ?? 'N/A'}`,
        data: { auctionId: payload.auctionId },
      });
    }
  }

  async createAndSend(payload: any) {
    const recipients = await this.resolveRecipients(payload);

    for (const recipient of recipients) {
      const channels = this.determineChannels(payload.type, recipient);

      for (const channel of channels) {
        const notification = await this.createNotification({
          tenantId: payload.tenantId,
          userId: recipient.userId,
          type: payload.type,
          channel,
          title: this.buildTitle(payload.type, payload.data),
          body: this.buildBody(payload.type, payload.data),
          data: payload.data,
        });

        await this.notifQueue.add('send', { notification, recipient }, {
          attempts: 3,
          backoff: { type: 'exponential', delay: 5000 },
        });
      }
    }
  }

  async createNotification(data: {
    tenantId: string;
    userId?: string;
    type: NotificationType;
    channel: NotificationChannel;
    title: string;
    body: string;
    data?: any;
  }) {
    return this.prisma.notification.create({ data });
  }

  async getForUser(userId: string, tenantId: string, query: any) {
    const { page = 1, limit = 30, unreadOnly } = query;
    const skip = (page - 1) * limit;

    const where: any = { userId, tenantId };
    if (unreadOnly === 'true') where.isRead = false;

    const [data, total, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip,
        take: +limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({ where: { userId, tenantId, isRead: false } }),
    ]);

    return { data, meta: { total, unreadCount, page: +page, limit: +limit } };
  }

  async markAsRead(userId: string, tenantId: string, notificationIds: string[]) {
    await this.prisma.notification.updateMany({
      where: { id: { in: notificationIds }, userId, tenantId },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string, tenantId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, tenantId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  private async resolveRecipients(payload: any): Promise<{ userId: string; email?: string }[]> {
    if (payload.approverId) {
      return [{ userId: payload.approverId }];
    }
    if (payload.approverRole && payload.tenantId) {
      const users = await this.prisma.user.findMany({
        where: { tenantId: payload.tenantId, role: payload.approverRole, isActive: true },
        select: { id: true, email: true },
      });
      return users.map(u => ({ userId: u.id, email: u.email }));
    }
    return [];
  }

  private determineChannels(type: NotificationType, recipient: any): NotificationChannel[] {
    const channels: NotificationChannel[] = [NotificationChannel.IN_APP];

    if ([
      NotificationType.APPROVAL_REQUIRED,
      NotificationType.CONTRACT_EXPIRING,
      NotificationType.AUCTION_STARTED,
    ].includes(type)) {
      channels.push(NotificationChannel.EMAIL);
    }

    return channels;
  }

  private buildTitle(type: NotificationType, data: any): string {
    const titles: Partial<Record<NotificationType, string>> = {
      APPROVAL_REQUIRED: `Action Required: ${data?.title ?? 'Pending Approval'}`,
      APPROVAL_COMPLETED: `Approved: ${data?.title ?? 'Request'}`,
      APPROVAL_REJECTED: `Rejected: ${data?.title ?? 'Request'}`,
      AUCTION_STARTED: 'Auction Live Now',
      AUCTION_ENDED: 'Auction Closed',
      AUCTION_OUTBID: 'You Have Been Outbid',
      CONTRACT_EXPIRING: `Contract Expiring: ${data?.contractNumber ?? ''}`,
      BID_INVITED: 'New Bid Invitation',
      SUPPLIER_RENEWAL: 'Supplier Renewal Due',
    };
    return titles[type] ?? 'ProcureIQ Notification';
  }

  private buildBody(type: NotificationType, data: any): string {
    const bodies: Partial<Record<NotificationType, string>> = {
      APPROVAL_REQUIRED: `${data?.title} requires your approval. Due: ${data?.dueDate ? new Date(data.dueDate).toLocaleDateString() : 'ASAP'}`,
      APPROVAL_COMPLETED: `${data?.title} has been fully approved.`,
      APPROVAL_REJECTED: `${data?.title} was rejected. Reason: ${data?.reason ?? 'Not specified'}`,
      AUCTION_STARTED: `Auction is now live. Ends at ${data?.endTime ? new Date(data.endTime).toLocaleString() : 'TBD'}`,
      AUCTION_OUTBID: `You have been outbid. Current leading bid: ${data?.leadingBid}`,
      CONTRACT_EXPIRING: `Contract expires on ${data?.expiryDate}. Please initiate renewal.`,
    };
    return bodies[type] ?? 'You have a new notification in ProcureIQ.';
  }

  private async getTenantId(resourceId: string, resourceType: string): Promise<string> {
    if (resourceType === 'auction') {
      const a = await this.prisma.auction.findUnique({ where: { id: resourceId } });
      return a?.tenantId ?? '';
    }
    return '';
  }
}
