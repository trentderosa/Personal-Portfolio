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
  architecture: [
    "Deterministic replay uses a SHA-256-verified cache and walk-forward validation. The Alpaca adapter supports paper trading only.",
    "Risk gates fail closed. They enforce a −3% daily loss limit, a −10% maximum drawdown, and a maximum weight of 1.0. Stale data halts trading. SQLite stores the halt ledger.",
  ],
  results: [
    "A 1% drift guard on rebalancing cut simulated order churn by 60.6%.",
    "Weekday runs on GitHub Actions took 38–46 seconds end to end.",
  ],
} satisfies Project;
