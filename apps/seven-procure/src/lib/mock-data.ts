import type {
  AuctionStrategy,
  BuyerDirectoryEntry,
  Client,
  NotificationRule,
  Project,
  TeamMember,
  VendorDirectoryEntry,
} from '@/types';

export const teamMembersSeed: TeamMember[] = [
  { id: 'u1', name: 'Simranjeet Singh', role: 'Manager', initials: 'SS', color: '#F0522B' },
  { id: 'u2', name: 'Anand Mishra', role: 'Team Member', initials: 'AM', color: '#3F4A58' },
  { id: 'u3', name: 'Anshika Lakhani', role: 'Team Member', initials: 'AL', color: '#E91E7B' },
  { id: 'u4', name: 'Khushboo Sharma', role: 'Team Member', initials: 'KS', color: '#F7941E' },
  { id: 'u5', name: 'Nitin Bansal', role: 'Team Member', initials: 'NB', color: '#8A94A2' },
];

export const clientsSeed: Client[] = [
  { id: 'ekl', name: 'EKL' },
  { id: 'htmedia', name: 'HT Media' },
  { id: 'sona', name: 'Sona Comstar' },
  { id: 'jbm', name: 'JBM Group' },
  { id: 'hhfl', name: 'HHFL (HFCL)' },
  { id: 'crown', name: 'Crown Build Estates' },
  { id: 'phoenix', name: 'Phoenix Group' },
  { id: 'tsdpl', name: 'TSDPL' },
];

