"use client";

import { Trophy } from "lucide-react";

const MOCK_LEADERS = [
  { id: "1", name: "AlexTheGreat", pnl: 45200, winRate: 68, avatar: "https://picsum.photos/seed/alex/100/100" },
  { id: "2", name: "CryptoWhale", pnl: 38500, winRate: 72, avatar: "https://picsum.photos/seed/whale/100/100" },
  { id: "3", name: "PredictionKing", pnl: 29100, winRate: 61, avatar: "https://picsum.photos/seed/king/100/100" },
  { id: "4", name: "AlphaSeeker", pnl: 25400, winRate: 59, avatar: "https://picsum.photos/seed/alpha/100/100" },
  { id: "5", name: "BetaTester", pnl: 21000, winRate: 55, avatar: "https://picsum.photos/seed/beta/100/100" },
];

export default function Leaderboard() {
  return (
    <div className="bg-bg-surface border border-border-color rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-6">
        <Trophy className="w-6 h-6 text-yellow-500" />
        <h2 className="text-xl font-bold">Top Traders</h2>
      </div>
      
      <div className="space-y-4">
        {MOCK_LEADERS.map((leader, index) => (
          <div key={leader.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-bg-base transition-colors">
            <div className="flex items-center gap-4">
              <span className="text-text-secondary font-bold w-4">{index + 1}</span>
              <img src={leader.avatar} alt={leader.name} className="w-10 h-10 rounded-full border border-border-color" />
              <div>
                <p className="font-bold text-text-primary">{leader.name}</p>
                <p className="text-xs text-text-secondary">Win Rate: {leader.winRate}%</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-trade-up">+${leader.pnl.toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
