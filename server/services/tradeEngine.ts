import db from '../db';
import { eventBus } from './eventBus';
import { getPrice } from './pricingEngine';

export function executeTrade(userId: string, marketId: string, type: 'YES' | 'NO', amount: number) {
  if (amount <= 0) {
    throw new Error('Amount must be greater than 0');
  }

  const MAX_TRADE_SIZE = 10000;
  if (amount > MAX_TRADE_SIZE) {
    throw new Error('Trade size exceeds maximum allowed');
  }

  const MIN_LIQUIDITY = 1000;

  // Hybrid preparation
  const orderbookHasMatch = false; // Placeholder for Phase 2
  if (orderbookHasMatch) {
    // execute orderbook trade
    throw new Error('Orderbook matching not implemented yet');
  }

  const transaction = db.transaction(() => {
    // 2. Fetch market
    const market = db.prepare('SELECT * FROM markets WHERE id = ?').get(marketId) as any;
    if (!market) {
      throw new Error('Market not found');
    }
    if (market.status !== 'OPEN') {
      throw new Error('Market is not open');
    }

    // 3. Fetch active wallet
    const wallet = db.prepare('SELECT * FROM wallets WHERE user_id = ?').get(userId) as any;
    if (!wallet) {
      throw new Error('Wallet not found');
    }

    // 4. Check balance
    if (wallet.balance < amount) {
      throw new Error('Insufficient balance');
    }

    // 5. Calculate price BEFORE trade
    const { priceYes, priceNo } = getPrice(marketId);
    const entryPrice = type === 'YES' ? priceYes : priceNo;

    // 6. Apply slippage & 7. Update pools
    let newYesPool = market.yes_pool;
    let newNoPool = market.no_pool;

    if (type === 'YES') {
      newYesPool += amount;
      newNoPool -= amount * 0.9;
    } else {
      newNoPool += amount;
      newYesPool -= amount * 0.9;
    }

    // 8. Prevent pools < minimum
    if (newYesPool < MIN_LIQUIDITY || newNoPool < MIN_LIQUIDITY) {
      throw new Error('Trade would reduce liquidity below minimum');
    }

    // Update market pools
    db.prepare('UPDATE markets SET yes_pool = ?, no_pool = ?, total_volume = total_volume + ? WHERE id = ?')
      .run(newYesPool, newNoPool, amount, marketId);

    // 9. Deduct wallet balance
    db.prepare('UPDATE wallets SET balance = balance - ? WHERE user_id = ?')
      .run(amount, userId);

    // 10. Store trade
    const tradeId = crypto.randomUUID();
    db.prepare(`
      INSERT INTO trades (id, user_id, market_id, type, amount, price)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(tradeId, userId, marketId, type, amount, entryPrice);

    // 11. Create/update position
    const existingPosition = db.prepare('SELECT * FROM positions WHERE user_id = ? AND market_id = ? AND type = ?')
      .get(userId, marketId, type) as any;

    if (existingPosition) {
      const newAmount = existingPosition.amount + amount;
      const newAvgPrice = ((existingPosition.entry_price * existingPosition.amount) + (entryPrice * amount)) / newAmount;
      
      db.prepare('UPDATE positions SET amount = ?, entry_price = ? WHERE id = ?')
        .run(newAmount, newAvgPrice, existingPosition.id);
    } else {
      const positionId = crypto.randomUUID();
      db.prepare(`
        INSERT INTO positions (id, user_id, market_id, type, amount, entry_price, current_price)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(positionId, userId, marketId, type, amount, entryPrice, entryPrice);
    }

    return {
      tradeId,
      entryPrice,
      newYesPool,
      newNoPool
    };
  });

  const result = transaction();

  // 13. Emit event
  eventBus.emit('trade_executed', {
    tradeId: result.tradeId,
    userId,
    marketId,
    type,
    amount,
    price: result.entryPrice
  });

  eventBus.emit('price_updated', {
    marketId,
    yesPool: result.newYesPool,
    noPool: result.newNoPool
  });

  return result;
}
