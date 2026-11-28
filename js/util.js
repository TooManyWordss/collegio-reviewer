// Shared helpers
const R = {
  int(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  sample(arr, n) { return R.shuffle(arr).slice(0, n); },
  sign() { return Math.random() < 0.5 ? -1 : 1; },
  nz(a, b) { let x = 0; while (x === 0) x = R.int(a, b); return x; },
};

function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }
function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
function frac(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d); n /= g; d /= g;
  return d === 1 ? String(n) : `${n}/${d}`;
}
function fmt(x) { // tidy number formatting
  if (Number.isInteger(x)) return String(x);
  return String(Math.round(x * 1000) / 1000);
}
function neg(x) { return String(x).replace(/^-/, '−'); }
function sgnTerm(c, v, first) { // pretty print a term like + 3x / − 2x
  if (c === 0) return '';
  const abs = Math.abs(c), body = (abs === 1 && v ? '' : abs) + v;
  if (first) return (c < 0 ? '−' : '') + body;
  return (c < 0 ? ' − ' : ' + ') + body;
}
// Question identity: visible text + choices, ignoring SVG internals (random ids) and markup
function textOf(h) { return String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
function contentKey(topic, q, choices) {
  let c = choices.map(textOf);
  if (c.every(x => !x)) c = choices.map(x => String(x).replace(/qc\d+_\d+/g, '')); // picture-only choices: the drawings identify the question
  return topic + '|' + textOf(q) + '|' + c.sort().join('¦');
}
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// numeric distractors near an answer
function numWrongs(ans, opts = {}) {
  const out = new Set();
  const step = opts.step || (Math.abs(ans) >= 20 ? Math.max(1, Math.round(Math.abs(ans) * 0.1)) : 1);
  const cands = [ans + step, ans - step, ans + 2 * step, ans * 2, Math.round(ans / 2), ans - 2 * step, ans + 3 * step, ans + 10, ans - 10];
  for (const c of (opts.extra || []).concat(cands)) {
    if (c === ans || (opts.positive && c <= 0) || !isFinite(c)) continue;
    out.add(typeof c === 'number' ? fmt(c) : c);
  }
  return [...out];
}

// Build a multiple-choice question. ans/wrongs are strings (or numbers).
let _qid = 0;
function mc(topic, q, ans, wrongs, explain, extra = {}) {
  const seen = new Set([String(ans)]), w = [];
  for (const x of R.shuffle(wrongs.slice(0, 3)).concat(wrongs.slice(3))) {
    const s = String(x);
    if (!seen.has(s)) { seen.add(s); w.push(s); }
    if (w.length === 3) break;
  }
  // top up with numeric variants of the answer (keeps units/prefixes, e.g. "36π cm²", "x = 5", "₱1,200")
  const m = String(ans).match(/^(.*?)(−?\d[\d,]*(?:\.\d+)?)(.*)$/s);
  if (w.length < 3 && m) {
    const n = parseFloat(m[2].replace(/,/g, '').replace('−', '-'));
    const fmtN = v => { let s = fmt(v); if (/,/.test(m[2])) s = Number(s).toLocaleString('en-US'); return s.replace(/^-/, '−'); };
    for (const v of [n + 1, n - 1, n * 2, n + 2, n + 10, n - 2, n * 3, n + 5].map(x => Math.round(x * 1000) / 1000)) {
      if (w.length >= 3) break;
      if (n > 0 && v <= 0) continue;
      const s = m[1] + fmtN(v) + m[3];
      if (!seen.has(s)) { seen.add(s); w.push(s); }
    }
  }
  const choices = extra.keepOrder ? [String(ans), ...w] : R.shuffle([String(ans), ...w]);
  if (extra.keepOrder) { // sort numeric-like orders but keep answer tracked
    choices.sort((a, b) => parseFloat(a) - parseFloat(b));
  }
  const t = TOPIC_BY_ID[topic];
  return {
    uid: 'q' + (++_qid) + '_' + Date.now().toString(36),
    key: extra.key || contentKey(topic, q, choices),
    topic, sec: t ? t.sec : '?', q, choices, answer: choices.indexOf(String(ans)), explain,
    passage: extra.passage || null, passageId: extra.passageId || null,
    html: !!extra.html, lvl: extra.lvl || 0,
  };
}

// ── SVG helpers for figure questions
const SVG = {
  wrap(inner, w = 64, h = 64) { return `<svg class="fig" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`; },
  poly(n, cx = 32, cy = 32, r = 24, fill = 'none', rot = -90) {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = (rot + i * 360 / n) * Math.PI / 180; pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); }
    return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="currentColor" stroke-width="2.5"/>`;
  },
  arrow(angle) {
    return `<g transform="rotate(${angle} 32 32)"><line x1="32" y1="52" x2="32" y2="14" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><polyline points="22,24 32,12 42,24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  },
  dots(n, filled = true) {
    const pos = [];
    const cols = n <= 4 ? 2 : 3;
    for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols; pos.push([12 + c * 20, 12 + r * 20]); }
    return pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"/>`).join('');
  },
  quadrant(i) { // circle with one shaded quadrant (0=top-right, clockwise)
    const paths = ['M32 32 L32 8 A24 24 0 0 1 56 32 Z', 'M32 32 L56 32 A24 24 0 0 1 32 56 Z', 'M32 32 L32 56 A24 24 0 0 1 8 32 Z', 'M32 32 L8 32 A24 24 0 0 1 32 8 Z'];
    return `<circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="${paths[i % 4]}" fill="currentColor"/>`;
  },
  lines(n) {
    let s = '<rect x="8" y="8" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2.5"/>';
    for (let i = 0; i < n; i++) { const x = 8 + 48 * (i + 1) / (n + 1); s += `<line x1="${x.toFixed(1)}" y1="12" x2="${x.toFixed(1)}" y2="52" stroke="currentColor" stroke-width="2"/>`; }
    return s;
  },
  shapeCopies(kind, n, fill) {
    // up to 3 small copies of a shape stacked horizontally
    const xs = n === 1 ? [32] : n === 2 ? [20, 44] : [12, 32, 52];
    return xs.map(x => {
      if (kind === 'circle') return `<circle cx="${x}" cy="32" r="8" fill="${fill}" stroke="currentColor" stroke-width="2"/>`;
      if (kind === 'square') return `<rect x="${x - 8}" y="24" width="16" height="16" fill="${fill}" stroke="currentColor" stroke-width="2"/>`;
      if (kind === 'triangle') return `<polygon points="${x},22 ${x + 9},40 ${x - 9},40" fill="${fill}" stroke="currentColor" stroke-width="2"/>`;
      return `<polygon points="${x},22 ${x + 9},32 ${x},42 ${x - 9},32" fill="${fill}" stroke="currentColor" stroke-width="2"/>`;
    }).join('');
  },
  grid(cells) { // cells: 2D array of {x,y} filled squares in a 4x4 polyomino grid
    const s = cells.map(([x, y]) => `<rect x="${8 + x * 12}" y="${8 + y * 12}" width="12" height="12" fill="currentColor" stroke="var(--bg)" stroke-width="1"/>`).join('');
    return s + `<rect x="8" y="8" width="48" height="48" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="1"/>`;
  },
};
