'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import {
  LayoutDashboard, Building2, FileSearch, FileText, Gavel,
  CheckSquare, FileContract, TrendingUp, BarChart3, Bell,
  Settings, Users, ShoppingCart, Package, ChevronDown,
  ChevronRight, Shield, LogOut, Menu, X,
} from 'lucide-react';

interface NavItem {
  title: string;
  href?: string;
  icon: React.ElementType;
  badge?: string;
  badgeColor?: string;
  children?: NavItem[];
  roles?: string[];
}

const NAV_ITEMS: NavItem[] = [
  { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  {
    title: 'Sourcing',
    icon: FileSearch,
    children: [
      { title: 'Purchase Requests', href: '/purchase-requests', icon: ShoppingCart },
      { title: 'RFI', href: '/rfi', icon: FileSearch },
      { title: 'RFQ / Bidding', href: '/rfq', icon: FileText },
      { title: 'E-Auctions', href: '/auctions', icon: Gavel, badgeColor: 'text-red-600' },
    ],
  },
  {
    title: 'Suppliers',
    icon: Building2,
    children: [
      { title: 'Supplier Directory', href: '/suppliers', icon: Building2 },
      { title: 'Onboarding', href: '/suppliers/onboarding', icon: Users },
      { title: 'Performance', href: '/suppliers/performance', icon: TrendingUp },
    ],
  },
  {
    title: 'Procurement',
    icon: Package,
    children: [
      { title: 'Purchase Orders', href: '/purchase-orders', icon: Package },
      { title: 'Contracts', href: '/contracts', icon: FileContract },
      { title: 'Savings Tracker', href: '/savings', icon: TrendingUp },
    ],
  },
  { title: 'Approvals', href: '/approvals', icon: CheckSquare, badge: 'queue', badgeColor: 'bg-brand-600' },
  { title: 'Analytics', href: '/analytics', icon: BarChart3 },
  { title: 'Notifications', href: '/notifications', icon: Bell },
  {
    title: 'Admin',
    icon: Shield,
    roles: ['SUPER_ADMIN', 'CLIENT_ADMIN'],
    children: [
      { title: 'User Management', href: '/admin/users', icon: Users },
      { title: 'Role & Permissions', href: '/admin/roles', icon: Shield },
      { title: 'Approval Matrix', href: '/admin/approval-matrix', icon: CheckSquare },
      { title: 'Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];

function NavItemComponent({ item, depth = 0 }: { item: NavItem; depth?: number }) {
  const pathname = usePathname();
  const { user, hasRole } = useAuthStore();
  const [open, setOpen] = useState(() =>
    item.children?.some(c => c.href && pathname.startsWith(c.href)) ?? false,
  );

  if (item.roles && !hasRole(...item.roles)) return null;

  if (item.children) {
    return (
      <div>
        <button
          onClick={() => setOpen(!open)}
          className={cn(
            'w-full sidebar-item group',
            open && 'text-gray-900 font-semibold',
          )}
        >
          <item.icon className="w-4 h-4 flex-shrink-0" />
          <span className="flex-1 text-left">{item.title}</span>
          {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </button>
        {open && (
          <div className="ml-4 mt-0.5 space-y-0.5 border-l border-gray-200 pl-3">
            {item.children.map(child => (
              <NavItemComponent key={child.title} item={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  const isActive = item.href ? pathname === item.href || pathname.startsWith(item.href + '/') : false;

  return (
    <Link
      href={item.href ?? '#'}
      className={cn('sidebar-item', isActive && 'sidebar-item-active')}
    >
      <item.icon className="w-4 h-4 flex-shrink-0" />
      <span className="flex-1">{item.title}</span>
      {item.badge === 'queue' && (
        <ApprovalBadge />
      )}
    </Link>
  );
}

function ApprovalBadge() {
  return (
    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-brand-600 text-white text-xs font-bold">
      !
    </span>
  );
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, tenant, logout } = useAuthStore();

  return (
    <aside
      className={cn(
        'flex flex-col bg-white border-r border-gray-200 shadow-sidebar transition-all duration-300',
        collapsed ? 'w-16' : 'w-64',
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100">
        {!collapsed && (
          <>
            <div className="w-8 h-8 rounded-lg bg-brand-700 flex items-center justify-center flex-shrink-0">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">{tenant?.name ?? 'ProcureIQ'}</p>
              <p className="text-xs text-gray-500">Enterprise Platform</p>
            </div>
          </>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto p-1 rounded-md hover:bg-gray-100 text-gray-500"
        >
          {collapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {NAV_ITEMS.map(item => (
          <NavItemComponent key={item.title} item={item} />
        ))}
      </nav>

      {/* User */}
      {!collapsed && user && (
        <div className="border-t border-gray-100 p-3">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-brand-700">
                {user.firstName[0]}{user.lastName[0]}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-gray-500 truncate">{user.role.replace('_', ' ')}</p>
            </div>
            <button onClick={logout} className="p-1 text-gray-400 hover:text-red-500">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
