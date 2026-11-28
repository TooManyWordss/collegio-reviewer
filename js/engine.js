// Question engine: static bank + generators, test blueprint, history & analytics
const STATIC = [];
for (const [topic, q, ans, wrongs, exp] of [...BANK_SCI, ...BANK_LANG]) STATIC.push({ topic, q, ans, wrongs, exp, key: topic + '|' + q });
for (const p of PASSAGES) p.qs.forEach(([q, ans, wrongs, exp], i) => STATIC.push({ topic: p.topic, q, ans, wrongs, exp, passageId: p.id, order: i, key: p.id + '|' + i }));
const STATIC_BY_TOPIC = {};
for (const s of STATIC) (STATIC_BY_TOPIC[s.topic] = STATIC_BY_TOPIC[s.topic] || []).push(s);
const PASSAGE_BY_ID = Object.fromEntries(PASSAGES.map(p => [p.id, p]));
const PASSAGE_TOPICS = new Set(PASSAGES.map(p => p.topic));

function staticToQ(s) {
  return mc(s.topic, s.q, s.ans, s.wrongs, `<p>${s.exp}</p>`, { key: s.key, passageId: s.passageId || null });
}

// Questions seen on this device (hashed keys), so new sessions prefer questions you haven't had yet
function hashKey(s) { let h = 5381, g = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h = (h * 33) ^ c; g = (g * 31) ^ c; } return (h >>> 0).toString(36) + (g >>> 0).toString(36); }
const Seen = {
  _s: null, MAX: 5000,
  load() { if (!this._s) this._s = new Set(Store.get('seen', [])); return this._s; },
  has(k) { return this.load().has(hashKey(k)); },
  add(qs) { const s = this.load(); for (const q of qs) { const h = hashKey(q.key); s.delete(h); s.add(h); } let a = [...s]; if (a.length > this.MAX) { a = a.slice(-this.MAX); this._s = new Set(a); } Store.set('seen', a); },
};

// Never returns a key already in `used`. Prefers questions not seen in earlier sessions; returns null if the topic is exhausted.
function makeQuestion(topic, used) {
  const stat = STATIC_BY_TOPIC[topic] || [], gens = GEN[topic] || [];
  for (let tries = 0; tries < 90; tries++) {
    const avoidSeen = tries < 55, ok = k => !used.has(k) && !(avoidSeen && Seen.has(k));
    const fresh = stat.filter(s => ok(s.key));
    if (!fresh.length && !gens.length) { if (avoidSeen) { tries = 54; continue; } return null; }
    let q;
    const pStatic = fresh.length ? (gens.length ? fresh.length / (fresh.length + gens.length * 2) : 1) : 0;
    if (Math.random() < pStatic) q = staticToQ(R.pick(fresh));
    else { const gi = Math.floor(Math.random() * gens.length); try { q = gens[gi](); } catch (e) { console.warn('generator failed', topic, e); continue; }
      if (q && !q.lvl && GEN_TIER[topic] && q.topic === topic) q.lvl = GEN_TIER[topic][gi] || 0; }
    if (!q || q.answer < 0 || q.choices.length < 3 || !ok(q.key)) continue;
    used.add(q.key); return q;
  }
  return null;
}

