# Hearth & Ledger

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zarhd123/makefun-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zarhd123/makefun-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth & Ledger is a working household budget site for the Alvarez family (2 adults, 2 kids, Austin TX), built for the make.fun "best household budget site" bounty. It runs offline from static files, on a desktop and on a phone, with no network requests, no tracking and no cookies.

What it does:

- **Dashboard** — November at a glance: take-home pay, spent, saved, savings rate and ready-to-assign money; a six-month spending chart, a spending split by category, the biggest budget categories against plan, upcoming bills and savings goals.
- **Budget** — all 12 categories with planned vs actual, remaining money and over/under badges. Edit any planned amount and the totals update live.
- **Transactions** — the 30 latest of 87 November transactions. Search by merchant, filter by category, sort by date or amount, and add a transaction of your own — the category totals move with it.
- **Goals** — four savings goals (emergency fund, Bali vacation, new car, college fund) with progress bars; tap Add $25 / $50 / $100 and watch them move.
- **Planner** — a 50/30/20 split calculator from any take-home pay, compared with the household's real split; a snowball-vs-avalanche payoff plan for all three debts (months to debt-free and total interest side by side, pick the plan to follow); and a single-debt calculator (balance, APR, monthly payment → months to debt-free and total interest).
- **Bills** — December 2026 on a calendar: every bill on its due day, the full list beside it, and mark-paid toggles that move the totals.
- **Subscriptions** — an audit of all six subscriptions: cost, next charge, monthly and yearly totals, and a cancel/keep switch that shows what cancelling saves.
- **Forecast** — a twelve-month projection of the savings balance with what-if sliders for pay, monthly savings and one new expense; the chart and the numbers recompute live.
- **Insights** — what drives the spending, November against October, the biggest merchant and single spend, and the one tip that saves the most, all computed from the household's own numbers.

## Run it

Serve `app/` with any static server and open it, for example:

```sh
cd app && python3 -m http.server 8080
```

Then open http://localhost:8080 — and try the phone size too (390 px wide).

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22.18 or later, standard library only. `main.ts` copies `app/` and `screenshots/` to the output directory and writes `out/dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=kpx4mmmd&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
