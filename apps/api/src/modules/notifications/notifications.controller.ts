import { Controller, Get, Patch, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get notifications for current user' })
  getNotifications(
    @CurrentUser() user: any,
    @TenantId() tenantId: string,
    @Query() query: any,
  ) {
    return this.notificationsService.getForUser(user.id, tenantId, query);
  }

  @Patch('read')
  @ApiOperation({ summary: 'Mark notifications as read' })
  markRead(
    @CurrentUser() user: any,
    @TenantId() tenantId: string,
    @Body('ids') ids: string[],
  ) {
    return this.notificationsService.markAsRead(user.id, tenantId, ids);
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  markAllRead(@CurrentUser() user: any, @TenantId() tenantId: string) {
    return this.notificationsService.markAllAsRead(user.id, tenantId);
  }
}
