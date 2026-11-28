// Hearth & Ledger — the Alvarez household's budget data (November 2026).
// Every figure on the site comes from this file; nothing is fetched from the network.
// Amounts are US dollars. "planned" is the budget set at the start of the month,
// "actual" is what the household has spent so far in November.

export const HOUSEHOLD = {
  name: "The Alvarez Family",
  members: "2 adults + 2 kids (ages 9 and 6)",
  home: "3-bedroom house, Austin TX",
  month: "November 2026",
  income: 6850, // monthly take-home pay, both salaries combined
  note: "Figures are the household's own November numbers, updated 26 Nov 2026.",
};

// Budget categories. Savings is a transfer to savings, not spending, so the
// dashboard counts "spent" as actual minus savings.
export const CATEGORIES = [
  { id: "housing", name: "Housing", icon: "⌂", planned: 1850, actual: 1850, note: "Mortgage + insurance" },
  { id: "groceries", name: "Groceries", icon: "◉", planned: 720, actual: 684, note: "Weekly shops, incl. farmers' market" },
  { id: "utilities", name: "Utilities", icon: "⚡", planned: 310, actual: 296, note: "Electric, water, internet, phone" },
  { id: "transport", name: "Transport", icon: "➤", planned: 420, actual: 438, note: "Fuel, bus passes, one oil change" },
  { id: "dining", name: "Dining out", icon: "✦", planned: 240, actual: 287, note: "Takeout + two family dinners" },
  { id: "entertainment", name: "Entertainment", icon: "♪", planned: 150, actual: 132, note: "Streaming, movies, kids' arcade" },
  { id: "health", name: "Health", icon: "✚", planned: 280, actual: 265, note: "Pharmacy, dentist check-up" },
  { id: "kids", name: "Kids & school", icon: "✎", planned: 380, actual: 402, note: "School lunches, soccer fees, books" },
  { id: "clothing", name: "Clothing", icon: "◍", planned: 120, actual: 86, note: "Winter jackets for the kids" },
  { id: "debt", name: "Debt payoff", icon: "↺", planned: 450, actual: 450, note: "Extra payment on the credit card" },
  { id: "personal", name: "Personal", icon: "☺", planned: 180, actual: 164, note: "Haircuts, gifts, pocket money" },
  { id: "savings", name: "Savings", icon: "▣", planned: 750, actual: 750, note: "Auto-transfer on payday" },
];

// Monthly spending (excluding savings) for the last six months.
export const MONTHS = [
  { label: "Jun", spent: 4980 },
  { label: "Jul", spent: 5120 },
  { label: "Aug", spent: 4960 },
  { label: "Sep", spent: 5210 },
  { label: "Oct", spent: 5180 },
  { label: "Nov", spent: 5054 },
];

