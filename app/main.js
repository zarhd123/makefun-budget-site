// Hearth & Ledger — router and wiring. The site is one page with hash routes:
// #/ dashboard, #/budget, #/transactions, #/goals, #/planner.
// State is a live copy of data.js: edits on the Budget, Transactions and
// Goals pages change the numbers the other pages show, until the page reloads.

import { HOUSEHOLD, CATEGORIES, MONTHS, TRANSACTIONS, BILLS, GOALS, money, categoryById } from "./data.js";
import { renderDashboard, renderBudget, renderEnvelopes, renderTransactions, transactionRow, renderGoals, renderPlanner, renderBills, renderSubscriptions, renderForecast, forecastPoints, renderInsights, payoff } from "./views.js";
import { forecastLine } from "./charts.js";

const state = {
  categories: CATEGORIES.map((c) => ({ ...c })),
  months: MONTHS.map((m) => ({ ...m })),
  transactions: TRANSACTIONS.map((t) => ({ ...t })),
  bills: BILLS.map((b) => ({ ...b })),
  goals: GOALS.map((g) => ({ ...g })),
  txQuery: "",
  txFilter: "",
  txSort: "date-desc",
  cancelled: [], // subscription ids the household cancelled in the audit
  debtMethod: "avalanche", // the payoff plan the household follows
};

const ROUTES = {
  "/": { title: "Dashboard", render: renderDashboard },
  "/budget": { title: "Budget", render: renderBudget },
  "/envelopes": { title: "Envelopes", render: renderEnvelopes },
  "/transactions": { title: "Transactions", render: renderTransactions },
  "/goals": { title: "Goals", render: renderGoals },
  "/planner": { title: "Planner", render: renderPlanner },
  "/bills": { title: "Bills", render: renderBills },
  "/subscriptions": { title: "Subscriptions", render: renderSubscriptions },
  "/forecast": { title: "Forecast", render: renderForecast },
  "/insights": { title: "Insights", render: renderInsights },
};

const view = document.getElementById("view");
const navLinks = [...document.querySelectorAll("[data-route]")];

function route() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const match = ROUTES[hash] || ROUTES["/"];
  navLinks.forEach((a) => a.classList.toggle("active", a.dataset.route === hash));
  view.innerHTML = match.render(state);
  document.title = `Hearth & Ledger — ${match.title}`;
  wire(hash);
  window.scrollTo(0, 0);
}

// ---- per-page wiring ---------------------------------------------------------
function wire(hash) {
  if (hash === "/budget") wireBudget();
  if (hash === "/transactions") wireTransactions();
  if (hash === "/goals") wireGoals();
  if (hash === "/planner") wirePlanner();
  if (hash === "/bills") wireBills();
  if (hash === "/subscriptions") wireSubscriptions();
  if (hash === "/forecast") wireForecast();
  // Insights is a computed read-only page: nothing to wire.
}

// Marking a bill paid flips its state and re-renders the calendar and totals.
function wireBills() {
  view.querySelectorAll(".bill-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bill = state.bills.find((b) => b.day === Number(btn.dataset.bill));
      if (!bill) return;
      bill.paid = !bill.paid;
      route();
    });
  });
}

// Cancelling a subscription removes it from the kept totals at once.
function wireSubscriptions() {
  view.querySelectorAll(".sub-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.sub;
      const i = state.cancelled.indexOf(id);
      if (i >= 0) state.cancelled.splice(i, 1);
      else state.cancelled.push(id);
      route();
    });
  });
}

// Forecast sliders: every move recomputes the chart, the summary and the
// surplus box from the same forecastPoints helper the view renders with.
function wireForecast() {
  const income = document.getElementById("fc-income");
  const savings = document.getElementById("fc-savings");
  const expense = document.getElementById("fc-expense");
  const chart = document.getElementById("fc-chart");
  const summary = document.getElementById("fc-summary");
  const out = document.getElementById("fc-out");
  const paint = () => {
    const dIncome = Number(income.value) || 0;
    const save = Number(savings.value) || 0;
    const extra = Number(expense.value) || 0;
    document.getElementById("fc-income-val").textContent = money(HOUSEHOLD.income + dIncome);
    document.getElementById("fc-savings-val").textContent = money(save);
    document.getElementById("fc-expense-val").textContent = money(extra);
    const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);
    const { points, monthlyNet } = forecastPoints(state, dIncome, save, extra);
    chart.innerHTML = forecastLine(points, goalsTarget);
    const end = points[points.length - 1].value;
    const monthsToTarget = monthlyNet > 0 ? Math.ceil((goalsTarget - points[0].value) / monthlyNet) : Infinity;
    summary.textContent =
      monthlyNet > 0
        ? `With these settings the household reaches its combined ${money(goalsTarget)} goal in about ${monthsToTarget} months.`
        : `With these settings the balance falls each month — the household would not reach its ${money(goalsTarget)} goal.`;
    out.innerHTML = `
      <div><span>Monthly surplus with these settings</span><b>${money(monthlyNet)}</b></div>
      <div><span>Balance in November 2027</span><b>${money(end)}</b></div>`;
  };
  [income, savings, expense].forEach((el) => el.addEventListener("input", paint));
}

// Editing a planned amount recomputes the totals and the status badges at once.
function wireBudget() {
  view.querySelectorAll(".plan-input").forEach((input) => {
    input.addEventListener("input", () => {
      const cat = state.categories.find((c) => c.id === input.dataset.cat);
      if (!cat) return;
      cat.planned = Math.max(0, Number(input.value) || 0);
      route();
      const again = view.querySelector(`#plan-${cat.id}`);
      if (again) {
        again.focus();
        again.setSelectionRange(again.value.length, again.value.length);
      }
    });
  });
}

