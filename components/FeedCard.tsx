'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Market, useAppStore } from '@/lib/store';
import { useUIStore } from '@/store/uiStore';
import { motion, AnimatePresence } from 'motion/react';
import { useSocket } from '@/providers/SocketProvider';
import { TrendingUp, Users, Copy } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

// --- Mini Chart Component ---
const MiniPredictionChart = React.memo(({ data, currentPrice, color = '#10b981' }: { data?: any[], currentPrice: number, color?: string }) => {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return [
        { time: 'Mon', price: 48.2 },
        { time: 'Tue', price: 51.5 },
        { time: 'Wed', price: 49.8 },
        { time: 'Thu', price: 53.1 },
        { time: 'Fri', price: 52.7 },
        { time: 'Sat', price: 54.3 },
        { time: 'Sun', price: currentPrice },
      ];
    }
    return data.map((d, i) => ({ time: String(i), price: d.price || 50 }));
  }, [data, currentPrice]);

  return (
    <div className="relative w-full h-full bg-text-primary/5 rounded-xl overflow-hidden border border-border-color/50">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 5, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="2 2" stroke="var(--text-secondary)" opacity={0.2} />
          <XAxis dataKey="time" hide={true} />
          <YAxis domain={['dataMin - 2', 'dataMax + 2']} hide={true} />
          <Tooltip
            contentStyle={{ backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '12px' }}
            itemStyle={{ color: 'var(--text-primary)' }}
            labelStyle={{ display: 'none' }}
            formatter={(value: any) => [`${Number(value).toFixed(1)}¢`, 'Price']}
          />
          <defs>
            <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.35} />
              <stop offset="95%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <Area
            type="natural"
            dataKey="price"
            stroke={color}
            strokeWidth={2.5}
            fill="url(#priceGradient)"
            dot={false}
            activeDot={{ r: 4, fill: '#fff', stroke: color, strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="absolute top-2 right-3 bg-bg-base px-2 py-0.5 rounded-md text-xs font-semibold border border-border-color shadow-sm text-text-primary">
        {currentPrice.toFixed(0)}¢
      </div>
      <div className="absolute bottom-2 right-3 text-[10px] text-yes font-mono font-bold">
        +4.1%
      </div>
    </div>
  );
});
MiniPredictionChart.displayName = 'MiniPredictionChart';

