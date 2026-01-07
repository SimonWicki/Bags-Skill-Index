import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const [wallet, setWallet] = useState("");
  const nav = useNavigate();

  return (
    <div className="max-w-6xl mx-auto px-6 pb-20">
      <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 shadow-lg overflow-hidden">
        <div className="p-10">
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
            Bags Skill Index
          </h1>
          <p className="mt-3 text-white/80 max-w-2xl">
            A deterministic, explainable score for Solana wallet holding behavior.
            No PnL, no predictions. Just on-chain patterns.
          </p>

          <form
            className="mt-8 flex flex-col md:flex-row gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const w = wallet.trim();
              if (!w) return;
              nav(`/score/${encodeURIComponent(w)}`);
            }}
          >
            <input
              value={wallet}
              onChange={(e) => setWallet(e.target.value)}
              placeholder="Enter Solana Wallet Address..."
              className="flex-1 h-14 px-5 rounded-full bg-white text-black placeholder:text-black/50 outline-none"
            />
            <button
              type="submit"
              className="h-14 px-6 rounded-full font-semibold bg-gradient-to-b from-bsiGreen to-green-400 text-black shadow-md hover:scale-[1.01] active:scale-[0.99] transition"
            >
              Check Score
            </button>
          </form>
        </div>

        <div className="h-40 md:h-52 bg-white/5 border-t border-white/10 grid place-items-center">
          <div className="text-white/60 text-sm">
            Replace this strip with your reference illustration asset (Replit UI).
          </div>
        </div>
      </div>
    </div>
  );
}
