// Hearth & Ledger — one render function per page. Each returns an HTML string
// for #view; main.js wires the controls after the HTML lands. All figures come
// from the state passed in (a live copy of data.js), so edits on the Budget,
// Transactions and Goals pages update the numbers everywhere at once.

import { HOUSEHOLD, MONTHS, SUBSCRIPTIONS, subscriptionMonthly, DEBTS, DEBT_BUDGET, money, categoryById, plannedTotal, actualTotal, spentTotal, savingsTotal, safeToSpend, DAYS_LEFT_IN_MONTH, assignedTotal, unassignedIncome, envelopeLeft, goalProjection, splitShares, sharedBillsTotal } from "./data.js";
import { monthBars, budgetBars, spendDonut, progressBar, forecastLine } from "./charts.js";
import { payoffComparison } from "./debt.js";

function kpi(label, value, sub, tone = "") {
  return `<div class="kpi ${tone}"><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div><div class="kpi-sub">${sub}</div></div>`;
}

function sectionHead(title, sub) {
  return `<div class="sec-head"><h2>${title}</h2><p>${sub}</p></div>`;
}

// ---- Dashboard -------------------------------------------------------------
export function renderDashboard(state) {
  const spent = spentTotal();
  const saved = savingsTotal();
  const ready = safeToSpend();
  const perDay = Math.round(ready / DAYS_LEFT_IN_MONTH);
  const rate = ((saved / HOUSEHOLD.income) * 100).toFixed(1);
  const over = state.categories.filter((c) => c.id !== "savings" && c.actual > c.planned);
  const topSpend = [...state.categories]
    .filter((c) => c.id !== "savings")
    .sort((a, b) => b.actual - a.actual)
    .slice(0, 6);
  const donut = spendDonut(state.categories.filter((c) => c.id !== "savings"));
  const bills = state.bills.slice(0, 5);
  const goals = state.goals.slice(0, 2);
  const shared = sharedBillsTotal();
  const shares = splitShares(shared);

  return `
  <div class="hero">
    <div>
      <p class="eyebrow">${HOUSEHOLD.month} · ${HOUSEHOLD.members}</p>
      <h1>November, on track.</h1>
      <p class="lede">${HOUSEHOLD.name} have spent ${money(spent)} of ${money(HOUSEHOLD.income)} take-home pay, saved ${money(saved)}, and ${money(ready)} is safe to spend — ${money(perDay)} a day for the ${DAYS_LEFT_IN_MONTH} days left in November. Three categories are over budget — dining out is the one to watch.</p>
    </div>
    <div class="hero-card">
      <div class="hero-card-label">Safe to spend</div>
      <div class="hero-card-value">${money(ready)}</div>
      <div class="hero-card-sub">${money(perDay)} a day · ${DAYS_LEFT_IN_MONTH} days left in November · every category already funded</div>
      ${progressBar((ready / HOUSEHOLD.income) * 100, "#d9a441")}
    </div>
  </div>

  <div class="kpis">
    ${kpi("Take-home pay", money(HOUSEHOLD.income), "Two salaries, after tax")}
    ${kpi("Spent so far", money(spent), "Excluding the savings transfer")}
    ${kpi("Saved", money(saved), `${rate}% of income`, "good")}
    ${kpi("Safe to spend", money(ready), `${money(perDay)} a day · ${DAYS_LEFT_IN_MONTH} days left`, "good")}
  </div>

  <div class="grid-2">
    <section class="card">
      ${sectionHead("Spending, last six months", "Monthly spending excluding savings. November is the third-lowest of the last six months.")}
      ${monthBars(state.months)}
    </section>
    <section class="card">
      ${sectionHead("Where November went", "Share of spending by category, savings set aside.")}
      <div class="donut-wrap">${donut.svg}
        <ul class="legend">${donut.slices
          .map((s) => `<li><span class="dot" style="background:${s.color}"></span>${s.name} <b>${s.pct.toFixed(0)}%</b></li>`)
          .join("")}</ul>
      </div>
    </section>
  </div>

  <div class="grid-2">
    <section class="card">
      ${sectionHead("Biggest categories", "Planned (pale) against actual (solid). Terracotta means over budget.")}
      ${budgetBars(topSpend)}
      <p class="card-link"><a href="#/budget">See the full budget →</a></p>
    </section>
    <section class="card">
      ${sectionHead("Bills coming up", `${bills.length} bills before 20 December, ${money(bills.reduce((s, b) => s + b.amount, 0))} in all.`)}
      <ul class="bills">${bills
        .map(
          (b) => `<li><span class="bill-due">${b.due}</span><span class="bill-name">${b.name}</span><span class="bill-autopay">${b.autopay ? "Autopay on" : "Pay manually"}</span><b>${money(b.amount)}</b></li>`
        )
        .join("")}</ul>
      <p class="fine">Shared bills split 60/40 — Mara ${money(shares[0].amount)} · Sam ${money(shares[1].amount)} of December's ${money(shared)}.</p>
      <p class="card-link"><a href="#/bills">Open the bills calendar →</a></p>
    </section>
  </div>

  <section class="card">
    ${sectionHead("Goals at a glance", "Two of four savings goals — the rest live on the Goals page.")}
    <div class="goals-mini">${goals
      .map((g) => {
        const proj = goalProjection(g);
        return `<div class="goal-mini"><div class="goal-top"><b>${g.name}</b><span>${money(g.saved)} of ${money(g.target)}</span></div>${progressBar((g.saved / g.target) * 100)}<div class="goal-pct">${((g.saved / g.target) * 100).toFixed(0)}% there · ${money(g.target - g.saved)} to go · reached ${proj.label} at ${money(g.monthly)}/mo</div></div>`;
      })
      .join("")}</div>
    <p class="card-link"><a href="#/goals">All savings goals →</a></p>
  </section>

  <section class="card">
    ${sectionHead("More tools", "Four more pages the household uses every month.")}
    <div class="tools-grid">
      <a href="#/bills"><b>Bills calendar</b><span>December's bills on a calendar — mark each one paid</span></a>
      <a href="#/subscriptions"><b>Subscription audit</b><span>Six subscriptions, ${money(SUBSCRIPTIONS.reduce((s, x) => s + subscriptionMonthly(x), 0))} a month — cancel what you don't use</span></a>
      <a href="#/forecast"><b>12-month forecast</b><span>What-if sliders: pay, savings, one new expense</span></a>
      <a href="#/insights"><b>Insights</b><span>What drives the spending, and the one tip that matters</span></a>
    </div>
  </section>

  <p class="fine">${HOUSEHOLD.note} Over-budget this month: ${over.map((c) => `${c.name} +${money(c.actual - c.planned)}`).join(", ")}.</p>`;
}

