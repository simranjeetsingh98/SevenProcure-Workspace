'use client';

import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { SelectField, TextField } from '@/components/ui/Field';
import { FormActions } from '@/components/ui/FormActions';
import { useCreateStrategy, useUpdateStrategy } from '@/hooks/useStrategies';
import type { AuctionStrategy } from '@/types';

type StrategyWithId = AuctionStrategy & { id: string };

const FORMATS = ['English Auction', 'Dutch Auction', 'Japanese Auction', 'Sequential Auction'];

export function AddStrategyModal({ open, onClose, editing }: { open: boolean; onClose: () => void; editing?: StrategyWithId | null }) {
  const createStrategy = useCreateStrategy();
  const updateStrategy = useUpdateStrategy();
  const [name, setName] = useState('');
  const [format, setFormat] = useState(FORMATS[0]);
  const [direction, setDirection] = useState<'Reverse' | 'Forward'>('Reverse');
  const [extension, setExtension] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? '');
    setFormat(editing?.format ?? FORMATS[0]);
    setDirection(editing?.direction ?? 'Reverse');
    setExtension(editing?.extension ?? '');
    setError('');
  }, [open, editing]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const input = { name: name.trim(), format, direction, extension: extension.trim() || 'No extension' };
    const onSuccess = () => onClose();
    const onError = (err: unknown) => setError(err instanceof Error ? err.message : 'Something went wrong.');
    if (editing) updateStrategy.mutate({ id: editing.id, patch: input }, { onSuccess, onError });
    else createStrategy.mutate(input, { onSuccess, onError });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Auction Strategy' : 'Add Auction Strategy'}
      subtitle={editing ? 'Updates this strategy for future auctions.' : 'Define a reusable bidding format for future auctions.'}
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <TextField label="Strategy Name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Fast-Close English Auction" />
        <div className="grid grid-cols-2 gap-4">
          <SelectField label="Format" value={format} onChange={(e) => setFormat(e.target.value)}>
            {FORMATS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </SelectField>
          <SelectField label="Direction" value={direction} onChange={(e) => setDirection(e.target.value as 'Reverse' | 'Forward')}>
            <option value="Reverse">Reverse</option>
            <option value="Forward">Forward</option>
          </SelectField>
        </div>
        <TextField label="Extension Rule" value={extension} onChange={(e) => setExtension(e.target.value)} placeholder="e.g. 2 min / within 2 min / max 200 min" />
        {error && <div className="text-[12.5px] font-medium text-danger bg-dangerBg rounded-md px-2.5 py-2">{error}</div>}
        <FormActions onCancel={onClose} submitLabel={editing ? 'Save Changes' : 'Add Strategy'} />
      </form>
    </Modal>
  );
}
