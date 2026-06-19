/* Dependency-free SVG charts. Return HTML strings. */
const NS = 'xmlns="http://www.w3.org/2000/svg"';

export function donut(segments) {
  const total = segments.reduce((a, s) => a + s.value, 0);
  const r = 16, c = 2 * Math.PI * r, cx = 21, cy = 21;
  if (!total) return `<svg ${NS} viewBox="0 0 42 42" class="chart-donut"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="6"/></svg>`;
  let off = 0;
  const arcs = segments.filter((s) => s.value > 0).map((s) => {
    const frac = s.value / total;
    const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="6" stroke-dasharray="${(frac * c).toFixed(2)} ${(c - frac * c).toFixed(2)}" stroke-dashoffset="${(-off * c).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"><title>${s.label}: ${s.value}</title></circle>`;
    off += frac; return el;
  }).join("");
  return `<svg ${NS} viewBox="0 0 42 42" class="chart-donut">${arcs}<text x="${cx}" y="${cy + 1.5}" text-anchor="middle" font-size="9" font-weight="800" fill="var(--text)">${total}</text></svg>`;
}

export function bars(rows) {
  const w = 320, h = 120, pad = 6, base = 16;
  const max = Math.max(1, ...rows.map((r) => r.count));
  const n = rows.length || 1;
  const slot = (w - pad * 2) / n;
  const bw = Math.min(28, slot * 0.62);
  return `<svg ${NS} viewBox="0 0 ${w} ${h}" class="chart-bars" preserveAspectRatio="xMidYMid meet">${rows.map((r, i) => {
    const bh = (r.count / max) * (h - base - 14);
    const x = pad + i * slot + (slot - bw) / 2;
    const y = h - base - bh;
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(bh, 0.5).toFixed(1)}" rx="3" fill="var(--brand)"><title>${r.label}: ${r.count}</title></rect>` +
      (r.count ? `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 3).toFixed(1)}" text-anchor="middle" font-size="9" fill="var(--muted)">${r.count}</text>` : "") +
      `<text x="${(x + bw / 2).toFixed(1)}" y="${h - 4}" text-anchor="middle" font-size="8" fill="var(--muted)">${r.label}</text>`;
  }).join("")}</svg>`;
}
