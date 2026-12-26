// Fields of a long overhead line above flat ground (2-D, quasi-static). Phasors are [real, imaginary], rms.
export const LIMIT = { e: 5000, b: 200e-6 };                     // ICNIRP 2010 reference levels, general public, 50 Hz
const EPS = 8.8541878128e-12, MU = 4e-7 * Math.PI;
// Typical assumed shapes: heights above the lowest conductor and distances from the tower axis, in metres.
export const LINES = {
  132: { kv: 132, x: [3.4, 3.8, 3.4], y: [0, 4.2, 8.4], bundle: 1, gap: 0, r: 0.0141, amps: 400, clear: 7, wire: [[-1.5, 12.5], [1.5, 12.5]] },
  220: { kv: 220, x: [4.8, 5.6, 4.8], y: [0, 6.2, 12.4], bundle: 2, gap: 0.4, r: 0.0141, amps: 800, clear: 8, wire: [[-3, 18], [3, 18]] },
  500: { kv: 500, x: [8.5, 10.5, 8.5], y: [0, 11, 22], bundle: 4, gap: 0.45, r: 0.0141, amps: 1500, clear: 14, wire: [[-7, 31], [7, 31]] },
};
export const ORDERS = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];  // second circuit, from top to bottom; the first is always ABC
const ang = { A: 0, B: -2 * Math.PI / 3, C: 2 * Math.PI / 3 };

