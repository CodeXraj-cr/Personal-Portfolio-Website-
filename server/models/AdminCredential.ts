import mongoose, { Schema } from 'mongoose';

const AdminCredentialSchema = new Schema(
  {
    singletonKey: { type: String, required: true, unique: true, default: 'admin' },
    salt: { type: String, required: true },
    hash: { type: String, required: true },
  },
  { timestamps: true }
);

export const AdminCredentialModel =
  mongoose.models.AdminCredential || mongoose.model('AdminCredential', AdminCredentialSchema);
