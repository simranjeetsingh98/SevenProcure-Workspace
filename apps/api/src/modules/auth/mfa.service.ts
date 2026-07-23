import { Injectable } from '@nestjs/common';
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';

@Injectable()
export class MfaService {
  generateSecret(email: string) {
    const secret = speakeasy.generateSecret({
      name: `ProcureIQ (${email})`,
      issuer: 'ProcureIQ',
      length: 32,
    });
    return { secret: secret.base32, otpauthUrl: secret.otpauth_url! };
  }

  verifyToken(secret: string, token: string): boolean {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 1,
    });
  }

  async generateQrCode(otpauthUrl: string): Promise<string> {
    return QRCode.toDataURL(otpauthUrl);
  }
}
