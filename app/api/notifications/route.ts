import dbConnect from '@/lib/db';
import Notification from '@/lib/models/Notification';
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
    const unread = request.nextUrl.searchParams.get('unread') === 'true';

    let query: any = { userId };

    if (unread) {
      query.read = false;
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 });

    const unreadCount = await Notification.countDocuments({
      userId,
      read: false,
    });

    return NextResponse.json({
      notifications,
      unreadCount,
    });
  } catch (error: any) {
    console.error('Fetch notifications error:', error);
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
    const { userId, type, title, message, relatedId, relatedModel } = body;

    const notification = new Notification({
      userId,
      type,
      title,
      message,
      relatedId,
      relatedModel,
      read: false,
    });

    await notification.save();

    return NextResponse.json({ notification }, { status: 201 });
  } catch (error: any) {
    console.error('Create notification error:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const body = await request.json();
    const { notificationIds } = body;

    await Notification.updateMany(
      { _id: { $in: notificationIds } },
      { read: true, readAt: new Date() }
    );

    return NextResponse.json({ message: 'Notifications marked as read' });
  } catch (error: any) {
    console.error('Mark notifications error:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
