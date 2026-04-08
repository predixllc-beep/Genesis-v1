import { getTradingViewSignal } from "./tradingviewService";
import { getEdgeSignal } from "./edgeSignalService";

export type FusedSignal = {
  finalDirection: "YES" | "NO" | "HOLD";
  confidence: number;
  reasons: string[];
};

export async function getFusedSignal(marketId: string): Promise<FusedSignal> {
  const [tvSignal, edgeSignal] = await Promise.all([
    getTradingViewSignal(marketId),
    getEdgeSignal(marketId),
  ]);

  const reasons: string[] = [];
  let confidence = 50;
  let finalDirection: "YES" | "NO" | "HOLD" = "HOLD";

  if (tvSignal && edgeSignal) {
    if (tvSignal.direction === "BUY" && edgeSignal.direction === "YES") {
      finalDirection = "YES";
      confidence = (tvSignal.confidence + edgeSignal.edgeScore) / 2;
      reasons.push("Strong external buy signal matches internal momentum.");
    } else if (tvSignal.direction === "SELL" && edgeSignal.direction === "NO") {
      finalDirection = "NO";
      confidence = (tvSignal.confidence + edgeSignal.edgeScore) / 2;
      reasons.push("External sell signal aligns with negative internal edge.");
    } else {
      finalDirection = "HOLD";
      confidence = 50;
      reasons.push("Mixed signals between external and internal indicators.");
    }
  } else if (edgeSignal) {
    finalDirection = edgeSignal.direction === "YES" ? "YES" : edgeSignal.direction === "NO" ? "NO" : "HOLD";
    confidence = edgeSignal.edgeScore;
    reasons.push("Relying on internal edge signal due to missing external data.");
  } else {
    reasons.push("Insufficient data for a strong signal.");
  }

  return {
    finalDirection,
    confidence: Math.min(Math.max(Math.round(confidence), 0), 100),
    reasons,
  };
}
