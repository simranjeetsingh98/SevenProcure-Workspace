import type { CommercialRow } from '@/types';
import type { ProjectWithMeta } from '@/lib/procurement';

const NAVY = 'FF002060';
const WHITE = 'FFFFFFFF';
const GRAY = 'FFBFBFBF';
const RANK_FILLS = ['FF92D050', 'FFD8E4BC', 'FFFFE699', 'FFF8CBAD', 'FFDDEBF7', 'FFE2EFDA'];
const CURRENCY_FMT = '"₹" #,##0.00';
const PERCENT_FMT = '0.00%';

function triggerDownload(buffer: ArrayBuffer, filename: string) {
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function downloadProjectReport(project: ProjectWithMeta, rows: CommercialRow[]) {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('REPORT');
  const isReverse = project.auctionType === 'Reverse';
  const n = rows.length;

  // --- column widths: A margin, B item description, C/D UOM/Qty, E-G L1 summary, H+ per-participant ---
  sheet.getColumn(1).width = 3;
  sheet.getColumn(2).width = 42;
  sheet.getColumn(3).width = 12;
  sheet.getColumn(4).width = 10;
  sheet.getColumn(5).width = 16;
  sheet.getColumn(6).width = 16;
  sheet.getColumn(7).width = 20;
  const perParticipantCols = isReverse ? 2 : 1;
  const lastCol = 7 + Math.max(n, 1) * perParticipantCols;
  for (let c = 8; c <= lastCol; c++) sheet.getColumn(c).width = 16;

  function navyLabelRow(rowNum: number, label: string, value: string | number) {
    const row = sheet.getRow(rowNum);
    row.getCell(2).value = label;
    row.getCell(3).value = value;
    sheet.mergeCells(rowNum, 3, rowNum, lastCol);
    for (let c = 2; c <= lastCol; c++) {
      const cell = row.getCell(c);
      cell.font = { bold: true, color: { argb: WHITE } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
    }
  }

  // Row 2: company/client banner
  sheet.mergeCells(2, 2, 2, lastCol);
  const bannerRow = sheet.getRow(2);
  bannerRow.getCell(2).value = project.clientName;
  for (let c = 2; c <= lastCol; c++) {
    const cell = bannerRow.getCell(c);
    cell.font = { bold: true, size: 13, color: { argb: WHITE } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
  }

  navyLabelRow(3, 'Event ID', project.pid);
  navyLabelRow(4, 'Event Name', project.name);
  navyLabelRow(5, 'Event Timeline', project.auctionLabel);
  navyLabelRow(6, 'No. of Participants', n);

  // Row 7: color legend
  const legendRow = sheet.getRow(7);
  legendRow.getCell(2).value = 'Color Legend';
  legendRow.getCell(2).font = { bold: true };
  legendRow.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GRAY } };
  for (let i = 0; i < Math.min(n, RANK_FILLS.length); i++) {
    const cell = legendRow.getCell(3 + i);
    cell.value = `Rank ${i + 1}`;
    cell.font = { bold: true };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RANK_FILLS[i] } };
  }

  // Row 8: participant names, merged over their column pair
  const participantLabelRow = sheet.getRow(8);
  participantLabelRow.getCell(2).value = 'Participant';
  participantLabelRow.getCell(2).font = { bold: true };
  sheet.mergeCells(8, 2, 8, 7);
  rows.forEach((r, i) => {
    const startCol = 8 + i * perParticipantCols;
    const cell = participantLabelRow.getCell(startCol);
    cell.value = r.vendor ?? r.buyer ?? '';
    cell.font = { bold: true };
    if (perParticipantCols === 2) sheet.mergeCells(8, startCol, 8, startCol + 1);
  });

  // Row 9: column headers
  const headerRow = sheet.getRow(9);
  const headers = isReverse
    ? ['Item description', 'UOM', 'Qty', 'Pre Bid L1', 'Post Bid L1', 'L1 Vendor']
    : ['Item description', 'UOM', 'Qty', 'Benchmark Price', '', 'H1 Buyer'];
  headers.forEach((h, i) => {
    if (!h) return;
    const cell = headerRow.getCell(2 + i);
    cell.value = h;
    cell.font = { bold: true };
  });
  rows.forEach((_, i) => {
    const startCol = 8 + i * perParticipantCols;
    if (isReverse) {
      headerRow.getCell(startCol).value = 'Initial Price';
      headerRow.getCell(startCol + 1).value = 'Final Price';
      headerRow.getCell(startCol).font = { bold: true };
      headerRow.getCell(startCol + 1).font = { bold: true };
    } else {
      headerRow.getCell(startCol).value = 'Price';
      headerRow.getCell(startCol).font = { bold: true };
    }
  });

  // Row 10: the single line-item data row
  const winner = rows.find((r) => r.isL1 || r.isH1) ?? rows[0];
  const dataRow = sheet.getRow(10);
  dataRow.getCell(2).value = `${project.category.toUpperCase()} — ${project.name} (${project.businessUnit}). AS PER RFQ ${project.pid} / SHARED SCOPE OF WORK.`;
  dataRow.getCell(2).alignment = { wrapText: true, vertical: 'top' };
  dataRow.height = 48;
  dataRow.getCell(3).value = 'Nos';
  dataRow.getCell(4).value = 1;
  if (isReverse) {
    dataRow.getCell(5).value = winner?.pre ?? 0;
    dataRow.getCell(5).numFmt = CURRENCY_FMT;
    dataRow.getCell(6).value = winner?.post ?? 0;
    dataRow.getCell(6).numFmt = CURRENCY_FMT;
    dataRow.getCell(7).value = winner?.vendor ?? '';
  } else {
    dataRow.getCell(5).value = project.benchmarkPrice ?? 0;
    dataRow.getCell(5).numFmt = CURRENCY_FMT;
    dataRow.getCell(7).value = winner?.buyer ?? '';
  }
  rows.forEach((r, i) => {
    const startCol = 8 + i * perParticipantCols;
    const rankFill = RANK_FILLS[(r.rank - 1) % RANK_FILLS.length];
    if (isReverse) {
      dataRow.getCell(startCol).value = r.pre ?? 0;
      dataRow.getCell(startCol).numFmt = CURRENCY_FMT;
      dataRow.getCell(startCol + 1).value = r.post ?? 0;
      dataRow.getCell(startCol + 1).numFmt = CURRENCY_FMT;
      dataRow.getCell(startCol + 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rankFill } };
    } else {
      dataRow.getCell(startCol).value = r.price ?? 0;
      dataRow.getCell(startCol).numFmt = CURRENCY_FMT;
      dataRow.getCell(startCol).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rankFill } };
    }
  });

  // Row 11: Total basic cost (mirrors row 10 for a single line item)
  const totalRow = sheet.getRow(11);
  totalRow.getCell(2).value = 'Total basic cost';
  totalRow.getCell(2).font = { bold: true };
  sheet.mergeCells(11, 2, 11, 4);
  if (isReverse) {
    totalRow.getCell(5).value = winner?.pre ?? 0;
    totalRow.getCell(5).numFmt = CURRENCY_FMT;
    totalRow.getCell(5).font = { bold: true };
    totalRow.getCell(6).value = winner?.post ?? 0;
    totalRow.getCell(6).numFmt = CURRENCY_FMT;
    totalRow.getCell(6).font = { bold: true };
  } else {
    totalRow.getCell(5).value = project.benchmarkPrice ?? 0;
    totalRow.getCell(5).numFmt = CURRENCY_FMT;
    totalRow.getCell(5).font = { bold: true };
  }
  rows.forEach((r, i) => {
    const startCol = 8 + i * perParticipantCols;
    if (isReverse) {
      totalRow.getCell(startCol).value = r.pre ?? 0;
      totalRow.getCell(startCol).numFmt = CURRENCY_FMT;
      totalRow.getCell(startCol + 1).value = r.post ?? 0;
      totalRow.getCell(startCol + 1).numFmt = CURRENCY_FMT;
    } else {
      totalRow.getCell(startCol).value = r.price ?? 0;
      totalRow.getCell(startCol).numFmt = CURRENCY_FMT;
    }
  });

  // Row 12: Cost Reduction (reverse) / Price vs Benchmark (forward)
  const reductionRow = sheet.getRow(12);
  reductionRow.getCell(2).value = isReverse ? 'Cost Reduction' : 'vs Benchmark';
  reductionRow.getCell(2).font = { bold: true };
  sheet.mergeCells(12, 2, 12, 6);
  rows.forEach((r, i) => {
    const startCol = 8 + i * perParticipantCols;
    if (isReverse) {
      const reduction = (r.pre ?? 0) - (r.post ?? 0);
      reductionRow.getCell(startCol).value = reduction;
      reductionRow.getCell(startCol).numFmt = CURRENCY_FMT;
      sheet.mergeCells(12, startCol, 12, startCol + 1);
    } else {
      const diff = (r.price ?? 0) - (project.benchmarkPrice ?? 0);
      reductionRow.getCell(startCol).value = diff;
      reductionRow.getCell(startCol).numFmt = CURRENCY_FMT;
    }
  });

  // Row 13/14: Savings (reverse) / Additional Revenue (forward)
  const savingsRow = sheet.getRow(13);
  savingsRow.getCell(2).value = isReverse ? 'Savings in INR' : 'Additional Revenue';
  savingsRow.getCell(2).font = { bold: true };
  sheet.mergeCells(13, 2, 13, 3);
  const savingsValue = isReverse ? (winner?.pre ?? 0) - (winner?.post ?? 0) : (winner?.price ?? 0) - (project.benchmarkPrice ?? 0);
  savingsRow.getCell(4).value = savingsValue;
  savingsRow.getCell(4).numFmt = CURRENCY_FMT;
  savingsRow.getCell(4).font = { bold: true };
  sheet.mergeCells(13, 4, 13, 6);

  const pctRow = sheet.getRow(14);
  pctRow.getCell(2).value = isReverse ? 'Savings (%)' : 'Revenue Uplift (%)';
  pctRow.getCell(2).font = { bold: true };
  sheet.mergeCells(14, 2, 14, 3);
  const pctValue = isReverse ? (winner?.pct ?? 0) / 100 : (winner?.vsBenchmark ?? 0) / 100;
  pctRow.getCell(4).value = pctValue;
  pctRow.getCell(4).numFmt = PERCENT_FMT;
  pctRow.getCell(4).font = { bold: true };
  sheet.mergeCells(14, 4, 14, 6);

  const footerRow = sheet.getRow(16);
  footerRow.getCell(2).value = `Generated by Seven Procure · ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`;
  footerRow.getCell(2).font = { italic: true, size: 9, color: { argb: 'FFAEB4BE' } };

  const buffer = await wb.xlsx.writeBuffer();
  triggerDownload(buffer as ArrayBuffer, `${project.pid}-report.xlsx`);
}
