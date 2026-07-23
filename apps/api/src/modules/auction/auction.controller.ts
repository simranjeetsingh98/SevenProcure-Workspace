import {
  Controller, Get, Post, Patch, Body, Param, Query, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuctionService } from './auction.service';
import { CreateAuctionDto } from './dto/create-auction.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('E-Auction')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('auctions')
export class AuctionController {
  constructor(private readonly auctionService: AuctionService) {}

  @Post()
  @Roles(UserRole.BUYER, UserRole.CATEGORY_MANAGER, UserRole.PROCUREMENT_HEAD)
  @ApiOperation({ summary: 'Create auction event' })
  create(
    @Body() dto: CreateAuctionDto,
    @TenantId() tenantId: string,
    @CurrentUser() user: any,
  ) {
    return this.auctionService.create(dto, tenantId, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List auctions with filters' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(@TenantId() tenantId: string, @Query() query: any) {
    return this.auctionService.findAll(tenantId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get auction details' })
  findOne(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.auctionService.findOne(id, tenantId);
  }

  @Post(':id/start')
  @Roles(UserRole.BUYER, UserRole.CATEGORY_MANAGER, UserRole.PROCUREMENT_HEAD)
  @ApiOperation({ summary: 'Start auction (or schedule auto-start)' })
  start(@Param('id') id: string, @TenantId() tenantId: string, @CurrentUser() user: any) {
    return this.auctionService.scheduleStart(id, tenantId, user.id);
  }

  @Post(':id/pause')
  @Roles(UserRole.BUYER, UserRole.CATEGORY_MANAGER, UserRole.PROCUREMENT_HEAD)
  @ApiOperation({ summary: 'Pause live auction' })
  pause(
    @Param('id') id: string,
    @TenantId() tenantId: string,
    @CurrentUser() user: any,
    @Body('reason') reason: string,
  ) {
    return this.auctionService.pause(id, tenantId, user.id, reason);
  }

  @Post(':id/resume')
  @Roles(UserRole.BUYER, UserRole.CATEGORY_MANAGER, UserRole.PROCUREMENT_HEAD)
  @ApiOperation({ summary: 'Resume paused auction' })
  resume(@Param('id') id: string, @TenantId() tenantId: string, @CurrentUser() user: any) {
    return this.auctionService.resume(id, tenantId, user.id);
  }

  @Post(':id/extend')
  @Roles(UserRole.BUYER, UserRole.CATEGORY_MANAGER, UserRole.PROCUREMENT_HEAD)
  @ApiOperation({ summary: 'Manually extend auction duration' })
  extend(
    @Param('id') id: string,
    @TenantId() tenantId: string,
    @CurrentUser() user: any,
    @Body('minutes') minutes: number,
  ) {
    return this.auctionService.extend(id, tenantId, user.id, minutes);
  }

  @Post(':id/participants')
  @Roles(UserRole.BUYER, UserRole.CATEGORY_MANAGER)
  @ApiOperation({ summary: 'Add participants (suppliers) to auction' })
  addParticipants(
    @Param('id') id: string,
    @TenantId() tenantId: string,
    @Body('supplierIds') supplierIds: string[],
  ) {
    return this.auctionService.addParticipants(id, tenantId, supplierIds);
  }

  @Get(':id/report')
  @ApiOperation({ summary: 'Get auction analytics report' })
  getReport(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.auctionService.getReport(id, tenantId);
  }
}
