import mongoose, { Schema, Document } from 'mongoose';
import bcryptjs from 'bcryptjs';

export type UserRole = 'farmer' | 'buyer' | 'admin';

export interface IUser extends Document {
  email: string;
  password?: string;
  name: string;
  role: UserRole;
  phone?: string;
  location?: string;
  businessName?: string;
  profileImage?: string;
  verified: boolean;
  verifiedAt?: Date;
  creditScore?: number;
  totalTransactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      select: false,
    },
    name: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['farmer', 'buyer', 'admin'],
      default: 'farmer',
      required: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
    },
    businessName: {
      type: String,
    },
    profileImage: {
      type: String,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    verifiedAt: {
      type: Date,
    },
    creditScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    totalTransactions: {
      type: Number,
      default: 0,
    },
    successfulTransactions: {
      type: Number,
      default: 0,
    },
    failedTransactions: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcryptjs.genSalt(10);
    this.password = await bcryptjs.hash(this.password || '', salt);
    next();
  } catch (error) {
    next(error as any);
  }
});

UserSchema.methods.comparePassword = async function (password: string) {
  return await bcryptjs.compare(password, this.password);
};

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
