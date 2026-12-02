import nodemailer from 'nodemailer';
import { env } from '../config/env.ts';
import type { ContactDeliveryStatus } from '../models/types.ts';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]/g, ' ').trim();
}

export interface EmailDispatchResult {
  deliveryStatus: ContactDeliveryStatus;
  messageId: string;
}

export const emailService = {
  isSmtpConfigured(): boolean {
    return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
  },

  async sendContactNotification(payload: {
    name: string;
    email: string;
    company: string;
    inquiryType: string;
    subject: string;
    message: string;
  }): Promise<EmailDispatchResult> {
    const safeName = sanitizeHeaderValue(payload.name);
    const safeEmail = sanitizeHeaderValue(payload.email);
    const safeSubject = sanitizeHeaderValue(payload.subject);
    const safeCompany = sanitizeHeaderValue(payload.company || 'Independent / Not specified');

    const textBody = [
      `New Portfolio Contact Submission`,
      `--------------------------------`,
      `Name: ${safeName}`,
      `Email: ${safeEmail}`,
      `Company: ${safeCompany}`,
      `Inquiry Type: ${payload.inquiryType}`,
      `Subject: ${safeSubject}`,
      ``,
      `Message:`,
      payload.message,
    ].join('\n');

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; color: #111113;">
        <h2 style="font-size: 18px; border-bottom: 1px solid #e4e4e7; padding-bottom: 12px;">
          New Portfolio Inquiry: ${escapeHtml(payload.subject)}
        </h2>
        <p style="font-size: 14px; color: #52525b; margin: 12px 0;">
          <strong>From:</strong> ${escapeHtml(payload.name)} (${escapeHtml(payload.email)})<br />
          <strong>Company:</strong> ${escapeHtml(payload.company || 'Not specified')}<br />
          <strong>Category:</strong> ${escapeHtml(payload.inquiryType)}
        </p>
        <div style="background: #fafafa; border: 1px solid #e4e4e7; border-radius: 8px; padding: 16px; margin-top: 16px; white-space: pre-wrap; font-size: 14px; line-height: 1.6;">
          ${escapeHtml(payload.message)}
        </div>
      </div>
    `;

    const mailOptions = {
      from: env.smtp.from,
      to: env.smtp.recipientEmail,
      replyTo: safeEmail,
      subject: `[Portfolio · ${payload.inquiryType}] ${safeSubject}`,
      text: textBody,
      html: htmlBody,
    };

    if (this.isSmtpConfigured()) {
      try {
        const transporter = nodemailer.createTransport({
          host: env.smtp.host,
          port: env.smtp.port,
          secure: env.smtp.port === 465,
          auth: {
            user: env.smtp.user,
            pass: env.smtp.pass,
          },
        });
        const info = await transporter.sendMail(mailOptions);
        return {
          deliveryStatus: 'sent_smtp',
          messageId: info.messageId || `smtp-${Date.now()}`,
        };
      } catch (err) {
        console.error('[emailService] SMTP dispatch failed:', err instanceof Error ? err.message : err);
        return {
          deliveryStatus: 'failed',
          messageId: '',
        };
      }
    }

    // Preview fallback using Nodemailer's structured JSON transport when SMTP secrets are not yet set
    const previewTransport = nodemailer.createTransport({ jsonTransport: true });
    const info = await previewTransport.sendMail(mailOptions);
    return {
      deliveryStatus: 'simulated_preview',
      messageId: info.messageId || `preview-${Date.now()}`,
    };
  },
};
