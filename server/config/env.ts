import 'dotenv/config';
import crypto from 'node:crypto';

const fallbackSessionSecret = crypto.randomBytes(32).toString('hex');

function parsePort(value: string | undefined, defaultValue: number): number {
  if (!value) return defaultValue;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : defaultValue;
}

export const env = {
  port: parsePort(process.env.PORT, 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  appUrl: process.env.APP_URL || 'http://localhost:3000',
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  smtp: {
    host: (process.env.SMTP_HOST || '').trim(),
    port: parsePort(process.env.SMTP_PORT, 587),
    user: (process.env.SMTP_USER || '').trim(),
    pass: (process.env.SMTP_PASS || '').trim(),
    from: (process.env.SMTP_FROM || 'portfolio@arjunmehta.dev').trim(),
    recipientEmail: (process.env.CONTACT_RECIPIENT_EMAIL || 'arjun@arjunmehta.dev').trim(),
  },
  adminPasscode: (process.env.PORTFOLIO_ADMIN_PASSCODE || '').trim(),
  sessionSecret: (process.env.SESSION_SECRET || '').trim() || fallbackSessionSecret,
  corsOrigin: (process.env.CORS_ORIGIN || '').trim(),
};
