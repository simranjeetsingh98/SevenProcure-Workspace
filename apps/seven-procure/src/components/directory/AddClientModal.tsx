'use client';

import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { TextField } from '@/components/ui/Field';
import { FormActions } from '@/components/ui/FormActions';
import { useCreateClient, useUpdateClient } from '@/hooks/useClients';
import type { Client } from '@/types';

export function AddClientModal({ open, onClose, editing }: { open: boolean; onClose: () => void; editing?: Client | null }) {
  const createClient = useCreateClient();
  const updateClient = useUpdateClient();
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName(editing?.name ?? '');
      setError('');
    }
  }, [open, editing]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const onSuccess = () => onClose();
    const onError = (err: unknown) => setError(err instanceof Error ? err.message : 'Something went wrong.');
    if (editing) updateClient.mutate({ id: editing.id, name: name.trim() }, { onSuccess, onError });
    else createClient.mutate(name.trim(), { onSuccess, onError });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Client' : 'Add Client'}
      subtitle={editing ? 'Renames this client everywhere it appears.' : 'New clients appear immediately in project filters and the directory.'}
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <TextField label="Client Name" required autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aarav Industries" />
        {error && <div className="text-[12.5px] font-medium text-danger bg-dangerBg rounded-md px-2.5 py-2">{error}</div>}
        <FormActions onCancel={onClose} submitLabel={editing ? 'Save Changes' : 'Add Client'} />
      </form>
    </Modal>
  );
}
