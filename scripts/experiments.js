// Compares all phase orders. Writes report/results.json.
import { writeFileSync } from 'node:fs'; import { LINES, ORDERS, build, clearance, electric, magnetic, peak, profile, surface } from '../src/line.js';
const res = { lines: {} };
for (const type in LINES) res.lines[type] = ORDERS.map((order) => { const m = build({ type, order }), p = peak(m); return { order, e: p.e, b: p.b, e30: electric(m, 30, 1).total, b30: magnetic(m, 30, 1).total, surface: surface(m), clear: clearance({ type, order }) }; });
res.single = Object.fromEntries(Object.keys(LINES).map((type) => { const m = build({ type, single: true }); return [type, { ...peak(m), clear: clearance({ type, single: true }) }]; }));
const pr = (order) => profile(build({ type: 500, order }), 50, 1); res.abc = pr('ABC'); res.cba = pr('CBA');
res.heights = [8, 10, 12, 14, 16, 18, 20].map((h) => [h, peak(build({ type: 500, order: 'ABC', clear: h })).e, peak(build({ type: 500, order: 'CBA', clear: h })).e]);
res.check = Math.max(...Object.keys(LINES).flatMap((type) => ORDERS.flatMap((order) => { const a = build({ type, order }), b = build({ type, order, exact: true }); return [0, 5, 10, 20, 40].map((x) => Math.abs(electric(a, x, 1).total / electric(b, x, 1).total - 1)); })));
// Unequal currents: the second circuit carries less or more than the first.
res.unequal = [0.25, 0.5, 0.75, 1].map((f) => [f, ...['ABC', 'CBA'].map((order) => { const m = build({ type: 500, order }); for (const c of m.cond) if (c.side > 0) c.i = c.i.map((v) => v * f); return magnetic(m, 30, 1).total; })]);
writeFileSync('report/results.json', JSON.stringify(res)); for (const t in res.lines) { console.log(t); console.table(res.lines[t].map((r) => ({ order: r.order, 'kV/m': +(r.e / 1e3).toFixed(2), uT: +(r.b * 1e6).toFixed(1), 'e30': +(r.e30 / 1e3).toFixed(2), uT30: +(r.b30 * 1e6).toFixed(2), surf: +r.surface.toFixed(2), clear: +r.clear.toFixed(1) }))); } console.log(res.single, res.heights, res.check, res.unequal);
