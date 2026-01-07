export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-6 pb-20">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-10">
        <h2 className="text-2xl font-bold">About</h2>
        <p className="mt-4 text-white/80 leading-relaxed">
          Bags Skill Index (BSI) is an open scoring standard that converts recent on-chain
          activity into an interpretable 0–100 score. It focuses on holding behavior,
          churn, and round trips rather than profit.
        </p>
        <p className="mt-4 text-white/80 leading-relaxed">
          v1 uses Solana transaction history and token balance changes to estimate
          how a wallet typically enters and exits positions over a fixed window.
        </p>
      </div>
    </div>
  );
}
