import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Analytics & Dashboards')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('executive')
  @Roles(UserRole.MANAGEMENT, UserRole.PROCUREMENT_HEAD, UserRole.CLIENT_ADMIN)
  @ApiOperation({ summary: 'Executive KPI dashboard' })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  executiveDashboard(
    @TenantId() tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const dateRange = {
      from: from ? new Date(from) : new Date(Date.now() - 30 * 86400000),
      to: to ? new Date(to) : new Date(),
    };
    return this.analyticsService.getExecutiveDashboard(tenantId, dateRange);
  }

  @Get('procurement')
  @ApiOperation({ summary: 'Procurement operations dashboard' })
  @ApiQuery({ name: 'period', enum: ['7d', '30d', '90d', '1y'], required: false })
  procurementDashboard(@TenantId() tenantId: string, @Query('period') period = '30d') {
    return this.analyticsService.getProcurementDashboard(tenantId, period);
  }

  @Get('suppliers')
  @ApiOperation({ summary: 'Supplier analytics dashboard' })
  supplierDashboard(@TenantId() tenantId: string, @Query('period') period = '30d') {
    return this.analyticsService.getSupplierDashboard(tenantId, period);
  }

  @Get('auctions')
  @ApiOperation({ summary: 'Auction performance analytics' })
  auctionDashboard(@TenantId() tenantId: string, @Query('period') period = '30d') {
    return this.analyticsService.getAuctionDashboard(tenantId, period);
  }

  @Get('savings')
  @Roles(UserRole.FINANCE_TEAM, UserRole.PROCUREMENT_HEAD, UserRole.MANAGEMENT, UserRole.CLIENT_ADMIN)
  @ApiOperation({ summary: 'Savings tracker dashboard' })
  savingsDashboard(@TenantId() tenantId: string, @Query('period') period = '30d') {
    return this.analyticsService.getSavingsDashboard(tenantId, period);
  }

  @Get('spend')
  @ApiOperation({ summary: 'Spend analysis by category, supplier, plant' })
  spendAnalysis(@TenantId() tenantId: string, @Query('period') period = '30d') {
    return this.analyticsService.getSpendAnalysis(tenantId, period);
  }
}
