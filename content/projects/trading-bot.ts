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
    kind: "trading",
    nodes: [
      {
        id: "validation", tone: "slate",
        title: "Offline Validation Gate",
        subtitle: "Walk-forward · 10 bps stress · DSR",
        detail: "Audits candidate strategies offline across out-of-sample walk-forward splits, slippage sensitivity, deflated Sharpe, and block bootstrap before promotion to paper mode.",
      },
      {
        id: "data", tone: "green",
        title: "Verified Market Data",
        subtitle: "7-ETF daily bars · SHA-256 manifest",
        detail: "Fetches adjusted daily OHLCV bars (SPY, QQQ, IWM, TLT, IEF, GLD, SHY) aligned to the deterministic NYSE calendar and fails closed on missing, tampered, or stale checksums.",
      },
      {
        id: "strategy", tone: "green",
        title: "Composite Regime Blend",
        subtitle: "Dual Mom + Vol-Target · T+1 open",
        detail: "Computes daily long-only target weights strictly from bars with available_at <= decision_time (zero lookahead) for execution at the next regular market open.",
      },
      {
        id: "risk", tone: "amber",
        title: "Deterministic Risk Gate",
        subtitle: "1x max · -3% daily · -10% drawdown",
        detail: "Enforces hard-coded long-only, zero-leverage, sells-before-buys, and stale-data/loss circuit breakers that cannot be bypassed and require explicit manual operator resume after any halt.",
      },
      {
        id: "execution", tone: "green",
        title: "Alpaca Paper Execution",
        subtitle: "Paper API only · automated daily",
        detail: "Submits regular-hours day market orders exclusively to paper-api.alpaca.markets via scheduled GitHub Actions and reconciles fills idempotently after each close.",
      },
      {
        id: "ledger", tone: "green",
        title: "SQLite Audit Ledger",
        subtitle: "Fills, positions, equity & halts",
        detail: "Persists reconciled fill timestamps, equity snapshots, and active halt flags across cloud runs so circuit breakers survive runner restarts.",
      },
      {
        id: "shadow", tone: "violet",
        title: "M6.1 Shadow Tracker",
        subtitle: "Covariance Risk Parity · 0 broker calls",
        tag: "0 BROKER CALLS",
        detail: "Simulates the M6.1 challenger strategy forward on the exact same daily bars in a separate SQLite file with 10 bps slippage for a clean live out-of-sample head-to-head.",
      },
      {
        id: "desk", tone: "cyan",
        title: "Read-Only Trading Desk",
        subtitle: "Local FastAPI + React · mode=ro",
        detail: "Syncs the cloud ledger locally and renders equity curves, drawdowns, and trade P&L strictly read-only, rejecting all mutating HTTP verbs with 405.",
      },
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