// Recent transactions, newest first. The table shows the 30 latest of 87 this month.
export const TRANSACTIONS = [
  { date: "2026-11-26", merchant: "Whole Foods Market", category: "groceries", amount: 142.38 },
  { date: "2026-11-25", merchant: "Shell — fuel", category: "transport", amount: 48.20 },
  { date: "2026-11-25", merchant: "Netflix", category: "entertainment", amount: 15.49 },
  { date: "2026-11-24", merchant: "Austin Energy", category: "utilities", amount: 132.40 },
  { date: "2026-11-24", merchant: "Chipotle", category: "dining", amount: 38.60 },
  { date: "2026-11-23", merchant: "Target — kids' jackets", category: "clothing", amount: 86.00 },
  { date: "2026-11-23", merchant: "CVS Pharmacy", category: "health", amount: 42.15 },
  { date: "2026-11-22", merchant: "HEB Grocery", category: "groceries", amount: 118.64 },
  { date: "2026-11-22", merchant: "AMC Theatres", category: "entertainment", amount: 54.00 },
  { date: "2026-11-21", merchant: "Uber", category: "transport", amount: 22.75 },
  { date: "2026-11-21", merchant: "Soccer club fees", category: "kids", amount: 120.00 },
  { date: "2026-11-20", merchant: "AT&T Internet", category: "utilities", amount: 79.00 },
  { date: "2026-11-20", merchant: "Domino's Pizza", category: "dining", amount: 27.40 },
  { date: "2026-11-19", merchant: "Costco", category: "groceries", amount: 96.20 },
  { date: "2026-11-19", merchant: "Great Clips", category: "personal", amount: 48.00 },
  { date: "2026-11-18", merchant: "Chevron — fuel", category: "transport", amount: 52.10 },
  { date: "2026-11-18", merchant: "Amazon — school books", category: "kids", amount: 64.90 },
  { date: "2026-11-17", merchant: "Olive Garden", category: "dining", amount: 86.30 },
  { date: "2026-11-17", merchant: "Spotify", category: "entertainment", amount: 11.99 },
  { date: "2026-11-16", merchant: "Walgreens", category: "health", amount: 58.20 },
  { date: "2026-11-15", merchant: "HEB Grocery", category: "groceries", amount: 134.55 },
  { date: "2026-11-15", merchant: "Jiffy Lube — oil change", category: "transport", amount: 89.00 },
  { date: "2026-11-14", merchant: "City of Austin — water", category: "utilities", amount: 61.30 },
  { date: "2026-11-14", merchant: "School lunch account", category: "kids", amount: 85.00 },
  { date: "2026-11-13", merchant: "Trader Joe's", category: "groceries", amount: 74.80 },
  { date: "2026-11-13", merchant: "Panera Bread", category: "dining", amount: 44.15 },
  { date: "2026-11-12", merchant: "T-Mobile", category: "utilities", amount: 95.00 },
  { date: "2026-11-12", merchant: "Old Navy", category: "clothing", amount: 0.00 },
  { date: "2026-11-11", merchant: "Dentist — check-up", category: "health", amount: 120.00 },
  { date: "2026-11-11", merchant: "Starbucks", category: "dining", amount: 18.90 },
];

// Upcoming bills after today. `day` is the December due day (the calendar
// page renders December 2026 from it); `paid` is toggled on the Bills page.
export const BILLS = [
  { due: "Dec 1", day: 1, name: "Mortgage", amount: 1850, autopay: true, paid: false },
  { due: "Dec 5", day: 5, name: "Electric bill (est.)", amount: 140, autopay: false, paid: false },
  { due: "Dec 8", day: 8, name: "Internet", amount: 79, autopay: true, paid: false },
  { due: "Dec 12", day: 12, name: "Car insurance", amount: 168, autopay: true, paid: false },
  { due: "Dec 15", day: 15, name: "Gym membership", amount: 45, autopay: true, paid: false },
  { due: "Dec 18", day: 18, name: "Water bill (est.)", amount: 62, autopay: false, paid: false },
  { due: "Dec 20", day: 20, name: "Mobile phones", amount: 95, autopay: true, paid: false },
];

// Savings goals. `monthly` is what the household puts to each goal every
// month (the $750 payday transfer, split $300 / $200 / $150 / $100).
export const GOALS = [
  { id: "emergency", name: "Emergency fund", saved: 4200, target: 6000, monthly: 300, note: "6 months of essentials is the goal" },
  { id: "vacation", name: "Family vacation — Bali, Jul 2027", saved: 1850, target: 2500, monthly: 200, note: "Flights + 7 nights for four" },
  { id: "car", name: "New car", saved: 3400, target: 8000, monthly: 150, note: "Down payment, replacing the 2012 Civic" },
  { id: "college", name: "Kids' college fund", saved: 2100, target: 10000, monthly: 100, note: "529 plan, $150 a month" },
];

// The Alvarez adults split every shared bill 60/40: Mara pays the larger
// share, Sam the smaller one. Every December bill is a shared household bill.
export const SPLIT = {
  members: [
    { name: "Mara", share: 0.6 },
    { name: "Sam", share: 0.4 },
  ],
  note: "The Alvarez adults split shared bills 60/40.",
};

// Days left in November from the date this data is current as of (26 Nov).
export const DAYS_LEFT_IN_MONTH = 4;

