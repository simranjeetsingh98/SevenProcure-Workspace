import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OnEvent } from '@nestjs/event-emitter';
import { AuctionEngine } from './auction.engine';
import { PrismaService } from '../../common/prisma/prisma.service';

interface PlaceBidPayload {
  auctionId: string;
  bidAmount: number;
}

@WebSocketGateway({
  cors: { origin: '*', credentials: true },
  namespace: '/auction',
})
export class AuctionGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(AuctionGateway.name);
  private readonly connectedClients = new Map<string, { userId: string; tenantId: string; supplierId?: string }>();

  constructor(
    private jwtService: JwtService,
    private auctionEngine: AuctionEngine,
    private prisma: PrismaService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
      if (!token) throw new WsException('Unauthorized');

      const payload = this.jwtService.verify(token);
      const supplierId = client.handshake.auth.supplierId;

      this.connectedClients.set(client.id, {
        userId: payload.sub,
        tenantId: payload.tenantId,
        supplierId,
      });

      this.logger.log(`Client connected: ${client.id} (${payload.email})`);
    } catch {
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.connectedClients.delete(client.id);
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-auction')
  async handleJoinAuction(
    @MessageBody() data: { auctionId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const session = this.connectedClients.get(client.id);
    if (!session) throw new WsException('Not authenticated');

    const auction = await this.prisma.auction.findUnique({
      where: { id: data.auctionId },
    });
    if (!auction || auction.tenantId !== session.tenantId) {
      throw new WsException('Auction not found');
    }

    await client.join(`auction:${data.auctionId}`);

    const ranks = await this.auctionEngine.getRanks(data.auctionId);
    const visibleRanks = auction.bidVisibility === 'RANK_ONLY'
      ? ranks.map(r => ({ rank: r.rank, lastBidAt: r.lastBidAt, isYou: r.supplierId === session.supplierId }))
      : auction.bidVisibility === 'BLIND'
        ? []
        : ranks;

    client.emit('auction-state', {
      auction: {
        id: auction.id,
        status: auction.status,
        actualEnd: auction.actualEnd,
        extensionCount: auction.extensionCount,
        currency: auction.currency,
      },
      ranks: visibleRanks,
      participantCount: ranks.length,
    });
  }

  @SubscribeMessage('place-bid')
  async handleBid(
    @MessageBody() data: PlaceBidPayload,
    @ConnectedSocket() client: Socket,
  ) {
    const session = this.connectedClients.get(client.id);
    if (!session?.supplierId) {
      throw new WsException('Only suppliers can place bids');
    }

    const participant = await this.prisma.auctionParticipant.findUnique({
      where: {
        auctionId_supplierId: { auctionId: data.auctionId, supplierId: session.supplierId },
      },
    });
    if (!participant) throw new WsException('Not a registered participant');

    const result = await this.auctionEngine.processBid(
      data.auctionId,
      session.supplierId,
      data.bidAmount,
      participant.id,
      client.handshake.address,
    );

    client.emit('bid-result', result);
    return result;
  }

  @SubscribeMessage('leave-auction')
  async handleLeaveAuction(
    @MessageBody() data: { auctionId: string },
    @ConnectedSocket() client: Socket,
  ) {
    await client.leave(`auction:${data.auctionId}`);
  }

  @OnEvent('auction.bid.placed')
  handleBidPlacedEvent(payload: any) {
    const room = `auction:${payload.auctionId}`;
    this.server.to(room).emit('bid-update', {
      type: 'BID_PLACED',
      timestamp: new Date().toISOString(),
      participantCount: payload.ranks.length,
      leadingBid: payload.ranks[0]?.amount,
      rank: payload.rank,
      timeExtended: payload.timeExtended,
      newEndTime: payload.newEndTime,
    });
  }

  @OnEvent('auction.started')
  handleAuctionStarted(payload: any) {
    this.server.to(`auction:${payload.auctionId}`).emit('auction-event', {
      type: 'STARTED',
      endTime: payload.endTime,
      timestamp: new Date().toISOString(),
    });
  }

  @OnEvent('auction.paused')
  handleAuctionPaused(payload: any) {
    this.server.to(`auction:${payload.auctionId}`).emit('auction-event', {
      type: 'PAUSED',
      reason: payload.reason,
      timestamp: new Date().toISOString(),
    });
  }

  @OnEvent('auction.closed')
  handleAuctionClosed(payload: any) {
    this.server.to(`auction:${payload.auctionId}`).emit('auction-event', {
      type: 'CLOSED',
      winner: payload.winner,
      timestamp: new Date().toISOString(),
    });
  }

  broadcastToAuction(auctionId: string, event: string, data: any) {
    this.server.to(`auction:${auctionId}`).emit(event, data);
  }
}
