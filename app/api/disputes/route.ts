import dbConnect from '@/lib/db';
import Dispute from '@/lib/models/Dispute';
import Transaction from '@/lib/models/Transaction';
import { auth } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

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
      query.respondentId = userId;
    } else if (role === 'buyer') {
      query.complainantId = userId;
    }
    // Admin can see all disputes

    const disputes = await Dispute.find(query)
      .populate('transactionId')
      .populate('complainantId', 'name email')
      .populate('respondentId', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    return NextResponse.json({ disputes });
  } catch (error: any) {
    console.error('Fetch disputes error:', error);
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
    const { transactionId, title, description, reason } = body;

    // Fetch transaction
    const transaction = await Transaction.findById(transactionId);

    if (!transaction) {
      return NextResponse.json({ message: 'Transaction not found' }, { status: 404 });
    }

    const userId = (session.user as any).id;
    const role = (session.user as any).role;

    let complainantId, respondentId;

    if (role === 'buyer' && transaction.buyerId.toString() === userId) {
      complainantId = transaction.buyerId;
      respondentId = transaction.farmerId;
    } else if (role === 'farmer' && transaction.farmerId.toString() === userId) {
      complainantId = transaction.farmerId;
      respondentId = transaction.buyerId;
    } else {
      return NextResponse.json(
        { message: 'You are not involved in this transaction' },
        { status: 403 }
      );
    }

    const dispute = new Dispute({
      transactionId,
      complainantId,
      respondentId,
      title,
      description,
      reason,
      status: 'open',
    });

    await dispute.save();
    await dispute.populate(['transactionId', 'complainantId', 'respondentId']);

    // Update transaction status
    await Transaction.findByIdAndUpdate(transactionId, { status: 'disputed' });

    return NextResponse.json({ dispute }, { status: 201 });
  } catch (error: any) {
    console.error('Create dispute error:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