function filteredTransactions() {
  let list = [...state.transactions];
  if (state.txFilter) list = list.filter((t) => t.category === state.txFilter);
  if (state.txQuery) {
    const q = state.txQuery.toLowerCase();
    list = list.filter((t) => t.merchant.toLowerCase().includes(q));
  }
  const by = {
    "date-desc": (a, b) => (a.date < b.date ? 1 : -1),
    "date-asc": (a, b) => (a.date > b.date ? 1 : -1),
    "amount-desc": (a, b) => b.amount - a.amount,
    "amount-asc": (a, b) => a.amount - b.amount,
    "merchant-asc": (a, b) => a.merchant.localeCompare(b.merchant),
  };
  return list.sort(by[state.txSort]);
}

function paintTransactions() {
  const body = document.getElementById("tx-body");
  const count = document.getElementById("tx-count");
  if (!body || !count) return;
  const list = filteredTransactions();
  body.innerHTML = list.map(transactionRow).join("");
  const shown = list.reduce((s, t) => s + t.amount, 0);
  count.textContent = `Showing ${list.length} of ${state.transactions.length} transactions · ${money(shown, true)} in view`;
}

function wireTransactions() {
  paintTransactions();
  const search = document.getElementById("tx-search");
  const filter = document.getElementById("tx-filter");
  search.value = state.txQuery;
  filter.value = state.txFilter;
  search.addEventListener("input", () => {
    state.txQuery = search.value;
    paintTransactions();
  });
  filter.addEventListener("change", () => {
    state.txFilter = filter.value;
    paintTransactions();
  });
  view.querySelectorAll(".sort-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.sort === state.txSort);
    btn.addEventListener("click", () => {
      state.txSort = btn.dataset.sort;
      view.querySelectorAll(".sort-btn").forEach((b) => b.classList.toggle("active", b === btn));
      paintTransactions();
    });
  });
  document.getElementById("tx-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const t = {
      date: document.getElementById("tx-date").value,
      merchant: document.getElementById("tx-merchant").value.trim(),
      category: document.getElementById("tx-category").value,
      amount: Number(document.getElementById("tx-amount").value),
    };
    if (!t.merchant || !(t.amount > 0)) return;
    state.transactions.unshift(t);
    const cat = state.categories.find((c) => c.id === t.category);
    if (cat) cat.actual = Math.round((cat.actual + t.amount) * 100) / 100;
    e.target.reset();
    document.getElementById("tx-date").value = "2026-11-26";
    paintTransactions();
  });

  // Export CSV: downloads exactly the transactions in view (after search,
  // filter and sort), then says what it wrote so the action is visible.
  document.getElementById("tx-export").addEventListener("click", () => {
    const list = filteredTransactions();
    const header = "date,merchant,category,amount";
    const lines = list.map((t) => {
      const merchant = `"${t.merchant.replaceAll('"', '""')}"`;
      return `${t.date},${merchant},${categoryById(t.category).name},${t.amount.toFixed(2)}`;
    });
    const csv = [header, ...lines].join("\n") + "\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hearth-ledger-transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
    const total = list.reduce((s, t) => s + t.amount, 0);
    document.getElementById("tx-export-note").textContent =
      `Exported ${list.length} transactions (${money(total, true)}) as hearth-ledger-transactions.csv — ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}.`;
  });
}

// Goal buttons add money and re-render the page with the new progress.
function wireGoals() {
  view.querySelectorAll("[data-goal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const goal = state.goals.find((g) => g.id === btn.dataset.goal);
      if (!goal) return;
      goal.saved = Math.min(goal.target, goal.saved + Number(btn.dataset.add));
      route();
    });
  });
}

// Planner calculators: every input re-computes its answers live.
function wirePlanner() {
  // Choosing a payoff plan marks it as the one the household follows.
  view.querySelectorAll(".method-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.debtMethod = btn.dataset.method;
      route();
    });
  });

  const incomeInput = document.getElementById("rule-income");
  const split = document.getElementById("rule-split");
  incomeInput.addEventListener("input", () => {
    const income = Math.max(0, Number(incomeInput.value) || 0);
    split.innerHTML = `
      <div><span>Needs · 50%</span><b>${money(income * 0.5)}</b></div>
      <div><span>Wants · 30%</span><b>${money(income * 0.3)}</b></div>
      <div><span>Savings · 20%</span><b>${money(income * 0.2)}</b></div>`;
  });

  const balance = document.getElementById("debt-balance");
  const apr = document.getElementById("debt-apr");
  const payment = document.getElementById("debt-payment");
  const out = document.getElementById("debt-out");
  const paintDebt = () => {
    const r = payoff(Number(balance.value) || 0, Number(apr.value) || 0, Number(payment.value) || 0);
    if (!r.ok) {
      out.innerHTML = `<div class="debt-warn">${r.why}</div>`;
      return;
    }
    const years = Math.floor(r.months / 12);
    const months = r.months % 12;
    const done = new Date(2026, 10 + r.months, 26);
    out.innerHTML = `
      <div><span>Debt-free in</span><b>${years ? `${years} yr ` : ""}${months} mo</b></div>
      <div><span>Total interest</span><b>${money(Math.round(r.interest))}</b></div>
      <div><span>Paid off around</span><b>${done.toLocaleDateString("en-US", { month: "short", year: "numeric" })}</b></div>`;
  };
  [balance, apr, payment].forEach((el) => el.addEventListener("input", paintDebt));
  paintDebt();
}

window.addEventListener("hashchange", route);
route();
