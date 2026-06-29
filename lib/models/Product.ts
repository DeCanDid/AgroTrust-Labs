import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  description?: string;
  farmerId: string;
  farmerName: string;
  category: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  totalPrice: number;
  imageUrl?: string;
  imageBuffer?: Buffer;
  status: 'active' | 'sold' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    farmerId: {
      type: String,
      required: [true, 'Farmer ID is required'],
      index: true,
    },
    farmerName: {
      type: String,
      required: [true, 'Farmer name is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Vegetables', 'Fruits', 'Grains', 'Livestock', 'Dairy', 'Herbs', 'Seeds', 'Other'],
      default: 'Other',
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      enum: ['kg', 'tonnes', 'bags', 'crates', 'pieces', 'liters', 'bundles'],
      default: 'kg',
    },
    pricePerUnit: {
      type: Number,
      required: [true, 'Price per unit is required'],
      min: [0, 'Price cannot be negative'],
    },
    totalPrice: {
      type: Number,
      required: true,
    },
    imageUrl: {
      type: String,
      default: null,
    },
    imageBuffer: {
      type: Buffer,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'sold', 'inactive'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to calculate total price
ProductSchema.pre('save', function (next) {
  this.totalPrice = this.quantity * this.pricePerUnit;
  next();
});

export default mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
