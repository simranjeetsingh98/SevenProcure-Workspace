'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Building2, FileText, Gavel, Package, CreditCard,
  Upload, Bell, ChevronRight, CheckCircle, Clock, AlertCircle,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { formatCurrency, formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const PORTAL_MODULES = [
  { id: 'rfqs', title: 'RFQ / Bid Invitations', icon: FileText, href: '/supplier-portal/bids', color: 'bg-blue-500', desc: 'View and respond to RFQs' },
  { id: 'auctions', title: 'Auction Events', icon: Gavel, href: '/supplier-portal/auctions', color: 'bg-red-500', desc: 'Participate in live auctions' },
  { id: 'pos', title: 'Purchase Orders', icon: Package, href: '/supplier-portal/purchase-orders', color: 'bg-green-500', desc: 'Track issued POs' },
  { id: 'payments', title: 'Payment Status', icon: CreditCard, href: '/supplier-portal/payments', color: 'bg-violet-500', desc: 'Track invoices and payments' },
  { id: 'documents', title: 'Documents', icon: Upload, href: '/supplier-portal/documents', color: 'bg-amber-500', desc: 'Manage compliance documents' },
  { id: 'profile', title: 'Profile & Settings', icon: Building2, href: '/supplier-portal/profile', color: 'bg-slate-500', desc: 'Update company information' },
];

export default function SupplierPortalPage() {
  const { data: summary } = useQuery({
    queryKey: ['supplier-portal', 'summary'],
    queryFn: () => apiClient.get('/suppliers/portal/summary').then(r => r.data.data),
  });

  const { data: notifications } = useQuery({
    queryKey: ['supplier-portal', 'notifications'],
    queryFn: () => apiClient.get('/notifications?limit=5').then(r => r.data.data),
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-brand-900 text-white">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Supplier Portal</h1>
              <p className="text-brand-300 text-sm mt-0.5">
                {summary?.companyName ?? 'Welcome back'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={cn(
                'flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold',
                summary?.status === 'ACTIVE' ? 'bg-green-500/20 text-green-300' : 'bg-amber-500/20 text-amber-300',
              )}>
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                {summary?.status ?? 'PENDING'}
              </span>
            </div>
          </div>

          {/* Stats bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            {[
              { label: 'Open Bids', value: summary?.openBids ?? 0 },
              { label: 'Active POs', value: summary?.activePOs ?? 0 },
              { label: 'Live Auctions', value: summary?.liveAuctions ?? 0 },
              { label: 'Pending Docs', value: summary?.pendingDocs ?? 0 },
            ].map(stat => (
              <div key={stat.label} className="bg-white/10 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-brand-300 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Alerts */}
        {summary?.alerts?.length > 0 && (
          <div className="space-y-2">
            {summary.alerts.map((alert: any, i: number) => (
              <div
                key={i}
                className={cn(
                  'flex items-start gap-3 p-4 rounded-xl border',
                  alert.type === 'danger' ? 'bg-red-50 border-red-200' :
                  alert.type === 'warning' ? 'bg-amber-50 border-amber-200' :
                  'bg-blue-50 border-blue-200',
                )}
              >
                <AlertCircle className={cn(
                  'w-5 h-5 flex-shrink-0 mt-0.5',
                  alert.type === 'danger' ? 'text-red-500' :
                  alert.type === 'warning' ? 'text-amber-500' : 'text-blue-500',
                )} />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">{alert.title}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{alert.message}</p>
                </div>
                {alert.href && (
                  <Link href={alert.href} className="text-xs font-semibold text-brand-600 hover:text-brand-700">
                    Take action →
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Module grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PORTAL_MODULES.map(mod => (
            <Link key={mod.id} href={mod.href}>
              <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-card hover:shadow-card-hover transition-all group cursor-pointer">
                <div className="flex items-start justify-between">
                  <div className={cn('p-3 rounded-xl', mod.color)}>
                    <mod.icon className="w-5 h-5 text-white" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors mt-1" />
                </div>
                <h3 className="text-sm font-semibold text-gray-900 mt-3">{mod.title}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{mod.desc}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent activity */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-card">
          <div className="flex items-center justify-between p-5 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-gray-900">Recent Notifications</h3>
            <Link href="/supplier-portal/notifications" className="text-xs text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {notifications?.data?.slice(0, 5).map((n: any) => (
              <div key={n.id} className="flex items-start gap-3 p-4">
                <div className={cn('w-2 h-2 rounded-full mt-2 flex-shrink-0', n.isRead ? 'bg-gray-300' : 'bg-brand-500')} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{n.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{n.body}</p>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0">
                  {formatDate(n.createdAt, 'short')}
                </span>
              </div>
            )) ?? (
              <div className="p-8 text-center text-sm text-gray-400">
                No notifications
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
