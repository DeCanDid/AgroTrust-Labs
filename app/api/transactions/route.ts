import dbConnect from '@/lib/db';
import Transaction from '@/lib/models/Transaction';
import { auth } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const userId = (session.user as any).id;
    const role = (session.user as any).role;

    let query: any = {};

    if (role === 'farmer') {
      query.farmerId = userId;
    } else if (role === 'buyer') {
      query.buyerId = userId;
    }
    // Admin can see all transactions

    const transactions = await Transaction.find(query)
      .populate('buyerId', 'name email businessName')
      .populate('farmerId', 'name email businessName')
      .sort({ createdAt: -1 });

    return NextResponse.json({ transactions });
  } catch (error: any) {
    console.error('Fetch transactions error:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (role !== 'buyer') {
      return NextResponse.json({ message: 'Only buyers can create transactions' }, { status: 403 });
    }

    await dbConnect();

    const body = await request.json();
    const {
      farmerId,
      productName,
      productDescription,
      quantity,
      unit,
      pricePerUnit,
      deliveryLocation,
      expectedDeliveryDate,
      terms,
    } = body;

    const totalAmount = quantity * pricePerUnit;
    const transactionId = `TXN-${uuidv4().substring(0, 8).toUpperCase()}`;

    const transaction = new Transaction({
      transactionId,
      buyerId: (session.user as any).id,
      farmerId,
      productName,
      productDescription,
      quantity,
      unit,
      pricePerUnit,
      totalAmount,
      deliveryLocation,
      expectedDeliveryDate,
      terms,
      status: 'pending',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    await transaction.save();
    await transaction.populate(['buyerId', 'farmerId']);

    return NextResponse.json({ transaction }, { status: 201 });
  } catch (error: any) {
    console.error('Create transaction error:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
