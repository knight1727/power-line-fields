// Screenshot for the report (needs npm start).
import { shoot } from './shot.js';
await shoot([{ file: 'report/figures/tool.png', url: 'http://127.0.0.1:4370/', width: 1240, height: 868, scale: 3, grey: true, prepare: 'new Promise(r=>setTimeout(r,800))' }]);
