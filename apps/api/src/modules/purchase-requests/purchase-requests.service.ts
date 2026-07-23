import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class PurchaserequestsService {
  constructor(private prisma: PrismaService) {}
}
