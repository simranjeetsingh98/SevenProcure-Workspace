export function iconForFile(name: string): { icon: string; color: string } {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'pdf') return { icon: 'picture_as_pdf', color: '#C23B2A' };
  if (['xlsx', 'xls', 'csv'].includes(ext)) return { icon: 'table_chart', color: '#1E7F4C' };
  if (['dwg', 'dxf'].includes(ext)) return { icon: 'draw', color: '#5A6472' };
  if (['doc', 'docx'].includes(ext)) return { icon: 'description', color: '#F7941E' };
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return { icon: 'image', color: '#E91E7B' };
  return { icon: 'insert_drive_file', color: '#8A94A2' };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
