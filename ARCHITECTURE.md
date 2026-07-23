# ProcureIQ — Enterprise Procurement Platform
## System Architecture & Developer Guide

---

## Project Structure

```
procureiq-platform/
├── apps/
│   ├── api/                          # NestJS backend (port 4000)
│   │   └── src/
│   │       ├── modules/
│   │       │   ├── auth/             # JWT, MFA, SSO, sessions
│   │       │   ├── tenants/          # Multi-tenant management
│   │       │   ├── users/            # RBAC, roles, permissions
│   │       │   ├── suppliers/        # SRM, onboarding, portal
│   │       │   ├── rfi/              # RFI creation & evaluation
│   │       │   ├── rfq/              # RFQ, bidding, tabulation
│   │       │   ├── auction/          # e-Auction engine (WebSocket)
│   │       │   ├── approvals/        # Workflow engine + matrix
│   │       │   ├── contracts/        # Contract lifecycle
│   │       │   ├── purchase-requests/
│   │       │   ├── purchase-orders/
│   │       │   ├── savings/          # Savings tracker
│   │       │   ├── notifications/    # Email/SMS/WhatsApp/in-app
│   │       │   ├── analytics/        # Dashboards & KPIs
│   │       │   ├── documents/        # DMS, e-sign, OCR
│   │       │   └── health/
│   │       ├── common/
│   │       │   ├── prisma/           # Global Prisma service
│   │       │   ├── guards/           # JWT, RBAC guards
│   │       │   ├── decorators/       # @CurrentUser, @TenantId, @Roles
│   │       │   ├── interceptors/     # Transform, Audit
│   │       │   └── filters/         # HTTP exception filter
│   │       └── config/              # App, DB, Auth, Storage configs
│   └── web/                          # Next.js 14 frontend (port 3000)
│       └── src/
│           ├── app/
│           │   ├── (auth)/login      # Login + MFA
│           │   ├── (dashboard)/      # Protected routes
│           │   │   ├── dashboard/    # Executive KPI dashboard
│           │   │   ├── rfq/          # RFQ list + detail
│           │   │   ├── auctions/     # Auction list + live room
│           │   │   ├── suppliers/    # Supplier directory
│           │   │   ├── approvals/    # Approval queue
│           │   │   ├── contracts/    # Contract management
│           │   │   └── analytics/   # BI dashboards
│           │   └── supplier-portal/ # Dedicated supplier views
│           ├── components/
│           │   ├── layout/          # Sidebar, TopNav
│           │   ├── ui/              # Radix-based design system
│           │   └── auction/         # Live auction components
│           ├── store/               # Zustand state (auth, etc.)
│           ├── hooks/               # React Query data hooks
│           └── lib/                 # api-client, utils, format
├── packages/
│   └── database/
│       └── prisma/
│           ├── schema.prisma        # Complete multi-tenant schema
│           └── seed.ts              # Dev seed data
├── infrastructure/
│   ├── k8s/deployment.yaml          # K8s manifests (3 API replicas + HPA)
│   ├── nginx/conf.d/                # Production Nginx config
│   └── docker/postgres/             # DB init scripts
├── docker-compose.yml               # Local dev stack
└── .env.example                     # All required env vars
```

---

## Data Architecture (Multi-Tenancy)

**Strategy:** Row-level multi-tenancy via `tenantId` FK on every table.

All queries are tenant-scoped through:
1. `JwtStrategy` extracts `tenantId` from JWT payload
2. `@TenantId()` decorator injects it into every controller
3. Prisma queries always include `where: { tenantId }` filter
4. Audit logs capture every write action with tenant context

**Key schema entities:**
- `Tenant` → root of every data hierarchy
- `User` → linked to tenant, department, plant; carries RBAC role + permissions[]
- `ApprovalMatrix` → JSON rules engine per module type (RFQ, PR, Auction, etc.)
- `Auction` → linked to AuctionEngine (Bull queue + Socket.IO gateway)
- `SupplierOnboardingWorkflow` → state machine driving vendor onboarding

---

## Real-Time Auction Architecture

```
Browser (Supplier/Buyer)
    │  socket.io WebSocket
    ▼
AuctionGateway (Socket.IO namespace: /auction)
    │  validates JWT, joins auction room
    ▼
AuctionEngine.processBid()
    │  validates bid rules (decrement, reserve, proxy)
    │  saves to PostgreSQL
    │  recalculates ranks
    │  anti-sniping check → auto-extend
    ▼
EventEmitter → auction.bid.placed
    │
    ├─→ AuctionGateway broadcasts to room (rank update)
    └─→ NotificationsService (email/push to outbid participants)

Bull Queue (auction processor)
    ├─ schedule-close: fires at actualEnd (or after extension)
    └─ auto-start: fires at scheduledStart
```

---

## Approval Workflow Engine

The no-code approval matrix is stored as JSON rules in `ApprovalMatrix.rules[]`:

```json
{
  "stepNumber": 1,
  "title": "Finance Approval",
  "approverRole": "FINANCE_TEAM",
  "approvalType": "SEQUENTIAL",
  "slaHours": 48,
  "conditions": {
    "minAmount": 500000,
    "categoryId": null,
    "plantId": null
  }
}
```

