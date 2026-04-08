"use client";

import { Wallet, TrendingUp, Plus } from "lucide-react";

export default function MarketHeader() {
  const balance = 12500.50;
  const dailyPnl = 450.20;

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-bg-surface p-6 rounded-2xl border border-border-color">
      <div className="flex items-center gap-6">
        <div>
          <p className="text-text-secondary text-sm font-medium mb-1">Wallet Balance</p>
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-theme-primary" />
            <span className="text-2xl font-bold">${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
        <div className="h-10 w-px bg-border-color hidden md:block"></div>
        <div>
          <p className="text-text-secondary text-sm font-medium mb-1">Daily PnL</p>
          <div className="flex items-center gap-2 text-trade-up">
            <TrendingUp className="w-5 h-5" />
            <span className="text-lg font-bold">+${dailyPnl.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
      </div>
      <button className="flex items-center gap-2 bg-theme-primary hover:bg-theme-primary/90 text-white px-6 py-2.5 rounded-xl font-semibold transition-colors w-full md:w-auto justify-center">
        <Plus className="w-5 h-5" />
        Add Funds
      </button>
    </div>
  );
}
