import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Product from '@/lib/models/Product';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const farmerId = searchParams.get('farmerId');
    const status = searchParams.get('status') || 'active';

    let query: any = {};

    if (farmerId) {
      query.farmerId = farmerId;
    }

    if (status) {
      query.status = status;
    }

    const products = await Product.find(query).sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        products,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[Products API] Error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to fetch products',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const body = await req.json();
    const { name, description, category, quantity, unit, pricePerUnit } = body;

    const user = session.user as any;

    if (!name || !category || quantity === undefined || !unit || !pricePerUnit) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    const product = new Product({
      name,
      description,
      farmerId: user.id,
      farmerName: user.name,
      category,
      quantity: Number(quantity),
      unit,
      pricePerUnit: Number(pricePerUnit),
      status: 'active',
    });

    await product.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Product listed successfully',
        product,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[Products API] Error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to create product',
      },
      { status: 500 }
    );
  }
}
