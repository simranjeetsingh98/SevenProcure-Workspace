'use client';

import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useSettingsLists, useAddListItem, useRenameListItem, useRemoveListItem } from '@/hooks/useSettingsLists';

const LABELS: Record<string, string> = {
  categories: 'Procurement Categories',
  businessunits: 'Business Units',
  expenditure: 'Expenditure Types',
  statuses: 'Project Statuses',
  customfields: 'Custom Fields',
  materialtemplates: 'Material Upload Templates',
};

export function SimpleList({ listKey }: { listKey: string }) {
  const { data: lists } = useSettingsLists();
  const addItem = useAddListItem();
  const renameItem = useRenameListItem();
  const removeItem = useRemoveListItem();
  const items = lists[listKey] ?? [];
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState('');

  function startEdit(index: number, value: string) {
    setEditingIndex(index);
    setDraft(value);
  }

  function commitEdit(original: string) {
    if (draft.trim() && draft.trim() !== original) renameItem.mutate({ key: listKey, oldValue: original, newValue: draft.trim() });
    setEditingIndex(null);
  }

  return (
    <div className="bg-white border border-ink/[.08] rounded-2xl p-[22px]">
      <div className="flex items-center justify-between mb-4">
        <div className="font-semibold text-[15px] text-ink">{LABELS[listKey]}</div>
        <button
          onClick={() => addItem.mutate(listKey)}
          className="h-8 px-3 rounded-md border-none bg-brand text-white font-semibold text-xs flex items-center gap-1.5"
        >
          <Icon name="add" size={15} />
          Add
        </button>
      </div>
      <div className="flex flex-col gap-0.5">
        {items.map((item, i) => (
          <div key={`${item}-${i}`} className="flex items-center justify-between px-3 py-2.5 border-b border-ink/[.06]">
            {editingIndex === i ? (
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={() => commitEdit(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitEdit(item);
                  if (e.key === 'Escape') setEditingIndex(null);
                }}
                className="text-[13.5px] text-ink border border-brand/40 rounded-md px-2 py-1 flex-1 mr-3"
              />
            ) : (
              <span className="text-[13.5px] text-ink">{item}</span>
            )}
            <div className="flex gap-3 text-faint flex-shrink-0">
              <span onClick={() => startEdit(i, item)} className="cursor-pointer">
                <Icon name="edit" size={17} />
              </span>
              <span onClick={() => removeItem.mutate({ key: listKey, value: item })} className="cursor-pointer">
                <Icon name="delete" size={17} />
              </span>
            </div>
          </div>
        ))}
        {items.length === 0 && <div className="text-sm text-muted py-3">No items yet.</div>}
      </div>
    </div>
  );
}
