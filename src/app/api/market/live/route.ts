import { NextResponse } from 'next/server';
import { marketService } from '@/lib/market/market-service';

export const dynamic = 'force-dynamic';
export const revalidate = 30;

export async function GET() {
  try {
    const data = await marketService.getMarketData();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=59',
      },
    });
  } catch (error) {
    console.error('[MARKET_API_ERROR]', error);
    return NextResponse.json(
      { error: 'Failed to fetch market data' },
      { status: 500 }
    );
  }
}
