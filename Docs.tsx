export default function Docs() {
  return (
    <div className="max-w-4xl mx-auto px-6 pb-20">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-10 space-y-6">
        <h2 className="text-2xl font-bold">Docs</h2>

        <section>
          <h3 className="font-semibold">What BSI measures</h3>
          <ul className="mt-2 list-disc pl-5 text-white/80 space-y-1">
            <li>Hold Quality: longer median holds generally score higher.</li>
            <li>Churn: repeated open→close cycles reduce score.</li>
            <li>Fast flips: positions closed within 24 hours are penalized.</li>
          </ul>
        </section>

        <section>
          <h3 className="font-semibold">Data sources</h3>
          <p className="mt-2 text-white/80">
            BSI derives signals from Solana transaction history and token balance deltas
            (pre/post token balances). It does not rely on private analytics providers.
          </p>
        </section>

        <section>
          <h3 className="font-semibold">Limitations (MVP)</h3>
          <ul className="mt-2 list-disc pl-5 text-white/80 space-y-1">
            <li>Behavioral scoring only, not profit-based.</li>
            <li>Transfers can look like buys/sells in v1.</li>
            <li>Price-aware metrics are not included yet.</li>
          </ul>
        </section>

        <section>
          <h3 className="font-semibold">Methodology (v1)</h3>
          <ul className="mt-2 list-disc pl-5 text-white/80 space-y-1">
            <li>Fetch last N confirmed transactions in the last 30 days.</li>
            <li>For each transaction, diff pre/post token balances owned by the wallet.</li>
            <li>Aggregate per-mint deltas to estimate buys/sells and position cycles.</li>
            <li>Compute median hold time, round trips, and short flips.</li>
            <li>Convert metrics to a deterministic 0–100 score with explainable components.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
