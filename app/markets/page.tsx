import MarketHeader from '@/components/markets/MarketHeader';
import MarketCategories from '@/components/markets/MarketCategories';
import MarketHeatmap from '@/components/markets/MarketHeatmap';
import MarketList from '@/components/markets/MarketList';
import Leaderboard from '@/components/markets/Leaderboard';

export default function MarketsPage() {
  return (
    <div className="min-h-screen bg-bg-base text-text-primary pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        <MarketHeader />
        <MarketCategories />
        <MarketHeatmap />
        <MarketList />
        <Leaderboard />
      </div>
    </div>
  );
}
