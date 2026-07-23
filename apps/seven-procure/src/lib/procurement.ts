import { fmtDate, fmtINR } from '@/lib/format';
import type { BuyerDirectoryEntry, Client, Comment, CommercialRow, MaterialRow, Project, TeamMember, TimelineStep, VendorDirectoryEntry } from '@/types';

export function buildClientMap(clients: Client[]): Record<string, Client> {
  return Object.fromEntries(clients.map((c) => [c.id, c]));
}

export function buildUserMap(teamMembers: TeamMember[]): Record<string, TeamMember> {
  return Object.fromEntries(teamMembers.map((u) => [u.id, u]));
}

export interface ProjectWithMeta extends Project {
  clientName: string;
  assignee: TeamMember;
  startLabel: string;
  auctionLabel: string;
}

export function withMeta(projects: Project[], clients: Client[], teamMembers: TeamMember[]): ProjectWithMeta[] {
  const clientMap = buildClientMap(clients);
  const userMap = buildUserMap(teamMembers);
  return projects.map((p) => ({
    ...p,
    clientName: clientMap[p.clientId]?.name ?? p.clientId,
    assignee: userMap[p.assigneeId] ?? { id: p.assigneeId, name: 'Unassigned', role: '', initials: '—', color: '#8A94A2' },
    startLabel: fmtDate(p.start),
    auctionLabel: fmtDate(p.auctionDate),
  }));
}