On RFQ/PR/Auction creation → `ApprovalsService.initiateApproval()` evaluates all rules against the document's metadata (amount, category, plant) and creates `ApprovalStep` records.

SLA breach → `ApprovalScheduler` (cron, hourly) escalates and notifies.

Delegation → temporary `ApprovalDelegation` allows acting on behalf during leave.

---

## Security Architecture

| Layer | Mechanism |
|-------|-----------|
| Transport | HTTPS/WSS (TLS 1.3), HSTS |
| Auth | JWT (8h) + Refresh token (7d) in DB session |
| MFA | TOTP via speakeasy (Google Authenticator compatible) |
| Authorization | Role-based + permission-based guards on every endpoint |
| Multi-tenant isolation | All queries scoped by `tenantId` from JWT |
| Rate limiting | ThrottlerModule (10/1s, 50/10s, 200/60s) + Nginx zones |
| Secrets | Environment variables, never in code |
| Audit trail | Every POST/PUT/DELETE logged to `audit_logs` table |
| Input validation | class-validator with whitelist + forbidNonWhitelisted |
| XSS | Helmet CSP headers |
| SQL injection | Prisma parameterized queries only |

---

## Getting Started (Development)

### Prerequisites
- Node.js ≥ 20, npm ≥ 10
- Docker + Docker Compose
- (Optional) Turbo CLI: `npm i -g turbo`

### 1. Clone & Install
```bash
git clone <repo>
cd procureiq-platform
cp .env.example .env          # fill in your values
npm install
```

### 2. Start Infrastructure
```bash
docker-compose up -d postgres redis minio
```

### 3. Database Setup
```bash
cd packages/database
npm run db:generate            # Generate Prisma client
npm run db:migrate             # Run migrations
npm run db:seed                # Seed demo data
```

### 4. Start Dev Servers
```bash
# From root
turbo run dev
# OR individually:
cd apps/api && npm run dev     # API on :4000
cd apps/web && npm run dev     # Web on :3000
```

### 5. Access
| URL | Service |
|-----|---------|
| http://localhost:3000 | Web app |
| http://localhost:3000/supplier-portal | Supplier portal |
| http://localhost:4000/api/docs | Swagger API docs |
| http://localhost:9001 | MinIO console |

**Demo credentials:**
- Email: `admin@acmecorp.com`
- Password: `Admin@123456`
- Tenant: `acme-corp`

---

## Production Deployment (AWS)

### Infrastructure
```
Route 53 → CloudFront (CDN)
                │
                ├─ /api/* → ALB → ECS/K8s (API pods, 3+ replicas)
                └─ /*     → S3 + Next.js standalone OR ECS (Web)

RDS PostgreSQL (Multi-AZ)
ElastiCache Redis (cluster mode)
S3 (document storage, lifecycle rules)
SES (transactional email)
CloudWatch (logs, metrics, alarms)
```

### K8s Deployment
```bash
kubectl apply -f infrastructure/k8s/deployment.yaml
kubectl -n procureiq create secret generic procureiq-secrets \
  --from-literal=DATABASE_URL="..." \
  --from-literal=JWT_SECRET="..." \
  --from-literal=REDIS_PASSWORD="..."
```

### Environment Variables (Production)
All variables from `.env.example` must be set, especially:
- `JWT_SECRET` — minimum 64 random chars
- `DATABASE_URL` — RDS endpoint with SSL
- `REDIS_PASSWORD` — strong password
- `AWS_*` — IAM role preferred over access keys
- `SMTP_*` — SES or SendGrid credentials

---

## Module Development Guide

### Adding a New Module
1. Create directory: `apps/api/src/modules/your-module/`
2. Generate files: `nest g module`, `nest g service`, `nest g controller`
3. Add to `AppModule` imports
4. Define Prisma schema models (add to `schema.prisma`)
5. Run `npm run db:migrate` to apply schema
6. Add `ApprovalMatrix` rules if the module needs workflow
7. Emit `notification.send` events for user alerts
8. Emit `audit.log` events for compliance trails

### Frontend Data Fetching Pattern
```typescript
// hooks/use-rfqs.ts
export function useRFQs(filters: RFQFilters) {
  return useQuery({
    queryKey: ['rfqs', filters],
    queryFn: () => apiClient.get('/rfqs', { params: filters }).then(r => r.data.data),
    staleTime: 30_000,
  });
}
```

---

## Roadmap / Extension Points

| Feature | Status |
|---------|--------|
| GST API integration (GSTIN verification) | Stub ready |
| PAN verification API | Stub ready |
| Digital signature (DSC/Aadhaar eSign) | Hook in Documents module |
| ERP sync (SAP, Oracle via webhooks) | Webhook endpoints ready |
| WhatsApp Business API (notifications) | Extend NotificationsProcessor |
| AI-powered spend analytics | Plug into AnalyticsService |
| Mobile app (React Native) | Same API, add push notifications |
| White-label theming | Tenant.primaryColor already supported |
| SaaS billing (Stripe/Razorpay) | Subscription model in schema |