// ---- Budget ----------------------------------------------------------------
export function renderBudget(state) {
  const planned = plannedTotal();
  const actual = actualTotal();
  const rows = state.categories
    .map((c) => {
      const left = c.planned - c.actual;
      const status = c.id === "savings" ? "Transfer" : c.actual > c.planned ? `Over ${money(c.actual - c.planned)}` : left === 0 ? "On plan" : `${money(left)} left`;
      const tone = c.id === "savings" ? "neutral" : c.actual > c.planned ? "over" : "ok";
      return `<tr>
        <td><span class="cat-icon">${c.icon}</span><b>${c.name}</b><span class="cat-note">${c.note}</span></td>
        <td><label class="sr" for="plan-${c.id}">Planned for ${c.name}</label><input id="plan-${c.id}" class="plan-input" type="number" min="0" step="10" value="${c.planned}" data-cat="${c.id}"></td>
        <td>${money(c.actual)}</td>
        <td class="${left < 0 ? "neg" : ""}">${left < 0 ? "−" : ""}${money(Math.abs(left))}</td>
        <td><span class="badge ${tone}">${status}</span></td>
      </tr>`;
    })
    .join("");

  return `
  ${sectionHead("November budget", "Edit any planned amount — the totals and the status badges update at once. Actuals are what the household has spent so far.")}
  <div class="kpis">
    ${kpi("Planned", money(planned), "All 12 categories")}
    ${kpi("Actual", money(actual), "Spent + saved so far")}
    ${kpi("Income left", money(HOUSEHOLD.income - actual), "After everything above", HOUSEHOLD.income - actual < 0 ? "bad" : "good")}
  </div>
  <section class="card">
    <table class="budget-table">
      <thead><tr><th>Category</th><th>Planned</th><th>Actual</th><th>Remaining</th><th>Status</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td><b>Total</b></td><td><b id="total-planned">${money(planned)}</b></td><td><b>${money(actual)}</b></td><td><b>${money(HOUSEHOLD.income - actual)}</b></td><td></td></tr></tfoot>
    </table>
    <p class="fine">Tip: the 50/30/20 rule says about half of take-home pay should cover needs, 30% wants and 20% savings. This household's needs run at 64% — housing is the reason. <a href="#/planner">Check it in the Planner →</a></p>
  </section>`;
}

