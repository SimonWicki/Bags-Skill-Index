export type BsiReport = {
  wallet: string;
  score: number;
  label: string;
  windowDays: number;
  analyzedTxs: number;
  tokensAnalyzed: number;
  summary: {
    avgHoldHours?: number;
    medianHoldHours?: number;
    totalBuys: number;
    totalSells: number;
    roundTrips: number;
    shortFlipsUnder24h: number;
  };
  perToken: Array<{
    mint: string;
    buys: number;
    sells: number;
    buyAmount: number;
    sellAmount: number;
    positions: number;
    roundTrips: number;
    avgHoldHours?: number;
    medianHoldHours?: number;
    shortFlipsUnder24h: number;
  }>;
  notes: string[];
};

export async function fetchScore(wallet: string): Promise<BsiReport> {
  const res = await fetch(`/api/score?wallet=${encodeURIComponent(wallet)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error ?? "Request failed");
  return data as BsiReport;
}