// Hand-rated difficulty of each generator (1 easy, 2 medium, 3 hard), by index in GEN[topic]
const GEN_TIER = {
  order_ops: [1, 2, 2, 1], fractions: [2, 2, 1, 2, 1, 1], percent: [1, 2, 2, 1, 3], factors: [2, 2, 1, 1, 1],
  exponents: [1, 1, 1, 2, 2, 1, 1], rates: [1, 1, 1, 3, 2, 3], expressions: [1, 2, 1], linear_eq: [1, 2, 2, 3],
  inequalities: [3, 2, 1], slope: [1, 2, 3, 2], systems: [1, 3, 3, 2], factoring: [2, 2, 1], quadratics: [1, 2, 2],
  functions: [1, 3, 2, 1], angles: [1, 1, 1, 1, 2], triangles: [1, 2, 1, 2], polygons: [1, 2, 1, 2, 2], circles: [1, 1, 2, 2],
  volume: [1, 1, 2, 2, 1], similarity: [1, 3, 2], trig_ratios: [2, 3, 1], special_angles: [1, 3, 2], radians: [1, 1, 2],
  sequences: [2, 3, 2], exp_log: [1, 2, 3, 2], stats_prob: [2, 1, 1, 1, 3, 1], transformations: [1, 2, 3, 1],
  odd_one_out: [1, 2], analogies: [1, 2], spatial: [1, 2, 3], logic: [1, 2, 2],
};
// ── Difficulty: score a question by solving steps, number size, reading load and reasoning length
function qDifficulty(q) {
  const plain = x => String(x).replace(/<[^>]+>/g, ' ');
  const qt = plain(q.q), ex = plain(q.explain), ans = String(q.choices[q.answer]);
  const steps = (q.explain.match(/<li>/g) || []).length;
  const nums = qt.match(/\d+(?:[.,]\d+)*/g) || [];
  const digits = nums.length ? nums.reduce((a, n) => a + n.replace(/\D/g, '').length, 0) / nums.length : 0;
  const words = qt.split(/\s+/).filter(Boolean).length;
  let sc = steps * 1.4 + Math.min(ex.length, 600) / 110 + Math.min(words, 60) / 14 + digits * 0.45 + Math.min(nums.length, 6) * 0.25;
  if (/[−-]\d|\d\/\d|\d\.\d|√|π|log|sin|cos|tan/.test(ans)) sc += 1;
  if (/\bNOT\b|\bEXCEPT\b|\bLEAST\b/.test(q.q)) sc += 1.2;
  return q.lvl ? q.lvl * 10 + sc * 0.3 : sc;
}
// Pick a question of the requested level: generate several candidates from the same topic and keep an easy/hard one
const LEVELS = { easy: { secMul: 1.5, label: 'Easy' }, medium: { secMul: 1, label: 'Medium' }, hard: { secMul: 0.8, label: 'Hard' } };
function makeLeveledQuestion(topic, used, level) {
  if (!level || level === 'medium') return makeQuestion(topic, used);
  const cands = [];
  for (let i = 0; i < 6; i++) { const q = makeQuestion(topic, new Set(used)); if (q && !cands.some(c => c.key === q.key)) cands.push(q); }
  if (!cands.length) return null;
  cands.forEach(c => c._d = qDifficulty(c));
  cands.sort((a, b) => level === 'easy' ? a._d - b._d : b._d - a._d);
  const q = cands[Math.floor(Math.random() * Math.min(2, cands.length))]; // one of the best two keeps variety
  used.add(q.key); return q;
}

// Pull `n` reading questions, keeping passages together
function makePassageQuestions(topic, n, used, level) {
  const out = [];
  let ps = R.shuffle(PASSAGES.filter(p => p.topic === topic));
  ps.sort((a, b) => Seen.has(a.id + '|0') - Seen.has(b.id + '|0')); // unseen passages first
  if (level === 'easy' || level === 'hard') { const len = p => p.text.replace(/<[^>]+>/g, '').length; ps.sort((a, b) => level === 'easy' ? len(a) - len(b) : len(b) - len(a)); }
  for (const p of ps) {
    for (let i = 0; i < p.qs.length && out.length < n; i++) {
      const s = STATIC_BY_TOPIC[topic].find(x => x.passageId === p.id && x.order === i);
      if (used.has(s.key)) continue;
      used.add(s.key); out.push(staticToQ(s));
    }
    if (out.length >= n) break;
  }
  return out;
}

// Largest-remainder allocation; ties go to the least-practiced topics so every topic gets covered over time
function allocate(weights, total, stats) {
  const ids = Object.keys(weights), W = ids.reduce((a, id) => a + weights[id], 0);
  const rows = ids.map(id => { const x = weights[id] * total / W; return { id, n: Math.floor(x), rem: x - Math.floor(x), att: (stats[id] || { att: 0 }).att, r: Math.random() }; });
  let left = total - rows.reduce((a, r) => a + r.n, 0);
  rows.sort((a, b) => (b.rem - a.rem) || (a.att - b.att) || (a.r - b.r));
  for (const r of rows) { if (left <= 0) break; r.n++; left--; }
  return Object.fromEntries(rows.map(r => [r.id, r.n]));
}

