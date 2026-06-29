import dbConnect from '@/lib/db';
import Payment from '@/lib/models/Payment';
import Transaction from '@/lib/models/Transaction';
import Notification from '@/lib/models/Notification';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const { reference, status, authCode } = body;

    // Find payment by reference
    const payment = await Payment.findOne({ reference });

    if (!payment) {
      return NextResponse.json(
        { message: 'Payment not found' },
        { status: 404 }
      );
    }

    // Update payment status
    payment.status = status === 'successful' ? 'successful' : 'failed';
    if (authCode) {
      payment.paymentDetails = {
        ...payment.paymentDetails,
        authCode,
      };
    }
    await payment.save();

    // Update transaction status
    const transaction = await Transaction.findById(payment.transactionId);
    if (transaction) {
      if (status === 'successful') {
        transaction.status = 'completed';
        
        // Create success notification for both parties
        await Notification.create({
          userId: transaction.buyerId,
          type: 'payment_received',
          title: 'Payment Successful',
          message: `Your payment of ₦${transaction.totalAmount.toLocaleString()} has been processed successfully.`,
          relatedId: transaction._id,
          relatedModel: 'Transaction',
        });

        await Notification.create({
          userId: transaction.farmerId,
          type: 'payment_received',
          title: 'Payment Received',
          message: `Payment of ₦${transaction.totalAmount.toLocaleString()} received for ${transaction.productName}`,
          relatedId: transaction._id,
          relatedModel: 'Transaction',
        });
      } else {
        transaction.status = 'pending';
        
        // Create failure notification
        await Notification.create({
          userId: transaction.buyerId,
          type: 'transaction_created',
          title: 'Payment Failed',
          message: 'Your payment could not be processed. Please try again.',
          relatedId: transaction._id,
          relatedModel: 'Transaction',
        });
      }
      await transaction.save();
    }

    return NextResponse.json({ message: 'Webhook processed successfully' });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