export function solve(a, b) { // real matrix, several right-hand sides, partial pivoting
  const n = a.length, m = a.map((r, i) => [...r, ...b[i]]), w = m[0].length;
  for (let c = 0; c < n; c++) { let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(m[i][c]) > Math.abs(m[p][c])) p = i; [m[c], m[p]] = [m[p], m[c]];
    for (let i = c + 1; i < n; i++) { const f = m[i][c] / m[c][c]; if (f) for (let k = c; k < w; k++) m[i][k] -= f * m[c][k]; } }
  for (let c = n - 1; c >= 0; c--) for (let k = n; k < w; k++) { for (let i = c + 1; i < n; i++) m[c][k] -= m[c][i] * m[i][k]; m[c][k] /= m[c][c]; }
  return m.map((r) => r.slice(n));
}
// exact = true places 8 charges in every sub-conductor instead of one, as an independent check.
export function build({ type = 500, order = 'ABC', clear, amps, volts = 1.05, single = false, exact = false } = {}) {
  const L = LINES[type], h = clear ?? L.clear, I = amps ?? L.amps, V = L.kv * 1e3 * volts / Math.sqrt(3), cond = [];
  const add = (x, y, r, name, side) => { const n = name ? L.bundle : 1, R = n > 1 ? L.gap / (2 * Math.sin(Math.PI / n)) : 0; for (let k = 0; k < n; k++) { const t = 2 * Math.PI * k / n + (n === 4 ? Math.PI / 4 : 0); cond.push({ x: x + R * Math.cos(t), y: y + R * Math.sin(t), r, name, side, cx: x, cy: y, v: name ? [V * Math.cos(ang[name]), V * Math.sin(ang[name])] : [0, 0], i: name ? [I / n * Math.cos(ang[name]), I / n * Math.sin(ang[name])] : [0, 0] }); } };
  for (const side of single ? [-1] : [-1, 1]) for (let k = 0; k < 3; k++) add(side * L.x[k], h + L.y[k], L.r, (side < 0 ? 'ABC' : order)[2 - k], side);
  for (const [x, y] of L.wire) add(x, h + y, 0.006, '', 0);
  const src = [], pts = [], M = exact ? 8 : 1; cond.forEach((c, k) => { for (let j = 0; j < M; j++) { const t = 2 * Math.PI * (j + 0.5) / M; src.push({ k, x: c.x + (exact ? 0.5 * c.r * Math.cos(t) : 0), y: c.y + (exact ? 0.5 * c.r * Math.sin(t) : 0) }); pts.push({ k, x: c.x + c.r * Math.cos(t), y: c.y + c.r * Math.sin(t) }); } });
  const P = pts.map((p, i) => src.map((s, j) => { const d = exact ? Math.hypot(p.x - s.x, p.y - s.y) : i === j ? cond[i].r : Math.hypot(src[i].x - s.x, src[i].y - s.y), e = exact ? p : src[i]; return Math.log(Math.hypot(e.x - s.x, e.y + s.y) / d) / (2 * Math.PI * EPS); }));
  const q = solve(P, pts.map((p) => cond[p.k].v)); return { L, h, V, cond, src: src.map((s, i) => ({ ...s, q: q[i] })) };
}
export function electric(m, x, y) { // V/m: rms components and the larger axis of the field ellipse
  let a = 0, b = 0, c = 0, d = 0; for (const s of m.src) { const dx = x - s.x, u = y - s.y, w = y + s.y, p = 1 / (dx * dx + u * u), g = 1 / (dx * dx + w * w), ex = dx * (p - g), ey = u * p - w * g; a += s.q[0] * ex; b += s.q[1] * ex; c += s.q[0] * ey; d += s.q[1] * ey; }
  const k = 1 / (2 * Math.PI * EPS); return size(a * k, b * k, c * k, d * k);
}
export function magnetic(m, x, y) { let a = 0, b = 0, c = 0, d = 0; for (const s of m.cond) { const dx = x - s.x, dy = y - s.y, g = 1 / (dx * dx + dy * dy); a -= s.i[0] * dy * g; b -= s.i[1] * dy * g; c += s.i[0] * dx * g; d += s.i[1] * dx * g; } const k = MU / (2 * Math.PI); return size(a * k, b * k, c * k, d * k); }
const size = (a, b, c, d) => { const total = Math.sqrt(a * a + b * b + c * c + d * d); return { total, parts: [a, b, c, d] }; };
export function profile(m, half = 60, step = 0.5, y = 1) { const o = []; for (let x = -half; x <= half + 1e-9; x += step) o.push([x, electric(m, x, y).total, magnetic(m, x, y).total]); return o; }
export const peak = (m) => { let e = 0, b = 0; for (const [, p, q] of profile(m, 40, 0.5)) { e = Math.max(e, p); b = Math.max(b, q); } return { e, b }; };
// Highest field on a conductor surface, kV/cm rms. It decides corona loss and noise.
export function surface(m) { let best = 0; for (const c of m.cond) { if (!c.name) continue; const self = m.src[m.cond.indexOf(c)].q, ks = 1 / (2 * Math.PI * EPS); let ax = 0, ay = 0, bx = 0, by = 0; for (const s of m.src) { const w = c.y + s.y, dx = c.x - s.x, g = 1 / (dx * dx + w * w); let ex = -dx * g, ey = -w * g; if (s.k !== m.cond.indexOf(c)) { const u = c.y - s.y, p = 1 / (dx * dx + u * u); ex += dx * p; ey += u * p; } ax += s.q[0] * ex; ay += s.q[0] * ey; bx += s.q[1] * ex; by += s.q[1] * ey; }
  for (let k = 0; k < 24; k++) { const t = 2 * Math.PI * k / 24, C = Math.cos(t), S = Math.sin(t), re = self[0] / c.r + 2 * (ax * C + ay * S), im = self[1] / c.r + 2 * (bx * C + by * S); best = Math.max(best, Math.hypot(re, im) * ks); } } return best / 1e5; }
// Lowest conductor height that keeps the ground-level field within the limits.
export function clearance(o) { let lo = 4, hi = 40; for (let k = 0; k < 22; k++) { const c = (lo + hi) / 2, p = peak(build({ ...o, clear: c })); if (p.e > LIMIT.e || p.b > LIMIT.b) lo = c; else hi = c; } return hi; }
