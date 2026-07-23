import { IsEmail, IsString, IsOptional, MinLength, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'buyer@acmecorp.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SecurePass@123' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'acmecorp', description: 'Tenant slug' })
  @IsString()
  tenantSlug: string;

  @ApiPropertyOptional({ example: '123456', description: '6-digit TOTP code for MFA' })
  @IsOptional()
  @IsString()
  @Length(6, 6)
  mfaToken?: string;
}
