import type { Project } from "../project";

export default {
  slug: "trading-bot",
  title: "Algorithmic Paper Trading Bot",
  summary:
    "I backtest ETF strategies and run simulated trades through Alpaca. A local, read-only dashboard shows positions, fills, and risk limits.",
  demoVideo: {
    src: "/demos/trading-bot.mp4",
    poster: "/demos/trading-bot-poster.jpg",
    label: "Watch Local Demo",
    caption: "Paper Trading Only · The local, read-only Paper Mode desk shows the Composite Regime Blend strategy, open ETF positions, and simulated fills.",
    note: "The walkthrough also covers the 16-fold walk-forward validation report for 2008–2023, with slippage stress tests at 1x, 2x, and 3x.",
  },
  stack: ["Alpaca", "SQLite", "FastAPI", "React", "TypeScript", "Vite", "GitHub Actions"],
  privateRepo: true,
  built: [
    "The event-driven backtester replays 20 years of daily ETF data for SPY, QQQ, IWM, TLT, IEF, GLD, and SHY without looking ahead. It supports long-only positions without leverage.",
    "A local, read-only dashboard uses FastAPI, React, TypeScript, and Vite to monitor the system.",
  ],
  diagram: {
    badge: "PAPER TRADING ONLY · DETERMINISTIC RISK CONTROLS",
    nodes: [
      { title: "Verified Market Data", subtitle: "7-ETF daily bars · SHA-256 cache" },
      { title: "Strategy & Validation", subtitle: "Composite Regime Blend · T+1 open" },
      { title: "Deterministic Risk Gate", subtitle: "1x long-only · -3% / -10% halts" },
      { title: "Alpaca Paper Execution", subtitle: "Paper API only · daily GitHub Actions" },
      { title: "SQLite Audit Ledger", subtitle: "Fills, equity, halts & shadow log" },
      { title: "Read-Only Trading Desk", subtitle: "Local FastAPI + React · mode=ro" },
    ],
    edges: [
      { from: 1, to: 2, label: "verified bars" },
      { from: 2, to: 3, label: "target weights" },
      { from: 3, to: 4, label: "approved paper orders" },
      { from: 4, to: 5, label: "reconciled fills & equity" },
      { from: 5, to: 6, label: "read-only sync" },
      { from: 5, to: 3, label: "persisted halt state" },
    ],
  },
  architecture: [
    "Deterministic replay uses a SHA-256-verified cache and walk-forward validation. The Alpaca adapter supports paper trading only.",
    "Risk gates fail closed. They enforce a −3% daily loss limit, a −10% maximum drawdown, and a maximum weight of 1.0. Stale data halts trading. SQLite stores the halt ledger.",
  ],
  results: [
    "A 1% drift guard on rebalancing cut simulated order churn by 60.6%.",
    "Weekday runs on GitHub Actions took 38–46 seconds end to end.",
  ],
} satisfies Project;
