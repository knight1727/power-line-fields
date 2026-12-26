// Builds report/report.pdf. All results come from report/results.json (npm run experiments).
import { readFileSync } from 'node:fs';
import { build, plot, box, arrow, defs, dia, fig, table, eq, sub, o, n, frac } from './kit.js';
const R = JSON.parse(readFileSync('report/results.json', 'utf8')), T = (t, q) => R.lines[t].find((x) => x.order === q), up = (v) => (Math.ceil(v * 10) / 10).toFixed(1), k1 = (v) => (v / 1e3).toFixed(1);
const wires = (x0, names) => { const y = { 0: 118, 1: 74, 2: 30 }, dx = [40, 50, 40]; let s = `<path d="M${x0 - 14} 206L${x0 - 5} 104L${x0 - 4} 8M${x0 + 14} 206L${x0 + 5} 104L${x0 + 4} 8" fill="none" stroke="#000"/>`; for (let k = 0; k < 3; k++) { s += `<path d="M${x0 - dx[k]} ${y[k] - 18}H${x0 + dx[k]}M${x0 - dx[k]} ${y[k] - 18}V${y[k] - 9}M${x0 + dx[k]} ${y[k] - 18}V${y[k] - 9}" fill="none" stroke="#000"/>`; for (const [d, t] of [[-1, 'ABC'[2 - k]], [1, names[2 - k]]]) s += `<circle cx="${x0 + d * dx[k]}" cy="${y[k]}" r="9" fill="#fff" stroke="#000"/><text x="${x0 + d * dx[k]}" y="${y[k] + 3.5}" text-anchor="middle">${t}</text>`; } return s; };
const figLine = `<svg viewBox="0 0 340 226">${defs}<path d="M5 206H335" stroke="#000" stroke-width="1.5"/>${wires(90, 'ABC')}${wires(250, 'CBA')}<path d="M168 206V134" stroke="#000" marker-end="url(#a)"/><path d="M150 127H190" stroke="#000" stroke-dasharray="3 2"/><text x="173" y="176">h</text><text x="90" y="222" text-anchor="middle">Same order (ABC)</text><text x="250" y="222" text-anchor="middle">Reversed order (CBA)</text></svg>`;
const flow = `<svg viewBox="0 0 700 104">${defs}${[['Line shape', 'voltage, order'], ['Charge on', 'each wire'], ['Field near', 'the ground'], ['Compare with', 'the limit'], ['Lowest safe', 'height']].map((t, k) => box(5 + k * 142, 8, 116, 42, ...t) + (k ? arrow(`M${5 + k * 142 - 26} 29H${5 + k * 142 - 2}`) : '')).join('')}${arrow('M489 50V84H63V52')}<text x="276" y="98" text-anchor="middle">change the height</text></svg>`;
const figE = plot({ x: [-50, 50], y: [0, 10], xs: [-40, -20, 0, 20, 40], ys: [0, 2, 4, 6, 8, 10], xl: 'Distance from tower axis (m)', yl: 'Electric field (kV/m)', lines: [{ name: 'Same order', pts: R.abc.map((p) => [p[0], p[1] / 1e3]) }, { name: 'Reversed', pts: R.cba.map((p) => [p[0], p[1] / 1e3]) }, { name: 'Limit', pts: [[-50, 5], [50, 5]], dash: '1.5 2', width: 1 }], legend: { x: 245, y: 24 } });
const figB = plot({ h: 180, x: [-50, 50], y: [0, 20], xs: [-40, -20, 0, 20, 40], ys: [0, 5, 10, 15, 20], xl: 'Distance from tower axis (m)', yl: 'Magnetic field (µT)', lines: [{ name: 'Same order', pts: R.abc.map((p) => [p[0], p[2] * 1e6]) }, { name: 'Reversed', pts: R.cba.map((p) => [p[0], p[2] * 1e6]) }], legend: { x: 245, y: 24 } });
const a = T(500, 'ABC'), c = T(500, 'CBA');
const body = `
<h2>I. Introduction</h2>
<p>People live and work near high-voltage lines, so the field at ground level is limited. The usual answer is a taller tower. This project asks a cheaper question: how much can the field fall when only the order of the phases is changed? The aims are:</p>
<ul><li>calculate the electric and magnetic fields under a double-circuit line;</li><li>compare all six phase orders;</li><li>find the lowest line height that meets the limit.</li></ul>
<h2>II. Line and Limits</h2>
${fig(figLine, 'Double-circuit line with the two main phase orders. h is the height of the lowest wire.')}
${table('Assumed Lines (Typical Shapes)', ['Line', 'Wires per phase', 'Current', 'Lowest wire'], [['132 kV', '1', '400 A', '7 m'], ['220 kV', '2', '800 A', '8 m'], ['500 kV', '4', '1500 A', '14 m']])}
<p>The public limits at 50 Hz are 5 kV/m and 200 µT [1]. The voltage is taken 5% above its rated value.</p>
<h2>III. Method</h2>
${fig(flow, 'Calculation steps.', true)}
<p>Each wire is replaced by a line charge, and the ground by its mirror image [2]. The charges follow from the wire voltages:</p>
${eq(`<mo stretchy="false">[</mo><mi>q</mi><mo stretchy="false">]</mo>${o('=')}<msup><mrow><mo stretchy="false">[</mo><mi>P</mi><mo stretchy="false">]</mo></mrow><mrow>${o('−')}${n(1)}</mrow></msup><mo stretchy="false">[</mo><mi>v</mi><mo stretchy="false">]</mo>${o(',')}<mspace width="0.6em"/>${sub('P', 'ij')}${o('=')}${frac(n(1), `${n(2)}<mi>π</mi>${sub('ε', '0')}`)}<mi>ln</mi>${frac(sub('D', 'ij'), sub('d', 'ij'))}`)}
<p>Here <i>d</i> is the distance to a wire and <i>D</i> the distance to its image. The magnetic field is the sum of the fields of all currents. The model was checked in three ways:</p>
<ul><li>one wire above ground gave the textbook value;</li><li>the flux around a wire gave its charge (Gauss);</li><li>a finer model with eight charges per wire differed by at most ${(R.check * 100).toFixed(2)}%.</li></ul>
<h2>IV. Results</h2>
<h3>A. Phase order</h3>
${table('500 kV Line, Lowest Wire at 14 m', ['Order', 'Electric (kV/m)', 'Magnetic (µT)', 'Height needed (m)'], R.lines[500].map((r) => [r.order, k1(r.e), (r.b * 1e6).toFixed(1), up(r.clear)]))}
${fig(figE, '500 kV line at 14 m: electric field one metre above ground.')}
<ul><li>The reversed order lowers the highest electric field by ${Math.round((1 - c.e / a.e) * 100)}%.</li><li>The height needed falls from ${up(a.clear)} m to ${up(c.clear)} m.</li><li>The double line then needs less height than a single circuit (${up(R.single[500].clear)} m).</li></ul>
<h3>B. Magnetic field</h3>
${fig(figB, '500 kV line at 14 m: magnetic field one metre above ground.')}
<p>The magnetic field is far below its limit everywhere. At 30 m from the axis, the reversed order lowers it from ${(a.b30 * 1e6).toFixed(1)} to ${(c.b30 * 1e6).toFixed(1)} µT.</p>
<h3>C. Other voltages and side effects</h3>
${table('Height Needed for 5 kV/m (m)', ['Line', 'Same order', 'Reversed', 'Single circuit'], [132, 220, 500].map((t) => [`${t} kV`, up(T(t, 'ABC').clear), up(T(t, 'CBA').clear), up(R.single[t].clear)]))}
<p>For 132 kV, electrical safety distances need more height than the field limit, so the phase order matters less. The reversed order raises the field on the 500 kV wires by only ${((c.surface / a.surface - 1) * 100).toFixed(1)}%, so corona should change little. Far from the line (30 m), the electric field rises slightly, from ${(a.e30 / 1e3).toFixed(2)} to ${(c.e30 / 1e3).toFixed(2)} kV/m.</p>
<h2>V. Interactive Tool</h2>
${fig('<img src="figures/tool.png" alt="" style="width:88%;display:block;margin:auto">', 'Tool in greyscale. Darker means a stronger field.', true)}
<h2>VI. Limitations</h2>
<ul><li>The tower shapes are typical assumptions, not drawings of a real line.</li><li>The ground is flat, and trees, buildings and the tower body are ignored.</li><li>No field was measured.</li></ul>
<h2>VII. Conclusion</h2>
<p>Reversing the phase order of the second circuit cut the height needed by a 500 kV line by ${(a.clear - c.clear).toFixed(1)} m in this model. It needs no new material on a new line. The next step is a measurement under a real line with a field meter.</p>`;
await build({ title: 'Phase Order and Ground-Level Fields of Double-Circuit Power Lines', subtitle: 'Electric and magnetic fields at 132, 220 and 500 kV', body,
  abstract: `This project calculates the electric and magnetic fields under double-circuit power lines and compares all six phase orders. For a typical 500 kV line, reversing the order of the second circuit lowered the highest electric field from ${k1(a.e)} to ${k1(c.e)} kV/m. The line height needed to meet the public limit of 5 kV/m fell from ${up(a.clear)} to ${up(c.clear)} m. The magnetic field stayed far below its limit. The results are calculated and were not measured.`,
  terms: 'Charge simulation, electric fields, magnetic fields, phase arrangement, power transmission lines.',
  refs: ['International Commission on Non-Ionizing Radiation Protection, "Guidelines for limiting exposure to time-varying electric and magnetic fields (1 Hz to 100 kHz)," <i>Health Phys.</i>, vol. 99, no. 6, pp. 818–836, Dec. 2010.', 'H. Singer, H. Steinbigler, and P. Weiss, "A charge simulation method for the calculation of high voltage fields," <i>IEEE Trans. Power App. Syst.</i>, vol. PAS-93, no. 5, pp. 1660–1668, Sep. 1974.'] });
