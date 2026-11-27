// Hearth & Ledger — one render function per page. Each returns an HTML string
// for #view; main.js wires the controls after the HTML lands. All figures come
// from the state passed in (a live copy of data.js), so edits on the Budget,
// Transactions and Goals pages update the numbers everywhere at once.

import { HOUSEHOLD, money, categoryById, plannedTotal, actualTotal, spentTotal, savingsTotal } from "./data.js";
import { monthBars, budgetBars, spendDonut, progressBar } from "./charts.js";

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
  const ready = HOUSEHOLD.income - spent - saved;
  const rate = ((saved / HOUSEHOLD.income) * 100).toFixed(1);
  const over = state.categories.filter((c) => c.id !== "savings" && c.actual > c.planned);
  const topSpend = [...state.categories]
    .filter((c) => c.id !== "savings")
    .sort((a, b) => b.actual - a.actual)
    .slice(0, 6);
  const donut = spendDonut(state.categories.filter((c) => c.id !== "savings"));
  const bills = state.bills.slice(0, 5);
  const goals = state.goals.slice(0, 2);

  return `
  <div class="hero">
    <div>
      <p class="eyebrow">${HOUSEHOLD.month} · ${HOUSEHOLD.members}</p>
      <h1>November, on track.</h1>
      <p class="lede">${HOUSEHOLD.name} have spent ${money(spent)} of ${money(HOUSEHOLD.income)} take-home pay, saved ${money(saved)}, and still have ${money(ready)} ready to assign. Three categories are over budget — dining out is the one to watch.</p>
    </div>
    <div class="hero-card">
      <div class="hero-card-label">Savings rate</div>
      <div class="hero-card-value">${rate}%</div>
      <div class="hero-card-sub">Goal: 15% · ${money(HOUSEHOLD.income * 0.15 - saved)} more to reach it</div>
      ${progressBar((saved / HOUSEHOLD.income / 0.15) * 100, "#d9a441")}
    </div>
  </div>

  <div class="kpis">
    ${kpi("Take-home pay", money(HOUSEHOLD.income), "Two salaries, after tax")}
    ${kpi("Spent so far", money(spent), "Excluding the savings transfer")}
    ${kpi("Saved", money(saved), `${rate}% of income`, "good")}
    ${kpi("Ready to assign", money(ready), "Not yet given a job", ready < 0 ? "bad" : "")}
  </div>

  <div class="grid-2">
    <section class="card">
      ${sectionHead("Spending, last six months", "Monthly spending excluding savings. November is the lowest since June.")}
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
      <p class="card-link"><a href="#/transactions">See recent transactions →</a></p>
    </section>
  </div>

  <section class="card">
    ${sectionHead("Goals at a glance", "Two of four savings goals — the rest live on the Goals page.")}
    <div class="goals-mini">${goals
      .map(
        (g) => `<div class="goal-mini"><div class="goal-top"><b>${g.name}</b><span>${money(g.saved)} of ${money(g.target)}</span></div>${progressBar((g.saved / g.target) * 100)}<div class="goal-pct">${((g.saved / g.target) * 100).toFixed(0)}% there · ${money(g.target - g.saved)} to go</div></div>`
      )
      .join("")}</div>
    <p class="card-link"><a href="#/goals">All savings goals →</a></p>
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
    .map(
      (g) => `<article class="goal-card">
        <h3>${g.name}</h3>
        <p class="goal-note">${g.note}</p>
        <div class="goal-nums"><b>${money(g.saved)}</b><span>of ${money(g.target)}</span></div>
        ${progressBar((g.saved / g.target) * 100, g.saved / g.target >= 0.7 ? "#1f5c46" : "#d9a441")}
        <div class="goal-pct">${((g.saved / g.target) * 100).toFixed(0)}% there · ${money(g.target - g.saved)} to go</div>
        <div class="goal-actions">
          <button type="button" data-goal="${g.id}" data-add="25">Add $25</button>
          <button type="button" data-goal="${g.id}" data-add="50">Add $50</button>
          <button type="button" data-goal="${g.id}" data-add="100">Add $100</button>
        </div>
      </article>`
    )
    .join("");
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  ${sectionHead("Savings goals", `${money(totalSaved)} saved toward ${money(totalTarget)} across four goals. Tap a button — the bars move immediately.`)}
  <div class="goals-grid">${cards}</div>
  <p class="fine">The household auto-transfers ${money(750)} to savings on payday and splits it: $300 emergency, $200 vacation, $150 car, $100 college.</p>`;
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
  return `
  ${sectionHead("Planner", "Two tools the household actually uses: the 50/30/20 split and a debt payoff calculator. Change any number — the answers update live.")}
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
      <h3>Debt payoff calculator</h3>
      <p class="card-sub">How fast does a balance disappear at a fixed monthly payment?</p>
      <label class="field">Balance owed
        <input type="number" id="debt-balance" min="0" step="50" value="3200">
      </label>
      <label class="field">Annual interest rate (APR %)
        <input type="number" id="debt-apr" min="0" step="0.1" value="22.9">
      </label>
      <label class="field">Monthly payment
        <input type="number" id="debt-payment" min="0" step="10" value="150">
      </label>
      <div class="split" id="debt-out"></div>
      <p class="fine">The household pays $450 a month on its card — $150 minimum plus a $300 extra payment — which is why the balance falls fast. Paying only the minimum would cost far more in interest.</p>
    </section>
  </div>`;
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
