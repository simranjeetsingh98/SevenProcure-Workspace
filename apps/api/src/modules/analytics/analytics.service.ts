import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getExecutiveDashboard(tenantId: string, dateRange: { from: Date; to: Date }) {
    const { from, to } = dateRange;

    const [
      spendMetrics,
      rfqMetrics,
      auctionMetrics,
      supplierMetrics,
      approvalMetrics,
      savingsMetrics,
    ] = await Promise.all([
      this.getSpendMetrics(tenantId, from, to),
      this.getRfqMetrics(tenantId, from, to),
      this.getAuctionMetrics(tenantId, from, to),
      this.getSupplierMetrics(tenantId, from, to),
      this.getApprovalMetrics(tenantId, from, to),
      this.getSavingsMetrics(tenantId, from, to),
    ]);

    return {
      period: { from, to },
      spend: spendMetrics,
      rfq: rfqMetrics,
      auction: auctionMetrics,
      suppliers: supplierMetrics,
      approvals: approvalMetrics,
      savings: savingsMetrics,
    };
  }

  async getProcurementDashboard(tenantId: string, period: string) {
    const { from, to } = this.parsePeriod(period);

    const [
      rfqCycleTime,
      prToPoCycle,
      topCategories,
      buyerPerformance,
      spendByCategory,
    ] = await Promise.all([
      this.getRfqCycleTime(tenantId, from, to),
      this.getPrToPoCycle(tenantId, from, to),
      this.getTopCategories(tenantId, from, to),
      this.getBuyerPerformance(tenantId, from, to),
      this.getSpendByCategory(tenantId, from, to),
    ]);

    return {
      rfqCycleTime,
      prToPoCycle,
      topCategories,
      buyerPerformance,
      spendByCategory,
    };
  }

  async getSupplierDashboard(tenantId: string, period: string) {
    const { from, to } = this.parsePeriod(period);

    const [
      onboardingStats,
      performanceDistribution,
      complianceStats,
      topSuppliers,
      diversityStats,
      renewalAlerts,
    ] = await Promise.all([
      this.getOnboardingStats(tenantId, from, to),
      this.getPerformanceDistribution(tenantId),
      this.getComplianceStats(tenantId),
      this.getTopSuppliers(tenantId, from, to),
      this.getDiversityStats(tenantId),
      this.getRenewalAlerts(tenantId),
    ]);

    return {
      onboarding: onboardingStats,
      performance: performanceDistribution,
      compliance: complianceStats,
      topSuppliers,
      diversity: diversityStats,
      renewals: renewalAlerts,
    };
  }

  async getAuctionDashboard(tenantId: string, period: string) {
    const { from, to } = this.parsePeriod(period);

    const auctions = await this.prisma.auction.findMany({
      where: { tenantId, createdAt: { gte: from, lte: to } },
      include: {
        _count: { select: { participants: true, bids: true } },
      },
    });

    const completed = auctions.filter(a => ['CLOSED', 'AWARDED'].includes(a.status));
    const totalSavings = completed.reduce((sum, a) => sum + (a.savingsAmount?.toNumber() ?? 0), 0);
    const avgSavingsPercent = completed.length
      ? completed.reduce((sum, a) => sum + (a.savingsPercent?.toNumber() ?? 0), 0) / completed.length
      : 0;

    const byType = auctions.reduce((acc, a) => {
      acc[a.auctionType] = (acc[a.auctionType] ?? 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total: auctions.length,
      completed: completed.length,
      successRate: auctions.length ? (completed.length / auctions.length) * 100 : 0,
      totalSavings,
      avgSavingsPercent,
      totalBids: auctions.reduce((sum, a) => sum + a._count.bids, 0),
      avgParticipants:
        auctions.length
          ? auctions.reduce((sum, a) => sum + a._count.participants, 0) / auctions.length
          : 0,
      byType,
    };
  }

  async getSavingsDashboard(tenantId: string, period: string) {
    const { from, to } = this.parsePeriod(period);

    const savings = await this.prisma.savingsRecord.findMany({
      where: { tenantId, createdAt: { gte: from, lte: to } },
      include: { createdBy: { select: { firstName: true, lastName: true } } },
    });

    const byType = savings.reduce((acc, s) => {
      acc[s.savingsType] = (acc[s.savingsType] ?? 0) + s.savingsAmount.toNumber();
      return acc;
    }, {} as Record<string, number>);

    const validated = savings.filter(s => s.isValidated);
    const totalSavings = savings.reduce((sum, s) => sum + s.savingsAmount.toNumber(), 0);
    const validatedSavings = validated.reduce((sum, s) => sum + s.savingsAmount.toNumber(), 0);

    const monthly = this.groupByMonth(savings, 'createdAt', 'savingsAmount');

    return {
      totalSavings,
      validatedSavings,
      pendingValidation: totalSavings - validatedSavings,
      byType,
      monthly,
      records: savings.slice(0, 10),
    };
  }

  async getSpendAnalysis(tenantId: string, period: string) {
    const { from, to } = this.parsePeriod(period);

    const pos = await this.prisma.purchaseOrder.findMany({
      where: { tenantId, createdAt: { gte: from, lte: to }, status: { notIn: ['CANCELLED'] } },
      include: {
        supplier: { select: { companyName: true, supplierCode: true } },
        plant: { select: { name: true, code: true } },
      },
    });

    const totalSpend = pos.reduce((sum, po) => sum + (po.totalAmount?.toNumber() ?? 0), 0);
    const bySupplier = this.groupByField(pos, p => p.supplier.companyName, p => p.totalAmount?.toNumber() ?? 0);
    const byPlant = this.groupByField(pos, p => p.plant?.name ?? 'Unknown', p => p.totalAmount?.toNumber() ?? 0);
    const monthly = this.groupByMonth(pos, 'poDate', 'totalAmount');

    return {
      totalSpend,
      poCount: pos.length,
      avgPoValue: pos.length ? totalSpend / pos.length : 0,
      bySupplier: Object.entries(bySupplier)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .map(([name, amount]) => ({ name, amount })),
      byPlant: Object.entries(byPlant).map(([name, amount]) => ({ name, amount })),
      monthly,
    };
  }

  private async getSpendMetrics(tenantId: string, from: Date, to: Date) {
    const pos = await this.prisma.purchaseOrder.aggregate({
      where: { tenantId, createdAt: { gte: from, lte: to }, status: { notIn: ['CANCELLED', 'DRAFT'] } },
      _sum: { totalAmount: true },
      _count: true,
    });
    return {
      totalSpend: pos._sum.totalAmount?.toNumber() ?? 0,
      poCount: pos._count,
    };
  }

  private async getRfqMetrics(tenantId: string, from: Date, to: Date) {
    const [total, awarded, avgCycleTime] = await Promise.all([
      this.prisma.rfq.count({ where: { tenantId, createdAt: { gte: from, lte: to } } }),
      this.prisma.rfq.count({ where: { tenantId, status: 'AWARDED', awardedAt: { gte: from, lte: to } } }),
      this.prisma.rfq.findMany({
        where: { tenantId, status: 'AWARDED', awardedAt: { gte: from, lte: to } },
        select: { createdAt: true, awardedAt: true },
      }).then(rfqs =>
        rfqs.length
          ? rfqs.reduce((sum, r) => sum + (r.awardedAt!.getTime() - r.createdAt.getTime()), 0) /
            rfqs.length /
            86400000
          : 0,
      ),
    ]);
    return { total, awarded, successRate: total ? (awarded / total) * 100 : 0, avgCycleTimeDays: avgCycleTime };
  }

  private async getAuctionMetrics(tenantId: string, from: Date, to: Date) {
    const auctions = await this.prisma.auction.findMany({
      where: { tenantId, createdAt: { gte: from, lte: to } },
      select: { status: true, savingsAmount: true, savingsPercent: true },
    });
    const completed = auctions.filter(a => a.status === 'CLOSED');
    return {
      total: auctions.length,
      completed: completed.length,
      totalSavings: completed.reduce((sum, a) => sum + (a.savingsAmount?.toNumber() ?? 0), 0),
    };
  }

  private async getSupplierMetrics(tenantId: string, from: Date, to: Date) {
    const [total, active, newOnboarded] = await Promise.all([
      this.prisma.supplier.count({ where: { tenantId } }),
      this.prisma.supplier.count({ where: { tenantId, status: 'ACTIVE' } }),
      this.prisma.supplier.count({
        where: { tenantId, onboardingCompletedAt: { gte: from, lte: to } },
      }),
    ]);
    return { total, active, newOnboarded };
  }

  private async getApprovalMetrics(tenantId: string, from: Date, to: Date) {
    const [pending, completed, avgTime] = await Promise.all([
      this.prisma.approvalRequest.count({ where: { tenantId, status: 'IN_PROGRESS' } }),
      this.prisma.approvalRequest.count({
        where: { tenantId, status: 'APPROVED', completedAt: { gte: from, lte: to } },
      }),
      this.prisma.approvalRequest.findMany({
        where: { tenantId, status: 'APPROVED', completedAt: { gte: from, lte: to } },
        select: { createdAt: true, completedAt: true },
      }).then(items =>
        items.length
          ? items.reduce((sum, i) => sum + (i.completedAt!.getTime() - i.createdAt.getTime()), 0) /
            items.length /
            3600000
          : 0,
      ),
    ]);
    return { pending, completed, avgCycleTimeHours: avgTime };
  }

  private async getSavingsMetrics(tenantId: string, from: Date, to: Date) {
    const savings = await this.prisma.savingsRecord.aggregate({
      where: { tenantId, createdAt: { gte: from, lte: to } },
      _sum: { savingsAmount: true },
    });
    return { totalSavings: savings._sum.savingsAmount?.toNumber() ?? 0 };
  }

  private async getRfqCycleTime(tenantId: string, from: Date, to: Date) {
    const rfqs = await this.prisma.rfq.findMany({
      where: { tenantId, status: 'AWARDED', awardedAt: { gte: from, lte: to } },
      select: { createdAt: true, publishedAt: true, awardedAt: true, closedAt: true },
    });
    return rfqs.map(r => ({
      draftToPublish: r.publishedAt
        ? Math.round((r.publishedAt.getTime() - r.createdAt.getTime()) / 86400000)
        : null,
      publishToAward: r.awardedAt && r.publishedAt
        ? Math.round((r.awardedAt.getTime() - r.publishedAt.getTime()) / 86400000)
        : null,
    }));
  }

  private async getPrToPoCycle(tenantId: string, from: Date, to: Date) {
    const pos = await this.prisma.purchaseOrder.findMany({
      where: { tenantId, issuedAt: { gte: from, lte: to } },
      select: { createdAt: true, issuedAt: true },
    });
    const avg = pos.length
      ? pos.reduce((sum, p) => sum + (p.issuedAt!.getTime() - p.createdAt.getTime()), 0) /
        pos.length / 86400000
      : 0;
    return { avgDays: Math.round(avg), count: pos.length };
  }

  private async getTopCategories(tenantId: string, from: Date, to: Date) {
    const rfqs = await this.prisma.rfq.groupBy({
      by: ['categoryId'],
      where: { tenantId, createdAt: { gte: from, lte: to } },
      _count: true,
      _sum: { awardedValue: true },
      orderBy: { _count: { categoryId: 'desc' } },
      take: 10,
    });
    return rfqs;
  }

  private async getBuyerPerformance(tenantId: string, from: Date, to: Date) {
    const rfqs = await this.prisma.rfq.groupBy({
      by: ['createdById'],
      where: { tenantId, createdAt: { gte: from, lte: to } },
      _count: true,
      _sum: { savingsAchieved: true },
      orderBy: { _count: { createdById: 'desc' } },
      take: 10,
    });
    return rfqs;
  }

  private async getSpendByCategory(tenantId: string, from: Date, to: Date) {
    return this.prisma.purchaseOrder.aggregate({
      where: { tenantId, createdAt: { gte: from, lte: to } },
      _sum: { totalAmount: true },
    });
  }

  private async getOnboardingStats(tenantId: string, from: Date, to: Date) {
    const [total, completed, avgTime] = await Promise.all([
      this.prisma.supplierOnboardingWorkflow.count({
        where: { supplier: { tenantId } },
      }),
      this.prisma.supplierOnboardingWorkflow.count({
        where: { supplier: { tenantId }, status: 'COMPLETED', completedAt: { gte: from, lte: to } },
      }),
      this.prisma.supplierOnboardingWorkflow.findMany({
        where: { supplier: { tenantId }, status: 'COMPLETED', completedAt: { gte: from, lte: to } },
        select: { createdAt: true, completedAt: true },
      }).then(items =>
        items.length
          ? items.reduce((sum, i) => sum + (i.completedAt!.getTime() - i.createdAt.getTime()), 0) /
            items.length / 86400000
          : 0,
      ),
    ]);
    return { total, completed, avgDays: Math.round(avgTime) };
  }

  private async getPerformanceDistribution(tenantId: string) {
    const scores = await this.prisma.supplier.findMany({
      where: { tenantId, overallScore: { not: null } },
      select: { overallScore: true, tier: true },
    });
    const distribution = { excellent: 0, good: 0, average: 0, poor: 0 };
    scores.forEach(s => {
      const score = s.overallScore!.toNumber();
      if (score >= 80) distribution.excellent++;
      else if (score >= 60) distribution.good++;
      else if (score >= 40) distribution.average++;
      else distribution.poor++;
    });
    return distribution;
  }

  private async getComplianceStats(tenantId: string) {
    const [total, expired, expiringSoon] = await Promise.all([
      this.prisma.supplierDocument.count({ where: { supplier: { tenantId } } }),
      this.prisma.supplierDocument.count({
        where: { supplier: { tenantId }, expiresAt: { lt: new Date() } },
      }),
      this.prisma.supplierDocument.count({
        where: {
          supplier: { tenantId },
          expiresAt: { gte: new Date(), lte: new Date(Date.now() + 30 * 86400000) },
        },
      }),
    ]);
    return { total, expired, expiringSoon };
  }

  private async getTopSuppliers(tenantId: string, from: Date, to: Date) {
    return this.prisma.purchaseOrder.groupBy({
      by: ['supplierId'],
      where: { tenantId, createdAt: { gte: from, lte: to }, status: { notIn: ['CANCELLED'] } },
      _sum: { totalAmount: true },
      _count: true,
      orderBy: { _sum: { totalAmount: 'desc' } },
      take: 10,
    });
  }

  private async getDiversityStats(tenantId: string) {
    const suppliers = await this.prisma.supplier.findMany({
      where: { tenantId, status: 'ACTIVE' },
      select: { diversityTags: true, msmeCategory: true },
    });
    return {
      msme: suppliers.filter(s => s.msmeCategory).length,
      womenOwned: suppliers.filter(s => s.diversityTags.includes('WOMEN_OWNED')).length,
      minorityOwned: suppliers.filter(s => s.diversityTags.includes('MINORITY_OWNED')).length,
      total: suppliers.length,
    };
  }

  private async getRenewalAlerts(tenantId: string) {
    const thirtyDaysOut = new Date(Date.now() + 30 * 86400000);
    return this.prisma.supplier.findMany({
      where: { tenantId, renewalDueAt: { lte: thirtyDaysOut, gte: new Date() } },
      select: { id: true, companyName: true, renewalDueAt: true },
      orderBy: { renewalDueAt: 'asc' },
      take: 20,
    });
  }

  private groupByMonth(items: any[], dateField: string, valueField: string) {
    const groups: Record<string, number> = {};
    items.forEach(item => {
      const date = new Date(item[dateField]);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      groups[key] = (groups[key] ?? 0) + (item[valueField]?.toNumber?.() ?? item[valueField] ?? 0);
    });
    return Object.entries(groups)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, value]) => ({ month, value }));
  }

  private groupByField(
    items: any[],
    keyFn: (item: any) => string,
    valueFn: (item: any) => number,
  ): Record<string, number> {
    return items.reduce((acc, item) => {
      const key = keyFn(item);
      acc[key] = (acc[key] ?? 0) + valueFn(item);
      return acc;
    }, {});
  }

  private parsePeriod(period: string): { from: Date; to: Date } {
    const to = new Date();
    const from = new Date();
    switch (period) {
      case '7d': from.setDate(from.getDate() - 7); break;
      case '30d': from.setDate(from.getDate() - 30); break;
      case '90d': from.setDate(from.getDate() - 90); break;
      case '1y': from.setFullYear(from.getFullYear() - 1); break;
      default: from.setDate(from.getDate() - 30);
    }
    return { from, to };
  }
}
