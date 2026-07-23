import {
  Injectable, NotFoundException, BadRequestException, ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  ModuleType, ApprovalStatus, ApprovalDecision, StepStatus, Priority,
} from '@prisma/client';

interface ApprovalRule {
  stepNumber: number;
  title: string;
  approverRole?: string;
  approverId?: string;
  approvalType: 'SEQUENTIAL' | 'PARALLEL' | 'ANY_ONE';
  slaHours: number;
  conditions?: Record<string, any>;
}

@Injectable()
export class ApprovalsService {
  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
  ) {}

  async initiateApproval(params: {
    tenantId: string;
    moduleType: ModuleType;
    referenceId: string;
    referenceNumber: string;
    title: string;
    requestedById: string;
    metadata?: Record<string, any>;
    priority?: Priority;
    isEmergency?: boolean;
  }) {
    const rules = await this.resolveApprovalRules(
      params.tenantId,
      params.moduleType,
      params.metadata ?? {},
    );

    if (rules.length === 0) {
      return this.autoApprove(params);
    }

    const approval = await this.prisma.approvalRequest.create({
      data: {
        tenantId: params.tenantId,
        moduleType: params.moduleType,
        referenceId: params.referenceId,
        referenceNumber: params.referenceNumber,
        title: params.title,
        requestedById: params.requestedById,
        totalSteps: rules.length,
        currentStep: 1,
        status: ApprovalStatus.IN_PROGRESS,
        priority: params.priority ?? Priority.MEDIUM,
        isEmergency: params.isEmergency ?? false,
        metadata: params.metadata ?? {},
        dueDate: this.calculateDueDate(rules[0].slaHours),
        steps: {
          create: rules.map(rule => ({
            stepNumber: rule.stepNumber,
            title: rule.title,
            approverId: rule.approverId,
            approverRole: rule.approverRole as any,
            approvalType: rule.approvalType,
            slaHours: rule.slaHours,
            status: rule.stepNumber === 1 ? StepStatus.IN_PROGRESS : StepStatus.PENDING,
            dueDate: rule.stepNumber === 1 ? this.calculateDueDate(rule.slaHours) : null,
          })),
        },
      },
      include: { steps: true },
    });

    await this.notifyApprovers(approval, rules[0]);
    this.eventEmitter.emit('approval.initiated', { approvalId: approval.id, ...params });

    return approval;
  }

  async processDecision(params: {
    approvalId: string;
    stepId: string;
    userId: string;
    tenantId: string;
    decision: ApprovalDecision;
    comment?: string;
  }) {
    const approval = await this.prisma.approvalRequest.findFirst({
      where: { id: params.approvalId, tenantId: params.tenantId },
      include: { steps: { orderBy: { stepNumber: 'asc' } } },
    });
    if (!approval) throw new NotFoundException('Approval request not found');

    const step = approval.steps.find(s => s.id === params.stepId);
    if (!step) throw new NotFoundException('Approval step not found');
    if (step.status !== StepStatus.IN_PROGRESS) {
      throw new BadRequestException('Step is not awaiting decision');
    }

    if (step.approverId && step.approverId !== params.userId) {
      await this.checkDelegation(step.approverId, params.userId);
    }

    await this.prisma.approvalAction.create({
      data: {
        stepId: params.stepId,
        approvalId: params.approvalId,
        userId: params.userId,
        action: params.decision,
        comment: params.comment,
      },
    });

    if (params.decision === ApprovalDecision.REJECTED) {
      await this.rejectApproval(approval.id, params.comment ?? '');
      return { status: 'REJECTED' };
    }

    if (params.decision === ApprovalDecision.RETURNED) {
      await this.returnForRevision(approval.id, step.stepNumber, params.comment ?? '');
      return { status: 'RETURNED' };
    }

    await this.prisma.approvalStep.update({
      where: { id: params.stepId },
      data: { status: StepStatus.APPROVED, completedAt: new Date() },
    });

    const nextStep = approval.steps.find(s => s.stepNumber === step.stepNumber + 1);
    if (!nextStep) {
      await this.completeApproval(approval.id);
      return { status: 'FULLY_APPROVED' };
    }

    await Promise.all([
      this.prisma.approvalStep.update({
        where: { id: nextStep.id },
        data: {
          status: StepStatus.IN_PROGRESS,
          dueDate: this.calculateDueDate(nextStep.slaHours ?? 48),
        },
      }),
      this.prisma.approvalRequest.update({
        where: { id: approval.id },
        data: { currentStep: nextStep.stepNumber },
      }),
    ]);

    this.eventEmitter.emit('approval.step.completed', {
      approvalId: approval.id,
      stepNumber: step.stepNumber,
      nextStepNumber: nextStep.stepNumber,
    });

    return { status: 'NEXT_STEP', nextStep: nextStep.stepNumber };
  }

  async getApprovalQueue(userId: string, tenantId: string, query: any) {
    const { page = 1, limit = 20, moduleType, priority } = query;
    const skip = (page - 1) * limit;

    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    const delegations = await this.prisma.approvalDelegation.findMany({
      where: {
        delegateId: userId,
        isActive: true,
        startDate: { lte: new Date() },
        endDate: { gte: new Date() },
      },
    });
    const delegatorIds = delegations.map(d => d.delegatorId);

    const where: any = {
      tenantId,
      status: ApprovalStatus.IN_PROGRESS,
      steps: {
        some: {
          status: StepStatus.IN_PROGRESS,
          OR: [
            { approverId: userId },
            { approverId: { in: delegatorIds } },
            { approverRole: user?.role },
          ],
        },
      },
    };

    if (moduleType) where.moduleType = moduleType;
    if (priority) where.priority = priority;

    const [data, total] = await Promise.all([
      this.prisma.approvalRequest.findMany({
        where,
        skip,
        take: +limit,
        orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
        include: {
          steps: { where: { status: StepStatus.IN_PROGRESS } },
        },
      }),
      this.prisma.approvalRequest.count({ where }),
    ]);

    return {
      data,
      meta: { total, page: +page, limit: +limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async getApprovalHistory(referenceId: string, tenantId: string) {
    return this.prisma.approvalRequest.findMany({
      where: { referenceId, tenantId },
      include: {
        steps: {
          include: { actions: { include: { user: { select: { firstName: true, lastName: true, email: true } } } } },
          orderBy: { stepNumber: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getMatrix(tenantId: string, moduleType?: ModuleType) {
    return this.prisma.approvalMatrix.findMany({
      where: { tenantId, ...(moduleType ? { moduleType } : {}), isActive: true },
    });
  }

  async upsertMatrix(tenantId: string, dto: any) {
    return this.prisma.approvalMatrix.upsert({
      where: { id: dto.id ?? '' },
      create: { ...dto, tenantId },
      update: { ...dto },
    });
  }

  private async resolveApprovalRules(
    tenantId: string,
    moduleType: ModuleType,
    metadata: Record<string, any>,
  ): Promise<ApprovalRule[]> {
    const matrix = await this.prisma.approvalMatrix.findFirst({
      where: { tenantId, moduleType, isActive: true },
    });

    if (!matrix) return [];

    const rules = matrix.rules as any[];
    return rules.filter(rule => {
      if (!rule.conditions) return true;

      const { minAmount, maxAmount, categoryId, plantId } = rule.conditions;
      const amount = metadata.estimatedValue ?? metadata.totalAmount ?? 0;

      if (minAmount !== undefined && amount < minAmount) return false;
      if (maxAmount !== undefined && amount > maxAmount) return false;
      if (categoryId && metadata.categoryId !== categoryId) return false;
      if (plantId && metadata.plantId !== plantId) return false;

      return true;
    });
  }

  private async autoApprove(params: any) {
    this.eventEmitter.emit('approval.auto_approved', params);
    return { status: 'AUTO_APPROVED', message: 'No approval matrix configured — auto-approved' };
  }

  private async completeApproval(approvalId: string) {
    await this.prisma.approvalRequest.update({
      where: { id: approvalId },
      data: { status: ApprovalStatus.APPROVED, completedAt: new Date() },
    });
    this.eventEmitter.emit('approval.completed', { approvalId });
  }

  private async rejectApproval(approvalId: string, reason: string) {
    await this.prisma.approvalRequest.update({
      where: { id: approvalId },
      data: { status: ApprovalStatus.REJECTED, rejectedAt: new Date(), rejectionReason: reason },
    });
    this.eventEmitter.emit('approval.rejected', { approvalId, reason });
  }

  private async returnForRevision(approvalId: string, stepNumber: number, comment: string) {
    await this.prisma.approvalRequest.update({
      where: { id: approvalId },
      data: { status: ApprovalStatus.PENDING, currentStep: 1 },
    });
    await this.prisma.approvalStep.updateMany({
      where: { approvalId, stepNumber: { gte: 1 } },
      data: { status: StepStatus.PENDING, completedAt: null },
    });
    this.eventEmitter.emit('approval.returned', { approvalId, comment });
  }

  private async checkDelegation(originalApproverId: string, actingUserId: string) {
    const delegation = await this.prisma.approvalDelegation.findFirst({
      where: {
        delegatorId: originalApproverId,
        delegateId: actingUserId,
        isActive: true,
        startDate: { lte: new Date() },
        endDate: { gte: new Date() },
      },
    });
    if (!delegation) throw new ForbiddenException('Not authorized to approve on behalf');
  }

  private async notifyApprovers(approval: any, rule: ApprovalRule) {
    this.eventEmitter.emit('notification.send', {
      type: 'APPROVAL_REQUIRED',
      referenceId: approval.id,
      approverId: rule.approverId,
      approverRole: rule.approverRole,
      tenantId: approval.tenantId,
      data: {
        title: approval.title,
        moduleType: approval.moduleType,
        referenceNumber: approval.referenceNumber,
        dueDate: approval.dueDate,
        isEmergency: approval.isEmergency,
      },
    });
  }

  private calculateDueDate(slaHours: number): Date {
    const date = new Date();
    date.setHours(date.getHours() + slaHours);
    return date;
  }
}