export function hashStr(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function rankReverseRows(rows: CommercialRow[]): CommercialRow[] {
  const sorted = [...rows].sort((a, b) => (a.post ?? 0) - (b.post ?? 0));
  sorted.forEach((r, i) => {
    const pre = r.pre ?? 0;
    const post = r.post ?? 0;
    const reduction = pre - post;
    r.reduction = reduction;
    r.pct = pre ? Math.round(((reduction / pre) * 100) * 10) / 10 : 0;
    r.rank = i + 1;
    r.isL1 = i === 0;
    r.remarks = i === 0 ? 'L1 — recommended for award' : i === 1 ? 'Close second, strong delivery record' : 'Within acceptable band';
    r.preLabel = fmtINR(pre);
    r.postLabel = fmtINR(post);
    r.reductionLabel = fmtINR(reduction);
    r.rowBg = r.isL1 ? 'rgba(30,127,76,.06)' : 'transparent';
    r.rankColor = r.isL1 ? '#1E7F4C' : '#5A6472';
    r.rankBg = r.isL1 ? '#E6F4EC' : '#F7F5F1';
  });
  return sorted;
}

export function rankForwardRows(rows: CommercialRow[], benchmark: number): CommercialRow[] {
  const sorted = [...rows].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  sorted.forEach((r, i) => {
    const price = r.price ?? 0;
    r.rank = i + 1;
    r.isH1 = i === 0;
    r.remarks = i === 0 ? 'H1 — recommended for award' : 'Within acceptable band';
    r.priceLabel = fmtINR(price);
    r.vsBenchmark = benchmark ? Math.round(((price - benchmark) / benchmark) * 1000) / 10 : 0;
    r.rowBg = r.isH1 ? 'rgba(30,127,76,.06)' : 'transparent';
    r.rankColor = r.isH1 ? '#1E7F4C' : '#5A6472';
    r.rankBg = r.isH1 ? '#E6F4EC' : '#F7F5F1';
  });
  return sorted;
}

export function buildReverseCommercial(p: Project, vendors: VendorDirectoryEntry[]): CommercialRow[] {
  const vendorNames = vendors.map((v) => v.name);
  const base = p.addressableSpend || 1000000;
  const seed = hashStr(p.id);
  const count = Math.min(4 + (seed % 3), vendorNames.length) || 1;
  const rows: CommercialRow[] = vendorNames.slice(0, count).map((name, i) => {
    const preMult = 0.97 + ((seed + i * 53) % 19) / 100;
    const disc = 0.06 + ((seed + i * 31) % 18) / 100;
    const pre = Math.round((base * preMult) / 1000) * 1000;
    const post = Math.round((pre * (1 - disc)) / 1000) * 1000;
    return {
      id: `seed-${p.id}-${i}`,
      vendor: name,
      pre,
      post,
      reduction: 0,
      pct: 0,
      rank: 0,
      remarks: '',
      rowBg: 'transparent',
      rankColor: '#5A6472',
      rankBg: '#F7F5F1',
    };
  });
  return rankReverseRows(rows);
}

export function buildForwardCommercial(p: Project, buyers: BuyerDirectoryEntry[]): CommercialRow[] {
  const buyerNames = buyers.map((b) => b.name);
  const base = p.benchmarkPrice || 1000000;
  const seed = hashStr(p.id);
  const count = Math.min(4 + (seed % 3), buyerNames.length) || 1;
  const rows: CommercialRow[] = buyerNames.slice(0, count).map((name, i) => {
    const mult = 0.85 + ((seed + i * 47) % 22) / 100;
    const price = Math.round((base * mult) / 1000) * 1000;
    return { id: `seed-${p.id}-${i}`, buyer: name, price, rank: 0, remarks: '', rowBg: 'transparent', rankColor: '#5A6472', rankBg: '#F7F5F1' };
  });
  return rankForwardRows(rows, base);
}

export function buildMaterials(p: ProjectWithMeta): MaterialRow[] {
  const seed = hashStr(p.id);
  const units = ['Nos', 'Kg', 'Set', 'Mtr'];
  const rows: MaterialRow[] = [];
  const n = 3 + (seed % 3);
  for (let i = 0; i < n; i++) {
    rows.push({
      id: `seed-${p.id}-${i}`,
      code: `MAT-${(seed % 900) + 100 + i}`,
      desc: `${p.category} — line item ${i + 1}`,
      uom: units[(seed + i) % units.length],
      qty: 10 + ((seed + i * 17) % 90),
      plant: (seed + i) % 2 === 0 ? 'Plant 1' : 'Plant 2',
      group: p.category,
      drawing: `DRG-${(seed % 90) + 10 + i}.pdf`,
      reqDate: p.auctionLabel,
    });
  }
  return rows;
}

export function buildTimeline(p: ProjectWithMeta): TimelineStep[] {
  const stages = ['Email Received', 'Task Created', 'Assigned', 'Auction Scheduled', 'Auction Live', 'Commercial Updated', 'Approved', 'Completed'];
  const doneUpto: Record<string, number> = { Assigned: 2, Live: 4, 'Pending Review': 6, Overdue: 4, Completed: 7 };
  const doneIdx = doneUpto[p.status] ?? 2;
  const teamName = p.assignee ? p.assignee.name : 'Team';
  const actors = ['AI Email Parser', 'Simranjeet Singh', teamName, teamName, teamName, teamName, 'Simranjeet Singh', teamName];
  const icons = ['mail', 'note_add', 'person_add', 'event', 'bolt', 'calculate', 'verified', 'task_alt'];
  return stages.map((label, i) => {
    const done = i <= doneIdx;
    return {
      label,
      actor: actors[i],
      done,
      icon: icons[i],
      dotBg: done ? '#F0522B' : '#F7F5F1',
      dotColor: done ? '#fff' : '#AEB4BE',
      textColor: done ? '#3F4A58' : '#AEB4BE',
    };
  });
}

export function buildComments(p: ProjectWithMeta): Comment[] {
  return [
    { id: `seed-${p.id}-1`, author: 'Anshika Lakhani', color: '#E91E7B', initials: 'AL', time: '2 days ago', text: `Uploaded the latest BOQ for ${p.pid}. Please review before we finalize participant list.` },
    { id: `seed-${p.id}-2`, author: 'Simranjeet Singh', color: '#F0522B', initials: 'SS', time: '1 day ago', text: 'Looks good — go ahead and invite the shortlisted vendors. Keep the bid increment conservative given the category.' },
    { id: `seed-${p.id}-3`, author: p.assignee ? p.assignee.name : 'Team Member', color: p.assignee ? p.assignee.color : '#8A94A2', initials: p.assignee ? p.assignee.initials : 'TM', time: '6 hours ago', text: 'Participants confirmed. Extension rules set to standard 2-2-200. Ready to launch.' },
  ];
}

export function buildVendorStats(projects: ProjectWithMeta[], vendorDirectory: VendorDirectoryEntry[]) {
  const stats: Record<string, { bids: number; wins: number; totalSavings: number }> = {};
  projects
    .filter((p) => p.auctionType === 'Reverse')
    .forEach((p) => {
      buildReverseCommercial(p, vendorDirectory).forEach((r) => {
        const key = r.vendor!;
        if (!stats[key]) stats[key] = { bids: 0, wins: 0, totalSavings: 0 };
        stats[key].bids++;
        if (r.isL1 && p.status === 'Completed') {
          stats[key].wins++;
          stats[key].totalSavings += r.reduction ?? 0;
        }
      });
    });
  return vendorDirectory.map((v) => {
    const s = stats[v.name] ?? { bids: 0, wins: 0, totalSavings: 0 };
    return { ...v, ...s, savingsLabel: fmtINR(s.totalSavings) };
  });
}

export function buildBuyerStats(projects: ProjectWithMeta[], buyerDirectory: BuyerDirectoryEntry[]) {
  const stats: Record<string, { bids: number; wins: number; totalRevenue: number }> = {};
  projects
    .filter((p) => p.auctionType === 'Forward')
    .forEach((p) => {
      buildForwardCommercial(p, buyerDirectory).forEach((r) => {
        const key = r.buyer!;
        if (!stats[key]) stats[key] = { bids: 0, wins: 0, totalRevenue: 0 };
        stats[key].bids++;
        if (r.isH1 && p.status === 'Completed') {
          stats[key].wins++;
          stats[key].totalRevenue += r.price ?? 0;
        }
      });
    });
  return buyerDirectory.map((b) => {
    const s = stats[b.name] ?? { bids: 0, wins: 0, totalRevenue: 0 };
    return { ...b, ...s, revenueLabel: fmtINR(s.totalRevenue) };
  });
}

export function buildClientStats(projects: ProjectWithMeta[], clients: Client[]) {
  const palette = ['#F0522B', '#3F4A58', '#E91E7B', '#F7941E', '#8A94A2', '#FBC02D', '#5A6472', '#D8B877'];
  return clients.map((c, i) => {
    const cp = projects.filter((p) => p.clientId === c.id);
    const savings = cp.filter((p) => p.savings).reduce((a, p) => a + (p.savings ?? 0), 0);
    const revenue = cp.filter((p) => p.revenue).reduce((a, p) => a + (p.revenue ?? 0), 0);
    return {
      ...c,
      count: cp.length,
      savingsLabel: fmtINR(savings),
      revenueLabel: fmtINR(revenue),
      color: palette[i % palette.length],
      initials: c.name
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase(),
    };
  });
}

export const statusStyle: Record<string, { bg: string; color: string; pulse?: boolean }> = {
  Live: { bg: 'rgba(233,30,123,.10)', color: '#E91E7B', pulse: true },
  Assigned: { bg: 'rgba(63,74,88,.08)', color: '#3F4A58' },
  'Pending Review': { bg: '#FDF0D2', color: '#97650A' },
  Completed: { bg: '#E6F4EC', color: '#1E7F4C' },
  Overdue: { bg: '#FCEAE8', color: '#C23B2A' },
};

export const priorityColor: Record<string, string> = { High: '#C23B2A', Medium: '#B8790A', Low: '#8A94A2' };

export function daysOut(dateIso: string, today: Date): number {
  const d = new Date(dateIso + 'T00:00:00');
  return Math.round((d.getTime() - today.getTime()) / 86400000);
}

export function dueLabel(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days}d`;
}
