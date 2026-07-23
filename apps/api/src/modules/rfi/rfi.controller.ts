import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RfiService } from './rfi.service';

@ApiTags('Rfi')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('rfi')
export class RfiController {
  constructor(private readonly service: RfiService) {}
}
