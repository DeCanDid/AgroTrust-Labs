import dbConnect from '@/lib/db';
import Payment from '@/lib/models/Payment';
import { auth } from '@/lib/auth';
import { processInterswitch } from '@/lib/payment-processor';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const body = await request.json();
    const { paymentId, cardNumber, expiryDate, cvv } = body;

    // Find payment
    const payment = await Payment.findById(paymentId).populate('transactionId');

    if (!payment) {
      return NextResponse.json({ message: 'Payment not found' }, { status: 404 });
    }

    if (payment.status !== 'pending') {
      return NextResponse.json(
        { message: 'Payment is not in pending status' },
        { status: 400 }
      );
    }

    // Process payment through mock Interswitch
    const result = await processInterswitch({
      reference: payment.reference,
      amount: payment.amount,
      buyerEmail: (session.user as any).email,
      description: payment.description || '',
    });

    // Simulate webhook callback
    const webhookResponse = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/payments/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reference: payment.reference,
        status: result.success ? 'successful' : 'failed',
        authCode: result.authCode,
        message: result.message,
      }),
    });

    if (!webhookResponse.ok) {
      console.error('Webhook call failed');
    }

    return NextResponse.json({
      success: result.success,
      reference: payment.reference,
      message: result.message,
      authCode: result.authCode,
    });
  } catch (error: any) {
    console.error('Payment initialization error:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
