import db from '../db';
import { pricingEngine } from './pricingEngine';
import { eventBus } from '../events/eventBus';
import { EventType } from '../events/eventTypes';

export const tradeEngine = {
  executeTrade(userId: string, marketId: string, side: 'YES' | 'NO', amount: number) {
    if (!userId || !marketId || !side || typeof amount !== 'number') {
      throw new Error('Invalid input');
    }

    if (amount <= 0 || isNaN(amount)) {
      throw new Error('Amount must be greater than 0');
    }

    if (side !== 'YES' && side !== 'NO') {
      throw new Error('Side must be YES or NO');
    }

    // Use a transaction
    const execute = db.transaction(() => {
      // 2. FETCH MARKET
      const market = db.prepare('SELECT * FROM markets WHERE id = ?').get(marketId) as any;
      if (!market) {
        throw new Error('Market not found');
      }
      if (market.status !== 'OPEN') {
        throw new Error('Market is not open');
      }

      // 3. FETCH ACTIVE WALLET
      const wallet = db.prepare('SELECT * FROM wallets WHERE user_id = ?').get(userId) as any;
      if (!wallet) {
        throw new Error('Wallet not found');
      }
      if (wallet.balance < amount) {
        throw new Error('Insufficient balance');
      }

      // 4. GET CURRENT PRICE (BEFORE TRADE)
      const { priceYes, priceNo } = pricingEngine.getPrice(market);
      const priceBeforeTrade = side === 'YES' ? priceYes : priceNo;

      // HYBRID PREP:
      // IF orderbook has liquidity:
      //   (skip for now)
      // ELSE:
      //   use AMM

      // 5. CALCULATE SLIPPAGE
      const totalPool = market.yes_pool + market.no_pool;
      let impact = amount / totalPool;
      if (impact > 0.1) impact = 0.1; // clamp impact (max 10%)

      // 6. UPDATE POOLS
      let newYesPool = market.yes_pool;
      let newNoPool = market.no_pool;

      if (side === 'YES') {
        newYesPool += amount;
        newNoPool -= amount * 0.9;
      } else {
        newNoPool += amount;
        newYesPool -= amount * 0.9;
      }

      // 7. SAFETY CHECKS
      if (newYesPool < 1000 || newNoPool < 1000) {
        throw new Error('Trade rejected: Pool liquidity too low');
      }
      if (isNaN(newYesPool) || isNaN(newNoPool)) {
        throw new Error('Trade rejected: Invalid pool state');
      }

      // 8. UPDATE WALLET
      const updateWallet = db.prepare('UPDATE wallets SET balance = balance - ? WHERE id = ? AND balance >= ?').run(amount, wallet.id, amount);
      if (updateWallet.changes === 0) {
        throw new Error('Trade failed: Wallet update failed');
      }

      // 9. STORE TRADE
      const tradeId = crypto.randomUUID();
      db.prepare('INSERT INTO trades (id, user_id, market_id, side, amount, price) VALUES (?, ?, ?, ?, ?, ?)').run(
        tradeId, userId, marketId, side, amount, priceBeforeTrade
      );

      // 10. POSITION LOGIC
      const existingPosition = db.prepare('SELECT * FROM positions WHERE user_id = ? AND market_id = ? AND position = ?').get(userId, marketId, side) as any;
      
      let newPositionAmount = amount;
      let newEntryPrice = priceBeforeTrade;

      if (existingPosition) {
        newPositionAmount = existingPosition.amount + amount;
        newEntryPrice = ((existingPosition.entry_price * existingPosition.amount) + (priceBeforeTrade * amount)) / newPositionAmount;
        
        db.prepare('UPDATE positions SET amount = ?, entry_price = ? WHERE id = ?').run(
          newPositionAmount, newEntryPrice, existingPosition.id
        );
      } else {
        const positionId = crypto.randomUUID();
        db.prepare('INSERT INTO positions (id, user_id, market_id, position, amount, entry_price) VALUES (?, ?, ?, ?, ?, ?)').run(
          positionId, userId, marketId, side, amount, priceBeforeTrade
        );
      }

      // 11. UPDATE MARKET
      db.prepare('UPDATE markets SET yes_pool = ?, no_pool = ?, total_volume = total_volume + ? WHERE id = ?').run(
        newYesPool, newNoPool, amount, marketId
      );

      return {
        tradeId,
        priceBeforeTrade,
        newBalance: wallet.balance - amount,
        positionAmount: newPositionAmount,
        entryPrice: newEntryPrice,
        newYesPool,
        newNoPool
      };
    });

    const result = execute();

    // 12. EMIT EVENT
    eventBus.emit(EventType.TRADE_EXECUTED, {
      tradeId: result.tradeId,
      userId,
      marketId,
      type: side,
      amount,
      price: result.priceBeforeTrade,
      timestamp: Date.now()
    });

    const newYesProb = Math.round((result.newYesPool / (result.newYesPool + result.newNoPool)) * 100);
    const newNoProb = 100 - newYesProb;

    eventBus.emit(EventType.PRICE_UPDATED, {
      marketId,
      yesProb: newYesProb,
      noProb: newNoProb,
      timestamp: Date.now()
    });

    return result;
  }
};
