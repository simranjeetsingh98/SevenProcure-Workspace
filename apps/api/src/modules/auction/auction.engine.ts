import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuctionType, AuctionStatus } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';

export interface BidResult {
  accepted: boolean;
  reason?: string;
  newRank?: number;
  leadingBid?: number;
  timeExtended?: boolean;
  newEndTime?: Date;
}

@Injectable()
export class AuctionEngine {
  private readonly logger = new Logger(AuctionEngine.name);

  constructor(
    private prisma: PrismaService,
    @InjectQueue('auction') private auctionQueue: Queue,
    private eventEmitter: EventEmitter2,
  ) {}

  async processBid(
    auctionId: string,
    supplierId: string,
    bidAmount: number,
    participantId: string,
    ipAddress: string,
  ): Promise<BidResult> {
    const auction = await this.prisma.auction.findUniqueOrThrow({
      where: { id: auctionId },
      include: { participants: true, bids: { orderBy: { bidAmount: 'asc' }, take: 1 } },
    });

    if (auction.status !== AuctionStatus.LIVE) {
      return { accepted: false, reason: 'Auction is not live' };
    }

    const participant = auction.participants.find(p => p.supplierId === supplierId);
    if (!participant || participant.status === 'DISQUALIFIED') {
      return { accepted: false, reason: 'Not a registered participant' };
    }

    const validationResult = this.validateBid(auction, bidAmount);
    if (!validationResult.valid) {
      return { accepted: false, reason: validationResult.reason };
    }

    const bid = await this.prisma.auctionBid.create({
      data: {
        auctionId,
        participantId,
        supplierId,
        bidAmount,
        currency: auction.currency,
        bidType: 'MANUAL',
        ipAddress,
        isValid: true,
      },
    });

    await this.recalculateRanks(auctionId, auction.auctionType);

    let timeExtended = false;
    let newEndTime: Date | undefined;

    if (auction.isAntiSnipingEnabled && auction.actualEnd) {
      const minutesLeft = (auction.actualEnd.getTime() - Date.now()) / 60000;
      if (
        minutesLeft <= auction.extensionThreshold &&
        auction.extensionCount < auction.maxExtensions
      ) {
        newEndTime = new Date(auction.actualEnd.getTime() + auction.extensionMinutes * 60000);
        await this.prisma.auction.update({
          where: { id: auctionId },
          data: {
            actualEnd: newEndTime,
            extensionCount: { increment: 1 },
            status: AuctionStatus.EXTENDED,
          },
        });
        timeExtended = true;

        await this.auctionQueue.add(
          'schedule-close',
          { auctionId },
          { delay: auction.extensionMinutes * 60 * 1000, jobId: `close-${auctionId}` },
        );
      }
    }

    const updatedRanks = await this.getRanks(auctionId);
    const myRank = updatedRanks.find(r => r.supplierId === supplierId)?.rank;

    this.eventEmitter.emit('auction.bid.placed', {
      auctionId,
      supplierId,
      bidAmount,
      rank: myRank,
      timeExtended,
      newEndTime,
      ranks: updatedRanks,
    });

    await this.logAuditEvent(auctionId, 'BID_PLACED', supplierId, {
      bidAmount,
      bidId: bid.id,
      rank: myRank,
    });

    return {
      accepted: true,
      newRank: myRank,
      leadingBid:
        auction.auctionType === 'REVERSE'
          ? Math.min(...updatedRanks.map(r => r.amount))
          : Math.max(...updatedRanks.map(r => r.amount)),
      timeExtended,
      newEndTime,
    };
  }

  private validateBid(auction: any, bidAmount: number): { valid: boolean; reason?: string } {
    const latestBids = auction.bids;

    if (auction.auctionType === 'REVERSE' || auction.auctionType === 'ENGLISH') {
      if (auction.reservePrice && bidAmount > auction.reservePrice) {
        return { valid: false, reason: 'Bid exceeds reserve price' };
      }
      if (auction.startingPrice && bidAmount > auction.startingPrice && latestBids.length === 0) {
        return { valid: false, reason: 'First bid must not exceed starting price' };
      }
      if (latestBids.length > 0) {
        const currentBest = latestBids[0].bidAmount.toNumber();
        const required = auction.decrementAmount
          ? currentBest - auction.decrementAmount.toNumber()
          : auction.decrementPercent
            ? currentBest * (1 - auction.decrementPercent.toNumber() / 100)
            : currentBest - 1;
        if (bidAmount > required) {
          return {
            valid: false,
            reason: `Bid must be at least ${required.toFixed(2)} (current best minus decrement)`,
          };
        }
      }
    }

    if (auction.auctionType === 'FORWARD') {
      if (latestBids.length > 0) {
        const currentBest = latestBids[0].bidAmount.toNumber();
        if (bidAmount <= currentBest) {
          return { valid: false, reason: 'Forward auction: bid must exceed current leading bid' };
        }
      }
    }

    return { valid: true };
  }

