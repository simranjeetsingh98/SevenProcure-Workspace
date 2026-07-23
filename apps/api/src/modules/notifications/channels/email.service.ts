import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: config.get('SMTP_HOST', 'smtp.sendgrid.net'),
      port: config.get<number>('SMTP_PORT', 587),
      secure: false,
      auth: {
        user: config.get('SMTP_USER', 'apikey'),
        pass: config.get('SMTP_PASS'),
      },
    });
  }

  async send(to: string, subject: string, html: string, text?: string) {
    try {
      await this.transporter.sendMail({
        from: `"ProcureIQ" <${this.config.get('SMTP_FROM', 'noreply@procureiq.com')}>`,
        to,
        subject,
        html,
        text: text ?? html.replace(/<[^>]*>/g, ''),
      });
    } catch (err) {
      this.logger.error(`Failed to send email to ${to}: ${err.message}`);
      throw err;
    }
  }

  buildApprovalEmail(data: {
    recipientName: string;
    title: string;
    moduleType: string;
    dueDate: string;
    actionUrl: string;
    isEmergency: boolean;
  }): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8"/>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f4f6f9; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
          .header { background: #1E40AF; padding: 24px 32px; color: white; }
          .header h1 { margin: 0; font-size: 20px; font-weight: 600; }
          .body { padding: 32px; }
          .badge { display: inline-block; background: ${data.isEmergency ? '#EF4444' : '#DBEAFE'}; color: ${data.isEmergency ? 'white' : '#1E40AF'}; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
          .details { background: #F9FAFB; border-radius: 8px; padding: 16px; margin: 16px 0; }
          .cta { text-align: center; margin: 24px 0; }
          .cta a { background: #1E40AF; color: white; padding: 12px 32px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 15px; }
          .footer { border-top: 1px solid #E5E7EB; padding: 16px 32px; text-align: center; color: #9CA3AF; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>ProcureIQ — Action Required</h1>
          </div>
          <div class="body">
            <p>Hello ${data.recipientName},</p>
            <p>${data.isEmergency ? '<span class="badge">URGENT</span> An emergency procurement' : 'A'} request requires your approval:</p>
            <div class="details">
              <strong>${data.title}</strong><br/>
              <span style="color: #6B7280">Module: ${data.moduleType}</span><br/>
              ${data.dueDate ? `<span style="color: #EF4444">Due: ${data.dueDate}</span>` : ''}
            </div>
            <div class="cta">
              <a href="${data.actionUrl}">Review & Approve</a>
            </div>
          </div>
          <div class="footer">ProcureIQ Enterprise Procurement Platform</div>
        </div>
      </body>
      </html>
    `;
  }
}
