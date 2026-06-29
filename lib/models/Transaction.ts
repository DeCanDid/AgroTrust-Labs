import mongoose, { Schema, Document } from 'mongoose';

export type TransactionStatus = 'pending' | 'payment_initiated' | 'completed' | 'cancelled' | 'disputed';
export type PaymentMethod = 'card' | 'bank_transfer' | 'wallet';

export interface ITransaction extends Document {
  transactionId: string;
  buyerId: mongoose.Types.ObjectId;
  farmerId: mongoose.Types.ObjectId;
  productName: string;
  productDescription?: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  totalAmount: number;
  status: TransactionStatus;
  paymentMethod?: PaymentMethod;
  deliveryLocation?: string;
  expectedDeliveryDate: Date;
  actualDeliveryDate?: Date;
  terms?: string;
  documents?: string[];
  paymentReference?: string;
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    transactionId: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    buyerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    farmerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    productName: {
      type: String,
      required: true,
    },
    productDescription: {
      type: String,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      required: true,
    },
    pricePerUnit: {
      type: Number,
      required: true,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'payment_initiated', 'completed', 'cancelled', 'disputed'],
      default: 'pending',
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'bank_transfer', 'wallet'],
    },
    deliveryLocation: {
      type: String,
    },
    expectedDeliveryDate: {
      type: Date,
      required: true,
    },
    actualDeliveryDate: {
      type: Date,
    },
    terms: {
      type: String,
    },
    documents: [{
      type: String,
    }],
    paymentReference: {
      type: String,
      unique: true,
      sparse: true,
    },
    expiresAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema);
