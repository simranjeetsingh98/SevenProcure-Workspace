'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Avatar } from '@/components/ui/Avatar';
import { useContacts, useDeleteContact, useImportContacts } from '@/hooks/useContacts';
import { downloadVendorBuyerTemplate, parseVendorBuyerFile } from '@/lib/spreadsheet';
import { VendorBuyerModal, type EditingContact } from '@/components/directory/VendorBuyerModal';
import { CATEGORY_OPTIONS, type DirectoryEntryKind } from '@/types';

const th = 'text-left px-4 py-2.5 font-semibold text-[10.5px] text-muted uppercase whitespace-nowrap';
const PAGE_SIZE = 25;

type FilterKind = 'all' | DirectoryEntryKind;

export default function VendorDatabasePage() {
  const [filter, setFilter] = useState<FilterKind>('all');
  const [page, setPage] = useState(1);
  const { data: combined, total, totalPages, isFetching } = useContacts(filter, page, PAGE_SIZE);
  const deleteContact = useDeleteContact();
  const importContacts = useImportContacts();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EditingContact | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const vendorFileRef = useRef<HTMLInputElement>(null);
  const buyerFileRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState('');

  useEffect(() => {
    setPage(1);
  }, [filter]);

  function openAdd() {
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(row: (typeof combined)[number]) {
    setEditing({ kind: row.kind, data: row });
    setModalOpen(true);
  }
  function handleDelete(id: string, name: string) {
    if (!window.confirm(`Remove ${name} from the Vendor Data Base?`)) return;
    deleteContact.mutate(id);
  }

  async function handleImport(kind: DirectoryEntryKind, file: File) {
    const rows = await parseVendorBuyerFile(file);
    const cleanRows = rows.map((r) => ({
      name: r.name,
      category: CATEGORY_OPTIONS.includes(r.category) ? r.category : CATEGORY_OPTIONS[0],
      contact: r.contact,
      phone: r.phone,
      email: r.email,
      city: r.city,
    }));
    importContacts.mutate(
      { kind, rows: cleanRows },
      {
        onSuccess: ({ imported, total }) => {
          setImportMsg(`Imported ${imported} of ${total} row(s) as ${kind === 'vendor' ? 'vendors' : 'buyers'}${imported < total ? ' (duplicates skipped)' : ''}.`);
          setTimeout(() => setImportMsg(''), 5000);
        },
      }
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Vendor Data Base</h1>
          <p className="text-[13px] text-muted mt-0.5">{total} contact{total === 1 ? '' : 's'}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="h-9 px-3.5 rounded-lg border border-ink/[.16] bg-white text-ink font-medium text-[12.5px] flex items-center gap-1.5"
            >
              <Icon name="upload_file" size={16} />
              Import / Template
              <Icon name="expand_more" size={16} />
            </button>
            {menuOpen && (
              <div className="absolute top-11 right-0 w-64 bg-white rounded-lg border border-ink/10 p-1.5 z-20" style={{ boxShadow: '0 12px 28px rgba(63,74,88,.14)' }}>
                <div
                  onClick={() => { downloadVendorBuyerTemplate('vendor', CATEGORY_OPTIONS); setMenuOpen(false); }}
                  className="px-3 py-2.5 rounded-md text-[13px] text-ink cursor-pointer hover:bg-canvas flex items-center gap-2"
                >
                  <Icon name="download" size={16} color="#8A94A2" /> Download Vendor Template
                </div>
                <div
                  onClick={() => { downloadVendorBuyerTemplate('buyer', CATEGORY_OPTIONS); setMenuOpen(false); }}
                  className="px-3 py-2.5 rounded-md text-[13px] text-ink cursor-pointer hover:bg-canvas flex items-center gap-2"
                >
                  <Icon name="download" size={16} color="#8A94A2" /> Download Buyer Template
                </div>
                <div className="h-px bg-ink/[.08] my-1 mx-1.5" />
                <div
                  onClick={() => { vendorFileRef.current?.click(); setMenuOpen(false); }}
                  className="px-3 py-2.5 rounded-md text-[13px] text-ink cursor-pointer hover:bg-canvas flex items-center gap-2"
                >
                  <Icon name="upload" size={16} color="#8A94A2" /> Upload Vendor File
                </div>
                <div
                  onClick={() => { buyerFileRef.current?.click(); setMenuOpen(false); }}
                  className="px-3 py-2.5 rounded-md text-[13px] text-ink cursor-pointer hover:bg-canvas flex items-center gap-2"
                >
                  <Icon name="upload" size={16} color="#8A94A2" /> Upload Buyer File
                </div>
              </div>
            )}
          </div>
          <button onClick={openAdd} className="h-9 px-3.5 rounded-lg border-none bg-brand text-white font-semibold text-[12.5px] flex items-center gap-1.5">
            <Icon name="add" size={16} />
            Add
          </button>
        </div>
      </div>

      <input ref={vendorFileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImport('vendor', f); e.target.value = ''; }} />
      <input ref={buyerFileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImport('buyer', f); e.target.value = ''; }} />

      {importMsg && (
        <div className="bg-successBg text-success text-[13px] font-medium rounded-lg px-4 py-2.5">{importMsg}</div>
      )}

      <VendorBuyerModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />

      <div className="flex gap-2">
        {(['all', 'vendor', 'buyer'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="h-8 px-3.5 rounded-full text-[12.5px] font-medium"
            style={
              filter === f
                ? { background: '#F0522B', color: '#fff', border: 'none' }
                : { background: '#fff', color: '#5A6472', border: '1px solid rgba(63,74,88,.16)' }
            }
          >
            {f === 'all' ? 'All' : f === 'vendor' ? 'Vendors' : 'Buyers'}
          </button>
        ))}
      </div>

      <div className="bg-white border border-ink/[.08] rounded-xl overflow-x-auto">
        <table className="border-collapse w-full min-w-[1150px]">
          <thead>
            <tr className="border-b border-ink/[.08]">
              <th className={th}>Company</th>
              <th className={th}>Type</th>
              <th className={th}>Category</th>
              <th className={th}>Contact</th>
              <th className={th}>Mobile</th>
              <th className={th}>City</th>
              <th className={`${th} text-right`}>Bids</th>
              <th className={`${th} text-right`}>Wins</th>
              <th className={`${th} text-right`}>Value Delivered</th>
              <th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {combined.map((r) => (
              <tr key={r.id} className="border-b border-ink/[.06]">
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar initials={r.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()} color={r.kind === 'vendor' ? '#F0522B' : '#3F4A58'} size={26} fontSize={10} />
                    <span className="font-semibold text-[13px] text-ink whitespace-nowrap">{r.name}</span>
                  </div>
                </td>
                <td className="px-4 py-2.5">
                  <span
                    className="font-semibold text-[11px] rounded-full px-2.5 py-[3px]"
                    style={r.kind === 'vendor' ? { color: '#F0522B', background: 'rgba(240,82,43,.1)' } : { color: '#3F4A58', background: 'rgba(63,74,88,.08)' }}
                  >
                    {r.kind === 'vendor' ? 'Vendor' : 'Buyer'}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-[12.5px] text-slate">{r.category}</td>
                <td className="px-4 py-2.5">
                  <div className="text-[12.5px] text-ink">{r.contact}</div>
                  <div className="text-[11px] text-muted">{r.email}</div>
                </td>
                <td className="px-4 py-2.5 text-[12.5px] text-slate whitespace-nowrap">{r.phone || '—'}</td>
                <td className="px-4 py-2.5 text-[12.5px] text-slate whitespace-nowrap">{r.city}</td>
                <td className="px-4 py-2.5 text-right text-[12.5px] text-slate">{r.bids}</td>
                <td className="px-4 py-2.5 text-right font-semibold text-[12.5px] text-ink">{r.wins}</td>
                <td className="px-4 py-2.5 text-right font-semibold text-[12.5px] text-success">{r.valueLabel}</td>
                <td className="px-4 py-2.5">
                  <div className="flex justify-end gap-2 text-faint">
                    <span onClick={() => openEdit(r)} className="cursor-pointer hover:text-brand"><Icon name="edit" size={16} /></span>
                    <span onClick={() => handleDelete(r.id, r.name)} className="cursor-pointer hover:text-danger"><Icon name="delete" size={16} /></span>
                  </div>
                </td>
              </tr>
            ))}
            {combined.length === 0 && (
              <tr>
                <td colSpan={10} className="px-4 py-10 text-center text-sm text-muted">No contacts yet — add one or import a template.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-1">
          <span className="text-[12.5px] text-muted">
            Page {page} of {totalPages} · {total} total
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || isFetching}
              className="h-8 px-3 rounded-md border border-ink/[.16] bg-white text-ink font-medium text-xs flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Icon name="chevron_left" size={16} />
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || isFetching}
              className="h-8 px-3 rounded-md border border-ink/[.16] bg-white text-ink font-medium text-xs flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
              <Icon name="chevron_right" size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
