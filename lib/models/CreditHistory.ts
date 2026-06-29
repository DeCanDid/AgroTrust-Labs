import mongoose, { Schema, Document } from 'mongoose';

export type CreditAction = 'transaction_completed' | 'transaction_failed' | 'dispute_resolved' | 'dispute_lost' | 'manual_adjustment';

export interface ICreditHistory extends Document {
  userId: mongoose.Types.ObjectId;
  action: CreditAction;
  points: number;
  previousScore: number;
  newScore: number;
  reason: string;
  relatedId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CreditHistorySchema = new Schema<ICreditHistory>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: ['transaction_completed', 'transaction_failed', 'dispute_resolved', 'dispute_lost', 'manual_adjustment'],
      required: true,
    },
    points: {
      type: Number,
      required: true,
    },
    previousScore: {
      type: Number,
      required: true,
    },
    newScore: {
      type: Number,
      required: true,
    },
    reason: {
      type: String,
      required: true,
    },
    relatedId: {
      type: Schema.Types.ObjectId,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.CreditHistory || mongoose.model<ICreditHistory>('CreditHistory', CreditHistorySchema);
