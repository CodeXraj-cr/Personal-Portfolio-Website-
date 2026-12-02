import mongoose, { Schema } from 'mongoose';

const ContactMessageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    company: { type: String, default: '', trim: true },
    inquiryType: {
      type: String,
      required: true,
      enum: ['Engineering Role', 'Architecture Advisory', 'Full-Stack Build', 'General'],
    },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    emailDeliveryStatus: {
      type: String,
      required: true,
      enum: ['sent_smtp', 'simulated_preview', 'failed'],
      default: 'simulated_preview',
    },
    emailMessageId: { type: String, default: '' },
    status: {
      type: String,
      required: true,
      enum: ['unread', 'read', 'archived'],
      default: 'unread',
    },
  },
  { timestamps: true }
);

export const ContactMessageModel =
  mongoose.models.ContactMessage || mongoose.model('ContactMessage', ContactMessageSchema);
