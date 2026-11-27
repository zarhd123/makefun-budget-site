// Hearth & Ledger — multi-debt payoff simulation (snowball vs avalanche).
// Pure math, no DOM: given debts [{id, name, balance, apr, min}] and a fixed
// monthly budget, simulate month by month. Every open debt accrues its
// interest, pays its minimum, and the leftover budget — the minimums of
// debts already paid off included — goes to one target debt: the smallest
// balance for snowball, the highest APR for avalanche. A debt is paid off
// the month its balance reaches zero; the order they fall is the plan.
//
// Returns { ok, months, interest, order } where order lists each debt with
// the month it was paid off, or { ok: false, why } when the budget does not
// even cover the minimums, or a minimum does not cover a balance's interest.

const CENT = 100;

function roundCents(n) {
  return Math.round(n * CENT) / CENT;
}

export function simulatePayoff(debts, monthlyBudget, method) {
  const open = debts.map((d) => ({ ...d, balance: roundCents(d.balance) }));
  const totalMin = open.reduce((s, d) => s + d.min, 0);
  if (monthlyBudget < totalMin) {
    return {
      ok: false,
      months: Infinity,
      interest: Infinity,
      order: [],
      why: `The $${monthlyBudget} monthly budget does not cover the $${totalMin} of minimum payments.`,
    };
  }
  // A minimum that does not cover its own interest means that debt grows.
  for (const d of open) {
    if (d.min <= (d.balance * d.apr) / 100 / 12) {
      return {
        ok: false,
        months: Infinity,
        interest: Infinity,
        order: [],
        why: `The $${d.min} minimum on ${d.name} does not cover its monthly interest — that balance would never fall.`,
      };
    }
  }

  let month = 0;
  let totalInterest = 0;
  const order = [];
  const closed = new Set();

  while (open.some((d) => d.balance > 0.005) && month < 600) {
    month += 1;
    // Target: smallest open balance (snowball) or highest APR (avalanche).
    const candidates = open.filter((d) => d.balance > 0.005);
    const target =
      method === "avalanche"
        ? candidates.reduce((a, b) => (b.apr > a.apr ? b : a))
        : candidates.reduce((a, b) => (b.balance < a.balance ? b : a));

    // Interest accrues on every open debt first.
    for (const d of candidates) {
      const interest = roundCents((d.balance * d.apr) / 100 / 12);
      d.balance = roundCents(d.balance + interest);
      totalInterest = roundCents(totalInterest + interest);
    }

    // Minimums on every open debt.
    let spent = 0;
    for (const d of candidates) {
      const pay = Math.min(d.min, d.balance);
      d.balance = roundCents(d.balance - pay);
      spent = roundCents(spent + pay);
    }

    // The leftover budget — plus any minimum freed by a paid-off debt —
    // goes to the target debt.
    let extra = roundCents(monthlyBudget - spent);
    if (extra > 0 && target.balance > 0.005) {
      const pay = Math.min(extra, target.balance);
      target.balance = roundCents(target.balance - pay);
      extra = roundCents(extra - pay);
    }

    // Record every debt that reached zero this month.
    for (const d of open) {
      if (d.balance <= 0.005 && !closed.has(d.id)) {
        closed.add(d.id);
        order.push({ id: d.id, name: d.name, month });
      }
    }
  }

  if (open.some((d) => d.balance > 0.005)) {
    return {
      ok: false,
      months: Infinity,
      interest: Infinity,
      order,
      why: "The plan did not finish within 50 years — check the budget and the minimums.",
    };
  }
  return { ok: true, months: month, interest: roundCents(totalInterest), order, why: "" };
}

// Both methods side by side, so the Planner can show them next to each other.
export function payoffComparison(debts, monthlyBudget) {
  return {
    snowball: simulatePayoff(debts, monthlyBudget, "snowball"),
    avalanche: simulatePayoff(debts, monthlyBudget, "avalanche"),
  };
}
