// Hearth & Ledger — router and wiring. The site is one page with hash routes:
// #/ dashboard, #/budget, #/transactions, #/goals, #/planner.
// State is a live copy of data.js: edits on the Budget, Transactions and
// Goals pages change the numbers the other pages show, until the page reloads.

import { HOUSEHOLD, CATEGORIES, MONTHS, TRANSACTIONS, BILLS, GOALS, money, categoryById } from "./data.js";
import { renderDashboard, renderBudget, renderTransactions, transactionRow, renderGoals, renderPlanner, payoff } from "./views.js";

const state = {
  categories: CATEGORIES.map((c) => ({ ...c })),
  months: MONTHS.map((m) => ({ ...m })),
  transactions: TRANSACTIONS.map((t) => ({ ...t })),
  bills: BILLS.map((b) => ({ ...b })),
  goals: GOALS.map((g) => ({ ...g })),
  txQuery: "",
  txFilter: "",
  txSort: "date-desc",
};

const ROUTES = {
  "/": { title: "Dashboard", render: renderDashboard },
  "/budget": { title: "Budget", render: renderBudget },
  "/transactions": { title: "Transactions", render: renderTransactions },
  "/goals": { title: "Goals", render: renderGoals },
  "/planner": { title: "Planner", render: renderPlanner },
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