// ---- Envelopes -------------------------------------------------------------
// Zero-based budgeting: every dollar of take-home pay sits in one envelope,
// and the page proves it — assigned plus still-to-assign equals the income,
// and what is left in the envelopes plus the unassigned money is exactly
// the safe-to-spend figure on the dashboard.
export function renderEnvelopes(state) {
  const assigned = assignedTotal();
  const unassigned = unassignedIncome();
  const spent = actualTotal();
  const left = envelopeLeft();
  const assignedPct = ((assigned / HOUSEHOLD.income) * 100).toFixed(1);
  const unassignedPct = ((unassigned / HOUSEHOLD.income) * 100).toFixed(1);
  const rows = state.categories
    .map((c) => {
      const remaining = c.planned - c.actual;
      const pct = c.planned > 0 ? (c.actual / c.planned) * 100 : 0;
      const status =
        c.id === "savings"
          ? "Transfer"
          : c.actual > c.planned
            ? `Over ${money(c.actual - c.planned)}`
            : remaining === 0
              ? "Empty — exactly on plan"
              : `${money(remaining)} left`;
      const tone = c.id === "savings" ? "neutral" : c.actual > c.planned ? "over" : "ok";
      const barColor = c.id === "savings" ? "#d9a441" : c.actual > c.planned ? "#c96f4a" : "#1f5c46";
      return `<tr>
        <td><span class="cat-icon">${c.icon}</span><b>${c.name}</b><span class="cat-note">${c.note}</span></td>
        <td class="num">${money(c.planned)}</td>
        <td class="num">${money(c.actual)}</td>
        <td class="num ${remaining < 0 ? "neg" : ""}">${remaining < 0 ? "−" : ""}${money(Math.abs(remaining))}</td>
        <td><div class="env-bar">${progressBar(pct, barColor)}</div></td>
        <td><span class="badge ${tone}">${status}</span></td>
      </tr>`;
    })
    .join("");
  const overCount = state.categories.filter((c) => c.id !== "savings" && c.actual > c.planned).length;
  return `
  ${sectionHead("Envelopes — every dollar has a job", "Zero-based budgeting: the household's take-home pay is divided into one envelope per category before the month starts. An envelope holds what the month allows; what is left in it is what is still safe to spend there.")}
  <div class="kpis">
    ${kpi("Assigned to envelopes", money(assigned), `12 envelopes · ${assignedPct}% of pay`)}
    ${kpi("Still to assign", money(unassigned), `${unassignedPct}% of pay — no job yet`, "good")}
    ${kpi("Spent from envelopes", money(spent), "What has left the envelopes so far")}
    ${kpi("Left in envelopes", money(left), `${overCount} envelopes over budget`, left < 0 ? "bad" : "")}
  </div>
  <section class="card">
    <h3>Where the pay went</h3>
    <p class="card-sub">The green stretch is assigned, the gold stretch is still waiting for a job.</p>
    <div class="split-bar" role="img" aria-label="${assignedPct} percent assigned, ${unassignedPct} percent still to assign">
      <span style="width:${assignedPct}%;background:#1f5c46"></span><span style="width:${unassignedPct}%;background:#d9a441"></span>
    </div>
    <div class="split-legend"><span><i class="dot" style="background:#1f5c46"></i>Assigned ${money(assigned)}</span><span><i class="dot" style="background:#d9a441"></i>Still to assign ${money(unassigned)}</span></div>
    <table class="budget-table env-table">
      <thead><tr><th>Envelope</th><th class="num">Assigned</th><th class="num">Spent</th><th class="num">Left</th><th>Used</th><th>Status</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td><b>Total</b></td><td class="num"><b>${money(assigned)}</b></td><td class="num"><b>${money(spent)}</b></td><td class="num"><b>${money(left)}</b></td><td></td><td></td></tr></tfoot>
    </table>
    <p class="fine">The arithmetic closes: ${money(HOUSEHOLD.income)} pay = ${money(assigned)} assigned + ${money(unassigned)} still to assign, and ${money(unassigned)} unassigned + ${money(left)} left in the envelopes = ${money(unassigned + left)} safe to spend — the same figure the dashboard shows. Three envelopes are over budget (dining out, transport, kids &amp; school); their overspend is covered by the unassigned money, not by borrowing from savings.</p>
  </section>`;
}

// ---- Transactions ----------------------------------------------------------
export function renderTransactions(state) {
  const cats = state.categories.filter((c) => c.id !== "savings");
  return `
  ${sectionHead("Transactions", "The 30 latest of 87 transactions this month. Search, filter, sort — or add one and watch the totals move.")}
  <section class="card">
    <form id="tx-form" class="tx-form">
      <label>Date <input type="date" id="tx-date" value="2026-11-26" required></label>
      <label>Merchant <input type="text" id="tx-merchant" placeholder="e.g. HEB Grocery" required></label>
      <label>Category <select id="tx-category">${cats.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></label>
      <label>Amount <input type="number" id="tx-amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <button type="submit">Add transaction</button>
    </form>
    <div class="tx-tools">
      <input type="search" id="tx-search" placeholder="Search merchants…" aria-label="Search merchants">
      <select id="tx-filter" aria-label="Filter by category">
        <option value="">All categories</option>
        ${cats.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}
      </select>
      <div class="sort-group" role="group" aria-label="Sort transactions">
        <button type="button" data-sort="date-desc" class="sort-btn active">Newest</button>
        <button type="button" data-sort="date-asc" class="sort-btn">Oldest</button>
        <button type="button" data-sort="amount-desc" class="sort-btn">Largest</button>
        <button type="button" data-sort="amount-asc" class="sort-btn">Smallest</button>
        <button type="button" data-sort="merchant-asc" class="sort-btn">Merchant A–Z</button>
      </div>
    </div>
    <p class="tx-count" id="tx-count"></p>
    <div class="tx-export">
      <button type="button" id="tx-export">Export CSV</button>
      <span class="tx-export-note" id="tx-export-note">Downloads the transactions in view as a CSV file.</span>
    </div>
    <table class="tx-table">
      <thead><tr><th>Date</th><th>Merchant</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody id="tx-body"></tbody>
    </table>
  </section>`;
}

