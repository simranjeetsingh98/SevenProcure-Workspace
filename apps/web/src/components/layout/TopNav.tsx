'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bell, Search, ChevronDown } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { apiClient } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export function TopNav() {
  const { user, tenant } = useAuthStore();
  const [searchFocused, setSearchFocused] = useState(false);

  const { data: notifData } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: () => apiClient.get('/notifications?limit=1').then(r => r.data.data.meta.unreadCount),
    refetchInterval: 30000,
    enabled: !!user,
  });

  const unreadCount = notifData ?? 0;

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center gap-4 px-6 flex-shrink-0">
      {/* Search */}
      <div
        className={cn(
          'flex-1 max-w-md flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-1.5 border transition-colors',
          searchFocused ? 'border-brand-500 bg-white' : 'border-transparent',
        )}
      >
        <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search RFQs, suppliers, contracts..."
          className="bg-transparent text-sm text-gray-700 placeholder-gray-400 focus:outline-none flex-1"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
        />
        <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 text-xs text-gray-400 bg-gray-200 rounded">
          ⌘K
        </kbd>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications */}
        <Link
          href="/notifications"
          className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        {/* Tenant info */}
        {tenant && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-xs font-medium">{tenant.currency}</span>
          </div>
        )}

        {/* User */}
        {user && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
            <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center">
              <span className="text-xs font-bold text-white">
                {user.firstName[0]}{user.lastName[0]}
              </span>
            </div>
            <span className="hidden sm:block text-sm font-medium text-gray-700">
              {user.firstName}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
          </div>
        )}
      </div>
    </header>
  );
}
