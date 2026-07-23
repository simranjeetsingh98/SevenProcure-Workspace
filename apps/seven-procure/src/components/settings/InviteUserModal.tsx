'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { SelectField, TextField } from '@/components/ui/Field';
import { FormActions } from '@/components/ui/FormActions';
import { useInviteUser } from '@/hooks/useUsers';

const ROLES = ['Manager', 'Team Member', 'Admin'] as const;

export function InviteUserModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const inviteUser = useInviteUser();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<(typeof ROLES)[number]>(ROLES[1]);
  const [error, setError] = useState('');

  function reset() {
    setName('');
    setEmail('');
    setRole(ROLES[1]);
    setError('');
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    inviteUser.mutate(
      { name: name.trim(), email: email.trim(), role },
      {
        onSuccess: () => {
          reset();
          onClose();
        },
        onError: (err) => setError(err instanceof Error ? err.message : 'Could not send invite.'),
      }
    );
  }

  return (
    <Modal open={open} onClose={onClose} title="Invite User" subtitle="Sends a real email with a link to set up their account.">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <TextField label="Full Name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Rohit Verma" />
        <TextField label="Work Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="rohit@sevenprocure.com" />
        <SelectField label="Role" value={role} onChange={(e) => setRole(e.target.value as (typeof ROLES)[number])}>
          {ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </SelectField>
        {error && <div className="text-[12.5px] font-medium text-danger bg-dangerBg rounded-md px-2.5 py-2">{error}</div>}
        <FormActions onCancel={onClose} submitLabel={inviteUser.isPending ? 'Sending…' : 'Send Invite'} />
      </form>
    </Modal>
  );
}
