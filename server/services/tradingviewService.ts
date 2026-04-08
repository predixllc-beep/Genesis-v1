export type AISignal = {
  marketId: string;
  direction: "BUY" | "SELL" | "HOLD";
  confidence: number;
  trend: "UP" | "DOWN" | "SIDEWAYS";
  volatility: number;
};

const cache = new Map<string, { data: AISignal; time: number }>();

export async function getAISignal(symbol: string): Promise<AISignal | null> {
  try {
    const res = await fetch("https://api.example.com/mcp", { // Mocking MCP_ENDPOINT
      method: "POST",
      body: JSON.stringify({ symbol }),
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) return null;

    const data = await res.json();

    if (!data) return null;

    return {
      marketId: symbol,
      direction: data.direction ?? "HOLD",
      confidence: Math.min(Math.max(data.confidence ?? 50, 0), 100),
      trend: data.trend ?? "SIDEWAYS",
      volatility: data.volatility ?? 0,
    };
  } catch {
    // Fallback for demo purposes if the endpoint fails
    return {
      marketId: symbol,
      direction: Math.random() > 0.5 ? "BUY" : "SELL",
      confidence: Math.floor(Math.random() * 40) + 50,
      trend: Math.random() > 0.5 ? "UP" : "DOWN",
      volatility: Math.random() * 10,
    };
  }
}

export async function getCachedSignal(symbol: string): Promise<AISignal | null> {
  const cached = cache.get(symbol);

  if (cached && Date.now() - cached.time < 30000) {
    return cached.data;
  }

  const data = await getAISignal(symbol);

  if (data) {
    cache.set(symbol, { data, time: Date.now() });
  }

  return data;
}
