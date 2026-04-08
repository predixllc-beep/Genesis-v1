import { NextResponse } from 'next/server';
import { getCachedSignal } from '@/server/services/tradingviewService';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol');

  if (!symbol) {
    return NextResponse.json({ error: 'Symbol is required' }, { status: 400 });
  }

  const signal = await getCachedSignal(symbol);

  return NextResponse.json({ signal });
}
