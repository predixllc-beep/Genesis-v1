export type ExternalSignal = {
  direction: "BUY" | "SELL" | "HOLD";
  confidence: number;
  trend: "UP" | "DOWN" | "SIDEWAYS";
  volatility: number;
};

export async function getTradingViewSignal(symbol: string): Promise<ExternalSignal | null> {
  try {
    // Mocking MCP endpoint
    const res = await fetch("https://api.example.com/mcp", {
      method: "POST",
      body: JSON.stringify({ symbol }),
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) return null;

    const data = await res.json();
    if (!data) return null;

    return {
      direction: data.direction ?? "HOLD",
      confidence: Math.min(Math.max(data.confidence ?? 50, 0), 100),
      trend: data.trend ?? "SIDEWAYS",
      volatility: data.volatility ?? 0,
    };
  } catch {
    // Fallback for demo purposes
    const rand = Math.random();
    return {
      direction: rand > 0.6 ? "BUY" : rand < 0.4 ? "SELL" : "HOLD",
      confidence: Math.floor(Math.random() * 40) + 50,
      trend: Math.random() > 0.5 ? "UP" : "DOWN",
      volatility: Math.random() * 10,
    };
  }
}