export const projectsSeed: Project[] = [
  { id: 'p1', pid: 'RFQ-2026-151', name: 'CNC Machine Center Procurement', clientId: 'ekl', category: 'Plants & Equipment', businessUnit: 'EKL - EAM', auctionType: 'Reverse', strategy: 'English Auction', status: 'Live', priority: 'High', assigneeId: 'u2', start: '2026-07-02', auctionDate: '2026-07-24', completion: null, progress: 65, expenditureType: 'Capex', addressableSpend: 8600000, participants: 6 },
  { id: 'p2', pid: 'RFQ-2026-150', name: 'Paper & Metal Scrap Sale - July Lot', clientId: 'htmedia', category: 'Scrap', businessUnit: 'HT MEDIA', auctionType: 'Forward', strategy: 'English Auction', status: 'Live', priority: 'Medium', assigneeId: 'u3', start: '2026-07-05', auctionDate: '2026-07-23', completion: null, progress: 50, expenditureType: 'Indirect', benchmarkPrice: 2100000, participants: 9 },
  { id: 'p3', pid: 'RFQ-2026-149', name: 'Warehouse Logistics Contract FY27', clientId: 'jbm', category: 'Logistics', businessUnit: 'GNFR', auctionType: 'Reverse', strategy: 'English Auction', status: 'Assigned', priority: 'Medium', assigneeId: 'u4', start: '2026-07-10', auctionDate: '2026-08-01', completion: null, progress: 20, expenditureType: 'Opex', addressableSpend: 15400000, participants: 5 },
  { id: 'p4', pid: 'RFQ-2026-148', name: 'Interior Civil Works – Plant 2', clientId: 'sona', category: 'Civil Works', businessUnit: 'Sona Comstar', auctionType: 'Reverse', strategy: 'English Auction', status: 'Assigned', priority: 'High', assigneeId: 'u5', start: '2026-07-08', auctionDate: '2026-07-30', completion: null, progress: 15, expenditureType: 'Capex', addressableSpend: 22000000, participants: 7 },
  { id: 'p5', pid: 'RFQ-2026-147', name: 'Corporate Branding Collateral', clientId: 'phoenix', category: 'Marketing', businessUnit: 'EXL', auctionType: 'Reverse', strategy: 'English Auction', status: 'Assigned', priority: 'Low', assigneeId: 'u2', start: '2026-07-11', auctionDate: '2026-07-29', completion: null, progress: 25, expenditureType: 'Opex', addressableSpend: 1500000, participants: 4 },
  { id: 'p6', pid: 'RFQ-2026-146', name: 'Office Furniture Supply', clientId: 'tsdpl', category: 'Office Supplies', businessUnit: 'TSDPL', auctionType: 'Reverse', strategy: 'Dutch Auction', status: 'Pending Review', priority: 'Medium', assigneeId: 'u3', start: '2026-06-28', auctionDate: '2026-07-18', completion: null, progress: 90, expenditureType: 'Capex', addressableSpend: 3200000, participants: 5 },
  { id: 'p7', pid: 'RFQ-2026-145', name: 'HHFL IT Hardware Refresh', clientId: 'hhfl', category: 'Hardware', businessUnit: 'HHFL', auctionType: 'Reverse', strategy: 'English Auction', status: 'Pending Review', priority: 'Medium', assigneeId: 'u4', start: '2026-06-25', auctionDate: '2026-07-17', completion: null, progress: 92, expenditureType: 'Capex', addressableSpend: 4900000, participants: 6 },
  { id: 'p8', pid: 'RFQ-2026-140', name: 'Q2 Scrap Metal Disposal', clientId: 'crown', category: 'Scrap', businessUnit: 'Crown Build Estates', auctionType: 'Forward', strategy: 'Sequential Auction', status: 'Completed', priority: 'Medium', assigneeId: 'u5', start: '2026-05-20', auctionDate: '2026-06-10', completion: '2026-06-14', progress: 100, expenditureType: 'Indirect', benchmarkPrice: 1650000, revenue: 1980000, participants: 8 },
  { id: 'p9', pid: 'RFQ-2026-139', name: 'Filter Assembly Hardware Install', clientId: 'ekl', category: 'Hardware', businessUnit: 'EKL - EAM', auctionType: 'Reverse', strategy: 'English Auction', status: 'Completed', priority: 'Low', assigneeId: 'u2', start: '2026-05-15', auctionDate: '2026-06-05', completion: '2026-06-09', progress: 100, expenditureType: 'Opex', addressableSpend: 2400000, savings: 340000, savingsPct: 14.2, participants: 5 },
  { id: 'p10', pid: 'RFQ-2026-138', name: 'HVAC Equipment Overhaul', clientId: 'ekl', category: 'Plants & Equipment', businessUnit: 'EKL - EAM', auctionType: 'Reverse', strategy: 'English Auction', status: 'Completed', priority: 'High', assigneeId: 'u3', start: '2026-05-10', auctionDate: '2026-05-30', completion: '2026-06-03', progress: 100, expenditureType: 'Capex', addressableSpend: 9800000, savings: 1420000, savingsPct: 14.5, participants: 7 },
  { id: 'p11', pid: 'RFQ-2026-135', name: 'Domestic Freight Contract FY26', clientId: 'jbm', category: 'Logistics', businessUnit: 'GNFR', auctionType: 'Reverse', strategy: 'English Auction', status: 'Overdue', priority: 'High', assigneeId: 'u4', start: '2026-06-01', auctionDate: '2026-07-05', completion: null, progress: 40, expenditureType: 'Opex', addressableSpend: 18200000, participants: 6 },
  { id: 'p12', pid: 'RFQ-2026-133', name: 'Import Logistics – Machinery', clientId: 'phoenix', category: 'Logistics', businessUnit: 'EXL', auctionType: 'Reverse', strategy: 'English Auction', status: 'Overdue', priority: 'Medium', assigneeId: 'u5', start: '2026-05-28', auctionDate: '2026-06-28', completion: null, progress: 35, expenditureType: 'Capex', addressableSpend: 6700000, participants: 4 },
  { id: 'p13', pid: 'RFQ-2026-131', name: 'Facility Management Services', clientId: 'sona', category: 'Services', businessUnit: 'Sona Comstar', auctionType: 'Reverse', strategy: 'Japanese Auction', status: 'Assigned', priority: 'Low', assigneeId: 'u3', start: '2026-07-14', auctionDate: '2026-08-05', completion: null, progress: 10, expenditureType: 'Opex', addressableSpend: 5200000, participants: 3 },
  { id: 'p14', pid: 'RFQ-2026-129', name: 'Equipment Scrap Auction – Line 4', clientId: 'tsdpl', category: 'Scrap', businessUnit: 'TSDPL', auctionType: 'Forward', strategy: 'English Auction', status: 'Live', priority: 'High', assigneeId: 'u2', start: '2026-07-06', auctionDate: '2026-07-25', completion: null, progress: 70, expenditureType: 'Indirect', benchmarkPrice: 3100000, participants: 10 },
  { id: 'p15', pid: 'RFQ-2026-126', name: 'Civil & Interior Works Ph.2', clientId: 'crown', category: 'Civil Works', businessUnit: 'Crown Build Estates', auctionType: 'Reverse', strategy: 'English Auction', status: 'Completed', priority: 'Medium', assigneeId: 'u4', start: '2026-04-20', auctionDate: '2026-05-15', completion: '2026-05-20', progress: 100, expenditureType: 'Capex', addressableSpend: 16500000, savings: 1980000, savingsPct: 12.0, participants: 6 },
  { id: 'p16', pid: 'RFQ-2026-121', name: 'Event Management Services', clientId: 'ekl', category: 'Marketing', businessUnit: 'EKL - EAM', auctionType: 'Reverse', strategy: 'English Auction', status: 'Completed', priority: 'Low', assigneeId: 'u3', start: '2026-04-10', auctionDate: '2026-05-02', completion: '2026-05-06', progress: 100, expenditureType: 'Opex', addressableSpend: 1500000, savings: 300000, savingsPct: 20.0, participants: 4 },
  { id: 'p17', pid: 'RFQ-2026-119', name: 'Hardware Store Rack Systems', clientId: 'hhfl', category: 'Hardware', businessUnit: 'HHFL', auctionType: 'Reverse', strategy: 'English Auction', status: 'Live', priority: 'Medium', assigneeId: 'u5', start: '2026-07-09', auctionDate: '2026-07-26', completion: null, progress: 45, expenditureType: 'Capex', addressableSpend: 2900000, participants: 5 },
  { id: 'p18', pid: 'RFQ-2026-117', name: 'Corporate Office Scrap Clearance', clientId: 'phoenix', category: 'Scrap', businessUnit: 'EXL', auctionType: 'Forward', strategy: 'English Auction', status: 'Completed', priority: 'Low', assigneeId: 'u4', start: '2026-06-20', auctionDate: '2026-07-10', completion: '2026-07-12', progress: 100, expenditureType: 'Indirect', benchmarkPrice: 850000, revenue: 920000, participants: 6 },
];

