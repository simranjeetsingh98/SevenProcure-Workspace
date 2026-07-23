import type { DirectoryEntryKind } from '@/types';

export interface ImportedContact {
  name: string;
  contact: string;
  phone: string;
  email: string;
  category: string;
  city: string;
}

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

export async function downloadVendorBuyerTemplate(kind: DirectoryEntryKind, categoryOptions: string[]) {
  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  const label = kind === 'vendor' ? 'Vendor' : 'Buyer';
  const sheet = workbook.addWorksheet(`${label} Template`);

  const headers = ['Company Name', 'Contact Person', 'Mobile Number', 'Email ID', 'Category', 'City'];
  sheet.columns = headers.map((h) => ({ header: h, key: h, width: h === 'Company Name' ? 30 : 22 }));

  const headerRow = sheet.getRow(1);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF002060' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  });

  sheet.addRow({
    'Company Name': `e.g. ${label === 'Vendor' ? 'Kirti Industries' : 'Metro Scrap Traders'}`,
    'Contact Person': 'e.g. Ramesh Kirti',
    'Mobile Number': 'e.g. 98100 11122',
    'Email ID': 'e.g. contact@company.in',
    Category: categoryOptions[0] ?? '',
    City: 'e.g. Faridabad',
  });
  const exampleRow = sheet.getRow(2);
  exampleRow.eachCell((cell) => {
    cell.font = { italic: true, color: { argb: 'FF8A94A2' } };
  });

  sheet.getRow(3).getCell(1).value = 'Delete the example row above, then add one row per ' + label.toLowerCase() + '. Category must match one configured in Settings → Procurement Categories (optional — leave blank to default).';
  sheet.getRow(3).getCell(1).font = { italic: true, size: 10, color: { argb: 'FFAEB4BE' } };
  sheet.mergeCells(3, 1, 3, 6);

  const buffer = await workbook.xlsx.writeBuffer();
  triggerDownload(buffer as ArrayBuffer, `${label.toLowerCase()}-import-template.xlsx`);
}

function findHeaderIndex(headerRow: string[], candidates: string[]): number {
  const normalized = headerRow.map((h) => (h ?? '').toString().trim().toLowerCase());
  for (const candidate of candidates) {
    const idx = normalized.indexOf(candidate);
    if (idx !== -1) return idx;
  }
  return -1;
}

function parseCSV(text: string): string[][] {
  return text
    .split(/\r\n|\n|\r/)
    .filter((line) => line.length > 0)
    .map((line) => {
      const cells: string[] = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          inQuotes = !inQuotes;
        } else if (ch === ',' && !inQuotes) {
          cells.push(current.trim());
          current = '';
        } else {
          current += ch;
        }
      }
      cells.push(current.trim());
      return cells;
    });
}

function extractContacts(headerRow: string[], dataRows: string[][]): ImportedContact[] {
  const nameIdx = findHeaderIndex(headerRow, ['company name', 'vendor name', 'buyer name', 'name']);
  const contactIdx = findHeaderIndex(headerRow, ['contact person', 'contact person name', 'contact']);
  const phoneIdx = findHeaderIndex(headerRow, ['mobile number', 'mobile', 'phone', 'contact number']);
  const emailIdx = findHeaderIndex(headerRow, ['email id', 'email']);
  const categoryIdx = findHeaderIndex(headerRow, ['category']);
  const cityIdx = findHeaderIndex(headerRow, ['city']);

  const results: ImportedContact[] = [];
  for (const row of dataRows) {
    const get = (idx: number) => (idx === -1 || idx >= row.length ? '' : (row[idx] ?? '').toString().trim());
    const name = get(nameIdx);
    if (!name || name.toLowerCase().startsWith('e.g.') || name.toLowerCase().startsWith('delete the example')) continue;
    results.push({
      name,
      contact: get(contactIdx),
      phone: get(phoneIdx),
      email: get(emailIdx),
      category: get(categoryIdx),
      city: get(cityIdx),
    });
  }
  return results;
}

export async function parseVendorBuyerFile(file: File): Promise<ImportedContact[]> {
  if (file.name.toLowerCase().endsWith('.csv')) {
    const text = await file.text();
    const rows = parseCSV(text);
    if (rows.length === 0) return [];
    return extractContacts(rows[0], rows.slice(1));
  }

  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  const buffer = await file.arrayBuffer();
  await workbook.xlsx.load(buffer);

  const sheet = workbook.worksheets[0];
  if (!sheet) return [];

  const headerRow = (sheet.getRow(1).values as any[]).map((v) => (v ?? '').toString());
  const dataRows: string[][] = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    dataRows.push((row.values as any[]).map((v) => (v ?? '').toString()));
  });

  return extractContacts(headerRow, dataRows);
}
