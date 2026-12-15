// Inline SVG schematics. Colours come from CSS classes (see .svg rules in style.css),
// so every figure follows the light and dark themes.

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f = (n) => +n.toFixed(1);

const t = (x, y, s, cls = '', a = 'start') =>
  `<text x="${x}" y="${y}"${cls ? ` class="${cls}"` : ''}${a !== 'start' ? ` text-anchor="${a}"` : ''}>${esc(s)}</text>`;
const r = (x, y, w, h, cls, rx = 0) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''} class="${cls}"/>`;
const c = (x, y, rad, cls, dash = '') =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${rad}" class="${cls}"${cls.startsWith('s-') ? ' fill="none"' : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const ln = (x1, y1, x2, y2, cls, dash = '', w = 1.5) =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="${cls}" stroke-width="${w}" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

function head(x2, y2, a, col, h) {
  const bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a);
  const px = Math.sin(a) * h * 0.45, py = Math.cos(a) * h * 0.45;
  return {
    bx, by,
    poly: `<polygon points="${f(x2)},${f(y2)} ${f(bx + px)},${f(by - py)} ${f(bx - px)},${f(by + py)}" class="f-${col}"/>`,
  };
}
// straight arrow
function ar(x1, y1, x2, y2, col = 'ink', { dash = '', w = 1.6, h = 8 } = {}) {
  const { bx, by, poly } = head(x2, y2, Math.atan2(y2 - y1, x2 - x1), col, h);
  return ln(x1, y1, bx, by, `s-${col}`, dash, w) + poly;
}
// quadratic curved arrow, optional head at both ends
function car(x1, y1, cx, cy, x2, y2, col = 'ink', { dash = '', w = 1.6, h = 8, both = false } = {}) {
  const e = head(x2, y2, Math.atan2(y2 - cy, x2 - cx), col, h);
  let sx = x1, sy = y1, extra = '';
  if (both) {
    const s = head(x1, y1, Math.atan2(y1 - cy, x1 - cx), col, h);
    sx = s.bx; sy = s.by; extra = s.poly;
  }
  return `<path d="M${f(sx)} ${f(sy)} Q${f(cx)} ${f(cy)} ${f(e.bx)} ${f(e.by)}" class="s-${col}" stroke-width="${w}" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ''}/>` + e.poly + extra;
}
const svg = (w, h, body, label, cls = '') =>
  `<svg class="svg${cls ? ' ' + cls : ''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;

// small shapes for cluster identity
function shape(kind, x, y, cls) {
  if (kind === 0) return c(x, y, 6, cls);
  if (kind === 1) return r(x - 5.5, y - 5.5, 11, 11, cls, 1.5);
  return `<polygon points="${f(x)},${f(y - 7)} ${f(x + 7)},${f(y)} ${f(x)},${f(y + 7)} ${f(x - 7)},${f(y)}" class="${cls}"/>`;
}

/* ---------- Home: vertical federated learning with one Byzantine party ---------- */
export function heroFig() {
  const W = 500, H = 486;
  let s = '';
  const xs = [16, 170, 324];
  const rowY = (i) => 292 + i * 23;
  for (let i = 0; i < 6; i++) s += ln(8, rowY(i) + 9, 452, rowY(i) + 9, 's-rule', '3 4', 1);
  s += t(250, 22, 'prediction', 'tm', 'middle');
  s += ar(250, 72, 250, 32, 'mut');
  s += r(160, 74, 180, 56, 'f-ink', 8) + t(250, 99, 'Top model', 'ti tb', 'middle') + t(250, 118, 'at the server', 'ti', 'middle');
  xs.forEach((x, k) => {
    const bad = k === 2, cx = x + 62;
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++) {
        const sw = bad && (i === 1 || i === 4);
        s += r(x + 2 + j * 31, rowY(i), 27, 18, bad ? (sw ? 'f-acc' : 'f-accs') : k === 0 ? 'f-p1' : 'f-p2', 3);
      }
    s += ar(cx, 288, cx, 268, bad ? 'acc' : 'mut', { h: 7 });
    s += `<polygon points="${x + 14},264 ${x + 110},264 ${x + 90},216 ${x + 34},216" class="${bad ? 'f-accs s-acc' : 'f-soft s-rule'}" stroke-width="1.5"/>`;
    s += t(cx, 245, 'encoder', bad ? 'ta' : '', 'middle');
    s += ar(cx, 214, cx, 198, bad ? 'acc' : 'mut', { h: 7 });
    for (let j = 0; j < 5; j++) s += r(x + 19 + j * 18, 178, 14, 14, bad ? 'f-acc' : 'f-ink', 2);
    const tx = [205, 250, 295][k];
    s += ar(cx, 174, tx, 134, bad ? 'acc' : 'ink', { dash: bad ? '5 4' : '' });
    s += t(cx, 452, bad ? 'Party C · malicious' : ['Party A', 'Party B'][k], bad ? 'ta tb tl' : 'tb tl', 'middle');
  });
  s += car(450, rowY(1) + 9, 498, (rowY(1) + rowY(4)) / 2 + 9, 450, rowY(4) + 9, 'acc', { both: true, h: 7 });
  s += t(352, 96, 'poisoned', 'ta') + t(352, 114, 'embeddings', 'ta');
  s += t(234, 476, 'Same samples, different features', 'tm', 'middle');
  return svg(W, H, s, 'Diagram of vertical federated learning: three parties hold different features of the same samples and send embeddings to a top model; Party C is malicious, swaps rows and sends poisoned embeddings.', 'hero-svg');
}