export const vendorDirectorySeed: VendorDirectoryEntry[] = [
  { name: 'Kirti Industries', category: 'Plants & Equipment', contact: 'Ramesh Kirti', phone: '98100 11122', email: 'ramesh@kirtiindustries.in', city: 'Faridabad' },
  { name: 'Balaji Steel Corp', category: 'Hardware', contact: 'Balaji Rao', phone: '98200 22334', email: 'balaji@balajisteel.in', city: 'Chennai' },
  { name: 'Vishwakarma Engineering', category: 'Plants & Equipment', contact: 'Suresh Vishwakarma', phone: '98300 33445', email: 'suresh@vishwakarmaeng.in', city: 'Pune' },
  { name: 'Om Fabricators', category: 'Civil Works', contact: 'Om Prakash', phone: '98400 44556', email: 'om@omfab.in', city: 'Ludhiana' },
  { name: 'Shree Enterprises', category: 'Office Supplies', contact: 'Shree Gupta', phone: '98500 55667', email: 'shree@shreeent.in', city: 'Delhi' },
  { name: 'Precision Metal Works', category: 'Hardware', contact: 'Vikram Singh', phone: '98600 66778', email: 'vikram@precisionmetal.in', city: 'Gurugram' },
];

export const buyerDirectorySeed: BuyerDirectoryEntry[] = [
  { name: 'Metro Scrap Traders', category: 'Scrap', contact: 'Anil Mehta', phone: '97100 11223', email: 'anil@metroscrap.in', city: 'Mumbai' },
  { name: 'Ganesh Metal Recyclers', category: 'Scrap', contact: 'Ganesh Iyer', phone: '97200 22334', email: 'ganesh@ganeshrecyclers.in', city: 'Chennai' },
  { name: 'United Scrap Solutions', category: 'Scrap', contact: 'Rajiv Kapoor', phone: '97300 33445', email: 'rajiv@unitedscrap.in', city: 'Delhi' },
  { name: 'Sundar Reclamation', category: 'Scrap', contact: 'Sundar Pillai', phone: '97400 44556', email: 'sundar@sundarreclaim.in', city: 'Coimbatore' },
  { name: 'Bharat Recyclers', category: 'Scrap', contact: 'Bharat Joshi', phone: '97500 55667', email: 'bharat@bharatrecyclers.in', city: 'Ahmedabad' },
  { name: 'Om Metal Buyers', category: 'Scrap', contact: 'Om Bhatia', phone: '97600 66778', email: 'om@ommetalbuyers.in', city: 'Jaipur' },
];

