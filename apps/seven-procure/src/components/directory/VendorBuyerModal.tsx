'use client';

import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { SelectField, TextField } from '@/components/ui/Field';
import { FormActions } from '@/components/ui/FormActions';
import { useCreateContact, useUpdateContact } from '@/hooks/useContacts';
import { CATEGORY_OPTIONS, type DirectoryEntryKind } from '@/types';

export interface EditingContact {
  kind: DirectoryEntryKind;
  data: { id: string; name: string; category: string; contact: string; phone?: string | null; email: string; city: string };
}

export function VendorBuyerModal({ open, onClose, editing }: { open: boolean; onClose: () => void; editing?: EditingContact | null }) {
  const createContact = useCreateContact();
  const updateContact = useUpdateContact();

  const [kind, setKind] = useState<DirectoryEntryKind>('vendor');
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [contact, setContact] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setKind(editing?.kind ?? 'vendor');
    setName(editing?.data.name ?? '');
    setCategory(editing?.data.category ?? CATEGORY_OPTIONS[0]);
    setContact(editing?.data.contact ?? '');
    setPhone(editing?.data.phone ?? '');
    setEmail(editing?.data.email ?? '');
    setCity(editing?.data.city ?? '');
    setError('');
  }, [open, editing]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const record = { name: name.trim(), category, contact: contact.trim(), phone: phone.trim(), email: email.trim(), city: city.trim() };
    const onSuccess = () => onClose();
    const onError = (err: unknown) => setError(err instanceof Error ? err.message : 'Something went wrong.');
    if (editing) {
      updateContact.mutate({ id: editing.data.id, patch: record }, { onSuccess, onError });
    } else {
      createContact.mutate({ kind, ...record }, { onSuccess, onError });
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? `Edit ${editing.kind === 'vendor' ? 'Vendor' : 'Buyer'}` : 'Add to Vendor Data Base'}
      subtitle={editing ? 'Updates this record everywhere it appears.' : 'Vendors bid on reverse auctions; buyers bid on forward (sale) auctions.'}
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        {!editing && (
          <div>
            <span className="text-[12.5px] font-medium text-slate">Type</span>
            <div className="flex gap-2 mt-1.5">
              {(['vendor', 'buyer'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className="h-9 px-4 rounded-lg text-[12.5px] font-medium"
                  style={
                    kind === k
                      ? { background: '#F0522B', color: '#fff', border: 'none' }
                      : { background: '#fff', color: '#3F4A58', border: '1px solid rgba(63,74,88,.16)' }
                  }
                >
                  {k === 'vendor' ? 'Vendor' : 'Buyer'}
                </button>
              ))}
            </div>
          </div>
        )}
        <TextField label="Company Name" required autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kirti Industries" />
        <SelectField label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </SelectField>
        <div className="grid grid-cols-2 gap-4">
          <TextField label="Contact Person" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="e.g. Ramesh Kirti" />
          <TextField label="Mobile Number" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 98100 11122" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <TextField label="Email ID" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@company.in" />
          <TextField label="City" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Faridabad" />
        </div>
        {error && <div className="text-[12.5px] font-medium text-danger bg-dangerBg rounded-md px-2.5 py-2">{error}</div>}
        <FormActions onCancel={onClose} submitLabel={editing ? 'Save Changes' : 'Add'} />
      </form>
    </Modal>
  );
}
