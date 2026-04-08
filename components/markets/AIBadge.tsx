"use client";

import { useEffect, useState } from "react";
import { Activity } from "lucide-react";

export function AIBadge({ marketId }: { marketId: string }) {
  const [insight, setInsight] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    async function fetchInsight() {
      try {
        const res = await fetch(`/api/ai/insight?marketId=${marketId}`);
        if (res.ok) {
          const data = await res.json();
          setInsight(data.insight);
        }
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    fetchInsight();
  }, [marketId]);

  if (loading) return <div className="text-xs text-text-secondary">Loading AI...</div>;
  if (!insight) return <div className="text-xs text-text-secondary">AI unavailable</div>;

  const isYes = insight.summary.includes("YES");
  const isNo = insight.summary.includes("NO");

  return (
    <div className="flex flex-col items-end">
      <div 
        onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
        className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
          isYes ? "bg-yes/10 text-yes hover:bg-yes/20" : isNo ? "bg-no/10 text-no hover:bg-no/20" : "bg-text-secondary/10 text-text-secondary hover:bg-text-secondary/20"
        }`}
      >
        <Activity className="w-3 h-3" />
        {insight.summary}
      </div>
      {expanded && (
        <div className="mt-2 p-2 bg-bg-base border border-border-color rounded-md text-xs text-text-secondary max-w-xs text-right shadow-lg z-10 absolute right-0 top-full">
          {insight.reasoning}
        </div>
      )}
    </div>
  );
}
