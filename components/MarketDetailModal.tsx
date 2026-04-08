'use client';

import React, { useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppStore } from '@/lib/store';
import { useUIStore } from '@/store/uiStore';
import { X, Users, Sparkles, TrendingUp, Activity, BarChart2 } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip } from 'recharts';
import { AIInsightSection } from '@/components/markets/AIInsightSection';
import { useSocket } from '@/providers/SocketProvider';

const MarketChart = React.memo(({ data }: { data: any[] }) => {
  const chartData = useMemo(() => {
    return data.map(d => ({
      ...d,
      yes: d.price,
    }));
  }, [data]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={chartData}>
        <YAxis domain={[0, 100]} hide />
        <Tooltip 
          contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
          itemStyle={{ color: 'var(--text-primary)' }}
        />
        <Line 
          type="monotone" 
          dataKey="yes" 
          stroke="var(--yes)" 
          strokeWidth={3}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
});
MarketChart.displayName = 'MarketChart';

export default function MarketDetailModal() {
  const { activeMarketId, setActiveMarketId, openTradeSheet } = useUIStore();
  const { markets, updateMarketPrice, updateOrderbook, addTrade } = useAppStore();
  const socketClient = useSocket();

  useEffect(() => {
    if (!activeMarketId) return;
    
    const channel = `market:${activeMarketId}`;
    socketClient.subscribe(channel);
    
    const handlePriceUpdate = (payload: any) => {
      if (payload.marketId === activeMarketId) {
        updateMarketPrice(payload.marketId, payload.yesProb);
      }
    };

    const handleOrderbookUpdate = (payload: any) => {
      if (payload.marketId === activeMarketId) {
        updateOrderbook(payload.marketId, { bids: payload.bids, asks: payload.asks });
      }
    };

    const handleTradeExecuted = (payload: any) => {
      if (payload.marketId === activeMarketId) {
        addTrade(payload.marketId, payload);
      }
    };

    socketClient.on('PRICE_UPDATED', handlePriceUpdate);
    socketClient.on('ORDERBOOK_UPDATED', handleOrderbookUpdate);
    socketClient.on('TRADE_EXECUTED', handleTradeExecuted);

    return () => {
      socketClient.off('PRICE_UPDATED', handlePriceUpdate);
      socketClient.off('ORDERBOOK_UPDATED', handleOrderbookUpdate);
      socketClient.off('TRADE_EXECUTED', handleTradeExecuted);
      socketClient.unsubscribe(channel);
    };
  }, [activeMarketId, socketClient, updateMarketPrice, updateOrderbook, addTrade]);

  const market = useMemo(() => markets.find(m => m.id === activeMarketId), [markets, activeMarketId]);

  if (!market) return null;

  const safeMarket = {
    ...market,
    chartData: market.chartData || [],
    creator: market.creator || null
  };

  const chart = safeMarket.chartData || [];
  const yesProb = safeMarket.yesProb || 0;
  const noProb = 100 - yesProb;
  const volume = safeMarket.volume || 0;

  return (
    <AnimatePresence>
      {activeMarketId && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="fixed inset-0 z-[150] bg-bg-base/98 backdrop-blur-sm overflow-y-auto"
        >
          <div className="max-w-2xl mx-auto min-h-full flex flex-col pb-24">
            {/* Header */}
            <div className="sticky top-0 z-10 flex justify-between items-center p-4 bg-bg-base/80 backdrop-blur-md border-b border-border-color">
              <div className="flex items-center gap-3">
                <img 
                  src={`https://i.pravatar.cc/150?u=${safeMarket.id}`} 
                  alt="Creator" 
                  className="w-8 h-8 rounded-full border border-border-color" 
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-text-primary">{safeMarket.creator?.name || 'Satoshi_N'}</span>
                  <span className="text-[10px] text-text-secondary uppercase tracking-wider">Creator</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-4 py-1.5 rounded-full bg-text-primary/10 text-text-primary text-sm font-bold hover:bg-text-primary/20 transition-colors">
                  Follow
                </button>
                <button onClick={() => setActiveMarketId(null)} className="w-8 h-8 rounded-full bg-border-color/50 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 flex flex-col gap-6">
              {/* Question */}
              <h1 className="text-2xl sm:text-3xl font-bold text-text-primary leading-tight tracking-tight">
                {safeMarket.question || ""}
              </h1>

              {/* Chart */}
              <div className="h-64 w-full relative bg-bg-surface rounded-2xl border border-border-color p-4">
                <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
                  <div className="text-3xl font-bold text-yes">{yesProb.toFixed(0)}%</div>
                  <div className="text-sm font-bold text-text-secondary">YES</div>
                </div>
                <div className="mt-8 h-full">
                  {chart.length > 0 && (
                    <MarketChart data={chart} />
                  )}
                </div>
              </div>

              {/* AI Insight Section */}
              <AIInsightSection marketId={safeMarket.id} />

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-border-color bg-bg-surface p-4 flex flex-col gap-1">
                  <span className="text-text-secondary text-sm font-medium">Volume</span>
                  <span className="text-text-primary font-bold text-lg">${volume.toLocaleString()}</span>
                </div>
                <div className="rounded-2xl border border-border-color bg-bg-surface p-4 flex flex-col gap-1">
                  <span className="text-text-secondary text-sm font-medium">Liquidity</span>
                  <span className="text-text-primary font-bold text-lg">${(volume * 0.4).toLocaleString()}</span>
                </div>
              </div>

              {/* Order Book & History */}
              <div className="rounded-2xl border border-border-color bg-bg-surface p-4 flex flex-col gap-4">
                <h3 className="font-bold text-text-primary flex items-center gap-2">
                  <BarChart2 className="w-4 h-4" /> Order Book
                </h3>
                <div className="flex justify-between text-sm">
                  <div className="flex flex-col gap-2 w-[48%]">
                    <div className="flex justify-between text-text-secondary text-xs"><span>Price</span><span>Size</span></div>
                    {safeMarket.orderbook?.bids.length ? (
                      safeMarket.orderbook.bids.slice(0, 3).map((bid, i) => (
                        <div key={i} className="flex justify-between text-yes"><span>{bid.price}¢</span><span>${bid.amount.toLocaleString()}</span></div>
                      ))
                    ) : (
                      <>
                        <div className="flex justify-between text-yes"><span>{yesProb}¢</span><span>$1,240</span></div>
                        <div className="flex justify-between text-yes/80"><span>{Math.max(1, yesProb - 1)}¢</span><span>$850</span></div>
                        <div className="flex justify-between text-yes/60"><span>{Math.max(1, yesProb - 2)}¢</span><span>$3,100</span></div>
                      </>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 w-[48%]">
                    <div className="flex justify-between text-text-secondary text-xs"><span>Price</span><span>Size</span></div>
                    {safeMarket.orderbook?.asks.length ? (
                      safeMarket.orderbook.asks.slice(0, 3).map((ask, i) => (
                        <div key={i} className="flex justify-between text-no"><span>{ask.price}¢</span><span>${ask.amount.toLocaleString()}</span></div>
                      ))
                    ) : (
                      <>
                        <div className="flex justify-between text-no"><span>{noProb}¢</span><span>$920</span></div>
                        <div className="flex justify-between text-no/80"><span>{Math.max(1, noProb - 1)}¢</span><span>$1,400</span></div>
                        <div className="flex justify-between text-no/60"><span>{Math.max(1, noProb - 2)}¢</span><span>$2,200</span></div>
                      </>
                    )}
                  </div>
                </div>

                {safeMarket.recentTrades && safeMarket.recentTrades.length > 0 && (
                  <>
                    <div className="h-px w-full bg-border-color my-2" />
                    <h3 className="font-bold text-text-primary flex items-center gap-2">
                      <Activity className="w-4 h-4" /> Recent Trades
                    </h3>
                    <div className="flex flex-col gap-2 text-sm">
                      <div className="flex justify-between text-text-secondary text-xs">
                        <span>Time</span>
                        <span>Type</span>
                        <span>Amount</span>
                        <span>Price</span>
                      </div>
                      {safeMarket.recentTrades.slice(0, 5).map((trade, i) => (
                        <div key={i} className="flex justify-between">
                          <span className="text-text-secondary">
                            {new Date(trade.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                          <span className={trade.type === 'YES' ? 'text-yes font-bold' : 'text-no font-bold'}>
                            {trade.type}
                          </span>
                          <span className="text-text-primary">${trade.amount.toLocaleString()}</span>
                          <span className="text-text-primary">{trade.price.toFixed(0)}¢</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Fixed Trading Bar */}
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-bg-base/90 backdrop-blur-md border-t border-border-color z-20">
            <div className="max-w-2xl mx-auto flex gap-3">
              <button 
                onClick={() => openTradeSheet(safeMarket.id, 'YES')}
                className="flex-1 h-14 rounded-xl bg-yes text-white font-bold text-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              >
                Buy YES {yesProb.toFixed(0)}¢
              </button>
              <button 
                onClick={() => openTradeSheet(safeMarket.id, 'NO')}
                className="flex-1 h-14 rounded-xl bg-no text-white font-bold text-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              >
                Buy NO {noProb.toFixed(0)}¢
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
