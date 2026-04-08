import db from '../db';

export function getPrice(marketId: string): { priceYes: number; priceNo: number } {
  const market = db.prepare('SELECT yes_pool, no_pool FROM markets WHERE id = ?').get(marketId) as any;
  
  if (!market) {
    throw new Error('Market not found');
  }

  const { yes_pool, no_pool } = market;
  
  const priceYes = yes_pool / (yes_pool + no_pool);
  const priceNo = 1 - priceYes;

  return { priceYes, priceNo };
}
