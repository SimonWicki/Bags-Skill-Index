<p align="center">
  <img src="./bsipt.png" alt="Bags Skill Index Logo" width="220" />
</p>

<h1 align="center">Bags Skill Index (BSI)</h1>

<p align="center">
  A deterministic, on-chain wallet behavior scoring system for Solana.
</p>

---

## Overview

Bags Skill Index (BSI) is an open-source framework for analyzing wallet holding behavior on Solana and converting that behavior into a transparent, explainable score.

BSI does not attempt to predict markets, rank profitability, or infer intent. It measures observable on-chain actions and evaluates how consistently a wallet engages in long-term holding versus short-term churn.

The system is designed to be deterministic, auditable, chain-native, explainable, and extensible.

BSI treats holding as an action that can be measured, decomposed, and reasoned about using publicly available blockchain data.

---

## Design Principles

### Determinism

Given the same input data and configuration, BSI will always produce the same output.

There is no machine learning, stochastic weighting, or adaptive inference in v1. All scores are derived from explicit formulas applied to normalized on-chain events.

### Explainability

Every score is accompanied by a breakdown of what data was analyzed, what behaviors were detected, and how each sub-score was computed.

No black boxes. No opaque ranking.

### Behavioral Focus

BSI does not rank wallets by profit, PnL, ROI, or token price performance.

Those metrics are easily distorted by transfers, insiders, or off-chain execution venues.

BSI evaluates behavioral patterns directly observable on-chain:
- How long positions are held
- How frequently positions are closed
- How often round trips occur
- Whether behavior is consistent across tokens and time

### Minimal Assumptions

BSI v1 intentionally avoids:
- Price oracles
- DEX-specific trade decoding
- Off-chain attribution
- Wallet identity inference

All signals are derived from token balance deltas and transaction metadata.

---

## High-Level Architecture

Solana RPC
→ Transaction Fetch
→ Event Normalization
→ Deterministic Scoring Engine
→ BSI Report

---

## Data Sources

BSI relies exclusively on public Solana RPC methods:
- getSignaturesForAddress
- getParsedTransaction

From each transaction, the following fields are used:
- meta.preTokenBalances
- meta.postTokenBalances
- blockTime
- mint
- owner

No proprietary indexers or privileged APIs are required.

---

## Core Concepts

### Token Balance Delta

For each transaction involving a wallet:

delta = postBalance - preBalance

delta > 0 indicates acquisition  
delta < 0 indicates disposal  
delta = 0 indicates no position change

This model works regardless of whether the change was caused by a swap, transfer, or program interaction.

### Position Lifecycle

For each wallet and token mint:
- Position Open: balance transitions from 0 to >0
- Position Increase: balance increases while >0
- Position Decrease: balance decreases while >0
- Position Close: balance transitions from >0 to 0

Each open-to-close cycle constitutes a round trip.

---

## Metrics Computed (v1)

### Per-Token Metrics
- Buy events
- Sell events
- Total acquired amount
- Total disposed amount
- Number of round trips
- Hold duration per position
- Average hold time
- Median hold time
- Short-duration closes (<24h)

### Wallet-Level Metrics
- Median hold time (hours)
- Total round trips
- Short flip ratio
- Tokens analyzed
- Behavioral variance

---

## Scoring Model (BSI v1)

Total Score Range: 0–100

### Hold Quality (HQ) — 0 to 50
Measures median hold duration across all positions.

### Churn Penalty (CP) — 0 to -30
Penalizes frequent round trips and short-duration exits.

### Consistency Score (CS) — 0 to 20
Measures variance of holding behavior across tokens.

Final Score:
BSI = HQ + CS - CP

---

## Labels

80–100: Strong Holder  
55–79: Mixed Behavior  
0–54: High Churn  

---

## Output Format

Example response:

{
  "wallet": "<address>",
  "score": 78,
  "label": "Strong Holder",
  "windowDays": 30,
  "tokensAnalyzed": 14,
  "summary": {
    "medianHoldHours": 92.3,
    "roundTrips": 6,
    "shortFlipsUnder24h": 1
  },
  "perToken": []
}

---

## Scope Limitations

BSI v1:
- Analyzes recent activity only
- Ignores NFTs
- Ignores SOL-native balance changes
- Does not infer intent
- Does not measure profit

Scores should be interpreted as behavioral indicators, not financial advice.

---

## Repository Structure

apps/api  
Deterministic API server and Solana parsing logic

packages/bsi-core  
Pure scoring engine with no network dependencies

apps/web  
Frontend viewer for BSI reports

---

## Extensibility

Future versions may add:
- Price-aware metrics
- Longer historical windows
- Reputation persistence
- Protocol integrations
- Anti-sybil weighting

These are intentionally excluded from v1.

---

## License

MIT
