import {
  IsString, IsEnum, IsOptional, IsNumber, IsBoolean, IsDateString, Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AuctionType, BidVisibility } from '@prisma/client';

export class CreateAuctionDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: AuctionType })
  @IsEnum(AuctionType)
  auctionType: AuctionType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  scheduledStart?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  scheduledEnd?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  reservePrice?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  startingPrice?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  decrementAmount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  decrementPercent?: number;

  @ApiPropertyOptional({ default: 5 })
  @IsOptional()
  @IsNumber()
  extensionMinutes?: number;

  @ApiPropertyOptional({ default: 5 })
  @IsOptional()
  @IsNumber()
  extensionThreshold?: number;

  @ApiPropertyOptional({ default: 3 })
  @IsOptional()
  @IsNumber()
  maxExtensions?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isAntiSnipingEnabled?: boolean;

  @ApiPropertyOptional({ enum: BidVisibility })
  @IsOptional()
  @IsEnum(BidVisibility)
  bidVisibility?: BidVisibility;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  proxyBiddingEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  linkedRFQId?: string;
}
