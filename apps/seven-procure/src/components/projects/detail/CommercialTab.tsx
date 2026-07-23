'use client';

import { Icon } from '@/components/ui/Icon';
import type { ProjectWithMeta } from '@/lib/procurement';
import { useCommercial, useAddCommercialRow, useUpdateCommercialRow, useRemoveCommercialRow } from '@/hooks/useCommercial';

const th = 'px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase';
const cellInput = 'w-full bg-transparent border border-transparent rounded px-1.5 py-1 hover:border-ink/[.14] focus:border-brand/50 focus:bg-white';

export function CommercialTab({ project }: { project: ProjectWithMeta }) {
  const isReverse = project.auctionType === 'Reverse';
  const { data: rows } = useCommercial(project.id);
  const addRow = useAddCommercialRow(project.id);
  const updateRow = useUpdateCommercialRow(project.id);
  const removeRow = useRemoveCommercialRow(project.id);
  const winner = rows.find((r) => r.isL1 || r.isH1) ?? rows[0];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-ink/[.08] rounded-2xl px-5 py-[18px]">
          <div className="font-semibold text-[10.5px] tracking-wide text-muted uppercase mb-2">{isReverse ? 'L1 Vendor' : 'H1 Buyer'}</div>
          <div className="font-display font-bold text-[22px] text-ink">{winner ? winner.vendor ?? winner.buyer : ''}</div>
        </div>
        {isReverse ? (
          <>
            <div className="bg-white border border-ink/[.08] rounded-2xl px-5 py-[18px]">
              <div className="font-semibold text-[10.5px] tracking-wide text-muted uppercase mb-2">Total Savings</div>
              <div className="font-display font-bold text-[22px]" style={{ color: (winner?.reduction ?? 0) >= 0 ? '#1E7F4C' : '#C23B2A' }}>{winner ? winner.reductionLabel : ''}</div>
            </div>
            <div className="bg-white border border-ink/[.08] rounded-2xl px-5 py-[18px]">
              <div className="font-semibold text-[10.5px] tracking-wide text-muted uppercase mb-2">Savings %</div>
              <div className="font-display font-bold text-[22px]" style={{ color: (winner?.pct ?? 0) >= 0 ? '#1E7F4C' : '#C23B2A' }}>{winner ? `${winner.pct}%` : ''}</div>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white border border-ink/[.08] rounded-2xl px-5 py-[18px]">
              <div className="font-semibold text-[10.5px] tracking-wide text-muted uppercase mb-2">Winning Price</div>
              <div className="font-display font-bold text-[22px] text-ink">{winner ? winner.priceLabel : ''}</div>
            </div>
            <div className="bg-white border border-ink/[.08] rounded-2xl px-5 py-[18px]">
              <div className="font-semibold text-[10.5px] tracking-wide text-muted uppercase mb-2">vs Benchmark</div>
              <div className="font-display font-bold text-[22px]" style={{ color: (winner?.vsBenchmark ?? 0) >= 0 ? '#1E7F4C' : '#C23B2A' }}>
                {winner ? `${(winner.vsBenchmark ?? 0) >= 0 ? '+' : ''}${winner.vsBenchmark}% vs benchmark` : ''}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="bg-white border border-ink/[.08] rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink/[.08]">
          <div className="font-semibold text-[14.5px] text-ink">{isReverse ? 'Reverse Auction — Vendor Bids' : 'Forward Auction — Buyer Bids'}</div>
          <button
            onClick={() => addRow.mutate()}
            className="h-8 px-3 rounded-md border border-dashed border-brand/40 bg-brand/[.06] text-brand font-semibold text-xs flex items-center gap-1.5"
          >
            <Icon name="add" size={15} />
            {isReverse ? 'Add Vendor' : 'Add Buyer'}
          </button>
        </div>
        <table className="border-collapse w-full">
          {isReverse ? (
            <>
              <thead>
                <tr className="border-b border-ink/[.08]">
                  <th className={`${th} text-left`}>Vendor</th>
                  <th className={`${th} text-right`}>Pre Bid</th>
                  <th className={`${th} text-right`}>Post Bid</th>
                  <th className={`${th} text-right`}>Reduction</th>
                  <th className={`${th} text-right`}>Savings %</th>
                  <th className={`${th} text-center`}>Rank</th>
                  <th className={`${th} text-left`}>Remarks</th>
                  <th className={`${th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-ink/[.06]" style={{ background: r.rowBg }}>
                    <td className="px-2 py-1.5 font-semibold text-[13px] text-ink whitespace-nowrap">
                      <input value={r.vendor ?? ''} onChange={(e) => updateRow.mutate({ rowId: r.id, patch: { vendor: e.target.value } })} className={`${cellInput} text-[13px] font-semibold`} />
                    </td>
                    <td className="px-2 py-1.5 text-right text-[13px] text-slate">
                      <input type="number" value={r.pre ?? 0} onChange={(e) => updateRow.mutate({ rowId: r.id, patch: { pre: Number(e.target.value) || 0 } })} className={`${cellInput} text-right text-[13px]`} />
                    </td>
                    <td className="px-2 py-1.5 text-right font-semibold text-[13px] text-ink">
                      <input type="number" value={r.post ?? 0} onChange={(e) => updateRow.mutate({ rowId: r.id, patch: { post: Number(e.target.value) || 0 } })} className={`${cellInput} text-right text-[13px] font-semibold`} />
                    </td>
                    <td className="px-5 py-2.5 text-right text-[13px]" style={{ color: (r.reduction ?? 0) >= 0 ? '#1E7F4C' : '#C23B2A' }}>{r.reductionLabel}</td>
                    <td className="px-5 py-2.5 text-right font-semibold text-[13px]" style={{ color: (r.pct ?? 0) >= 0 ? '#1E7F4C' : '#C23B2A' }}>{r.pct}%</td>
                    <td className="px-5 py-2.5 text-center">
                      <span className="font-bold text-[11.5px] rounded-full px-2.5 py-[3px]" style={{ color: r.rankColor, background: r.rankBg }}>L{r.rank}</span>
                    </td>
                    <td className="px-2 py-1.5 font-prose text-[12.5px] text-slate">
                      <input value={r.remarks} onChange={(e) => updateRow.mutate({ rowId: r.id, patch: { remarks: e.target.value } })} className={`${cellInput} text-[12.5px] font-prose`} />
                    </td>
                    <td className="px-4 py-1.5">
                      <div className="flex justify-end text-faint">
                        <span onClick={() => removeRow.mutate(r.id)} className="cursor-pointer hover:text-danger"><Icon name="delete" size={16} /></span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </>
          ) : (
            <>
              <thead>
                <tr className="border-b border-ink/[.08]">
                  <th className={`${th} text-left`}>Buyer</th>
                  <th className={`${th} text-right`}>Final Price</th>
                  <th className={`${th} text-right`}>vs Benchmark</th>
                  <th className={`${th} text-center`}>Rank</th>
                  <th className={`${th} text-left`}>Remarks</th>
                  <th className={`${th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-ink/[.06]" style={{ background: r.rowBg }}>
                    <td className="px-2 py-1.5 font-semibold text-[13px] text-ink whitespace-nowrap">
                      <input value={r.buyer ?? ''} onChange={(e) => updateRow.mutate({ rowId: r.id, patch: { buyer: e.target.value } })} className={`${cellInput} text-[13px] font-semibold`} />
                    </td>
                    <td className="px-2 py-1.5 text-right font-semibold text-[13px] text-ink">
                      <input type="number" value={r.price ?? 0} onChange={(e) => updateRow.mutate({ rowId: r.id, patch: { price: Number(e.target.value) || 0 } })} className={`${cellInput} text-right text-[13px] font-semibold`} />
                    </td>
                    <td className="px-5 py-2.5 text-right text-[13px]" style={{ color: (r.vsBenchmark ?? 0) >= 0 ? '#1E7F4C' : '#C23B2A' }}>{r.vsBenchmark}%</td>
                    <td className="px-5 py-2.5 text-center">
                      <span className="font-bold text-[11.5px] rounded-full px-2.5 py-[3px]" style={{ color: r.rankColor, background: r.rankBg }}>H{r.rank}</span>
                    </td>
                    <td className="px-2 py-1.5 font-prose text-[12.5px] text-slate">
                      <input value={r.remarks} onChange={(e) => updateRow.mutate({ rowId: r.id, patch: { remarks: e.target.value } })} className={`${cellInput} text-[12.5px] font-prose`} />
                    </td>
                    <td className="px-4 py-1.5">
                      <div className="flex justify-end text-faint">
                        <span onClick={() => removeRow.mutate(r.id)} className="cursor-pointer hover:text-danger"><Icon name="delete" size={16} /></span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </>
          )}
        </table>
      </div>
    </div>
  );
}
