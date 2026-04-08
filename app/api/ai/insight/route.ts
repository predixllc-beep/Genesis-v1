import { NextResponse } from 'next/server';
import { getAIInsight } from '@/server/services/ai/aiReasoningService';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const marketId = searchParams.get('marketId');

  if (!marketId) {
    return NextResponse.json({ error: 'marketId is required' }, { status: 400 });
  }

  const insight = await getAIInsight(marketId);

  return NextResponse.json({ insight });
}
