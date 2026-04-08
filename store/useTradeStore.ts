import { create } from 'zustand';

interface TradeState {
  trades: any[];
  addTrade: (trade: any) => void;
  isTradeSheetOpen: boolean;
  selectedMarketId: string | null;
  openTradeSheet: (marketId: string) => void;
  closeTradeSheet: () => void;
}

export const useTradeStore = create<TradeState>((set) => ({
  trades: [],
  addTrade: (trade) => set((state) => ({ trades: [...state.trades, trade] })),
  isTradeSheetOpen: false,
  selectedMarketId: null,
  openTradeSheet: (marketId) => set({ isTradeSheetOpen: true, selectedMarketId: marketId }),
  closeTradeSheet: () => set({ isTradeSheetOpen: false, selectedMarketId: null }),
}));
