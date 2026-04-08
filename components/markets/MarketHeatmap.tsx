"use client";

import { useState } from "react";
import { TrendingUp, TrendingDown, Activity } from "lucide-react";
import { useUIStore } from "@/store/uiStore";
import { AIBadge } from "./AIBadge";

const TABS = ["Hot", "New", "Volume", "Whales", "AI Picks"];

const MOCK_HEATMAP_DATA = [
  { id: "1", title: "Bitcoin hits $100k by June?", yes: 65, no: 35, signal: "BUY", confidence: 72 },
  { id: "2", title: "Ethereum ETF approved?", yes: 82, no: 18, signal: "BUY", confidence: 88 },
  { id: "3", title: "Fed cuts rates in May?", yes: 45, no: 55, signal: "SELL", confidence: 60 },
  { id: "4", title: "OpenAI releases GPT-5?", yes: 90, no: 10, signal: "BUY", confidence: 95 },
];

export default function MarketHeatmap() {
  const [activeTab, setActiveTab] = useState("Hot");
  const { setActiveMarketId } = useUIStore();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 border-b border-border-color pb-2 overflow-x-auto hide-scrollbar">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`text-sm font-semibold pb-2 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab
                ? "border-theme-primary text-text-primary"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MOCK_HEATMAP_DATA.map((market) => (
          <div
            key={market.id}
            onClick={() => setActiveMarketId(market.id)}
            className="bg-bg-surface border border-border-color rounded-2xl p-5 hover:border-theme-primary/50 cursor-pointer transition-all hover:shadow-lg relative"
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-bold text-lg leading-tight line-clamp-2 pr-4">{market.title}</h3>
              <div className="relative">
                <AIBadge marketId={market.id} />
              </div>
            </div>

            <div className="flex items-end justify-between">
              <div className="flex gap-4">
                <div>
                  <p className="text-xs text-text-secondary mb-1">YES</p>
                  <p className="text-xl font-bold text-trade-up">{market.yes}%</p>
                </div>
                <div>
                  <p className="text-xs text-text-secondary mb-1">NO</p>
                  <p className="text-xl font-bold text-trade-down">{market.no}%</p>
                </div>
              </div>
              
              {/* Mini Chart Placeholder */}
              <div className="w-24 h-10 flex items-end gap-1 opacity-50">
                {[40, 60, 45, 70, 65, 80, 75].map((h, i) => (
                  <div key={i} className="w-2 bg-theme-primary rounded-t-sm" style={{ height: `${h}%` }}></div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
