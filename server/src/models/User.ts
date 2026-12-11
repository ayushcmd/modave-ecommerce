import mongoose, { Schema } from 'mongoose';

const addressSchema = new Schema({
  line: { type: String, default: '' }, city: { type: String, default: '' },
  state: { type: String, default: '' }, pinCode: { type: String, default: '' },
  country: { type: String, default: '' }
}, { _id: false });

const userSchema = new Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  phone: { type: String, default: '' },
  address: { type: addressSchema, default: () => ({}) }
}, { timestamps: true, strict: 'throw' });
userSchema.index({ email: 1 }, { unique: true });
export const User = mongoose.model('User', userSchema);
export type PublicUser = { id: string; fullName: string; email: string; phone: string; address: { line: string; city: string; state: string; pinCode: string; country: string } };
export function toPublicUser(user: InstanceType<typeof User>): PublicUser {
  return { id: user.id, fullName: user.fullName, email: user.email, phone: user.phone || '', address: {
    line: user.address?.line || '', city: user.address?.city || '', state: user.address?.state || '',
    pinCode: user.address?.pinCode || '', country: user.address?.country || ''
  } };
}
