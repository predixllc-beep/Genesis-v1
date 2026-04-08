import { getFusedSignal } from "./signalFusionService";

export type AIInsight = {
  summary: string;
  reasoning: string;
  confidence: number;
};

const cache = new Map<string, { data: AIInsight; time: number }>();

export async function getAIInsight(marketId: string): Promise<AIInsight | null> {
  const cached = cache.get(marketId);
  if (cached && Date.now() - cached.time < 60000) {
    return cached.data;
  }

  try {
    const fusedSignal = await getFusedSignal(marketId);
    
    // Here we would call the actual EdgeClaw AI model.
    // For now, we generate a response based on the fused signal.
    
    let summary = "";
    let reasoning = "";

    if (fusedSignal.finalDirection === "YES") {
      summary = `AI suggests YES (${fusedSignal.confidence}%)`;
      reasoning = fusedSignal.reasons.join(" ") + " Upward momentum is supported by volume spikes.";
    } else if (fusedSignal.finalDirection === "NO") {
      summary = `AI suggests NO (${fusedSignal.confidence}%)`;
      reasoning = fusedSignal.reasons.join(" ") + " Downward trend is evident across multiple indicators.";
    } else {
      summary = `AI suggests HOLD (${fusedSignal.confidence}%)`;
      reasoning = fusedSignal.reasons.join(" ") + " Market is currently indecisive.";
    }

    const insight: AIInsight = {
      summary,
      reasoning,
      confidence: fusedSignal.confidence,
    };

    cache.set(marketId, { data: insight, time: Date.now() });

    // Event bus emit would go here
    // eventBus.emit("ai_update", { marketId, insight });

    return insight;
  } catch (error) {
    console.error("AI Reasoning failed:", error);
    return null;
  }
}
