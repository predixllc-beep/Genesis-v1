"use client";

import { useTradeStore } from "@/store/useTradeStore";
import { X } from "lucide-react";
import { useState } from "react";

export default function TradeSheet() {
  const { isTradeSheetOpen, selectedMarketId, closeTradeSheet } = useTradeStore();
  const [amount, setAmount] = useState<number | "">("");

  if (!isTradeSheetOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-bg-base w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl border border-border-color overflow-hidden animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-300">
        <div className="p-6 border-b border-border-color flex justify-between items-center">
          <h2 className="text-xl font-bold">Trade Market</h2>
          <button onClick={closeTradeSheet} className="p-2 hover:bg-bg-surface rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <p className="text-sm text-text-secondary mb-2">Amount (USD)</p>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary font-bold">$</span>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : "")}
                className="w-full bg-bg-surface border border-border-color rounded-xl py-3 pl-8 pr-4 font-bold text-lg focus:outline-none focus:border-theme-primary transition-colors"
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button className="bg-trade-up/10 hover:bg-trade-up/20 border border-trade-up/30 text-trade-up font-bold py-4 rounded-xl transition-all active:scale-95">
              Buy YES
            </button>
            <button className="bg-trade-down/10 hover:bg-trade-down/20 border border-trade-down/30 text-trade-down font-bold py-4 rounded-xl transition-all active:scale-95">
              Buy NO
            </button>
          </div>
          
          <button className="w-full py-3 text-theme-primary font-bold hover:bg-theme-primary/10 rounded-xl transition-colors">
            Advanced Trade
          </button>
        </div>
      </div>
    </div>
  );
}
