import { NextResponse } from 'next/server';
import { tradeEngine } from '@/server/engine/tradeEngine';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, marketId, side, amount } = body;

    if (!userId || !marketId || !side || amount === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (side !== 'YES' && side !== 'NO') {
      return NextResponse.json({ error: 'Invalid trade side' }, { status: 400 });
    }

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    const tradeResult = tradeEngine.executeTrade(userId, marketId, side, numAmount);

    return NextResponse.json({
      success: true,
      newPrice: {
        priceYes: tradeResult.newYesPool / (tradeResult.newYesPool + tradeResult.newNoPool),
        priceNo: tradeResult.newNoPool / (tradeResult.newYesPool + tradeResult.newNoPool)
      },
      balance: tradeResult.newBalance,
      position: {
        amount: tradeResult.positionAmount,
        entryPrice: tradeResult.entryPrice
      }
    });
  } catch (error: any) {
    console.error('Trade execution failed:', error);
    return NextResponse.json({ error: error.message || 'Trade execution failed' }, { status: 500 });
  }
}
