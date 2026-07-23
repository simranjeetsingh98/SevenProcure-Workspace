export function toCSV(rows: Record<string, string | number>[]): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const escape = (v: string | number) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))];
  return lines.join('\n');
}

export function downloadCSV(filename: string, rows: Record<string, string | number>[]) {
  const csv = toCSV(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function printReport(title: string, rows: Record<string, string | number>[]) {
  const headers = rows.length ? Object.keys(rows[0]) : [];
  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) return;
  const style = `
    body{font-family:Jost,Arial,sans-serif;color:#3F4A58;padding:32px;}
    h1{font-family:Georgia,serif;font-size:24px;margin-bottom:4px;}
    p{color:#8A94A2;font-size:12px;margin-top:0;margin-bottom:20px;}
    table{width:100%;border-collapse:collapse;font-size:12px;}
    th{text-align:left;padding:8px 10px;background:#F7F5F1;color:#8A94A2;text-transform:uppercase;font-size:10px;letter-spacing:.04em;}
    td{padding:8px 10px;border-bottom:1px solid #eee;}
  `;
  const tableRows = rows
    .map((r) => `<tr>${headers.map((h) => `<td>${r[h] ?? ''}</td>`).join('')}</tr>`)
    .join('');
  win.document.write(`
    <html><head><title>${title}</title><style>${style}</style></head>
    <body>
      <h1>${title}</h1>
      <p>Seven Procure &middot; Generated ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
      <table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${tableRows}</tbody></table>
    </body></html>
  `);
  win.document.close();
  win.focus();
  win.print();
}
