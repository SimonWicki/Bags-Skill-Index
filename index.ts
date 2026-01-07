export type TokenEvent = {
  ts: number; // unix seconds
  mint: string;
  delta: number; // token units (ui amount)
};

export type TokenPosition = {
  mint: string;
  openedAt: number;
  closedAt?: number;
  holdSeconds?: number;
};

export type PerTokenStats = {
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
};

export type WalletStats = {
  windowDays: number;
  analyzedTxs: number;
  tokensAnalyzed: number;
  totalBuys: number;
  totalSells: number;
  totalBuyAmount: number;
  totalSellAmount: number;
  roundTrips: number;
  shortFlipsUnder24h: number;
  avgHoldHours?: number;
  medianHoldHours?: number;
  perToken: PerTokenStats[];
};

export type ScoreBreakdown = {
  holdComponent: number;
  churnComponent: number;
  flipComponent: number;
};

export type BsiReport = {
  wallet: string;
  score: number; // 0-100
  label: "Strong Holder" | "Mixed Behavior" | "High Churn" | "Insufficient Data";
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
  breakdown: ScoreBreakdown;
  perToken: PerTokenStats[];
  notes: string[];
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function median(values: number[]) {
  if (values.length === 0) return undefined;
  const arr = [...values].sort((a,b)=>a-b);
  const mid = Math.floor(arr.length/2);
  return arr.length % 2 ? arr[mid] : (arr[mid-1] + arr[mid]) / 2;
}

export function computeWalletStats(
  events: TokenEvent[],
  opts: { windowDays: number; maxTokens?: number; nowTs?: number } = { windowDays: 30 }
): WalletStats {
  const nowTs = opts.nowTs ?? Math.floor(Date.now()/1000);
  const byMint = new Map<string, TokenEvent[]>();
  for (const e of events) {
    if (!byMint.has(e.mint)) byMint.set(e.mint, []);
    byMint.get(e.mint)!.push(e);
  }

  // Rank tokens by absolute activity (sum abs delta)
  const ranked = [...byMint.entries()].map(([mint, evs]) => {
    const activity = evs.reduce((s, x) => s + Math.abs(x.delta), 0);
    return { mint, evs, activity };
  }).sort((a,b)=>b.activity-a.activity);

  const limit = opts.maxTokens ?? 20;
  const selected = ranked.slice(0, limit);

  const perToken: PerTokenStats[] = [];
  const holdHoursAll: number[] = [];
  let totalBuys=0, totalSells=0, totalBuyAmount=0, totalSellAmount=0;
  let roundTrips=0, shortFlipsUnder24h=0;

  for (const { mint, evs } of selected) {
    evs.sort((a,b)=>a.ts-b.ts);

    let buys=0, sells=0, buyAmount=0, sellAmount=0;
    let balance = 0;
    let openAt: number | null = null;

    const holdHours: number[] = [];
    let tokenRoundTrips=0;
    let tokenShortFlips=0;

    for (const e of evs) {
      const prevBal = balance;
      balance = prevBal + e.delta;

      if (e.delta > 0) { buys++; buyAmount += e.delta; }
      if (e.delta < 0) { sells++; sellAmount += Math.abs(e.delta); }

      // open when crossing from 0 to >0
      if (prevBal <= 0 && balance > 0) {
        openAt = e.ts;
      }

      // close when crossing from >0 to 0 (or below; we clamp to 0 for logic)
      if (openAt !== null && prevBal > 0 && balance <= 0) {
        const holdSec = Math.max(0, e.ts - openAt);
        const hh = holdSec / 3600;
        holdHours.push(hh);
        holdHoursAll.push(hh);
        tokenRoundTrips += 1;
        if (holdSec < 24*3600) tokenShortFlips += 1;
        openAt = null;
      }

      // avoid negative drift from rounding
      if (balance < 0) balance = 0;
    }

    // If position still open, count its ongoing hold as informational (helps holders)
    if (openAt !== null) {
      const holdSec = Math.max(0, nowTs - openAt);
      const hh = holdSec / 3600;
      holdHoursAll.push(hh);
      holdHours.push(hh);
    }

    const avgHold = holdHours.length ? holdHours.reduce((a,b)=>a+b,0)/holdHours.length : undefined;
    const medHold = median(holdHours);

    perToken.push({
      mint,
      buys,
      sells,
      buyAmount,
      sellAmount,
      positions: holdHours.length,
      roundTrips: tokenRoundTrips,
      avgHoldHours: avgHold,
      medianHoldHours: medHold,
      shortFlipsUnder24h: tokenShortFlips
    });

    totalBuys += buys;
    totalSells += sells;
    totalBuyAmount += buyAmount;
    totalSellAmount += sellAmount;
    roundTrips += tokenRoundTrips;
    shortFlipsUnder24h += tokenShortFlips;
  }

  const avgHoldAll = holdHoursAll.length ? holdHoursAll.reduce((a,b)=>a+b,0)/holdHoursAll.length : undefined;
  const medHoldAll = median(holdHoursAll);

  return {
    windowDays: opts.windowDays,
    analyzedTxs: 0, // filled by caller
    tokensAnalyzed: perToken.length,
    totalBuys,
    totalSells,
    totalBuyAmount,
    totalSellAmount,
    roundTrips,
    shortFlipsUnder24h,
    avgHoldHours: avgHoldAll,
    medianHoldHours: medHoldAll,
    perToken
  };
}

export function scoreWallet(stats: WalletStats): { score: number; label: BsiReport["label"]; breakdown: ScoreBreakdown; notes: string[] } {
  const notes: string[] = [];

  const hasData = (stats.totalBuys + stats.totalSells) > 3 || (stats.roundTrips + stats.tokensAnalyzed) > 1;
  if (!hasData) {
    return {
      score: 0,
      label: "Insufficient Data",
      breakdown: { holdComponent: 0, churnComponent: 0, flipComponent: 0 },
      notes: ["Not enough recent token activity in the analysis window."]
    };
  }

  const medianHold = stats.medianHoldHours ?? 0;
  // hold component: 0..50. Saturates around ~14 days.
  const holdDays = medianHold / 24;
  const holdComponent = clamp(50 * (Math.log1p(holdDays) / Math.log1p(14)), 0, 50);

  // churn component: 0..30, penalize frequent full round trips and heavy selling.
  const churnRaw = (stats.roundTrips * 2) + (stats.totalSells * 0.25);
  const churnPenalty = clamp(churnRaw, 0, 30);
  const churnComponent = 30 - churnPenalty;

  // flip component: 0..20, penalize short flips aggressively
  const flipPenalty = clamp(stats.shortFlipsUnder24h * 4, 0, 20);
  const flipComponent = 20 - flipPenalty;

  let score = Math.round(clamp(holdComponent + churnComponent + flipComponent, 0, 100));

  if ((stats.totalSells > stats.totalBuys * 3) && (medianHold < 12)) {
    notes.push("High sell pressure relative to buys in this window.");
    score = Math.max(0, score - 5);
  }

  let label: BsiReport["label"] = "Mixed Behavior";
  if (score >= 80) label = "Strong Holder";
  else if (score < 55) label = "High Churn";

  return { score, label, breakdown: { holdComponent, churnComponent, flipComponent }, notes };
}

export function buildReport(wallet: string, stats: WalletStats): BsiReport {
  const { score, label, breakdown, notes } = scoreWallet(stats);
  return {
    wallet,
    score,
    label,
    windowDays: stats.windowDays,
    analyzedTxs: stats.analyzedTxs,
    tokensAnalyzed: stats.tokensAnalyzed,
    summary: {
      avgHoldHours: stats.avgHoldHours,
      medianHoldHours: stats.medianHoldHours,
      totalBuys: stats.totalBuys,
      totalSells: stats.totalSells,
      roundTrips: stats.roundTrips,
      shortFlipsUnder24h: stats.shortFlipsUnder24h
    },
    breakdown,
    perToken: stats.perToken,
    notes
  };
}
