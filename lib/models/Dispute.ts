import mongoose, { Schema, Document } from 'mongoose';

export type DisputeStatus = 'open' | 'investigating' | 'resolved' | 'closed';
export type ResolutionType = 'refund' | 'partial_refund' | 'no_refund' | 'replacement';

export interface IDispute extends Document {
  transactionId: mongoose.Types.ObjectId;
  complainantId: mongoose.Types.ObjectId;
  respondentId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  status: DisputeStatus;
  reason: string;
  evidence?: string[];
  resolutionType?: ResolutionType;
  resolutionAmount?: number;
  resolutionNotes?: string;
  resolvedAt?: Date;
  assignedTo?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DisputeSchema = new Schema<IDispute>(
  {
    transactionId: {
      type: Schema.Types.ObjectId,
      ref: 'Transaction',
      required: true,
      index: true,
    },
    complainantId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    respondentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'investigating', 'resolved', 'closed'],
      default: 'open',
      index: true,
    },
    reason: {
      type: String,
      required: true,
    },
    evidence: [{
      type: String,
    }],
    resolutionType: {
      type: String,
      enum: ['refund', 'partial_refund', 'no_refund', 'replacement'],
    },
    resolutionAmount: {
      type: Number,
      min: 0,
    },
    resolutionNotes: {
      type: String,
    },
    resolvedAt: {
      type: Date,
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Dispute || mongoose.model<IDispute>('Dispute', DisputeSchema);