function buildTest(scale, level) {
  const stats = topicStats();
  const used = new Set(), all = [];
  for (const sec of SECTIONS) {
    const n = Math.max(1, Math.round(sec.count * scale));
    const counts = allocate(BLUEPRINT[sec.id], n, stats);
    const groups = {}; // sub-group → {normal:[], reading:[]}
    for (const [topic, c] of Object.entries(counts)) {
      if (!c) continue;
      const sub = sec.id === 'lang' ? TOPIC_BY_ID[topic].sub : 'all';
      const g = groups[sub] = groups[sub] || { normal: [], reading: [] };
      if (PASSAGE_TOPICS.has(topic)) g.reading.push(...makePassageQuestions(topic, c, used, level));
      else for (let i = 0; i < c; i++) {
        let q = makeLeveledQuestion(topic, used, level), into = g;
        if (!q) for (const t of R.shuffle(Object.keys(BLUEPRINT[sec.id]).filter(t => t !== topic && !PASSAGE_TOPICS.has(t)))) { // topic exhausted: borrow from another topic
          q = makeLeveledQuestion(t, used, level);
          if (q) { const s2 = sec.id === 'lang' ? TOPIC_BY_ID[t].sub : 'all'; into = groups[s2] = groups[s2] || { normal: [], reading: [] }; break; }
        }
        if (q) into.normal.push(q);
      }
    }
    const order = sec.id === 'lang' ? ['English', 'Filipino'] : ['all'];
    for (const sub of order) if (groups[sub]) all.push(...R.shuffle(groups[sub].normal), ...groups[sub].reading);
  }
  Seen.add(all);
  return all;
}

// ── Storage
const Store = {
  _warned: false,
  get(k, d) { try { const v = localStorage.getItem('ca_' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ca_' + k, JSON.stringify(v)); } catch (e) { if (typeof note === 'function' && !Store._warned) { Store._warned = true; note('Could not save progress in this browser (storage full or blocked).'); } } },
  runs() { return Store.get('runs', []); },
  saveRun(run) {
    const runs = Store.runs(); runs.push(run);
    // keep full question details only for the 20 most recent runs
    runs.forEach((r, i) => { if (i < runs.length - 20) r.items = r.items.map(({ topic, sec, correct, answered, time }) => ({ topic, sec, correct, answered, time })); });
    Store.set('runs', runs);
  },
  settings() { return Object.assign({ secPerQ: 50, timerMode: 'perq', size: 1, reviewSize: 1, reviewTimed: true, reviewLevel: 'medium' }, Store.get('settings', {})); },
};

function topicStats(runs = Store.runs()) {
  const st = {};
  for (const r of runs) for (const it of r.items) {
    const s = st[it.topic] = st[it.topic] || { att: 0, cor: 0, time: 0, timed: 0, recent: [] };
    s.att++; if (it.correct) s.cor++; s.time += it.time || 0; if (!it.answered) s.timed++;
    s.recent.push(it.correct ? 1 : 0);
  }
  for (const s of Object.values(st)) {
    const rec = s.recent.slice(-20); s.recentAcc = rec.reduce((a, b) => a + b, 0) / rec.length;
    s.mastery = (rec.reduce((a, b) => a + b, 0) + 1) / (rec.length + 2); // smoothed recent accuracy
    s.acc = s.cor / s.att; s.avgTime = s.time / s.att;
  }
  return st;
}
function sectionStats(runs = Store.runs()) {
  const st = {};
  for (const r of runs) for (const it of r.items) { const s = st[it.sec] = st[it.sec] || { att: 0, cor: 0, time: 0 }; s.att++; if (it.correct) s.cor++; s.time += it.time || 0; }
  return st;
}
function weakTopics(limit = 12) {
  const st = topicStats();
  return Object.entries(st).filter(([id, s]) => TOPIC_BY_ID[id] && s.cor < s.att && s.mastery < 0.72)
    .sort((a, b) => a[1].mastery - b[1].mastery || b[1].att - a[1].att).slice(0, limit).map(([id, s]) => ({ id, ...s }));
}
function recentMistakes(topic, n = 3) {
  const out = [];
  for (const r of Store.runs().slice().reverse()) for (const it of r.items.slice().reverse()) {
    if (it.topic === topic && !it.correct && it.q) out.push(it);
    if (out.length >= n) return out;
  }
  return out;
}
