export type Role = 'manager' | 'team_member' | 'admin';

export type AuctionType = 'Reverse' | 'Forward';

export type ProjectStatus = 'Live' | 'Assigned' | 'Pending Review' | 'Completed' | 'Overdue';

export type Priority = 'High' | 'Medium' | 'Low';

export type ExpenditureType = 'Capex' | 'Opex' | 'Indirect';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
}

export interface Client {
  id: string;
  name: string;
}

export interface Project {
  id: string;
  pid: string;
  name: string;
  clientId: string;
  category: string;
  businessUnit: string;
  auctionType: AuctionType;
  strategy: string;
  status: ProjectStatus;
  priority: Priority;
  assigneeId: string;
  ownerId?: string;
  start: string;
  auctionDate: string;
  completion: string | null;
  progress: number;
  expenditureType: ExpenditureType;
  addressableSpend?: number;
  benchmarkPrice?: number;
  savings?: number;
  savingsPct?: number;
  revenue?: number;
  participants: number;
}

export interface VendorDirectoryEntry {
  name: string;
  category: string;
  contact: string;
  phone?: string;
  email: string;
  city: string;
}

export interface BuyerDirectoryEntry {
  name: string;
  category: string;
  contact: string;
  phone?: string;
  email: string;
  city: string;
}

export type DirectoryEntryKind = 'vendor' | 'buyer';

export interface CommercialRow {
  id: string;
  vendor?: string;
  buyer?: string;
  pre?: number;
  post?: number;
  reduction?: number;
  pct?: number;
  price?: number;
  vsBenchmark?: number;
  rank: number;
  isL1?: boolean;
  isH1?: boolean;
  remarks: string;
  preLabel?: string;
  postLabel?: string;
  reductionLabel?: string;
  priceLabel?: string;
  rowBg: string;
  rankColor: string;
  rankBg: string;
}

export interface MaterialRow {
  id: string;
  code: string;
  desc: string;
  uom: string;
  qty: number;
  plant: string;
  group: string;
  drawing: string;
  reqDate: string;
}

export interface TimelineStep {
  label: string;
  actor: string;
  done: boolean;
  icon: string;
  dotBg: string;
  dotColor: string;
  textColor: string;
}

export interface Comment {
  id: string;
  author: string;
  color: string;
  initials: string;
  time: string;
  text: string;
}

export interface AttachmentFile {
  id: string;
  name: string;
  meta: string;
  icon: string;
  color: string;
  mimeType?: string;
}

export interface AuctionStrategy {
  name: string;
  format: string;
  direction: 'Reverse' | 'Forward';
  extension: string;
  usage: string;
}

export interface NotificationRule {
  event: string;
  email: boolean;
  inapp: boolean;
}

export interface NotificationItem {
  id: number;
  icon: string;
  tint: string;
  text: string;
  time: string;
  group: string;
}

export interface AuditRow {
  time: string;
  user: string;
  action: string;
  entity: string;
}

export interface ProjectFilters {
  status: string;
  client: string;
  category: string;
  auctionType: string;
  search: string;
}

export const CATEGORY_OPTIONS = [
  'Plants & Equipment',
  'Scrap',
  'Logistics',
  'Civil Works',
  'Marketing',
  'Hardware',
  'Office Supplies',
  'Services',
];

export const STATUS_OPTIONS: ProjectStatus[] = ['Live', 'Assigned', 'Pending Review', 'Completed', 'Overdue'];
