import {
  Controller, Get, Post, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ModuleType } from '@prisma/client';
import { ApprovalsService } from './approvals.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser, TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Approvals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('approvals')
export class ApprovalsController {
  constructor(private readonly approvalsService: ApprovalsService) {}

  @Get('queue')
  @ApiOperation({ summary: 'Get pending approvals for current user' })
  getQueue(
    @CurrentUser() user: any,
    @TenantId() tenantId: string,
    @Query() query: any,
  ) {
    return this.approvalsService.getApprovalQueue(user.id, tenantId, query);
  }

  @Post(':id/steps/:stepId/decide')
  @ApiOperation({ summary: 'Approve / Reject / Return a step' })
  decide(
    @Param('id') approvalId: string,
    @Param('stepId') stepId: string,
    @CurrentUser() user: any,
    @TenantId() tenantId: string,
    @Body() body: { decision: any; comment?: string },
  ) {
    return this.approvalsService.processDecision({
      approvalId,
      stepId,
      userId: user.id,
      tenantId,
      decision: body.decision,
      comment: body.comment,
    });
  }

  @Get('history/:referenceId')
  @ApiOperation({ summary: 'Get approval history for a reference document' })
  history(@Param('referenceId') referenceId: string, @TenantId() tenantId: string) {
    return this.approvalsService.getApprovalHistory(referenceId, tenantId);
  }

  @Get('matrix')
  @ApiOperation({ summary: 'Get approval matrix configuration' })
  getMatrix(@TenantId() tenantId: string, @Query('moduleType') moduleType?: ModuleType) {
    return this.approvalsService.getMatrix(tenantId, moduleType);
  }

  @Post('matrix')
  @ApiOperation({ summary: 'Create or update approval matrix' })
  upsertMatrix(@TenantId() tenantId: string, @Body() dto: any) {
    return this.approvalsService.upsertMatrix(tenantId, dto);
  }
}
