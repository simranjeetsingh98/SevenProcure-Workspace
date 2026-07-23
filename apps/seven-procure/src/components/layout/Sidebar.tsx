'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { Avatar } from '@/components/ui/Avatar';
import { useSessionStore } from '@/store/session.store';
import { useAuth, useLogout } from '@/hooks/useAuth';

interface NavItem {
  key: string;
  label: string;
  icon: string;
  href: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  { label: '', items: [
    { key: 'dashboard', label: 'Dashboard', icon: 'space_dashboard', href: '/dashboard' },
    { key: 'projects', label: 'Projects', icon: 'folder_copy', href: '/projects' },
  ] },
  { label: 'DIRECTORY', items: [
    { key: 'clients', label: 'Clients', icon: 'domain', href: '/clients' },
    { key: 'vendor-database', label: 'Vendor Data Base', icon: 'local_shipping', href: '/vendor-database' },
  ] },
  { label: 'INSIGHTS', items: [
    { key: 'reports', label: 'Reports', icon: 'monitoring', href: '/reports' },
    { key: 'notifications', label: 'Notifications', icon: 'notifications', href: '/notifications' },
  ] },
];

const roleLabels: Record<string, string> = { manager: 'Manager', team_member: 'Team Member', admin: 'Admin' };

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { navCollapsed, toggleNav } = useSessionStore((s) => ({ navCollapsed: s.navCollapsed, toggleNav: s.toggleNav }));
  const { user } = useAuth();
  const logout = useLogout();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const expanded = !navCollapsed;

  if (!user) return null;

  const groups = [...NAV_GROUPS];
  if (user.role !== 'team_member') {
    groups.push({ label: '', items: [{ key: 'settings', label: 'Settings', icon: 'settings', href: '/settings' }] });
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + '/');
  }

  return (
    <aside
      className="flex-shrink-0 bg-white border-r border-ink/[.08] flex flex-col relative z-[2] transition-[width] duration-200 overflow-hidden"
      style={{ width: navCollapsed ? 76 : 248, boxShadow: '1px 0 0 rgba(63,74,88,.02), 2px 0 8px rgba(63,74,88,.02)' }}
    >
      <div className="h-16 flex items-center gap-2.5 px-5 border-b border-ink/[.06] whitespace-nowrap flex-shrink-0">
        <div
          className="w-5 h-6 flex-shrink-0"
          style={{ clipPath: 'polygon(38% 0,100% 0,62% 100%,0 100%)', background: 'linear-gradient(135deg,#F7941E,#F0522B,#E91E7B,#FBC02D)' }}
        />
        {expanded && <span className="font-semibold text-[13px] tracking-[.1em] text-ink">SEVEN PROCURE</span>}
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3.5 px-3 flex flex-col gap-1">
        {groups.map((grp, gi) => (
          <div key={gi}>
            {grp.label && expanded && (
              <div className="font-semibold text-[10.5px] tracking-[.1em] text-faint px-2.5 pt-3.5 pb-1.5">{grp.label}</div>
            )}
            {grp.items.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className="flex items-center gap-3 py-[9px] pl-2 pr-2.5 rounded-lg cursor-pointer hover:bg-canvas"
                  style={{
                    background: active ? '#F7F5F1' : 'transparent',
                    boxShadow: active ? 'inset 3px 0 0 #F0522B' : 'inset 3px 0 0 transparent',
                  }}
                >
                  <Icon name={item.icon} size={20} color={active ? '#F0522B' : '#5A6472'} className="flex-shrink-0" />
                  {expanded && (
                    <span className="text-[13.5px] whitespace-nowrap" style={{ fontWeight: active ? 600 : 500, color: active ? '#3F4A58' : '#5A6472' }}>
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div
        onClick={toggleNav}
        className="mx-3 mt-1.5 mb-1 px-2.5 py-[9px] rounded-lg cursor-pointer flex items-center gap-3 text-muted flex-shrink-0 hover:bg-canvas"
      >
        <Icon name={navCollapsed ? 'left_panel_open' : 'left_panel_close'} size={20} />
        {expanded && <span className="text-[12.5px] whitespace-nowrap">Collapse</span>}
      </div>

      <div className="mx-3 mb-4 relative flex-shrink-0">
        <div
          onClick={() => setUserMenuOpen((v) => !v)}
          className="p-2.5 rounded-[10px] cursor-pointer flex items-center gap-2.5 border-t border-ink/[.06] pt-3.5"
        >
          <Avatar initials={user.initials} color={user.color} size={32} />
          {expanded && (
            <div className="min-w-0">
              <div className="text-[13px] font-medium text-ink whitespace-nowrap overflow-hidden text-ellipsis">{user.name}</div>
              <div className="text-[11.5px] text-muted">{roleLabels[user.role]}</div>
            </div>
          )}
        </div>
        {userMenuOpen && (
          <div className="absolute bottom-[58px] left-0 w-[200px] bg-white border border-ink/10 rounded-[10px] p-1.5 z-20" style={{ boxShadow: '0 8px 24px rgba(63,74,88,.14)' }}>
            <div
              onClick={() => {
                setUserMenuOpen(false);
                router.push('/profile');
              }}
              className="px-2.5 py-[9px] rounded-md text-[13px] text-ink cursor-pointer hover:bg-canvas"
            >
              View profile
            </div>
            <div
              onClick={() => {
                setUserMenuOpen(false);
                router.push('/settings');
              }}
              className="px-2.5 py-[9px] rounded-md text-[13px] text-ink cursor-pointer hover:bg-canvas"
            >
              Settings
            </div>
            <div className="h-px bg-ink/[.08] my-1 mx-1.5" />
            <div
              onClick={() => {
                setUserMenuOpen(false);
                logout.mutate();
              }}
              className="px-2.5 py-[9px] rounded-md text-[13px] text-danger cursor-pointer hover:bg-dangerBg"
            >
              Log out
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
