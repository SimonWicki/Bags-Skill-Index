import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchScore, BsiReport } from "../lib/api";

function fmtHours(h?: number) {
  if (h === undefined) return "—";
  if (h < 48) return `${h.toFixed(1)}h`;
  return `${(h/24).toFixed(1)}d`;
}

export default function Score() {
  const { wallet } = useParams();
  const decoded = useMemo(() => decodeURIComponent(wallet ?? ""), [wallet]);
  const [data, setData] = useState<BsiReport | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErr(null);
    setData(null);

    fetchScore(decoded)
      .then((r) => { if (alive) setData(r); })
      .catch((e) => { if (alive) setErr(e.message ?? String(e)); })
      .finally(() => { if (alive) setLoading(false); });

    return () => { alive = false; };
  }, [decoded]);

  return (
    <div className="max-w-6xl mx-auto px-6 pb-20">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-10">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-2xl font-bold">Wallet Score</h2>
            <div className="mt-1 text-white/60 text-sm break-all">{decoded}</div>
          </div>
          <Link to="/" className="text-sm opacity-80 hover:opacity-100">← Back</Link>
        </div>

        {loading && (
          <div className="mt-10 text-white/70">Analyzing on-chain behavior…</div>
        )}

        {err && (
          <div className="mt-10 text-red-200">
            {err}
          </div>
        )}

        {data && (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-3xl border border-white/10 bg-black/20 p-8">
              <div className="text-white/70 text-sm">BSI Score</div>
              <div className="mt-2 text-6xl font-extrabold">{data.score}</div>
              <div className="mt-2 text-white/80">{data.label}</div>

              <div className="mt-6 text-sm text-white/70 space-y-1">
                <div>Median hold: <span className="text-white">{fmtHours(data.summary.medianHoldHours)}</span></div>
                <div>Round trips: <span className="text-white">{data.summary.roundTrips}</span></div>
                <div>Short flips (&lt;24h): <span className="text-white">{data.summary.shortFlipsUnder24h}</span></div>
              </div>

              {data.notes?.length ? (
                <div className="mt-6 text-xs text-white/60 space-y-1">
                  {data.notes.map((n, i) => <div key={i}>• {n}</div>)}
                </div>
              ) : null}
            </div>

            <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-black/20 p-8 overflow-hidden">
              <div className="flex items-center justify-between">
                <div className="font-semibold">Per-token breakdown</div>
                <div className="text-xs text-white/60">
                  Window: {data.windowDays}d · txs: {data.analyzedTxs} · tokens: {data.tokensAnalyzed}
                </div>
              </div>

              <div className="mt-4 overflow-auto">
                <table className="w-full text-sm">
                  <thead className="text-white/60">
                    <tr className="border-b border-white/10">
                      <th className="py-2 text-left">Mint</th>
                      <th className="py-2 text-right">Buys</th>
                      <th className="py-2 text-right">Sells</th>
                      <th className="py-2 text-right">Avg hold</th>
                      <th className="py-2 text-right">RT</th>
                      <th className="py-2 text-right">Flips&lt;24h</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.perToken.map((t) => (
                      <tr key={t.mint} className="border-b border-white/5">
                        <td className="py-2 pr-4 text-white/90">
                          <span className="block max-w-[420px] truncate">{t.mint}</span>
                        </td>
                        <td className="py-2 text-right">{t.buys}</td>
                        <td className="py-2 text-right">{t.sells}</td>
                        <td className="py-2 text-right">{fmtHours(t.avgHoldHours)}</td>
                        <td className="py-2 text-right">{t.roundTrips}</td>
                        <td className="py-2 text-right">{t.shortFlipsUnder24h}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 text-xs text-white/55">
                v1 is balance-delta based. Transfers can be misclassified as buys/sells. Price-aware classification comes later.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