export const auctionStrategiesSeed: AuctionStrategy[] = [
  { name: 'Standard English Auction', format: 'English Auction', direction: 'Reverse', extension: '2 min / within 2 min / max 200 min', usage: '94% of events' },
  { name: 'Dutch Descending', format: 'Dutch Auction', direction: 'Reverse', extension: 'No extension', usage: '3% of events' },
  { name: 'Japanese Elimination', format: 'Japanese Auction', direction: 'Reverse', extension: 'Round-based', usage: '2% of events' },
  { name: 'Sequential Lot Auction', format: 'Sequential Auction', direction: 'Forward', extension: 'Per-lot round length', usage: '1% of events' },
];

export const notificationRulesSeed: NotificationRule[] = [
  { event: 'Assigned', email: true, inapp: true },
  { event: 'Due Soon', email: true, inapp: true },
  { event: 'Auction Tomorrow', email: true, inapp: true },
  { event: 'Overdue', email: true, inapp: true },
  { event: 'Approval Needed', email: true, inapp: true },
  { event: 'Comment Added', email: false, inapp: true },
  { event: 'Status Changed', email: false, inapp: true },
];

export const settingsListsSeed: Record<string, string[]> = {
  categories: ['Plants & Equipments', 'Scrap', 'Logistics', 'Civil Works', 'Marketing', 'Hardware', 'Office Supplies', 'Services'],
  businessunits: ['EKL', 'HT MEDIA', 'GNFR', 'EXL', 'Sona Comstar', 'Syrma'],
  expenditure: ['Capex', 'Opex', 'Indirect'],
  statuses: ['Live', 'Assigned', 'Pending Review', 'Completed', 'Overdue'],
  customfields: ['Drawing Number', 'Import/Export Flag', 'Warranty Period', 'HSN Code'],
  materialtemplates: ['Standard Material Template', 'Civil Works BOQ Template', 'Scrap Lot Template'],
};

export const emailRulesSeed = [
  { key: 'extract', label: 'Auto-extract Client, Project, RFQ Number, Due Date, Category', checked: true },
  { key: 'autocreate', label: 'Auto-create project on successful extraction', checked: true },
  { key: 'duplicate', label: 'Flag as duplicate if RFQ number matches existing project', checked: true },
  { key: 'confidence', label: 'Notify manager when extraction confidence is below 80%', checked: true },
];

export const auditRowsSeed = [
  { time: '21 Jul, 10:12', user: 'Simranjeet Singh', action: 'Approved completion', entity: 'RFQ-2026-140' },
  { time: '21 Jul, 09:40', user: 'Anand Mishra', action: 'Moved to Live', entity: 'RFQ-2026-151' },
  { time: '20 Jul, 18:05', user: 'System', action: 'Flagged Overdue', entity: 'RFQ-2026-135' },
  { time: '20 Jul, 14:22', user: 'Anshika Lakhani', action: 'Uploaded attachment', entity: 'RFQ-2026-149' },
  { time: '19 Jul, 11:50', user: 'AI Email Parser', action: 'Created project from email', entity: 'RFQ-2026-153' },
  { time: '18 Jul, 16:30', user: 'Nitin Bansal', action: 'Entered commercial analysis', entity: 'RFQ-2026-135' },
];

export const notificationsSeed = [
  { id: 1, icon: 'schedule', tint: '#F0522B', text: 'Auction tomorrow: RFQ-2026-150 (HT Media) — Live in 24 hours', time: '10 min ago', group: 'Today' },
  { id: 2, icon: 'error', tint: '#C23B2A', text: 'RFQ-2026-135 is overdue — action required from Khushboo Sharma', time: '1 hour ago', group: 'Today' },
  { id: 3, icon: 'assignment_ind', tint: '#3F4A58', text: 'You were assigned RFQ-2026-148 (Sona Comstar)', time: '3 hours ago', group: 'Today' },
  { id: 4, icon: 'verified', tint: '#1E7F4C', text: 'Approval needed: RFQ-2026-146 commercial analysis ready for review', time: '5 hours ago', group: 'Today' },
  { id: 5, icon: 'chat_bubble', tint: '#8A94A2', text: 'Khushboo Sharma commented on RFQ-2026-149', time: 'Yesterday', group: 'Earlier' },
  { id: 6, icon: 'swap_horiz', tint: '#F7941E', text: 'Status changed: RFQ-2026-140 moved to Completed', time: '2 days ago', group: 'Earlier' },
  { id: 7, icon: 'error', tint: '#C23B2A', text: 'RFQ-2026-133 flagged as overdue by SLA tracker', time: '3 days ago', group: 'Earlier' },
  { id: 8, icon: 'mail', tint: '#FBC02D', text: 'AI created RFQ-2026-153 from inbound email · Sona Comstar', time: '4 days ago', group: 'Earlier' },
];

