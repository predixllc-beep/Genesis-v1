"use client";

import { useState, useEffect } from 'react';
import { Activity, ChevronDown, ChevronUp } from 'lucide-react';

export function AIInsightSection({ marketId }: { marketId: string }) {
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

  if (loading) {
    return (
      <div className="bg-bg-surface border border-border-color rounded-xl p-4 flex items-center justify-center">
        <span className="text-xs text-text-secondary font-bold animate-pulse">Analyzing market data...</span>
      </div>
    );
  }

  if (!insight) {
    return (
      <div className="bg-bg-surface border border-border-color rounded-xl p-4 flex items-center justify-center">
        <span className="text-xs text-text-secondary font-bold">AI unavailable</span>
      </div>
    );
  }

  const isYes = insight.summary.includes("YES");
  const isNo = insight.summary.includes("NO");
  const colorClass = isYes ? "text-[var(--color-yes)]" : isNo ? "text-[var(--color-no)]" : "text-text-secondary";
  const bgClass = isYes ? "bg-[var(--color-yes)]/10 border-[var(--color-yes)]/30" : isNo ? "bg-[var(--color-no)]/10 border-[var(--color-no)]/30" : "bg-bg-surface border-border-color";

  return (
    <div className={`border rounded-xl p-4 flex flex-col gap-3 transition-all ${bgClass}`}>
      <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center gap-2">
          <Activity className={`w-4 h-4 ${colorClass}`} />
          <span className={`font-bold text-sm ${colorClass}`}>{insight.summary}</span>
        </div>
        <button className="text-xs font-bold text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1">
          {expanded ? "Hide Reasoning" : "View Reasoning"}
          {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>
      {expanded && (
        <div className="pt-3 border-t border-border-color/50 mt-1">
          <p className="text-sm text-text-primary leading-relaxed">
            {insight.reasoning}
          </p>
        </div>
      )}
    </div>
  );
}
