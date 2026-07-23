'use client';

import { useState } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth, useLogout } from '@/hooks/useAuth';

const roleLabels: Record<string, string> = { manager: 'Manager', team_member: 'Team Member', admin: 'Admin' };

export default function ProfilePage() {
  const { user } = useAuth();
  const logout = useLogout();
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [inAppNotifs, setInAppNotifs] = useState(true);

  if (!user) return null;

  return (
    <div className="max-w-[640px] flex flex-col gap-4">
      <div className="bg-white border border-ink/[.08] rounded-2xl p-7 flex items-center gap-5">
        <Avatar initials={user.initials} color={user.color} size={64} fontSize={22} />
        <div>
          <div className="font-display font-bold text-[22px] text-ink">{user.name}</div>
          <div className="text-[13px] text-muted mt-0.5">{roleLabels[user.role]} · Seven Procure</div>
        </div>
      </div>
      <div className="bg-white border border-ink/[.08] rounded-2xl p-6">
        <div className="font-semibold text-sm text-ink mb-4">Account</div>
        <div className="grid grid-cols-2 gap-[18px]">
          <div>
            <div className="font-semibold text-[10.5px] tracking-wide text-muted uppercase mb-1.5">Email</div>
            <div className="text-sm text-ink">{user.email}</div>
          </div>
          <div>
            <div className="font-semibold text-[10.5px] tracking-wide text-muted uppercase mb-1.5">Role</div>
            <div className="text-sm text-ink">{roleLabels[user.role]}</div>
          </div>
          <div>
            <div className="font-semibold text-[10.5px] tracking-wide text-muted uppercase mb-1.5">Time Zone</div>
            <div className="text-sm text-ink">Asia/Kolkata (IST)</div>
          </div>
          <div>
            <div className="font-semibold text-[10.5px] tracking-wide text-muted uppercase mb-1.5">Member Since</div>
            <div className="text-sm text-ink">Jan 2024</div>
          </div>
        </div>
      </div>
      <div className="bg-white border border-ink/[.08] rounded-2xl p-6">
        <div className="font-semibold text-sm text-ink mb-3.5">Notification Preferences</div>
        <div className="flex justify-between py-2.5 border-b border-ink/[.06]">
          <span className="text-sm text-ink">Email notifications</span>
          <input type="checkbox" checked={emailNotifs} onChange={() => setEmailNotifs((v) => !v)} className="accent-brand" />
        </div>
        <div className="flex justify-between py-2.5">
          <span className="text-sm text-ink">In-app notifications</span>
          <input type="checkbox" checked={inAppNotifs} onChange={() => setInAppNotifs((v) => !v)} className="accent-brand" />
        </div>
      </div>
      <button
        onClick={() => logout.mutate()}
        className="self-start h-[38px] px-4 rounded-lg border border-danger/30 bg-dangerBg text-danger font-semibold text-sm"
      >
        Log out
      </button>
    </div>
  );
}
