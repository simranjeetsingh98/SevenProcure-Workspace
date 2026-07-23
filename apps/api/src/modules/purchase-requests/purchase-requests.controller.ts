import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PurchaserequestsService } from './purchase-requests.service';

@ApiTags('Purchaserequests')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('purchase-requests')
export class PurchaserequestsController {
  constructor(private readonly service: PurchaserequestsService) {}
}
