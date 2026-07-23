'use client';

import { useQuery } from '@tanstack/react-query';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import {
  TrendingUp, TrendingDown, DollarSign, Package, Building2,
  Gavel, CheckSquare, Clock, AlertCircle, ArrowUpRight,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { formatCurrency, formatNumber } from '@/lib/format';

const CHART_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

function KpiCard({
  title,
  value,
  change,
  changeLabel,
  icon: Icon,
  color,
  href,
}: {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ElementType;
  color: string;
  href?: string;
}) {
  const isPositive = (change ?? 0) >= 0;
  const card = (
    <div className="stat-card group cursor-pointer">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change !== undefined && (
            <div className={cn('flex items-center gap-1 mt-2', isPositive ? 'text-green-600' : 'text-red-600')}>
              {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              <span className="text-xs font-medium">
                {isPositive ? '+' : ''}{change.toFixed(1)}% {changeLabel}
              </span>
            </div>
          )}
        </div>
        <div className={cn('p-3 rounded-xl flex-shrink-0', color)}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );

  if (href) return <Link href={href}>{card}</Link>;
  return card;
}

export function DashboardContent() {
  const { user, tenant } = useAuthStore();

  const { data: execData, isLoading: execLoading } = useQuery({
    queryKey: ['analytics', 'executive'],
    queryFn: () => apiClient.get('/analytics/executive').then(r => r.data.data),
  });

  const { data: approvalQueue } = useQuery({
    queryKey: ['approvals', 'queue-count'],
    queryFn: () => apiClient.get('/approvals/queue?limit=5').then(r => r.data.data),
  });

  const { data: spendData } = useQuery({
    queryKey: ['analytics', 'spend', '30d'],
    queryFn: () => apiClient.get('/analytics/spend?period=30d').then(r => r.data.data),
  });

  const { data: auctionData } = useQuery({
    queryKey: ['analytics', 'auctions', '30d'],
    queryFn: () => apiClient.get('/analytics/auctions?period=30d').then(r => r.data.data),
  });

  const currency = tenant?.currency ?? 'INR';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="section-header">
        <div>
          <h1>Good morning, {user?.firstName} 👋</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Here's your procurement overview for today
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Live data
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Spend (30d)"
          value={formatCurrency(execData?.spend?.totalSpend ?? 0, currency)}
          change={8.2}
          changeLabel="vs last month"
          icon={DollarSign}
          color="bg-brand-600"
          href="/analytics/spend"
        />
        <KpiCard
          title="Savings Achieved"
          value={formatCurrency(execData?.savings?.totalSavings ?? 0, currency)}
          change={12.5}
          changeLabel="vs last month"
          icon={TrendingUp}
          color="bg-green-600"
          href="/savings"
        />
        <KpiCard
          title="Active Suppliers"
          value={formatNumber(execData?.suppliers?.active ?? 0)}
          change={3.1}
          changeLabel="vs last month"
          icon={Building2}
          color="bg-violet-600"
          href="/suppliers"
        />
        <KpiCard
          title="Pending Approvals"
          value={formatNumber(execData?.approvals?.pending ?? 0)}
          icon={CheckSquare}
          color={execData?.approvals?.pending > 10 ? 'bg-amber-600' : 'bg-slate-600'}
          href="/approvals"
        />
      </div>

      {/* Row 2: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Spend Trend */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Spend Trend</h3>
              <p className="text-xs text-gray-500 mt-0.5">Monthly procurement spend</p>
            </div>
            <Link href="/analytics/spend" className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
              View full report <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={spendData?.monthly ?? []}>
              <defs>
                <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#94A3B8" />
              <YAxis tick={{ fontSize: 11 }} stroke="#94A3B8" tickFormatter={v => formatCurrency(v, currency, true)} />
              <Tooltip
                formatter={(v: number) => [formatCurrency(v, currency), 'Spend']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: 12 }}
              />
              <Area type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={2} fill="url(#spendGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Auction Stats */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-card">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Auction Performance</h3>
          <div className="space-y-4">
            {[
              { label: 'Total Auctions', value: auctionData?.total ?? 0 },
              { label: 'Completed', value: auctionData?.completed ?? 0 },
              { label: 'Success Rate', value: `${(auctionData?.successRate ?? 0).toFixed(0)}%` },
              { label: 'Total Savings', value: formatCurrency(auctionData?.totalSavings ?? 0, currency, true) },
              { label: 'Total Bids', value: formatNumber(auctionData?.totalBids ?? 0) },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-sm text-gray-500">{item.label}</span>
                <span className="text-sm font-semibold text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
          <Link
            href="/analytics"
            className="mt-4 flex items-center justify-center gap-1 text-xs text-brand-600 hover:text-brand-700 font-medium"
          >
            Full Analytics <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Row 3: Approval queue + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pending approvals */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-card">
          <div className="flex items-center justify-between p-5 border-b border-gray-50">
            <h3 className="text-base font-semibold text-gray-900">Pending Approvals</h3>
            <Link href="/approvals" className="text-xs text-brand-600 hover:text-brand-700 font-medium">
              View all
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {approvalQueue?.data?.slice(0, 5).map((item: any) => (
              <div key={item.id} className="flex items-start gap-3 p-4 hover:bg-gray-50 transition-colors">
                <div className={cn(
                  'p-1.5 rounded-lg flex-shrink-0',
                  item.isEmergency ? 'bg-red-100' : 'bg-amber-100',
                )}>
                  {item.isEmergency
                    ? <AlertCircle className="w-4 h-4 text-red-600" />
                    : <Clock className="w-4 h-4 text-amber-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {item.moduleType} · {item.referenceNumber}
                  </p>
                </div>
                <span className={cn(
                  'text-xs font-medium px-2 py-1 rounded-full flex-shrink-0',
                  item.priority === 'URGENT' ? 'badge-danger' :
                  item.priority === 'HIGH' ? 'badge-warning' : 'badge-info',
                )}>
                  {item.priority}
                </span>
              </div>
            )) ?? (
              <div className="p-8 text-center text-sm text-gray-400">
                No pending approvals 🎉
              </div>
            )}
          </div>
        </div>

        {/* Spend by Category */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900">Top Suppliers by Spend</h3>
            <Link href="/analytics/spend" className="text-xs text-brand-600 hover:text-brand-700 font-medium">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {(spendData?.bySupplier ?? []).slice(0, 6).map((item: any, i: number) => {
              const max = spendData?.bySupplier?.[0]?.amount ?? 1;
              const pct = (item.amount / max) * 100;
              return (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-700 font-medium truncate max-w-[60%]">{item.name}</span>
                    <span className="text-gray-500">{formatCurrency(item.amount, currency, true)}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                    />
                  </div>
                </div>
              );
            })}
            {!spendData?.bySupplier?.length && (
              <div className="py-8 text-center text-sm text-gray-400">No spend data for period</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