  private async recalculateRanks(auctionId: string, auctionType: AuctionType) {
    const bids = await this.prisma.auctionBid.findMany({
      where: { auctionId, isValid: true },
      orderBy: auctionType === 'FORWARD' ? { bidAmount: 'desc' } : { bidAmount: 'asc' },
    });

    const seenSuppliers = new Map<string, { bidId: string; rank: number }>();
    let rank = 1;

    for (const bid of bids) {
      if (!seenSuppliers.has(bid.supplierId)) {
        seenSuppliers.set(bid.supplierId, { bidId: bid.id, rank });
        rank++;
      }
    }

    await Promise.all(
      Array.from(seenSuppliers.entries()).map(([supplierId, { bidId, rank }]) =>
        this.prisma.auctionParticipant.updateMany({
          where: { auctionId, supplierId },
          data: { currentRank: rank, lastBidAt: new Date() },
        }),
      ),
    );

    const leadingEntry = seenSuppliers.entries().next().value;
    if (leadingEntry) {
      await this.prisma.auctionBid.updateMany({
        where: { auctionId },
        data: { isLeading: false },
      });
      await this.prisma.auctionBid.update({
        where: { id: leadingEntry[1].bidId },
        data: { isLeading: true },
      });
    }
  }

  async getRanks(auctionId: string) {
    const participants = await this.prisma.auctionParticipant.findMany({
      where: { auctionId, currentRank: { not: null } },
      include: {
        supplier: { select: { companyName: true, id: true } },
        bids: { orderBy: { bidAmount: 'asc' }, take: 1 },
      },
      orderBy: { currentRank: 'asc' },
    });

    return participants.map(p => ({
      supplierId: p.supplierId,
      companyName: p.supplier.companyName,
      rank: p.currentRank!,
      amount: p.bids[0]?.bidAmount.toNumber() ?? 0,
      lastBidAt: p.lastBidAt,
    }));
  }

  async startAuction(auctionId: string, userId: string) {
    const auction = await this.prisma.auction.findUniqueOrThrow({ where: { id: auctionId } });

    if (auction.status !== 'SCHEDULED' && auction.status !== 'DRAFT') {
      throw new Error('Auction cannot be started in its current state');
    }

    const now = new Date();
    const end = new Date(now.getTime() + (auction.scheduledEnd
      ? auction.scheduledEnd.getTime() - (auction.scheduledStart?.getTime() ?? now.getTime())
      : 3600000));

    await this.prisma.auction.update({
      where: { id: auctionId },
      data: { status: AuctionStatus.LIVE, actualStart: now, actualEnd: end },
    });

    await this.auctionQueue.add(
      'schedule-close',
      { auctionId },
      { delay: end.getTime() - Date.now(), jobId: `close-${auctionId}` },
    );

    await this.logAuditEvent(auctionId, 'STARTED', userId, {});
    this.eventEmitter.emit('auction.started', { auctionId, endTime: end });
  }

  async pauseAuction(auctionId: string, userId: string, reason: string) {
    await this.prisma.auction.update({
      where: { id: auctionId },
      data: { status: AuctionStatus.PAUSED },
    });
    const job = await this.auctionQueue.getJob(`close-${auctionId}`);
    if (job) await job.remove();
    await this.logAuditEvent(auctionId, 'PAUSED', userId, { reason });
    this.eventEmitter.emit('auction.paused', { auctionId, reason });
  }

  async closeAuction(auctionId: string) {
    const ranks = await this.getRanks(auctionId);
    const winner = ranks[0];

    const winnerBid = winner
      ? await this.prisma.auctionBid.findFirst({
          where: { auctionId, supplierId: winner.supplierId, isLeading: true },
        })
      : null;

    const startingPrice = await this.prisma.auction.findUnique({ where: { id: auctionId } })
      .then(a => a?.startingPrice?.toNumber() ?? 0);
    const winningAmount = winnerBid?.bidAmount.toNumber() ?? 0;

    await this.prisma.auction.update({
      where: { id: auctionId },
      data: {
        status: AuctionStatus.CLOSED,
        actualEnd: new Date(),
        winnerSupplierId: winner?.supplierId,
        winningBidId: winnerBid?.id,
        winningAmount,
        savingsAmount: startingPrice ? startingPrice - winningAmount : null,
        savingsPercent: startingPrice
          ? ((startingPrice - winningAmount) / startingPrice) * 100
          : null,
      },
    });

    if (winner) {
      await this.prisma.auctionParticipant.updateMany({
        where: { auctionId, supplierId: winner.supplierId },
        data: { isWinner: true },
      });
    }

    await this.logAuditEvent(auctionId, 'CLOSED', 'SYSTEM', {
      winner: winner?.companyName,
      winningAmount,
    });

    this.eventEmitter.emit('auction.closed', { auctionId, winner, ranks });
  }

  private async logAuditEvent(auctionId: string, action: string, actorId: string, details: any) {
    await this.prisma.auctionAuditLog.create({
      data: { auctionId, action, actorId, actorType: 'USER', details },
    });
  }
}
