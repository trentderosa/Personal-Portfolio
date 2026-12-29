import type { Project } from "../project";

export default {
  slug: "trading-bot",
  title: "Algorithmic Paper Trading Bot",
  summary:
    "Deterministic, no-lookahead backtesting and automated Alpaca paper-trading system with fail-closed risk gates and a React/FastAPI monitoring dashboard.",
  demoVideo: {
    src: "/demos/trading-bot.mp4",
    label: "Watch Dashboard Demo",
    caption: "A walkthrough of the local monitoring dashboard and Alpaca Paper metrics.",
    note: "The dashboard runs locally and is read-only. The Alpaca adapter supports paper trading only.",
  },
  stack: ["Alpaca", "SQLite", "FastAPI", "React", "TypeScript", "Vite", "GitHub Actions"],
  privateRepo: true,
  built: [
    "The event-driven backtester replays 20 years of daily NYSE ETF data for SPY, QQQ, IWM, TLT, IEF, GLD, and SHY. It supports long-only positions without leverage.",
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