/* ---------- Paper figures ---------- */
function figBreaking() {
  let s = ln(360, 16, 360, 284, 's-rule', '', 1);
  const panel = (x, bad) => {
    let p = t(x + 10, 28, bad ? 'Attack: corrupted features break the link' : 'Honest training: views stay associated', bad ? 'ta tb' : 'tb');
    for (let i = 0; i < 6; i++) {
      const y = 50 + i * 32;
      for (let j = 0; j < 3; j++) p += r(x + 20 + j * 30, y, 26, 22, 'f-p1', 3);
      for (let j = 0; j < 3; j++) {
        const ox = bad ? ((i + j) % 2 ? 4 : -4) : 0, oy = bad ? (((i * 2 + j) % 3) - 1) * 3 : 0;
        p += r(x + 228 + j * 30 + ox, y + oy, 26, 22, bad ? 'f-acc' : 'f-p2', 3);
      }
      const yy = y + 11;
      if (!bad) p += ln(x + 112, yy, x + 222, yy, 's-mut');
      else {
        p += ln(x + 112, yy, x + 156, yy, 's-acc', '4 3') + ln(x + 178, yy, x + 222, yy, 's-acc', '4 3');
        p += ln(x + 162, yy - 5, x + 172, yy + 5, 's-acc', '', 2) + ln(x + 162, yy + 5, x + 172, yy - 5, 's-acc', '', 2);
      }
    }
    p += t(x + 63, 260, 'Party A', 'tb', 'middle') + t(x + 63, 278, 'features', 'tm', 'middle');
    p += t(x + 273, 260, bad ? 'Party B · malicious' : 'Party B', bad ? 'ta tb' : 'tb', 'middle') + t(x + 273, 278, 'features', 'tm', 'middle');
    return p;
  };
  s += panel(10, false) + panel(370, true);
  return svg(720, 292, s, 'Two panels. Left: in honest training each sample row of Party A is linked to the same row of Party B. Right: Party B corrupts its features and the links between the two views are broken.');
}

function figClusterSwap() {
  let s = ln(360, 16, 360, 304, 's-rule', '', 1);
  const panel = (x, train) => {
    let p = t(x + 10, 26, train ? 'Training: clusters swapped' : 'Inference: clean, aligned data', 'tb');
    p += t(x + 10, 46, train ? 'The swap is applied consistently across rounds' : 'The model fails on correct pairs', train ? 'tm' : 'ta');
    const by = (k) => 64 + k * 72;
    for (let k = 0; k < 3; k++) {
      for (const [bx, cls] of [[x + 16, 'f-p2'], [x + 220, train ? 'f-accs' : 'f-p2']]) {
        p += r(bx, by(k), 104, 58, cls, 8);
        for (let d = 0; d < 4; d++) p += shape(k, bx + 22 + d * 20, by(k) + 20, k === 0 ? 'f-ink' : k === 1 ? 'f-mut' : 'f-acc');
        p += t(bx + 52, by(k) + 47, `cluster ${k + 1}`, 'tm', 'middle');
      }
    }
    const map = train ? [1, 0, 2] : [0, 1, 2];
    map.forEach((to, k) => {
      const swapped = to !== k;
      p += ar(x + 122, by(k) + 29, x + 216, by(to) + 29, swapped ? 'acc' : 'mut', { w: swapped ? 2 : 1.6 });
    });
    p += t(x + 68, 292, 'Active party', 'tb', 'middle') + t(x + 68, 310, 'holds labels', 'tm', 'middle');
    p += t(x + 272, 292, train ? 'Passive · malicious' : 'Passive party', train ? 'ta tb' : 'tb', 'middle') + t(x + 272, 310, train ? 'swaps clusters' : 'honest view', 'tm', 'middle');
    return p;
  };
  s += panel(10, true) + panel(370, false);
  return svg(720, 320, s, 'Two panels. Training: the malicious passive party maps cluster 1 to cluster 2 and cluster 2 to cluster 1. Inference: the clusters are correctly aligned, but the model learned the swapped pairing and fails.');
}

