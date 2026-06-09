import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';
import { formatProductUnitResponse } from '@/lib/pricing';
import { toNumber } from '@/lib/currency';

// Force dynamic rendering for this API route
export const dynamic = 'force-dynamic';

function serializeProductForAmazingDeals(product: any) {
  if (!product) return null;
  return {
    ...product,
    basePrice: toNumber(product.basePrice),
    oldPrice: product.oldPrice ? toNumber(product.oldPrice) : null,
    units: product.units.map((u: any) => ({
      ...u,
      price: toNumber(u.price),
      oldPrice: u.oldPrice ? toNumber(u.oldPrice) : null,
    })),
  };
}

export async function GET(req: NextRequest) {
  try {
    // Fetch amazing deals products with correct schema relations
    let amazingDeals = [];
    try {
        amazingDeals = await prisma.product.findMany({
            where: {
                isAmazing: true,
                status: 'ACTIVE',
            },
            include: {
                images: true,
                baseUnit: true,
                units: {
                    where: {
                        isActive: true,
                    },
                },
                discounts: {
                    where: {
                        isActive: true,
                        startDate: { lte: new Date() },
                        endDate: { gte: new Date() },
                    },
                    orderBy: { value: 'desc' },
                    take: 1,
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    } catch (dbError) {
        console.error('Database unreachable in amazing-deals API:', dbError);
        // Return empty array on database failure
        return NextResponse.json({
            success: true,
            data: [],
            count: 0,
            message: 'Database unavailable, showing empty deals.'
        });
    }

    // Transform products to include formatted units
    const serializedDeals = amazingDeals.map(serializeProductForAmazingDeals).filter(Boolean);

    const amazingDealsWithUnits = serializedDeals.map(product => ({
      ...product,
      units: product.units.map((unit: any) => formatProductUnitResponse(unit)),
    }));

    return NextResponse.json({
      success: true,
      data: amazingDealsWithUnits,
      count: amazingDealsWithUnits.length,
    });
  } catch (error) {
    console.error('Amazing Deals API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    // Get user info via unified access helper
    const { checkAccess } = await import('@/lib/checkAccess');
    const allowed = await checkAccess(req, ['SUPERADMIN', 'ADMIN', 'EDITOR']);
    if (!allowed) {
      return NextResponse.json(
        { error: 'Unauthorized: Insufficient permissions' },
        { status: 403 }
      );
    }

    const { productId, isAmazing } = await req.json();

    if (!productId || typeof isAmazing !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      );
    }

    // Update the product's amazing deals status
    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: { isAmazing },
      include: {
        images: true,
        baseUnit: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedProduct,
      message: `Product ${isAmazing ? 'marked as' : 'removed from'} amazing deals`,
    });
  } catch (error) {
    console.error('Amazing Deals PATCH error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
