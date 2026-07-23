import nodemailer from 'nodemailer';

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

function getTransporter() {
  if (!process.env.SMTP_HOST) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  return transporter;
}

export async function sendMail(to: string, subject: string, html: string): Promise<void> {
  const t = getTransporter();
  if (!t) {
    // No SMTP configured (local dev default) — log instead of failing so the
    // invite flow is still testable without a real mail server.
    console.log(`[mail] SMTP_HOST not set — would have sent to ${to}: ${subject}\n${html}`);
    return;
  }
  await t.sendMail({ from: process.env.SMTP_FROM ?? 'Seven Procure <no-reply@sevenprocure.com>', to, subject, html });
}

export function sendInviteEmail(to: string, name: string, token: string): Promise<void> {
  const url = `${process.env.APP_URL ?? 'http://localhost:3100'}/accept-invite?token=${token}`;
  return sendMail(
    to,
    "You're invited to Seven Procure",
    `<p>Hi ${name},</p><p>You've been invited to join Seven Procure. Click the link below to set your password and get started:</p><p><a href="${url}">${url}</a></p><p>This link expires in 7 days.</p>`
  );
}
