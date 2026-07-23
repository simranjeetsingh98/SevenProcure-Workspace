import {
  Injectable, NotFoundException, BadRequestException, ForbiddenException,
} from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuctionEngine } from './auction.engine';
import { CreateAuctionDto } from './dto/create-auction.dto';
import { UserRole } from '@prisma/client';

@Injectable()
export class AuctionService {
  constructor(
    private prisma: PrismaService,
    private auctionEngine: AuctionEngine,
    @InjectQueue('auction') private auctionQueue: Queue,
  ) {}

  async create(dto: CreateAuctionDto, tenantId: string, userId: string) {
    const count = await this.prisma.auction.count({ where: { tenantId } });
    const auctionNumber = `AUC-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;

    return this.prisma.auction.create({
      data: {
        ...dto,
        tenantId,
        auctionNumber,
        createdById: userId,
      },
    });
  }

  async findAll(tenantId: string, query: any) {
    const { page = 1, limit = 20, status, search } = query;
    const skip = (page - 1) * limit;

    const where: any = { tenantId };
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { auctionNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.auction.findMany({
        where,
        skip,
        take: +limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: { select: { firstName: true, lastName: true } },
          _count: { select: { participants: true, bids: true } },
        },
      }),
      this.prisma.auction.count({ where }),
    ]);

    return {
      data,
      meta: { total, page: +page, limit: +limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, tenantId: string) {
    const auction = await this.prisma.auction.findFirst({
      where: { id, tenantId },
      include: {
        createdBy: { select: { firstName: true, lastName: true, email: true } },
        participants: {
          include: {
            supplier: { select: { companyName: true, supplierCode: true } },
          },
        },
        approvals: true,
        auditLog: { orderBy: { createdAt: 'desc' }, take: 50 },
      },
    });
    if (!auction) throw new NotFoundException('Auction not found');
    return auction;
  }

  async scheduleStart(auctionId: string, tenantId: string, userId: string) {
    const auction = await this.findOne(auctionId, tenantId);

    if (auction.scheduledStart) {
      const delay = auction.scheduledStart.getTime() - Date.now();
      if (delay > 0) {
        await this.auctionQueue.add(
          'auto-start',
          { auctionId, userId },
          { delay, jobId: `start-${auctionId}` },
        );
        return { message: `Auction scheduled to start at ${auction.scheduledStart}` };
      }
    }

    await this.auctionEngine.startAuction(auctionId, userId);
    return { message: 'Auction started' };
  }

  async pause(auctionId: string, tenantId: string, userId: string, reason: string) {
    await this.findOne(auctionId, tenantId);
    await this.auctionEngine.pauseAuction(auctionId, userId, reason);
    return { message: 'Auction paused' };
  }

  async resume(auctionId: string, tenantId: string, userId: string) {
    const auction = await this.findOne(auctionId, tenantId);
    if (auction.status !== 'PAUSED') throw new BadRequestException('Auction is not paused');

    const remaining = auction.actualEnd
      ? auction.actualEnd.getTime() - Date.now()
      : 3600000;

    await this.prisma.auction.update({
      where: { id: auctionId },
      data: { status: 'LIVE' },
    });

    if (remaining > 0) {
      await this.auctionQueue.add(
        'schedule-close',
        { auctionId },
        { delay: remaining, jobId: `close-${auctionId}` },
      );
    } else {
      await this.auctionEngine.closeAuction(auctionId);
    }

    return { message: 'Auction resumed' };
  }

  async extend(auctionId: string, tenantId: string, userId: string, minutes: number) {
    const auction = await this.findOne(auctionId, tenantId);
    if (!['LIVE', 'EXTENDED', 'PAUSED'].includes(auction.status)) {
      throw new BadRequestException('Cannot extend auction in its current state');
    }

    const newEnd = new Date((auction.actualEnd ?? new Date()).getTime() + minutes * 60000);
    await this.prisma.auction.update({
      where: { id: auctionId },
      data: { actualEnd: newEnd, status: 'EXTENDED', extensionCount: { increment: 1 } },
    });

    const job = await this.auctionQueue.getJob(`close-${auctionId}`);
    if (job) await job.remove();
    await this.auctionQueue.add(
      'schedule-close',
      { auctionId },
      { delay: newEnd.getTime() - Date.now(), jobId: `close-${auctionId}` },
    );

    return { newEndTime: newEnd };
  }

  async addParticipants(auctionId: string, tenantId: string, supplierIds: string[]) {
    await this.findOne(auctionId, tenantId);

    const data = supplierIds.map(supplierId => ({
      auctionId,
      supplierId,
      status: 'INVITED' as const,
    }));

    await this.prisma.auctionParticipant.createMany({ data, skipDuplicates: true });
    return { invited: supplierIds.length };
  }

  async getReport(auctionId: string, tenantId: string) {
    const auction = await this.findOne(auctionId, tenantId);
    const ranks = await this.auctionEngine.getRanks(auctionId);
    const bidHistory = await this.prisma.auctionBid.findMany({
      where: { auctionId },
      include: { supplier: { select: { companyName: true } } },
      orderBy: { submittedAt: 'asc' },
    });

    return {
      auction: {
        id: auction.id,
        auctionNumber: auction.auctionNumber,
        title: auction.title,
        type: auction.auctionType,
        startingPrice: auction.startingPrice,
        winningAmount: auction.winningAmount,
        savingsAmount: auction.savingsAmount,
        savingsPercent: auction.savingsPercent,
        totalBids: bidHistory.length,
        participantCount: auction.participants.length,
        duration: auction.actualEnd && auction.actualStart
          ? Math.round((auction.actualEnd.getTime() - auction.actualStart.getTime()) / 60000)
          : null,
      },
      finalRanking: ranks,
      bidHistory: bidHistory.map(b => ({
        time: b.submittedAt,
        supplier: b.supplier.companyName,
        amount: b.bidAmount,
        type: b.bidType,
      })),
    };
  }
}
