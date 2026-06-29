import dbConnect from '@/lib/db';
import Payment from '@/lib/models/Payment';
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

    const payments = await Payment.find(query)
      .populate('transactionId')
      .sort({ createdAt: -1 });

    return NextResponse.json({ payments });
  } catch (error: any) {
    console.error('Fetch payments error:', error);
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

    await dbConnect();

    const body = await request.json();
    const { transactionId, paymentMethod } = body;

    // Fetch transaction
    const transaction = await Transaction.findById(transactionId);

    if (!transaction) {
      return NextResponse.json({ message: 'Transaction not found' }, { status: 404 });
    }

    if (transaction.status !== 'pending') {
      return NextResponse.json(
        { message: 'Transaction is not in pending status' },
        { status: 400 }
      );
    }

    const reference = `PAY-${uuidv4().substring(0, 8).toUpperCase()}`;

    const payment = new Payment({
      transactionId,
      amount: transaction.totalAmount,
      status: 'pending',
      gateway: 'interswitch',
      reference,
      description: `Payment for ${transaction.productName}`,
      buyerId: transaction.buyerId,
      farmerId: transaction.farmerId,
    });

    await payment.save();

    // Update transaction status
    await Transaction.findByIdAndUpdate(transactionId, {
      status: 'payment_initiated',
      paymentReference: reference,
    });

    return NextResponse.json({ payment }, { status: 201 });
  } catch (error: any) {
    console.error('Create payment error:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
