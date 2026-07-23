'use client';

import { Icon } from '@/components/ui/Icon';
import { useMaterials, useAddMaterialRow, useUpdateMaterialRow, useRemoveMaterialRow } from '@/hooks/useMaterials';
import type { ProjectWithMeta } from '@/lib/procurement';
import type { MaterialRow } from '@/types';

const th = 'text-left px-4 py-2.5 font-semibold text-[10px] text-muted uppercase whitespace-nowrap';
const cellInput = 'w-full bg-transparent border border-transparent rounded px-1.5 py-1 text-[12.5px] text-ink hover:border-ink/[.14] focus:border-brand/50 focus:bg-white';

export function MaterialTab({ project }: { project: ProjectWithMeta }) {
  const { data: rows } = useMaterials(project.id);
  const addRow = useAddMaterialRow(project.id);
  const updateRow = useUpdateMaterialRow(project.id);
  const removeRow = useRemoveMaterialRow(project.id);

  function field(row: MaterialRow, key: keyof MaterialRow, align: 'left' | 'right' = 'left') {
    return (
      <input
        value={row[key] as string | number}
        onChange={(e) =>
          updateRow.mutate({ rowId: row.id, patch: { [key]: key === 'qty' ? Number(e.target.value) || 0 : e.target.value } as Partial<MaterialRow> })
        }
        className={cellInput}
        style={{ textAlign: align }}
        type={key === 'qty' ? 'number' : 'text'}
      />
    );
  }

  return (
    <div className="bg-white border border-ink/[.08] rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-ink/[.08]">
        <div className="font-semibold text-[14.5px] text-ink">Material Upload</div>
        <div className="flex gap-2">
          <button className="h-8 px-3 rounded-md border border-ink/[.16] bg-white text-ink font-medium text-xs flex items-center gap-1.5">
            <Icon name="upload_file" size={15} />
            Import Excel
          </button>
          <button
            onClick={() => addRow.mutate()}
            className="h-8 px-3 rounded-md border border-dashed border-brand/40 bg-brand/[.06] text-brand font-semibold text-xs flex items-center gap-1.5"
          >
            <Icon name="add" size={15} />
            Add Row
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="border-collapse w-full min-w-[1150px]">
          <thead>
            <tr className="border-b border-ink/[.08]">
              <th className={th}>Item Code</th>
              <th className={th}>Description</th>
              <th className={th}>UOM</th>
              <th className={`${th} text-right`}>Qty</th>
              <th className={th}>Plant</th>
              <th className={th}>Material Group</th>
              <th className={th}>Drawing</th>
              <th className={th}>Required Date</th>
              <th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id} className="border-b border-ink/[.06]">
                <td className="px-2 py-1.5 font-medium">{field(m, 'code')}</td>
                <td className="px-2 py-1.5">{field(m, 'desc')}</td>
                <td className="px-2 py-1.5">{field(m, 'uom')}</td>
                <td className="px-2 py-1.5">{field(m, 'qty', 'right')}</td>
                <td className="px-2 py-1.5">{field(m, 'plant')}</td>
                <td className="px-2 py-1.5">{field(m, 'group')}</td>
                <td className="px-2 py-1.5">{field(m, 'drawing')}</td>
                <td className="px-2 py-1.5">{field(m, 'reqDate')}</td>
                <td className="px-4 py-1.5">
                  <div className="flex justify-end text-faint">
                    <span onClick={() => removeRow.mutate(m.id)} className="cursor-pointer hover:text-danger"><Icon name="delete" size={16} /></span>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-sm text-muted">No material rows yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
