'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';
import {
  Gavel, Users, Clock, TrendingDown, Wifi, WifiOff,
  AlertCircle, Pause, Play, TimerReset, X, CheckCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';
import { formatCurrency, formatCountdown, formatDateTime } from '@/lib/format';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth.store';

interface BidEntry {
  rank: number;
  supplier?: string;
  amount: number;
  time: Date;
  isYou?: boolean;
  isNew?: boolean;
}

interface AuctionState {
  status: string;
  actualEnd: string;
  extensionCount: number;
  currency: string;
}

export function AuctionLiveRoom({ auctionId }: { auctionId: string }) {
  const { user, accessToken, hasRole } = useAuthStore();
  const isBuyer = hasRole('BUYER', 'CATEGORY_MANAGER', 'PROCUREMENT_HEAD', 'CLIENT_ADMIN');

  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [auctionState, setAuctionState] = useState<AuctionState | null>(null);
  const [ranks, setRanks] = useState<BidEntry[]>([]);
  const [bidHistory, setBidHistory] = useState<any[]>([]);
  const [bidAmount, setBidAmount] = useState('');
  const [isBidding, setIsBidding] = useState(false);
  const [countdown, setCountdown] = useState('');
  const [participantCount, setParticipantCount] = useState(0);
  const [leadingBid, setLeadingBid] = useState<number | null>(null);
  const [isExtended, setIsExtended] = useState(false);
  const countdownRef = useRef<ReturnType<typeof setInterval>>();

  const { data: auction, isLoading } = useQuery({
    queryKey: ['auction', auctionId],
    queryFn: () => apiClient.get(`/auctions/${auctionId}`).then(r => r.data.data),
  });

  const startCountdown = useCallback((endTime: string) => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setCountdown(formatCountdown(new Date(endTime)));
    }, 1000);
  }, []);

  useEffect(() => {
    const ws = io(`${process.env.NEXT_PUBLIC_WS_URL ?? 'http://localhost:4000'}/auction`, {
      auth: { token: accessToken, supplierId: user?.id },
      transports: ['websocket'],
    });

    ws.on('connect', () => {
      setConnected(true);
      ws.emit('join-auction', { auctionId });
    });

    ws.on('disconnect', () => setConnected(false));

    ws.on('auction-state', (data: any) => {
      setAuctionState(data.auction);
      setRanks(data.ranks ?? []);
      setParticipantCount(data.participantCount ?? 0);
      if (data.auction.actualEnd) startCountdown(data.auction.actualEnd);
    });

    ws.on('bid-update', (data: any) => {
      setParticipantCount(data.participantCount ?? 0);
      setLeadingBid(data.leadingBid ?? null);

      if (data.timeExtended) {
        setIsExtended(true);
        toast('⏰ Auction extended!', { icon: '⏰', duration: 5000 });
        if (data.newEndTime) startCountdown(data.newEndTime);
      }

      setBidHistory(prev => [{
        type: 'BID_PLACED',
        timestamp: new Date().toISOString(),
        rank: data.rank,
        isYou: data.rank !== undefined,
      }, ...prev].slice(0, 50));
    });

    ws.on('bid-result', (result: any) => {
      setIsBidding(false);
      if (result.accepted) {
        toast.success(`Bid accepted! You are rank #${result.newRank}`);
        setBidAmount('');
      } else {
        toast.error(`Bid rejected: ${result.reason}`);
      }
    });

    ws.on('auction-event', (data: any) => {
      if (data.type === 'PAUSED') {
        toast('Auction paused', { icon: '⏸' });
        setAuctionState(prev => prev ? { ...prev, status: 'PAUSED' } : null);
      }
      if (data.type === 'CLOSED') {
        toast.success('Auction has ended!', { duration: 10000 });
        setAuctionState(prev => prev ? { ...prev, status: 'CLOSED' } : null);
        if (countdownRef.current) clearInterval(countdownRef.current);
        setCountdown('ENDED');
      }
      if (data.type === 'STARTED') {
        toast.success('Auction is now live!');
        if (data.endTime) startCountdown(data.endTime);
      }
    });

    setSocket(ws);
    return () => {
      ws.disconnect();
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [auctionId, accessToken, startCountdown]);

  const placeBid = () => {
    if (!socket || !bidAmount || isBidding) return;
    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Invalid bid amount');
      return;
    }
    setIsBidding(true);
    socket.emit('place-bid', { auctionId, bidAmount: amount });
  };

  const controlAuction = async (action: 'start' | 'pause' | 'resume' | 'extend') => {
    try {
      if (action === 'extend') {
        await apiClient.post(`/auctions/${auctionId}/extend`, { minutes: 5 });
        toast.success('Auction extended by 5 minutes');
      } else {
        await apiClient.post(`/auctions/${auctionId}/${action}`);
        toast.success(`Auction ${action}ed`);
      }
    } catch (e: any) {
      toast.error(e.response?.data?.message ?? 'Action failed');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600" />
      </div>
    );
  }

  const isLive = auctionState?.status === 'LIVE' || auctionState?.status === 'EXTENDED';
  const currency = auction?.currency ?? 'INR';

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-gray-900">{auction?.title}</h1>
            {isLive && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 live-indicator" />
                LIVE
              </span>
            )}
            {isExtended && (
              <span className="px-2 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                EXTENDED
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {auction?.auctionNumber} · {auction?.auctionType?.replace('_', ' ')}
          </p>
        </div>
        <div className={cn('flex items-center gap-1.5 text-xs', connected ? 'text-green-600' : 'text-red-500')}>
          {connected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
          {connected ? 'Connected' : 'Reconnecting...'}
        </div>
      </div>

      {/* Auction Control Bar (buyers only) */}
      {isBuyer && (
        <div className="flex items-center gap-2 p-3 bg-slate-900 rounded-xl">
          <span className="text-xs text-slate-400 font-medium mr-2">Auction Control:</span>
          {auctionState?.status === 'DRAFT' || auctionState?.status === 'SCHEDULED' ? (
            <button onClick={() => controlAuction('start')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-700">
              <Play className="w-3.5 h-3.5" /> Start Now
            </button>
          ) : null}
          {auctionState?.status === 'LIVE' && (
            <button onClick={() => controlAuction('pause')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-semibold hover:bg-amber-600">
              <Pause className="w-3.5 h-3.5" /> Pause
            </button>
          )}
          {auctionState?.status === 'PAUSED' && (
            <button onClick={() => controlAuction('resume')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-700">
              <Play className="w-3.5 h-3.5" /> Resume
            </button>
          )}
          {['LIVE', 'EXTENDED', 'PAUSED'].includes(auctionState?.status ?? '') && (
            <button onClick={() => controlAuction('extend')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700">
              <TimerReset className="w-3.5 h-3.5" /> +5 min
            </button>
          )}
          <span className="ml-auto text-xs text-slate-400">
            Extensions: {auctionState?.extensionCount ?? 0} / {auction?.maxExtensions ?? 3}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Main auction panel */}
        <div className="xl:col-span-2 space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Time Remaining', value: countdown || '—', icon: Clock, color: countdown !== 'ENDED' ? 'text-red-600' : 'text-gray-400' },
              { label: 'Participants', value: participantCount, icon: Users, color: 'text-blue-600' },
              { label: 'Leading Bid', value: leadingBid ? formatCurrency(leadingBid, currency) : '—', icon: TrendingDown, color: 'text-green-600' },
              { label: 'Starting Price', value: auction?.startingPrice ? formatCurrency(auction.startingPrice.toNumber?.() ?? auction.startingPrice, currency) : '—', icon: Gavel, color: 'text-gray-600' },
            ].map(item => (
              <div key={item.label} className="bg-white rounded-xl border border-gray-100 p-4 shadow-card text-center">
                <item.icon className={cn('w-5 h-5 mx-auto mb-2', item.color)} />
                <p className={cn('text-lg font-bold tabular-nums', item.color)}>{String(item.value)}</p>
                <p className="text-xs text-gray-500 mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>

          {/* Bid Submission (suppliers only, when live) */}
          {!isBuyer && isLive && (
            <div className="bg-white rounded-xl border-2 border-brand-200 shadow-card p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Place Your Bid</h3>
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-medium">
                    {currency}
                  </span>
                  <input
                    type="number"
                    value={bidAmount}
                    onChange={e => setBidAmount(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && placeBid()}
                    placeholder="Enter bid amount"
                    className="form-input pl-14 text-lg font-semibold"
                    min={0}
                    step={100}
                  />
                </div>
                <button
                  onClick={placeBid}
                  disabled={isBidding || !bidAmount}
                  className={cn(
                    'flex items-center gap-2 px-6 py-2 rounded-lg font-semibold text-white transition-all',
                    isBidding || !bidAmount
                      ? 'bg-gray-300 cursor-not-allowed'
                      : 'bg-brand-600 hover:bg-brand-700 active:scale-95',
                  )}
                >
                  {isBidding ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Gavel className="w-4 h-4" />
                  )}
                  Submit Bid
                </button>
              </div>
              {leadingBid && (
                <p className="mt-2 text-xs text-gray-500">
                  Current leading bid: <strong className="text-gray-700">{formatCurrency(leadingBid, currency)}</strong>
                  {auction?.decrementAmount && (
                    <> · Minimum next bid: <strong className="text-green-700">{formatCurrency(leadingBid - parseFloat(String(auction.decrementAmount)), currency)}</strong></>
                  )}
                </p>
              )}
            </div>
          )}

          {/* Bid History Feed */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-card">
            <div className="flex items-center justify-between p-4 border-b border-gray-50">
              <h3 className="text-sm font-semibold text-gray-900">Live Activity Feed</h3>
              <span className="text-xs text-gray-400">{bidHistory.length} events</span>
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-gray-50">
              {bidHistory.length === 0 ? (
                <div className="p-8 text-center text-sm text-gray-400">
                  Waiting for bids...
                </div>
              ) : (
                bidHistory.map((item, i) => (
                  <div
                    key={i}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 text-sm transition-colors',
                      i === 0 && 'bid-flash',
                    )}
                  >
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span className="text-gray-600 flex-1">
                      {item.isYou ? 'Your bid was accepted' : 'New bid placed'} — Rank #{item.rank}
                    </span>
                    <span className="text-xs text-gray-400">
                      {formatDateTime(item.timestamp)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Ranking panel */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-card">
          <div className="p-4 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-gray-900">Live Rankings</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {auction?.bidVisibility === 'RANK_ONLY' ? 'Rank-only mode' : 'Full visibility'}
            </p>
          </div>
          <div className="divide-y divide-gray-50">
            {ranks.length === 0 ? (
              <div className="p-8 text-center">
                <Gavel className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-400">No bids yet</p>
              </div>
            ) : (
              ranks.map((entry) => (
                <div
                  key={entry.rank}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3.5',
                    entry.isYou && 'bg-brand-50',
                    entry.rank === 1 && 'bg-green-50',
                  )}
                >
                  <div className={cn(
                    'w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0',
                    entry.rank === 1 ? 'bg-green-500 text-white' :
                    entry.rank === 2 ? 'bg-gray-400 text-white' :
                    entry.rank === 3 ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-600',
                  )}>
                    {entry.rank}
                  </div>
                  <div className="flex-1 min-w-0">
                    {entry.supplier ? (
                      <p className="text-sm font-medium text-gray-900 truncate">{entry.supplier}</p>
                    ) : (
                      <p className="text-sm text-gray-400">Participant {entry.rank}</p>
                    )}
                    {entry.amount && auction?.bidVisibility !== 'BLIND' && (
                      <p className="text-xs text-gray-500">{formatCurrency(entry.amount, currency)}</p>
                    )}
                  </div>
                  {entry.isYou && (
                    <span className="text-xs font-semibold text-brand-600 bg-brand-100 px-2 py-0.5 rounded-full">
                      You
                    </span>
                  )}
                  {entry.rank === 1 && (
                    <span className="text-xs font-semibold text-green-700">L1</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