function figGonit() {
  let s = t(16, 28, 'Three roles, one backbone', 'tb');
  s += t(16, 99, 'Problem');
  s += ar(72, 94, 94, 94, 'mut');
  const xs = [96, 200, 304], names = ['Generator', 'Verifier', 'Refiner'];
  xs.forEach((x, i) => {
    s += r(x, 72, 80, 44, 'f-ink', 6) + t(x + 40, 99, names[i], 'ti tb', 'middle');
    if (i < 2) s += ar(x + 80, 94, xs[i + 1] - 2, 94, 'mut');
    s += ln(x + 40, 116, x + 40, 130, 's-acc');
    s += r(x + 12, 130, 56, 22, 'f-accs s-acc', 4) + t(x + 40, 146, 'LoRA', 'ta', 'middle');
    s += ln(x + 40, 152, x + 40, 186, 's-mut', '3 3');
  });
  s += ar(384, 94, 404, 94, 'mut') + t(408, 99, 'Answer');
  s += r(80, 186, 320, 46, 'f-p2', 8) + t(240, 214, 'Shared 7B backbone (GanitLLM)', 'tb', 'middle');
  s += t(240, 262, 'Adapters add 1.4% to the parameter count', 'tm', 'middle');
  s += ln(470, 16, 470, 274, 's-rule', '', 1);
  // rollout tree
  s += t(488, 28, 'Tree-structured rollouts', 'tb');
  const root = [640, 64], l1 = [[590, 120], [690, 120]], l2 = [[565, 180], [615, 180], [665, 180], [715, 180]];
  l1.forEach((n) => (s += ln(root[0], root[1], n[0], n[1], 's-mut')));
  l2.forEach((n, i) => (s += ln(l1[i >> 1][0], l1[i >> 1][1], n[0], n[1], 's-mut')));
  s += c(root[0], root[1], 9, 'f-ink');
  l1.forEach((n) => (s += c(n[0], n[1], 9, 'f-mut')));
  const ok = [true, false, false, true];
  l2.forEach((n, i) => {
    s += ok[i] ? c(n[0], n[1], 9, 'f-acc') : c(n[0], n[1], 8, 'f-bg s-ink');
    s += t(n[0], 212, ok[i] ? '✓' : '✗', ok[i] ? 'ta tb' : 'tm', 'middle');
  });
  s += t(488, 68, 'problem', 'tm') + t(488, 124, 'generator', 'tm') + t(488, 176, 'verifier', 'tm') + t(488, 192, '+ refiner', 'tm');
  s += car(715, 166, 752, 96, 652, 66, 'acc', { dash: '5 4' });
  s += t(640, 240, 'scored by exact-match answers', 'tm', 'middle');
  s += t(640, 262, 'credit flows back to earlier decisions', 'ta', 'middle');
  return svg(760, 280, s, 'Left: generator, verifier and refiner LoRA adapters on one shared 7B backbone turn a problem into an answer. Right: a rollout tree whose leaves are scored correct or incorrect, with credit flowing back to earlier decisions.');
}