// Recurring subscriptions. `cost` is per period; `next` is the next charge
// date in December. The audit page lets the household cancel any of them
// and see the saving at once. Netflix and Spotify also appear in the
// November transactions at the same amounts; the gym matches the Dec 15 bill.
export const SUBSCRIPTIONS = [
  { id: "netflix", name: "Netflix", cost: 15.49, period: "month", next: "Dec 25", category: "entertainment", note: "Standard plan, 2 screens" },
  { id: "spotify", name: "Spotify", cost: 11.99, period: "month", next: "Dec 17", category: "entertainment", note: "Family plan" },
  { id: "prime", name: "Amazon Prime", cost: 14.99, period: "month", next: "Dec 3", category: "personal", note: "Delivery + video" },
  { id: "icloud", name: "iCloud+ 200 GB", cost: 2.99, period: "month", next: "Dec 9", category: "utilities", note: "Photo backup for four phones" },
  { id: "gym", name: "Austin Fitness Co-op", cost: 45.0, period: "month", next: "Dec 15", category: "health", note: "Family membership, both adults" },
  { id: "abcmouse", name: "ABCmouse", cost: 9.99, period: "month", next: "Dec 11", category: "kids", note: "Learning app for the 6-year-old" },
];

// Every subscription here is monthly, so the monthly cost is the cost itself.
export function subscriptionMonthly(sub) {
  return sub.period === "year" ? sub.cost / 12 : sub.cost;
}

// The household's debts. Minimums total $195 a month; the household budgets
// $450 a month for debt, so $255 of extra payment is aimed at one debt at
// a time. Snowball aims the extra at the smallest balance first, avalanche
// at the highest APR first — the two orders differ from the second debt on,
// which is what makes the comparison worth showing.
export const DEBTS = [
  { id: "store", name: "Store card", balance: 640, apr: 26.9, min: 25, note: "Furniture store card" },
  { id: "credit", name: "Credit card", balance: 3200, apr: 22.9, min: 95, note: "Main card, $150 minimum + $300 extra in v1" },
  { id: "personal", name: "Personal loan", balance: 1850, apr: 11.5, min: 75, note: "Credit-union loan, fixed rate" },
];

export const DEBT_BUDGET = 450; // dollars a month the household puts to debt

// Helpers shared by every view. Money is formatted as US dollars, no cents
// on big figures, cents on transactions.
export function money(n, cents = false) {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { name: id, icon: "•" };
}

export function plannedTotal() {
  return CATEGORIES.reduce((s, c) => s + c.planned, 0);
}

export function actualTotal() {
  return CATEGORIES.reduce((s, c) => s + c.actual, 0);
}

// Spending excluding the savings transfer.
export function spentTotal() {
  return CATEGORIES.filter((c) => c.id !== "savings").reduce((s, c) => s + c.actual, 0);
}

export function savingsTotal() {
  const s = CATEGORIES.find((c) => c.id === "savings");
  return s ? s.actual : 0;
}

// Safe to spend: money not yet given a job — income minus what is spent and
// saved so far. It is safe because every category is already funded.
export function safeToSpend() {
  return HOUSEHOLD.income - spentTotal() - savingsTotal();
}

// Zero-based envelope math. Assigned is the planned total: every dollar of
// it sits in one of the 12 envelopes. Unassigned is the income no envelope
// holds yet. What is left in the envelopes is assigned minus spent — and
// unassigned plus left-in-envelopes is exactly the safe-to-spend figure.
export function assignedTotal() {
  return plannedTotal();
}

export function unassignedIncome() {
  return HOUSEHOLD.income - plannedTotal();
}

export function envelopeLeft() {
  return plannedTotal() - actualTotal();
}

// When a savings goal is reached at its monthly contribution, counted from
// November 2026. Returns the months it takes and the month it lands in.
export function goalProjection(goal) {
  const remaining = Math.max(0, goal.target - goal.saved);
  if (!(goal.monthly > 0)) return { months: Infinity, label: "—" };
  const months = Math.ceil(remaining / goal.monthly);
  const done = new Date(2026, 10 + months, 1);
  return {
    months,
    label: done.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
  };
}

// Split a shared total between the household's adults, by their agreed share.
export function splitShares(total) {
  return SPLIT.members.map((m) => ({
    ...m,
    amount: Math.round(total * m.share * 100) / 100,
  }));
}

// Shared bills: every December bill is a household bill, split 60/40.
export function sharedBillsTotal() {
  return BILLS.reduce((s, b) => s + b.amount, 0);
}
