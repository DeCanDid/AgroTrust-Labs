import mongoose, { Schema, Document } from 'mongoose';

export type PaymentStatus = 'pending' | 'successful' | 'failed' | 'refunded' | 'cancelled';
export type PaymentGateway = 'interswitch' | 'stripe' | 'bank_transfer';

export interface IPayment extends Document {
  transactionId: mongoose.Types.ObjectId;
  amount: number;
  status: PaymentStatus;
  gateway: PaymentGateway;
  reference: string;
  description?: string;
  buyerId: mongoose.Types.ObjectId;
  farmerId: mongoose.Types.ObjectId;
  paymentDetails?: {
    cardLast4?: string;
    cardBrand?: string;
    authCode?: string;
  };
  failureReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    transactionId: {
      type: Schema.Types.ObjectId,
      ref: 'Transaction',
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'successful', 'failed', 'refunded', 'cancelled'],
      default: 'pending',
      index: true,
    },
    gateway: {
      type: String,
      enum: ['interswitch', 'stripe', 'bank_transfer'],
      default: 'interswitch',
    },
    reference: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    description: {
      type: String,
    },
    buyerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    farmerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    paymentDetails: {
      cardLast4: String,
      cardBrand: String,
      authCode: String,
    },
    failureReason: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);