function figDriftGhost() {
  let s = ln(360, 16, 360, 284, 's-rule', '', 1);
  s += t(20, 26, 'False merge', 'tb') + t(20, 46, 'The attacker fakes drift to join an honest cluster', 'tm');
  s += c(140, 162, 66, 'f-soft s-rule');
  [[115, 142], [165, 140], [118, 186], [166, 182]].forEach(([x, y]) => (s += c(x, y, 9, 'f-ink')));
  s += c(298, 112, 18, 's-acc', '4 3') + c(298, 112, 10, 'f-acc');
  s += t(298, 82, 'attacker', 'ta tb', 'middle');
  s += ar(282, 122, 208, 152, 'acc', { dash: '5 4', w: 2 });
  s += t(140, 252, 'honest cluster', 'tm', 'middle');
  s += t(380, 26, 'Fragmentation', 'tb') + t(380, 46, 'Honest clients split into more, weaker models', 'tm');
  [[420, 120], [470, 120], [420, 170], [470, 170]].forEach(([x, y]) => (s += c(x, y, 22, 'f-p2 s-mut')));
  s += t(445, 226, '4 cluster models', '', 'middle');
  s += ar(508, 145, 578, 145, 'acc', { w: 2 });
  s += c(543, 124, 8, 'f-acc');
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += c(608 + j * 32, 113 + i * 32, 13, 'f-p2 s-mut');
  s += t(640, 226, '9 cluster models', '', 'middle');
  return svg(720, 280, s, 'Two panels. False merge: a malicious client fakes drift and joins a cluster of four honest clients. Fragmentation: four cluster models become nine smaller ones.');
}

function figAgentRain() {
  let s = t(16, 95, 'LLM agent', 'tb') + t(16, 178, 'Concurrent', 'tb') + t(16, 196, 'actor', 'tb');
  s += t(185, 60, 'tool call 1', 'tm', 'middle') + t(625, 60, 'tool call 2', 'tm', 'middle');
  s += r(130, 70, 110, 40, 'f-ink', 6) + t(185, 95, 'check', 'ti tb', 'middle');
  s += r(240, 70, 320, 40, 'f-accs') + t(400, 95, 'agent reasoning · median 2.7 s', 'ta tb', 'middle');
  s += r(560, 70, 130, 40, 'f-ink', 6) + t(625, 95, 'act', 'ti tb', 'middle');
  s += r(240, 112, 2, 10, 'f-ink') + t(248, 128, 'ordinary client: 4 ms', 'tm');
  s += r(350, 160, 150, 40, 'f-acc', 6) + t(425, 185, 'revoke or spend', 'ti tb', 'middle');
  s += ar(425, 158, 425, 114, 'acc', { dash: '4 3' });
  s += t(434, 144, 'permission no longer holds', 'ta');
  s += ar(130, 230, 700, 230, 'mut') + t(700, 250, 'time', 'tm', 'end');
  return svg(720, 258, s, 'Timeline. An LLM agent checks a permission in tool call 1 and acts in tool call 2. Between them, agent reasoning takes a median of 2.7 seconds instead of 4 milliseconds, and a concurrent actor revokes or spends the permission.');
}

function figSchedule() {
  let s = t(50, 22, 'agents', 'tm', 'middle');
  for (let i = 0; i < 5; i++) {
    const y = 50 + i * 48;
    s += c(50, y, 16, 'f-p1') + t(50, y + 5, `A${i + 1}`, 'tb', 'middle');
    s += ar(68, y, 176, 150, 'mut', { w: 1.2, h: 7 });
  }
  s += r(180, 110, 130, 80, 'f-ink', 8) + t(245, 146, 'orchestrator', 'ti tb', 'middle') + t(245, 166, 'sets the order', 'ti', 'middle');
  s += ar(312, 140, 358, 96, 'mut') + ar(312, 160, 358, 214, 'mut');
  const rows = [
    { y: 80, label: 'benign schedule', order: [1, 2, 3, 4, 5], ans: 'answer B', cls: 'tb' },
    { y: 200, label: 'schedule chosen by the attacker', order: [4, 1, 5, 3, 2], ans: 'answer D', cls: 'ta tb' },
  ];
  rows.forEach((row, k) => {
    s += t(364, row.y - 10, row.label, k ? 'ta' : 'tm');
    row.order.forEach((m, i) => (s += r(364 + i * 44, row.y, 38, 30, k ? 'f-accs' : 'f-p2', 4) + t(383 + i * 44, row.y + 20, `m${m}`, '', 'middle')));
    s += ar(586, row.y + 15, 620, row.y + 15, k ? 'acc' : 'mut') + t(626, row.y + 20, row.ans, row.cls);
  });
  s += t(364, 266, 'Same messages, different delivery order', 'tm');
  return svg(720, 280, s, 'Five agents send messages to an orchestrator that controls delivery order. The same five messages delivered in a benign order lead to answer B; delivered in the attacker’s order they lead to answer D.');
}

export const figures = {
  'breaking-cross-view-associations': figBreaking,
  'latent-cluster-reassignment': figClusterSwap,
  'gonit-agent': figGonit,
  driftghost: figDriftGhost,
  agentrain: figAgentRain,
  'schedule-invariance': figSchedule,
};