export function transactionRow(t) {
  const c = categoryById(t.category);
  const amt = t.amount === 0 ? "$0.00 (returned)" : money(t.amount, true);
  return `<tr><td>${t.date}</td><td>${t.merchant}</td><td><span class="cat-icon small">${c.icon}</span>${c.name}</td><td class="num">${amt}</td></tr>`;
}

// ---- Goals -----------------------------------------------------------------
export function renderGoals(state) {
  const cards = state.goals
    .map((g) => {
      const proj = goalProjection(g);
      return `<article class="goal-card">
        <h3>${g.name}</h3>
        <p class="goal-note">${g.note}</p>
        <div class="goal-nums"><b>${money(g.saved)}</b><span>of ${money(g.target)}</span></div>
        ${progressBar((g.saved / g.target) * 100, g.saved / g.target >= 0.7 ? "#1f5c46" : "#d9a441")}
        <div class="goal-pct">${((g.saved / g.target) * 100).toFixed(0)}% there · ${money(g.target - g.saved)} to go</div>
        <div class="goal-proj">At ${money(g.monthly)} a month, reached <b>${proj.label}</b> — ${proj.months} months from now.</div>
        <div class="goal-actions">
          <button type="button" data-goal="${g.id}" data-add="25">Add $25</button>
          <button type="button" data-goal="${g.id}" data-add="50">Add $50</button>
          <button type="button" data-goal="${g.id}" data-add="100">Add $100</button>
        </div>
      </article>`;
    })
    .join("");
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  ${sectionHead("Savings goals", `${money(totalSaved)} saved toward ${money(totalTarget)} across four goals. Tap a button — the bars move immediately.`)}
  <div class="goals-grid">${cards}</div>
  <p class="fine">The household auto-transfers ${money(750)} to savings on payday and splits it: $300 emergency, $200 vacation, $150 car, $100 college.</p>`;
}

// ---- Forecast ------------------------------------------------------------
// Twelve-month projection of the household's total savings balance. The
// balance starts at what the goals hold today ($11,550) and grows by the
// monthly surplus: income (plus any what-if change) minus spending, minus
// what goes to savings, minus any extra monthly expense. Returns 13 points:
// November 2026 (today) plus one per month to November 2027.
const FORECAST_LABELS = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];

export function forecastPoints(state, incomeDelta = 0, monthlySavings = 750, extraExpense = 0) {
  const start = state.goals.reduce((s, g) => s + g.saved, 0);
  const monthlyNet = HOUSEHOLD.income + incomeDelta - spentTotal() - monthlySavings - extraExpense;
  const points = [{ label: "Nov ’26", value: start }];
  let balance = start;
  for (let m = 1; m <= 12; m++) {
    balance = Math.round((balance + monthlyNet) * 100) / 100;
    points.push({ label: FORECAST_LABELS[m], value: balance });
  }
  return { points, monthlyNet, start };
}

export function renderForecast(state) {
  const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const { points, monthlyNet } = forecastPoints(state);
  const end = points[points.length - 1].value;
  const monthsToTarget = monthlyNet > 0 ? Math.ceil((goalsTarget - points[0].value) / monthlyNet) : Infinity;
  return `
  ${sectionHead("Twelve-month forecast", "Where the household's savings are headed, and what changes the answer. Move a slider — the chart and the numbers recompute live.")}
  <div class="kpis">
    ${kpi("Saved today", money(points[0].value), "Across all four goals")}
    ${kpi("Monthly surplus", money(monthlyNet), "Income minus spending and savings", monthlyNet < 0 ? "bad" : "good")}
    ${kpi("In twelve months", money(end), "November 2027, at this pace", end < points[0].value ? "bad" : "")}
    ${kpi("Goals target", money(goalsTarget), monthsToTarget === Infinity ? "Not reached at this pace" : `Reached in about ${monthsToTarget} months`)}
  </div>
  <div class="grid-2">
    <section class="card">
      ${sectionHead("Savings balance, month by month", "The dashed line is the combined target of all four goals.")}
      <div id="fc-chart">${forecastLine(points, goalsTarget)}</div>
      <p class="fine" id="fc-summary">At the current pace the household reaches its combined ${money(goalsTarget)} goal in about ${monthsToTarget} months.</p>
    </section>
    <section class="card">
      <h3>What if…</h3>
      <p class="card-sub">Three sliders, one forecast. Every change recomputes the chart at once.</p>
      <label class="field">Monthly take-home pay <span class="slider-val" id="fc-income-val">${money(HOUSEHOLD.income)}</span>
        <input type="range" id="fc-income" min="-500" max="500" step="50" value="0">
      </label>
      <p class="slider-note">A raise, a lost shift, a second job — slide $500 either way.</p>
      <label class="field">Set aside for savings each month <span class="slider-val" id="fc-savings-val">${money(750)}</span>
        <input type="range" id="fc-savings" min="250" max="1500" step="25" value="750">
      </label>
      <p class="slider-note">Saving more lifts the line; saving less flattens it — the surplus falls by the same amount.</p>
      <label class="field">One new monthly expense <span class="slider-val" id="fc-expense-val">${money(0)}</span>
        <input type="range" id="fc-expense" min="0" max="500" step="25" value="0">
      </label>
      <p class="slider-note">A car payment, a new subscription, a class for the kids — what does it cost the goal?</p>
      <div class="split" id="fc-out">
        <div><span>Monthly surplus with these settings</span><b>${money(monthlyNet)}</b></div>
        <div><span>Balance in November 2027</span><b>${money(end)}</b></div>
      </div>
      <p class="fine">The forecast assumes spending stays at November's ${money(spentTotal())} a month and the goals keep their targets. It is a planning sketch, not a promise — the numbers come from this household's own data file.</p>
    </section>
  </div>`;
}

// ---- Bills -----------------------------------------------------------------
// December 2026 calendar: due dates marked on the month grid, the full list
// beside it with paid/unpaid toggles, and totals that move as bills are paid.
export function renderBills(state) {
  const bills = [...state.bills].sort((a, b) => a.day - b.day);
  const dueTotal = bills.reduce((s, b) => s + b.amount, 0);
  const paidTotal = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const shared = sharedBillsTotal();
  const shares = splitShares(shared);
  const firstWeekday = new Date(2026, 11, 1).getDay(); // Dec 1, 2026 is a Tuesday
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(`<div class="cal-day blank"></div>`);
  for (let d = 1; d <= 31; d++) {
    const dayBills = bills.filter((b) => b.day === d);
    cells.push(`<div class="cal-day${dayBills.length ? " has-bill" : ""}">
      <span class="cal-num">${d}</span>
      ${dayBills.map((b) => `<span class="cal-bill${b.paid ? " paid" : ""}">${b.name} · ${money(b.amount)}</span>`).join("")}
    </div>`);
  }
  const rows = bills
    .map(
      (b) => `<li class="${b.paid ? "paid" : ""}">
        <span class="bill-due">${b.due}</span>
        <span class="bill-name">${b.name}</span>
        <span class="bill-autopay">${b.autopay ? "Autopay on" : "Pay manually"}</span>
        <b>${money(b.amount)}</b>
        <button type="button" class="bill-toggle" data-bill="${b.day}">${b.paid ? "✓ Paid — undo" : "Mark paid"}</button>
      </li>`
    )
    .join("");
  return `
  ${sectionHead("Bills — December 2026", "Every bill the household owes next month, on a calendar and in a list. Mark a bill paid and the totals move.")}
  <div class="kpis">
    ${kpi("Due in December", money(dueTotal), `${bills.length} bills, Dec 1–20`)}
    ${kpi("Already paid", money(paidTotal), `${bills.filter((b) => b.paid).length} of ${bills.length} bills`, "good")}
    ${kpi("Still to pay", money(dueTotal - paidTotal), "Before the month runs out", dueTotal - paidTotal > 0 ? "" : "good")}
    ${kpi("Shared 60/40", money(shared), `Mara ${money(shares[0].amount)} · Sam ${money(shares[1].amount)}`)}
  </div>
  <div class="grid-2">
    <section class="card">
      ${sectionHead("December calendar", "Bills land on their due day. Autopay bills are marked paid on the day.")}
      <div class="cal-head"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>
      <div class="cal-grid">${cells.join("")}</div>
    </section>
    <section class="card">
      ${sectionHead("All December bills", "Tap “Mark paid” as each one clears — the totals above update at once.")}
      <ul class="bills bills-full">${rows}</ul>
      <p class="fine">The mortgage, internet, insurance, gym and phones are on autopay; the electric and water bills are paid by hand when they arrive. December's bills total ${money(dueTotal)} — the dashboard's November spending already includes this month's versions of the same bills.</p>
    </section>
  </div>`;
}

// ---- Subscriptions ---------------------------------------------------------
// The audit: every recurring subscription, what it costs, when it next
// charges, and a cancel/keep switch that updates the totals at once.
export function renderSubscriptions(state) {
  const kept = SUBSCRIPTIONS.filter((s) => !state.cancelled.includes(s.id));
  const dropped = SUBSCRIPTIONS.filter((s) => state.cancelled.includes(s.id));
  const monthly = kept.reduce((s, x) => s + subscriptionMonthly(x), 0);
  const savedMonthly = dropped.reduce((s, x) => s + subscriptionMonthly(x), 0);
  const emergency = state.goals.find((g) => g.id === "emergency");
  const emergencyRemaining = emergency ? emergency.target - emergency.saved : 0;
  const streamingTotal = SUBSCRIPTIONS.filter((s) => s.id === "netflix" || s.id === "spotify").reduce(
    (s, x) => s + subscriptionMonthly(x),
    0
  );
  const rows = SUBSCRIPTIONS.map((s) => {
    const off = state.cancelled.includes(s.id);
    return `<tr class="${off ? "cancelled" : ""}">
      <td><b>${s.name}</b><span class="cat-note">${s.note}</span></td>
      <td>${categoryById(s.category).name}</td>
      <td class="num">${money(s.cost)} / ${s.period}</td>
      <td>${s.next}</td>
      <td><button type="button" class="sub-toggle ${off ? "keep" : "cancel"}" data-sub="${s.id}">${off ? "Cancelled — keep it" : "Cancel"}</button></td>
    </tr>`;
  }).join("");
  return `
  ${sectionHead("Subscription audit", `Six subscriptions, ${money(monthly)} a month. Cancel anything the household no longer uses — the totals and the saving update at once.`)}
  <div class="kpis">
    ${kpi("Kept subscriptions", money(monthly), `${kept.length} of ${SUBSCRIPTIONS.length} still running · ${money(monthly * 12)} a year`)}
    ${kpi("You could save", money(savedMonthly), dropped.length ? `${dropped.map((s) => s.name).join(", ")} — ${money(savedMonthly * 12)} a year` : "Cancel anything above to see the saving", savedMonthly > 0 ? "good" : "")}
    ${kpi("Biggest subscription", money(Math.max(...SUBSCRIPTIONS.map((s) => subscriptionMonthly(s)))), "The gym, $45 a month for both adults")}
    ${kpi("Smallest subscription", money(Math.min(...SUBSCRIPTIONS.map((s) => subscriptionMonthly(s)))), "iCloud+ photo backup, $2.99 a month")}
  </div>
  <section class="card">
    <table class="sub-table">
      <thead><tr><th>Subscription</th><th>Category</th><th class="num">Cost</th><th>Next charge</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td><b>Total kept</b></td><td></td><td class="num"><b>${money(monthly)} / mo</b></td><td><b>${money(monthly * 12)} / yr</b></td><td></td></tr></tfoot>
    </table>
    <p class="fine">${dropped.length ? `Cancelling ${dropped.map((s) => s.name).join(", ")} saves ${money(savedMonthly)} a month — ${money(savedMonthly * 12)} a year — enough to close the emergency fund's remaining ${money(emergencyRemaining)} in about ${Math.max(1, Math.ceil(emergencyRemaining / Math.max(1, savedMonthly)))} months.` : `Nothing cancelled yet. The gym is the one to question first: ${money(45)} a month is the largest line here. The two streaming plans together cost ${money(streamingTotal)} a month — one of them could go.`}</p>
  </section>`;
}

// ---- Insights --------------------------------------------------------------
// Read straight from the household's own numbers: what drives spending, how
// November compares with October, who gets the most money, and the one tip
// that saves the most.
export function renderInsights(state) {
  const spent = spentTotal();
  const oct = MONTHS.find((m) => m.label === "Oct").spent;
  const delta = spent - oct;
  const deltaPct = ((delta / oct) * 100).toFixed(1);
  const drivers = [...state.categories]
    .filter((c) => c.id !== "savings")
    .sort((a, b) => b.actual - a.actual)
    .slice(0, 3);
  const byMerchant = {};
  for (const t of state.transactions) byMerchant[t.merchant] = (byMerchant[t.merchant] || 0) + t.amount;
  const topMerchant = Object.entries(byMerchant).sort((a, b) => b[1] - a[1])[0];
  const biggestTx = [...state.transactions].sort((a, b) => b.amount - a.amount)[0];
  const over = [...state.categories]
    .filter((c) => c.id !== "savings" && c.actual > c.planned)
    .sort((a, b) => b.actual - b.planned - (a.actual - a.planned))[0];
  const rate = ((savingsTotal() / HOUSEHOLD.income) * 100).toFixed(1);
  const ready = HOUSEHOLD.income - spent - savingsTotal();
  // The tip: one fewer outing of the over-budget kind a week, priced at the
  // average transaction of that category (four outings a month).
  const overTxs = over ? state.transactions.filter((t) => t.category === over.id) : [];
  const overAvg = overTxs.length ? overTxs.reduce((s, t) => s + t.amount, 0) / overTxs.length : 0;
  const tip = over
    ? `${over.name} is ${money(over.actual - over.planned)} over plan — one fewer ${over.id === "dining" ? "takeout dinner" : over.name.toLowerCase() + " outing"} a week saves roughly ${money(Math.round(overAvg * 4))} a month.`
    : `Nothing is over budget. The ${money(ready)} ready to assign could lift the savings rate from ${rate}% toward the 15% goal.`;
  const groceries = state.categories.find((c) => c.id === "groceries");
  const entertainment = state.categories.find((c) => c.id === "entertainment");
  const overList = [...state.categories]
    .filter((c) => c.id !== "savings" && c.actual > c.planned)
    .map((c) => `${c.name} +${money(c.actual - c.planned)}`)
    .join(", ");
  const sortedMonths = [...MONTHS].sort((a, b) => a.spent - b.spent);
  const novRank = sortedMonths.findIndex((m) => m.label === "Nov") + 1;
  const onPlanCount = state.categories.filter((c) => c.id !== "savings" && c.actual <= c.planned).length;
  return `
  ${sectionHead("Insights", "No opinions — every line below is computed from the household's own November numbers.")}
  <div class="kpis">
    ${kpi("November vs October", `${delta < 0 ? "−" : "+"}${money(Math.abs(delta))}`, `${deltaPct}% ${delta < 0 ? "less" : "more"} than October's ${money(oct)}`, delta < 0 ? "good" : "bad")}
    ${kpi("Biggest merchant", money(topMerchant[1], true), `${topMerchant[0]} — ${state.transactions.filter((t) => t.merchant === topMerchant[0]).length} trips this month`)}
    ${kpi("Biggest single spend", money(biggestTx.amount, true), `${biggestTx.merchant}, ${biggestTx.date}`)}
    ${kpi("Savings rate", `${rate}%`, `Goal 15% · ${money(ready)} ready to assign`, Number(rate) >= 15 ? "good" : "")}
  </div>
  <div class="grid-2">
    <section class="card">
      ${sectionHead("What drives the spending", "The three categories that take the most money this month.")}
      ${budgetBars(drivers)}
      <p class="fine">Housing alone is ${((drivers[0].actual / spent) * 100).toFixed(0)}% of November spending — that is why the needs share runs at 64% instead of the 50% the 50/30/20 rule suggests. The household cannot cut the mortgage, so it keeps wants tight instead.</p>
    </section>
    <section class="card">
      ${sectionHead("The one tip that matters", "Computed from the largest overrun, not picked by hand.")}
      <p class="tip">${tip}</p>
      <h4>Also true this month</h4>
      <ul class="insights-list">
        <li>Groceries came in ${money(groceries.planned - groceries.actual)} under plan — the farmers' market run is cheaper than the supermarket shop it replaced.</li>
        <li>Entertainment is ${money(entertainment.planned - entertainment.actual)} under plan, and two of its subscriptions are in the <a href="#/subscriptions">audit</a> — cancelling one saves about $12–$15 a month.</li>
        <li>${overList ? `${state.categories.filter((c) => c.id !== "savings" && c.actual > c.planned).length} categories are over budget (${overList}); the other ${onPlanCount} are on plan or under.` : "No category is over budget this month."}</li>
        <li>The ${money(ready)} ready to assign is the largest it has been in six months — November is the ${["", "lowest", "second-lowest", "third-lowest"][novRank]}-spending month of the last six (only ${sortedMonths.slice(0, novRank - 1).map((m) => m.label).join(" and ")} were lower).</li>
      </ul>
      <p class="card-link"><a href="#/forecast">See what that does to the next twelve months →</a></p>
    </section>
  </div>`;
}

// ---- Planner ---------------------------------------------------------------
export function renderPlanner(state) {
  const income = HOUSEHOLD.income;
  const needs = state.categories
    .filter((c) => ["housing", "groceries", "utilities", "transport", "health", "kids", "debt"].includes(c.id))
    .reduce((s, c) => s + c.actual, 0);
  const wants = state.categories
    .filter((c) => ["dining", "entertainment", "clothing", "personal"].includes(c.id))
    .reduce((s, c) => s + c.actual, 0);
  const saved = savingsTotal();
  const pct = (n) => ((n / income) * 100).toFixed(1);
  const compare = payoffComparison(DEBTS, DEBT_BUDGET);
  const debtTotal = DEBTS.reduce((s, d) => s + d.balance, 0);
  const method = state.debtMethod || "avalanche";
  const chosen = compare[method];
  const other = compare[method === "avalanche" ? "snowball" : "avalanche"];
  const saving = other.ok && chosen.ok ? Math.round(other.interest - chosen.interest) : 0;
  const methodCard = (key, title, sub) => {
    const r = compare[key];
    if (!r.ok) return `<div class="method-card"><h4>${title}</h4><p class="debt-warn">${r.why}</p></div>`;
    return `<div class="method-card${method === key ? " chosen" : ""}">
      <h4>${title}</h4>
      <p class="card-sub">${sub}</p>
      <div class="method-nums"><div><span>Debt-free</span><b>${r.months} mo</b></div><div><span>Interest</span><b>${money(Math.round(r.interest))}</b></div></div>
      <ol class="payoff-order">${r.order.map((o, i) => `<li><b>${i + 1}. ${o.name}</b> — gone in month ${o.month}</li>`).join("")}</ol>
      <button type="button" class="method-btn" data-method="${key}">${method === key ? "✓ Following this plan" : `Follow the ${key} plan`}</button>
    </div>`;
  };
  return `
  ${sectionHead("Planner", "Three tools the household actually uses: the 50/30/20 split, a snowball-vs-avalanche payoff plan, and a single-debt calculator. Change any number — the answers update live.")}
  <div class="grid-2">
    <section class="card">
      <h3>The 50/30/20 rule</h3>
      <p class="card-sub">Half of take-home pay for needs, 30% for wants, 20% for savings and extra debt payments.</p>
      <label class="field">Monthly take-home pay
        <input type="number" id="rule-income" min="0" step="50" value="${income}">
      </label>
      <div class="split" id="rule-split">
        <div><span>Needs · 50%</span><b>${money(income * 0.5)}</b></div>
        <div><span>Wants · 30%</span><b>${money(income * 0.3)}</b></div>
        <div><span>Savings · 20%</span><b>${money(income * 0.2)}</b></div>
      </div>
      <h4>This household, November</h4>
      <div class="split actual">
        <div><span>Needs</span><b>${money(needs)} · ${pct(needs)}%</b></div>
        <div><span>Wants</span><b>${money(wants)} · ${pct(wants)}%</b></div>
        <div><span>Savings</span><b>${money(saved)} · ${pct(saved)}%</b></div>
      </div>
      <p class="fine">Needs run at ${pct(needs)}% — above the 50% guide — because housing alone is ${pct(1850)}% of pay. The fix the family chose: keep wants tight at ${pct(wants)}% instead of cutting the mortgage.</p>
    </section>
    <section class="card">
      <h3>Pay off every debt</h3>
      <p class="card-sub">${money(debtTotal)} across three debts, ${money(DEBT_BUDGET)} a month to pay them with. Minimums take ${money(DEBTS.reduce((s, d) => s + d.min, 0))}; the extra ${money(DEBT_BUDGET - DEBTS.reduce((s, d) => s + d.min, 0))} goes to one debt at a time.</p>
      <div class="method-grid">
        ${methodCard("snowball", "Snowball", "Extra payment to the smallest balance first — quick wins, one debt gone fast.")}
        ${methodCard("avalanche", "Avalanche", "Extra payment to the highest APR first — the cheapest way out, mathematically.")}
      </div>
      <p class="fine">${chosen.ok ? `Following the ${method} plan, the household is debt-free in ${chosen.months} months and pays ${money(Math.round(chosen.interest))} in interest${saving > 0 ? ` — ${money(saving)} less than the ${method === "avalanche" ? "snowball" : "avalanche"} plan` : " — the same as the other plan"}.` : "Neither plan finishes at this budget — raise the monthly amount."}</p>
    </section>
  </div>
  <section class="card">
    <h3>Debt payoff calculator</h3>
    <p class="card-sub">One debt on its own: how fast does a balance disappear at a fixed monthly payment?</p>
    <div class="calc-grid">
      <label class="field">Balance owed
        <input type="number" id="debt-balance" min="0" step="50" value="3200">
      </label>
      <label class="field">Annual interest rate (APR %)
        <input type="number" id="debt-apr" min="0" step="0.1" value="22.9">
      </label>
      <label class="field">Monthly payment
        <input type="number" id="debt-payment" min="0" step="10" value="150">
      </label>
    </div>
    <div class="split" id="debt-out"></div>
    <p class="fine">The household pays $450 a month on its debts — $195 of minimums plus a $255 extra payment — which is why the balance falls fast. Paying only the minimum would cost far more in interest.</p>
  </section>`;
}

// Debt math: months to pay off a balance at a fixed payment, and total interest.
export function payoff(balance, aprPct, payment) {
  const r = aprPct / 100 / 12;
  if (payment <= 0) return { months: Infinity, interest: Infinity, ok: false, why: "Enter a monthly payment above $0." };
  if (r === 0) return { months: Math.ceil(balance / payment), interest: 0, ok: true, why: "" };
  if (payment <= balance * r) {
    return { months: Infinity, interest: Infinity, ok: false, why: "That payment does not even cover the monthly interest — the balance would never fall." };
  }
  const months = Math.ceil(-Math.log(1 - (balance * r) / payment) / Math.log(1 + r));
  return { months, interest: Math.max(0, months * payment - balance), ok: true, why: "" };
}