export const recentActivity = [
  { id: 1, text: 'Anand Mishra moved RFQ-2026-151 to Live', time: '32m ago', icon: 'bolt' },
  { id: 2, text: 'AI auto-created RFQ-2026-153 from inbound email · Sona Comstar', time: '1h ago', icon: 'auto_awesome' },
  { id: 3, text: 'Anshika Lakhani uploaded BOQ for RFQ-2026-149', time: '2h ago', icon: 'upload_file' },
  { id: 4, text: 'Simranjeet Singh approved RFQ-2026-140 completion', time: '3h ago', icon: 'verified' },
  { id: 5, text: 'Nitin Bansal entered commercial analysis for RFQ-2026-135', time: '5h ago', icon: 'calculate' },
  { id: 6, text: 'System flagged RFQ-2026-129 as Overdue', time: '1d ago', icon: 'error' },
];

export const teamLeaderboard = [
  { id: 'u3', name: 'Anshika Lakhani', initials: 'AL', color: '#E91E7B', count: 5, barPct: 100, sub: '2 completed · 1 live' },
  { id: 'u4', name: 'Khushboo Sharma', initials: 'KS', color: '#F7941E', count: 5, barPct: 100, sub: '2 completed · 1 overdue' },
  { id: 'u2', name: 'Anand Mishra', initials: 'AM', color: '#3F4A58', count: 4, barPct: 80, sub: '1 completed · 2 live' },
  { id: 'u5', name: 'Nitin Bansal', initials: 'NB', color: '#8A94A2', count: 4, barPct: 80, sub: '1 completed · 1 live' },
];

export const clientDistribution = [
  { name: 'EKL', count: 4, pct: 100 },
  { name: 'Phoenix Group', count: 3, pct: 75 },
  { name: 'JBM Group', count: 2, pct: 50 },
  { name: 'Sona Comstar', count: 2, pct: 50 },
  { name: 'TSDPL', count: 2, pct: 50 },
  { name: 'HHFL', count: 2, pct: 50 },
  { name: 'Crown Build Estates', count: 2, pct: 50 },
  { name: 'HT Media', count: 1, pct: 25 },
];

export const categoryLegend = [
  { name: 'Scrap', count: 4, color: '#F0522B' },
  { name: 'Logistics', count: 3, color: '#3F4A58' },
  { name: 'Hardware', count: 3, color: '#8A94A2' },
  { name: 'Plants & Equipment', count: 2, color: '#FBC02D' },
  { name: 'Civil Works', count: 2, color: '#E91E7B' },
  { name: 'Marketing', count: 2, color: '#F7941E' },
  { name: 'Office Supplies', count: 1, color: '#D8B877' },
  { name: 'Services', count: 1, color: '#5A6472' },
];

export const monthlyBars = [
  { m: 'Feb', v: 5, h: 78 },
  { m: 'Mar', v: 7, h: 109 },
  { m: 'Apr', v: 6, h: 93 },
  { m: 'May', v: 8, h: 124 },
  { m: 'Jun', v: 9, h: 140 },
  { m: 'Jul', v: 7, h: 109 },
];

export const reportCardsMeta = [
  { icon: 'savings', tint: '#F0522B', title: 'Savings Report', desc: 'Reverse auction savings by category and client' },
  { icon: 'payments', tint: '#FBC02D', title: 'Revenue Report', desc: 'Forward auction revenue vs benchmark' },
  { icon: 'trending_up', tint: '#3F4A58', title: 'Project Performance', desc: 'Cycle time, SLA adherence, throughput' },
  { icon: 'domain', tint: '#E91E7B', title: 'Client Analysis', desc: 'Engagement volume and value by client' },
  { icon: 'category', tint: '#8A94A2', title: 'Category Analysis', desc: 'Spend and savings by procurement category' },
  { icon: 'gavel', tint: '#F7941E', title: 'Auction Analytics', desc: 'Auction formats, extensions, bid activity' },
  { icon: 'groups', tint: '#5A6472', title: 'Team Performance', desc: 'Workload and outcomes by team member' },
];

// Anchor "today" so relative deadlines/audit timestamps stay deterministic, matching the source design.
export const TODAY = new Date('2026-07-21T00:00:00');
