export interface MarketPools {
  yes_pool: number;
  no_pool: number;
}

export const pricingEngine = {
  getPrice(market: MarketPools | null | undefined): { priceYes: number; priceNo: number } {
    if (!market || typeof market.yes_pool !== 'number' || typeof market.no_pool !== 'number') {
      return { priceYes: 0.5, priceNo: 0.5 };
    }

    const { yes_pool, no_pool } = market;

    if (yes_pool <= 0 || no_pool <= 0 || isNaN(yes_pool) || isNaN(no_pool)) {
      return { priceYes: 0.5, priceNo: 0.5 };
    }

    const total = yes_pool + no_pool;
    if (total === 0) {
      return { priceYes: 0.5, priceNo: 0.5 };
    }

    const priceYes = yes_pool / total;
    const priceNo = 1 - priceYes;

    return { priceYes, priceNo };
  }
};
