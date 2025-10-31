import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    provider: { type: String },
    providerId: { type: String, index: true },
    email: { type: String, lowercase: true, index: true },
    // role: 'user' | 'admin'
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    name: { type: String },
    avatar: { type: String }
  },
  { timestamps: true }
);

// createdAt is available via timestamps
export default mongoose.models.User || mongoose.model('User', UserSchema);
