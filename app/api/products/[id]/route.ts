import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Product from '@/lib/models/Product';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect();

    const product = await Product.findById(params.id);

    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        product,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[Product Detail API] Error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to fetch product',
      },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const product = await Product.findById(params.id);

    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }

    const user = session.user as any;

    if (product.farmerId !== user.id) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized to update this product' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { name, description, category, quantity, unit, pricePerUnit, status } = body;

    if (name) product.name = name;
    if (description !== undefined) product.description = description;
    if (category) product.category = category;
    if (quantity !== undefined) product.quantity = quantity;
    if (unit) product.unit = unit;
    if (pricePerUnit !== undefined) product.pricePerUnit = pricePerUnit;
    if (status) product.status = status;

    await product.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Product updated successfully',
        product,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[Product Detail API] Error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to update product',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const product = await Product.findById(params.id);

    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }

    const user = session.user as any;

    if (product.farmerId !== user.id) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized to delete this product' },
        { status: 403 }
      );
    }

    await Product.deleteOne({ _id: params.id });

    return NextResponse.json(
      {
        success: true,
        message: 'Product deleted successfully',
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[Product Detail API] Error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to delete product',
      },
      { status: 500 }
    );
  }
}
