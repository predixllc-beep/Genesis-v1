"use client";

import { useUIStore } from "@/store/uiStore";

type MarketRowProps = {
  market: {
    id: string;
    title: string;
    yesPrice: number;
    noPrice: number;
    change24h: number;
    volume: number;
  };
};

export default function MarketRow({ market }: MarketRowProps) {
  const { setActiveMarketId, openTradeSheet } = useUIStore();

  return (
    <div 
      onClick={() => setActiveMarketId(market.id)}
      className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-bg-base cursor-pointer transition-colors"
    >
      <div className="col-span-6 md:col-span-5 font-medium text-text-primary line-clamp-2">
        {market.title}
      </div>
      <div className="col-span-3 md:col-span-2 text-right">
        <button 
          onClick={(e) => { e.stopPropagation(); openTradeSheet(market.id, 'YES'); }}
          className="w-full bg-trade-up/10 text-trade-up font-bold py-1.5 rounded-lg hover:bg-trade-up/20 transition-colors"
        >
          {(market.yesPrice * 100).toFixed(0)}¢
        </button>
      </div>
      <div className="col-span-3 md:col-span-2 text-right">
        <button 
          onClick={(e) => { e.stopPropagation(); openTradeSheet(market.id, 'NO'); }}
          className="w-full bg-trade-down/10 text-trade-down font-bold py-1.5 rounded-lg hover:bg-trade-down/20 transition-colors"
        >
          {(market.noPrice * 100).toFixed(0)}¢
        </button>
      </div>
      <div className={`hidden md:block col-span-2 text-right font-medium ${market.change24h >= 0 ? "text-trade-up" : "text-trade-down"}`}>
        {market.change24h >= 0 ? "+" : ""}{market.change24h}%
      </div>
      <div className="hidden md:block col-span-1 text-right text-text-secondary text-sm">
        ${(market.volume / 1000000).toFixed(1)}M
      </div>
    </div>
  );
}
