import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class PurchaseordersService {
  constructor(private prisma: PrismaService) {}
}
