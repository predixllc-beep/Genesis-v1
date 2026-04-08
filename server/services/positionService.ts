import { pricingEngine, MarketPools } from '../engine/pricingEngine';

export interface Position {
  id: string;
  user_id: string;
  market_id: string;
  position: 'YES' | 'NO';
  amount: number;
  entry_price: number;
  status: string;
}

export const positionService = {
  getPnL(position: Position | null | undefined, market: MarketPools | null | undefined): number {
    if (!position || !market) return 0;
    
    if (typeof position.amount !== 'number' || typeof position.entry_price !== 'number') {
      return 0;
    }

    if (isNaN(position.amount) || isNaN(position.entry_price)) {
      return 0;
    }

    const { priceYes, priceNo } = pricingEngine.getPrice(market);
    const currentPrice = position.position === 'YES' ? priceYes : priceNo;
    
    if (isNaN(currentPrice)) return 0;

    const pnl = (currentPrice - position.entry_price) * position.amount;
    
    if (isNaN(pnl)) return 0;
    
    return pnl;
  }
};
