import { PrismaClient, UserRole, TenantPlan, SupplierStatus, SupplierTier, SupplierType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding ProcureIQ database...');

  // Tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'acme-corp' },
    update: {},
    create: {
      slug: 'acme-corp',
      name: 'ACME Corporation Ltd.',
      primaryColor: '#1E40AF',
      plan: TenantPlan.ENTERPRISE,
      currency: 'INR',
      timezone: 'Asia/Kolkata',
      fiscalYearStart: 4,
    },
  });
  console.log(`✅ Tenant: ${tenant.name}`);

  // Departments
  const [procurement, finance, manufacturing] = await Promise.all([
    prisma.department.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: 'PROC' } },
      update: {},
      create: { tenantId: tenant.id, name: 'Procurement', code: 'PROC' },
    }),
    prisma.department.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: 'FIN' } },
      update: {},
      create: { tenantId: tenant.id, name: 'Finance', code: 'FIN' },
    }),
    prisma.department.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: 'MFG' } },
      update: {},
      create: { tenantId: tenant.id, name: 'Manufacturing', code: 'MFG' },
    }),
  ]);

  // Plants
  const plant = await prisma.plant.upsert({
    where: { tenantId_code: { tenantId: tenant.id, code: 'P001' } },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Mumbai Plant',
      code: 'P001',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'IN',
      gstin: '27AABCU9603R1ZX',
    },
  });

  // Categories
  const categories = await Promise.all([
    ['Raw Materials', 'RM'],
    ['Packaging', 'PKG'],
    ['MRO', 'MRO'],
    ['IT & Technology', 'IT'],
    ['Services', 'SVC'],
    ['Capital Equipment', 'CAPEX'],
  ].map(([name, code]) =>
    prisma.category.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code } },
      update: {},
      create: { tenantId: tenant.id, name, code },
    }),
  ));
  console.log(`✅ ${categories.length} categories`);

  // Users
  const passwordHash = await bcrypt.hash('Admin@123456', 12);

  const users = await Promise.all([
    { email: 'admin@acmecorp.com', firstName: 'System', lastName: 'Admin', role: UserRole.CLIENT_ADMIN, departmentId: procurement.id },
    { email: 'proc.head@acmecorp.com', firstName: 'Rajesh', lastName: 'Kumar', role: UserRole.PROCUREMENT_HEAD, departmentId: procurement.id },
    { email: 'buyer1@acmecorp.com', firstName: 'Priya', lastName: 'Sharma', role: UserRole.BUYER, departmentId: procurement.id },
    { email: 'approver@acmecorp.com', firstName: 'Suresh', lastName: 'Patel', role: UserRole.APPROVER, departmentId: finance.id },
    { email: 'finance@acmecorp.com', firstName: 'Deepa', lastName: 'Nair', role: UserRole.FINANCE_TEAM, departmentId: finance.id },
    { email: 'auditor@acmecorp.com', firstName: 'Vikram', lastName: 'Singh', role: UserRole.AUDITOR, departmentId: procurement.id },
  ].map(u =>
    prisma.user.upsert({
      where: { tenantId_email: { tenantId: tenant.id, email: u.email } },
      update: {},
      create: { ...u, tenantId: tenant.id, passwordHash, plantId: plant.id, spendLimit: 5000000 },
    }),
  ));
  console.log(`✅ ${users.length} users (password: Admin@123456)`);

  // Approval Matrix
  await prisma.approvalMatrix.upsert({
    where: { id: 'seed-matrix-rfq' },
    update: {},
    create: {
      id: 'seed-matrix-rfq',
      tenantId: tenant.id,
      name: 'Standard RFQ Approval',
      moduleType: 'RFQ',
      isActive: true,
      rules: [
        {
          stepNumber: 1,
          title: 'Buyer Verification',
          approverRole: 'PROCUREMENT_HEAD',
          approvalType: 'SEQUENTIAL',
          slaHours: 24,
          conditions: { maxAmount: 1000000 },
        },
        {
          stepNumber: 2,
          title: 'Finance Approval',
          approverRole: 'FINANCE_TEAM',
          approvalType: 'SEQUENTIAL',
          slaHours: 48,
          conditions: { minAmount: 500000 },
        },
        {
          stepNumber: 3,
          title: 'Management Sign-off',
          approverRole: 'MANAGEMENT',
          approvalType: 'SEQUENTIAL',
          slaHours: 72,
          conditions: { minAmount: 5000000 },
        },
      ],
    },
  });

  // Suppliers
  const supplierData = [
    { companyName: 'TechParts India Pvt Ltd', email: 'contact@techparts.in', gstin: '27AABCT1234A1Z5', status: SupplierStatus.ACTIVE, tier: SupplierTier.STRATEGIC },
    { companyName: 'Global Packaging Solutions', email: 'sales@globalpkg.com', status: SupplierStatus.ACTIVE, tier: SupplierTier.PREFERRED },
    { companyName: 'MRO Supplies Co.', email: 'orders@mrosupplies.com', status: SupplierStatus.ACTIVE, tier: SupplierTier.TIER_1 },
    { companyName: 'NextGen IT Services', email: 'bid@nextgenit.com', status: SupplierStatus.ACTIVE, tier: SupplierTier.PREFERRED },
    { companyName: 'Sunrise Raw Materials', email: 'sales@sunriserm.com', status: SupplierStatus.UNDER_REVIEW, tier: SupplierTier.TIER_2 },
  ];

  for (const s of supplierData) {
    await prisma.supplier.upsert({
      where: { tenantId_email: { tenantId: tenant.id, email: s.email } },
      update: {},
      create: {
        ...s,
        tenantId: tenant.id,
        supplierType: SupplierType.DOMESTIC,
        pan: 'AABCT1234A',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'IN',
        overallScore: 75 + Math.random() * 20,
      },
    });
  }
  console.log(`✅ ${supplierData.length} suppliers`);

  console.log('\n🎉 Seed complete!');
  console.log('─────────────────────────────────────────');
  console.log('Tenant slug: acme-corp');
  console.log('Admin login: admin@acmecorp.com');
  console.log('Password: Admin@123456');
  console.log('─────────────────────────────────────────');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
