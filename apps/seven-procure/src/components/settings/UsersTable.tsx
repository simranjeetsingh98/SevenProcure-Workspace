'use client';

import { useState } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { useUsers, useUpdateUserRole, useRemoveUser } from '@/hooks/useUsers';
import { InviteUserModal } from './InviteUserModal';

const ROLES = ['Manager', 'Team Member', 'Admin'];
const ROLE_LABEL: Record<string, string> = { manager: 'Manager', team_member: 'Team Member', admin: 'Admin' };

export function UsersTable() {
  const { data: teamMembers } = useUsers();
  const updateRole = useUpdateUserRole();
  const removeUser = useRemoveUser();
  const [open, setOpen] = useState(false);

  function handleRemove(id: string, name: string) {
    if (window.confirm(`Remove ${name} from the workspace?`)) {
      removeUser.mutate(id, { onError: (err) => alert(err instanceof Error ? err.message : 'Could not remove user.') });
    }
  }

  return (
    <div className="bg-white border border-ink/[.08] rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-ink/[.08]">
        <div className="font-semibold text-[15px] text-ink">Users</div>
        <button onClick={() => setOpen(true)} className="h-8 px-3 rounded-md border-none bg-brand text-white font-semibold text-xs">Invite User</button>
      </div>
      <InviteUserModal open={open} onClose={() => setOpen(false)} />
      <table className="border-collapse w-full">
        <thead>
          <tr className="border-b border-ink/[.08]">
            <th className="text-left px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase">User</th>
            <th className="text-left px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase">Email</th>
            <th className="text-left px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase">Role</th>
            <th className="text-left px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase">Status</th>
            <th className="text-right px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase">Actions</th>
          </tr>
        </thead>
        <tbody>
          {teamMembers.map((u) => (
            <tr key={u.id} className="border-b border-ink/[.06]">
              <td className="px-5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <Avatar initials={u.initials} color={u.color} size={26} fontSize={10.5} />
                  <span className="text-[13px] font-medium text-ink">{u.name}</span>
                </div>
              </td>
              <td className="px-5 py-2.5 text-[12.5px] text-slate">{u.email}</td>
              <td className="px-5 py-2.5">
                <select
                  value={ROLE_LABEL[u.role] ?? 'Team Member'}
                  onChange={(e) => updateRole.mutate({ id: u.id, role: e.target.value as 'Manager' | 'Team Member' | 'Admin' })}
                  className="text-[12.5px] text-ink border border-ink/[.14] rounded-md px-2 py-1 bg-white cursor-pointer"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </td>
              <td className="px-5 py-2.5">
                {u.active ? (
                  <span className="font-semibold text-[11px] text-success bg-successBg px-2.5 py-[3px] rounded-full">Active</span>
                ) : (
                  <span className="font-semibold text-[11px] text-muted bg-canvas px-2.5 py-[3px] rounded-full">Invite pending</span>
                )}
              </td>
              <td className="px-5 py-2.5">
                <div className="flex justify-end text-faint">
                  <span onClick={() => handleRemove(u.id, u.name)} className="cursor-pointer hover:text-danger"><Icon name="delete" size={16} /></span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
