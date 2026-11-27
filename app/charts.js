// Hearth & Ledger — small SVG chart helpers. No libraries: every chart is drawn
// from the household's own numbers in data.js, so the site stays dependency-free
// and its first load stays small.

const GREEN = "#1f5c46";
const TERRA = "#c96f4a";
const GOLD = "#d9a441";
const SAGE = "#9db8a6";
const MIST = "#e4efe7";
const INK = "#1e2a24";
const MUTED = "#6b7a70";

// Escape text that goes into an SVG label.
export function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Vertical bar chart of monthly spending. months: [{label, spent}].
// Returns an SVG string, 100% wide, with a value label on each bar.
export function monthBars(months, opts = {}) {
  const w = opts.width || 560;
  const h = opts.height || 220;
  const padL = 8;
  const padB = 26;
  const padT = 28;
  const max = Math.max(...months.map((m) => m.spent)) * 1.08;
  const slot = (w - padL * 2) / months.length;
  const bw = Math.min(54, slot * 0.58);
  let out = `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Monthly spending, last six months">`;
  months.forEach((m, i) => {
    const bh = ((h - padT - padB) * m.spent) / max;
    const x = padL + slot * i + (slot - bw) / 2;
    const y = h - padB - bh;
    const last = i === months.length - 1;
    const fill = last ? TERRA : GREEN;
    const val = "$" + m.spent.toLocaleString("en-US");
    out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${bh.toFixed(1)}" rx="5" fill="${fill}">`;
    out += `<title>${esc(m.label)}: ${val} spent</title></rect>`;
    out += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">${val}</text>`;
    out += `<text x="${(x + bw / 2).toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="12" fill="${MUTED}">${esc(m.label)}</text>`;
  });
  out += `<line x1="${padL}" y1="${h - padB}" x2="${w - padL}" y2="${h - padB}" stroke="${MIST}" stroke-width="1"/>`;
  out += "</svg>";
  return out;
}

// Horizontal bars: planned vs actual per category. Returns an SVG string.
// Each row shows the category name, a planned track and an actual fill; rows
// over budget are drawn in terracotta, the rest in green.
export function budgetBars(categories, opts = {}) {
  const w = opts.width || 560;
  const rowH = 34;
  const labelW = 118;
  const valW = 64;
  const h = categories.length * rowH + 8;
  const max = Math.max(...categories.map((c) => Math.max(c.planned, c.actual))) * 1.05;
  const trackW = w - labelW - valW;
  let out = `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Planned versus actual spending by category">`;
  categories.forEach((c, i) => {
    const y = 8 + i * rowH;
    const midY = y + 11;
    const over = c.actual > c.planned;
    const plannedW = (trackW * c.planned) / max;
    const actualW = (trackW * c.actual) / max;
    out += `<text x="0" y="${midY + 4}" font-size="12.5" fill="${INK}">${esc(c.name)}</text>`;
    out += `<rect x="${labelW}" y="${y}" width="${plannedW.toFixed(1)}" height="9" rx="4.5" fill="${MIST}"/>`;
    out += `<rect x="${labelW}" y="${y + 11}" width="${actualW.toFixed(1)}" height="9" rx="4.5" fill="${over ? TERRA : GREEN}">`;
    out += `<title>${esc(c.name)}: planned $${c.planned}, actual $${c.actual}</title></rect>`;
    out += `<text x="${labelW + trackW + 8}" y="${midY + 4}" font-size="12" font-weight="700" fill="${over ? TERRA : INK}">$${c.actual}</text>`;
    out += `<text x="${labelW + trackW + 8}" y="${midY + 17}" font-size="11" fill="${MUTED}">of $${c.planned}</text>`;
  });
  out += "</svg>";
  return out;
}

// Donut of spending by category (excluding savings). Returns SVG + legend data.
// The legend is rendered as HTML by the caller from the same slices.
export function spendDonut(categories, opts = {}) {
  const size = opts.size || 190;
  const thick = opts.thick || 26;
  const r = size / 2 - thick / 2 - 2;
  const cx = size / 2;
  const cy = size / 2;
  const total = categories.reduce((s, c) => s + c.actual, 0);
  const palette = [GREEN, TERRA, GOLD, "#4a7d8c", "#8a6fa8", "#5d8a4f", "#b0783f", "#7a9e7e", "#a85d6e", "#6b7a70", "#3f6b58"];
  let out = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending split by category">`;
  let a0 = -Math.PI / 2;
  const slices = categories.map((c, i) => {
    const frac = total ? c.actual / total : 0;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const color = palette[i % palette.length];
    if (frac > 0.001) {
      out += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${thick}">`;
      out += `<title>${esc(c.name)}: $${c.actual} (${(frac * 100).toFixed(1)}%)</title></path>`;
    }
    a0 = a1;
    return { ...c, color, pct: frac * 100 };
  });
  out += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="21" font-weight="800" fill="${INK}">$${total.toLocaleString("en-US")}</text>`;
  out += `<text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11.5" fill="${MUTED}">spent in November</text>`;
  out += "</svg>";
  return { svg: out, slices };
}

// A thin progress bar (used for goals and savings rate). pct is 0..100.
export function progressBar(pct, color = GREEN) {
  const p = Math.max(0, Math.min(100, pct));
  return `<div class="bar" role="img" aria-label="${p.toFixed(0)} percent"><span style="width:${p.toFixed(1)}%;background:${color}"></span></div>`;
}
