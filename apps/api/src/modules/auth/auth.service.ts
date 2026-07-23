import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../../common/prisma/prisma.service';
import { MfaService } from './mfa.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private config: ConfigService,
    private mfaService: MfaService,
    private eventEmitter: EventEmitter2,
  ) {}

  async validateUser(email: string, password: string, tenantSlug: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant || tenant.status !== 'ACTIVE') {
      throw new UnauthorizedException('Invalid tenant or account suspended');
    }

    const user = await this.prisma.user.findUnique({
      where: { tenantId_email: { tenantId: tenant.id, email: email.toLowerCase() } },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.passwordHash) {
      throw new UnauthorizedException('SSO account — use SSO login');
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) throw new UnauthorizedException('Invalid credentials');

    return { user, tenant };
  }

  async login(dto: LoginDto, ipAddress: string, userAgent: string) {
    const { user, tenant } = await this.validateUser(dto.email, dto.password, dto.tenantSlug);

    if (user.isMfaEnabled) {
      if (!dto.mfaToken) {
        return { requiresMfa: true, userId: user.id };
      }
      const isValid = this.mfaService.verifyToken(user.mfaSecret!, dto.mfaToken);
      if (!isValid) throw new UnauthorizedException('Invalid MFA token');
    }

    const tokens = await this.generateTokens(user, tenant.id);
    await this.createSession(user.id, tokens.refreshToken, ipAddress, userAgent);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    this.eventEmitter.emit('auth.login', {
      userId: user.id,
      tenantId: tenant.id,
      ipAddress,
      userAgent,
    });

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: this.sanitizeUser(user),
      tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, logoUrl: tenant.logoUrl },
    };
  }

  async refreshToken(dto: RefreshTokenDto) {
    const session = await this.prisma.userSession.findUnique({
      where: { token: dto.refreshToken },
      include: { user: true },
    });

    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = session.user;
    if (!user.isActive) throw new UnauthorizedException('Account deactivated');

    const tenant = await this.prisma.tenant.findUnique({ where: { id: user.tenantId } });
    const tokens = await this.generateTokens(user, tenant!.id);

    await this.prisma.userSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });
    await this.createSession(user.id, tokens.refreshToken, '', '');

    return tokens;
  }

  async logout(userId: string, refreshToken: string) {
    await this.prisma.userSession.updateMany({
      where: { userId, token: refreshToken },
      data: { revokedAt: new Date() },
    });
  }

  async setupMfa(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const { secret, otpauthUrl } = this.mfaService.generateSecret(user.email);
    const qrCode = await this.mfaService.generateQrCode(otpauthUrl);

    await this.prisma.user.update({
      where: { id: userId },
      data: { mfaSecret: secret },
    });

    return { secret, qrCode };
  }

  async enableMfa(userId: string, token: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!user.mfaSecret) throw new BadRequestException('MFA setup not initiated');

    const isValid = this.mfaService.verifyToken(user.mfaSecret, token);
    if (!isValid) throw new BadRequestException('Invalid token');

    await this.prisma.user.update({
      where: { id: userId },
      data: { isMfaEnabled: true },
    });
  }

  private async generateTokens(user: any, tenantId: string) {
    const payload = {
      sub: user.id,
      email: user.email,
      tenantId,
      role: user.role,
      permissions: user.permissions,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        expiresIn: this.config.get('JWT_EXPIRES_IN', '8h'),
      }),
      this.jwtService.signAsync(
        { sub: user.id, type: 'refresh' },
        { expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN', '7d') },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  private async createSession(userId: string, token: string, ip: string, ua: string) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.userSession.create({
      data: { userId, token, ipAddress: ip, userAgent: ua, expiresAt },
    });
  }

  private sanitizeUser(user: any) {
    const { passwordHash, mfaSecret, ...safe } = user;
    return safe;
  }
}
