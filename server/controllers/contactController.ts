import type { NextFunction, Request, Response } from 'express';
import { emailService } from '../services/emailService.ts';
import { portfolioRepository } from '../services/portfolioRepository.ts';
import { contactStatusSchema, contactSubmissionSchema } from '../validators/schemas.ts';

export const contactController = {
  async submitContact(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = contactSubmissionSchema.parse(req.body);

      const dispatch = await emailService.sendContactNotification({
        name: validated.name,
        email: validated.email,
        company: validated.company,
        inquiryType: validated.inquiryType,
        subject: validated.subject,
        message: validated.message,
      });

      const savedMessage = await portfolioRepository.createContactMessage({
        name: validated.name,
        email: validated.email,
        company: validated.company,
        inquiryType: validated.inquiryType,
        subject: validated.subject,
        message: validated.message,
        emailDeliveryStatus: dispatch.deliveryStatus,
        emailMessageId: dispatch.messageId,
      });

      res.status(201).json({
        message: 'Inquiry received and persisted.',
        submission: {
          id: savedMessage.id,
          createdAt: savedMessage.createdAt,
          emailDeliveryStatus: savedMessage.emailDeliveryStatus,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  async listMessages(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const messages = await portfolioRepository.listContactMessages();
      res.json({ messages });
    } catch (err) {
      next(err);
    }
  },

  async updateMessageStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = String(req.params.id || '');
      const { status } = contactStatusSchema.parse(req.body);
      const updated = await portfolioRepository.updateContactMessageStatus(id, status);
      if (!updated) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json({ message: updated });
    } catch (err) {
      next(err);
    }
  },

  async deleteMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = String(req.params.id || '');
      const deleted = await portfolioRepository.deleteContactMessage(id);
      if (!deleted) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (err) {
      next(err);
    }
  },
};
