import type { Metadata } from 'next';
import { AuctionLiveRoom } from './AuctionLiveRoom';

export const metadata: Metadata = { title: 'Live Auction' };

export default function AuctionLivePage({ params }: { params: { id: string } }) {
  return <AuctionLiveRoom auctionId={params.id} />;
}
