"use client";

import MarketRow from "./MarketRow";

const MOCK_LIST = [
  { id: "5", title: "Will SpaceX land on Mars by 2026?", yesPrice: 0.35, noPrice: 0.65, change24h: 5.2, volume: 1250000 },
  { id: "6", title: "US Election Winner 2028?", yesPrice: 0.51, noPrice: 0.49, change24h: -2.1, volume: 8500000 },
  { id: "7", title: "Apple announces AR Glasses?", yesPrice: 0.78, noPrice: 0.22, change24h: 12.5, volume: 3200000 },
  { id: "8", title: "TikTok banned in US?", yesPrice: 0.42, noPrice: 0.58, change24h: -1.5, volume: 5400000 },
];

export default function MarketList() {
  return (
    <div className="bg-bg-surface border border-border-color rounded-2xl overflow-hidden">
      <div className="grid grid-cols-12 gap-4 p-4 border-b border-border-color text-sm font-medium text-text-secondary">
        <div className="col-span-6 md:col-span-5">Market</div>
        <div className="col-span-3 md:col-span-2 text-right">YES</div>
        <div className="col-span-3 md:col-span-2 text-right">NO</div>
        <div className="hidden md:block col-span-2 text-right">24h Change</div>
        <div className="hidden md:block col-span-1 text-right">Volume</div>
      </div>
      <div className="divide-y divide-border-color">
        {MOCK_LIST.map((market) => (
          <MarketRow key={market.id} market={market} />
        ))}
      </div>
    </div>
  );
}
