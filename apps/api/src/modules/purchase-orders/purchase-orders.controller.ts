import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PurchaseordersService } from './purchase-orders.service';

@ApiTags('Purchaseorders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('purchase-orders')
export class PurchaseordersController {
  constructor(private readonly service: PurchaseordersService) {}
}