// --- Main FeedCard Component ---
export default function FeedCard({ market }: { market: Market }) {
  const safeMarket = {
    ...market,
    chartData: market.chartData || [],
    creator: market.creator || { name: 'Satoshi_N', avatar: `https://i.pravatar.cc/150?u=${market.id}` }
  };

  const { setActiveMarketId, openTradeSheet } = useUIStore();
  const { updateMarketPrice, addTrade } = useAppStore();
  const socketClient = useSocket();
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const prevPriceRef = React.useRef(safeMarket.yesProb || 0);
  
  useEffect(() => {
    const channel = `market:${safeMarket.id}`;
    socketClient.subscribe(channel);
    
    const handlePriceUpdate = (payload: any) => {
      if (payload.marketId === safeMarket.id) {
        updateMarketPrice(payload.marketId, payload.yesProb);
      }
    };

    const handleTradeExecuted = (payload: any) => {
      if (payload.marketId === safeMarket.id) {
        addTrade(payload.marketId, payload);
      }
    };

    socketClient.on('PRICE_UPDATED', handlePriceUpdate);
    socketClient.on('TRADE_EXECUTED', handleTradeExecuted);

    return () => {
      socketClient.off('PRICE_UPDATED', handlePriceUpdate);
      socketClient.off('TRADE_EXECUTED', handleTradeExecuted);
      socketClient.unsubscribe(channel);
    };
  }, [safeMarket.id, socketClient, updateMarketPrice, addTrade]);

  useEffect(() => {
    const prevPrice = prevPriceRef.current;
    const currentPrice = safeMarket.yesProb || 0;
    if (currentPrice > prevPrice) {
      setTimeout(() => setFlash('up'), 0);
      const timer = setTimeout(() => setFlash(null), 600);
      prevPriceRef.current = currentPrice;
      return () => clearTimeout(timer);
    } else if (currentPrice < prevPrice) {
      setTimeout(() => setFlash('down'), 0);
      const timer = setTimeout(() => setFlash(null), 600);
      prevPriceRef.current = currentPrice;
      return () => clearTimeout(timer);
    }
  }, [safeMarket.yesProb]);

  const yesProb = safeMarket.yesProb || 0;
  const noProb = 100 - yesProb;
  const isBullish = yesProb >= 50;
  const chartColor = isBullish ? 'var(--yes)' : 'var(--no)';

  return (
    <div className="w-full h-full flex justify-center bg-bg-base">
      <div 
        className="w-full max-w-md h-full relative cursor-pointer flex flex-col justify-between pt-24 pb-28 px-5"
        onClick={() => setActiveMarketId(safeMarket.id)}
      >
        {/* Price Flash Overlay */}
        <AnimatePresence>
          {flash && (
            <motion.div
              initial={{ opacity: 0.15 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 pointer-events-none z-30"
              style={{ backgroundColor: flash === 'up' ? 'var(--yes)' : 'var(--no)' }}
            />
          )}
        </AnimatePresence>

        {/* Top Section: Question & Meta */}
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold bg-text-primary/5 text-text-secondary uppercase tracking-wider">
                CRYPTO
              </span>
              <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold bg-red-500/10 text-red-500 border border-red-500/20 uppercase tracking-wider gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"/> LIVE
              </span>
              {safeMarket.whaleActivity && (
                <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-600 dark:text-amber-500 uppercase tracking-wider">
                  Whale
                </span>
              )}
            </div>
            
            <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold bg-accent/10 text-accent border border-accent/20">
              <Users className="w-3 h-3 mr-1" />
              {safeMarket.copyCount || 1240}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold leading-tight text-text-primary tracking-tight">
            {safeMarket.question}
          </h2>

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-3">
              <img 
                src={safeMarket.creator?.avatar || `https://i.pravatar.cc/150?u=${safeMarket.id}`} 
                alt="Creator" 
                className="h-10 w-10 rounded-full object-cover border-2 border-bg-surface shadow-sm"
                referrerPolicy="no-referrer"
              />
              <div>
                <p className="font-semibold text-sm text-text-primary flex items-center gap-1">
                  {safeMarket.creator?.name || 'Satoshi_N'}
                  <span className="text-blue-500 text-xs">✓</span>
                </p>
                <p className="text-xs text-text-secondary font-medium">Creator</p>
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-center justify-end gap-1 text-yes font-bold text-sm">
                <TrendingUp className="w-4 h-4" />
                Edge 9.2
              </div>
              <p className="text-xs text-text-secondary font-medium mt-0.5">Closes in 45d</p>
            </div>
          </div>
        </div>

        {/* Middle Section: Chart & Stats */}
        <div className="flex flex-col justify-center flex-1 py-6">
          <div className="w-full bg-bg-surface/50 rounded-2xl p-4 border border-border-color/50 backdrop-blur-sm">
            <div className="flex justify-between items-end mb-4">
              <div>
                <div className="text-sm font-bold text-text-secondary mb-1">Current Probability</div>
                <div className="text-4xl font-black tracking-tighter" style={{ color: chartColor }}>
                  {yesProb.toFixed(0)}%
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold text-text-secondary mb-1">24h Vol</div>
                <div className="text-lg font-bold text-text-primary">
                  ${((safeMarket.volume || 0) / 1000).toFixed(1)}k
                </div>
              </div>
            </div>
            
            <div className="h-[60px] w-full">
              <MiniPredictionChart 
                data={safeMarket.chartData} 
                currentPrice={yesProb} 
                color={chartColor} 
              />
            </div>
          </div>
        </div>

        {/* Bottom Section: Action Buttons */}
        <div className="flex flex-col gap-3">
          {/* YES / NO Bar */}
          <div className="relative h-3 bg-text-primary/10 rounded-full overflow-hidden flex">
            <div 
              className="bg-yes h-full transition-all duration-500"
              style={{ width: `${yesProb}%` }}
            />
            <div 
              className="bg-no h-full transition-all duration-500"
              style={{ width: `${noProb}%` }}
            />
          </div>

          <div className="flex gap-3 mt-2">
            <button 
              className="flex-1 bg-yes hover:bg-yes/90 text-white rounded-2xl p-4 flex flex-col items-center justify-center transition-all active:scale-[0.98] shadow-lg shadow-yes/20"
              onClick={(e) => { e.stopPropagation(); openTradeSheet(safeMarket.id, 'YES'); }}
            >
              <span className="text-xl font-black tracking-wide">YES</span>
              <span className="text-sm font-bold opacity-90">{yesProb.toFixed(1)}¢</span>
            </button>
            <button 
              className="flex-1 bg-no hover:bg-no/90 text-white rounded-2xl p-4 flex flex-col items-center justify-center transition-all active:scale-[0.98] shadow-lg shadow-no/20"
              onClick={(e) => { e.stopPropagation(); openTradeSheet(safeMarket.id, 'NO'); }}
            >
              <span className="text-xl font-black tracking-wide">NO</span>
              <span className="text-sm font-bold opacity-90">{noProb.toFixed(1)}¢</span>
            </button>
          </div>
          
          <button 
            className="w-full bg-bg-surface hover:bg-text-primary/5 border border-border-color text-text-primary font-bold rounded-xl h-12 flex items-center justify-center text-sm transition-colors mt-1"
            onClick={(e) => { e.stopPropagation(); alert('Copy flow açılıyor...'); }}
          >
            <Copy className="w-4 h-4 mr-2" />
            Copy Trade
          </button>
        </div>
      </div>
    </div>
  );
}
