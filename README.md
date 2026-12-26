# Power line fields

Electric and magnetic fields under double-circuit power lines, and how the phase order changes them.

**The results are calculated, not measured.** Tower shapes are typical assumptions.

![Tool](report/figures/tool.png)

## Features

- 132, 220 and 500 kV lines with bundled conductors and earth wires
- All six phase orders of the second circuit
- Comparison with the ICNIRP 2010 public limits
- Lowest line height that meets the limit

## Results (500 kV line)

| Phase order | Highest field at 14 m | Height needed |
|---|---|---|
| Same (ABC) | 8.3 kV/m | 22.4 m |
| Reversed (CBA) | 5.7 kV/m | 15.1 m |

Method and limits: [report](report/report.pdf).

## Run it

Needs Node.js 22 or newer. There are no packages to install.

```
npm start              # http://127.0.0.1:4370
npm test
npm run experiments
```

Not for design approval of a real line.

Developed with AI assistance (Claude).
