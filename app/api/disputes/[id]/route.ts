import dbConnect from '@/lib/db';
import Dispute from '@/lib/models/Dispute';
import { auth } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;
    const dispute = await Dispute.findById(id)
      .populate('transactionId')
      .populate('complainantId', 'name email')
      .populate('respondentId', 'name email')
      .populate('assignedTo', 'name email');

    if (!dispute) {
      return NextResponse.json({ message: 'Dispute not found' }, { status: 404 });
    }

    return NextResponse.json({ dispute });
  } catch (error: any) {
    console.error('Fetch dispute error:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const role = (session?.user as any)?.role;

    if (role !== 'admin') {
      return NextResponse.json({ message: 'Only admins can resolve disputes' }, { status: 403 });
    }

    await dbConnect();

    const { id } = await params;
    const body = await request.json();
    const { status, resolutionType, resolutionAmount, resolutionNotes } = body;

    const dispute = await Dispute.findByIdAndUpdate(
      id,
      {
        status,
        resolutionType,
        resolutionAmount,
        resolutionNotes,
        resolvedAt: status === 'resolved' ? new Date() : undefined,
        assignedTo: (session?.user as any).id,
      },
      { new: true }
    )
      .populate('transactionId')
      .populate('complainantId', 'name email')
      .populate('respondentId', 'name email');

    if (!dispute) {
      return NextResponse.json({ message: 'Dispute not found' }, { status: 404 });
    }

    return NextResponse.json({ dispute });
  } catch (error: any) {
    console.error('Update dispute error:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
