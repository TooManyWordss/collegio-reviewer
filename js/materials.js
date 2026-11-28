// ═══════════ My Materials: turn a student's own notes into practice questions (offline) ═══════════
// Reads pasted text, .txt/.md, .pdf (pdf.js) and .docx (mammoth), finds definitions, key terms and fact
// sentences, and registers each material as its own practice topic (section "mine") with question generators.
// Everything stays in this browser.

SECTION_BY_ID.mine = { id: 'mine', name: 'My Materials', short: 'My notes', count: 0 };
STRATEGY.mine = 'These questions come straight from your own material. When you miss one, reread that part of your notes before moving on; the explanation shows the exact sentence.';

const MAT = (() => {
  const MAX_CHARS = 400000;
  const STOP = new Set(('a about above after again against all also am an and any are as at be because been before being below between both but by can could did do does doing down during each either else even ever every few for from further had has have having he her here hers him his how however i if in into is it its itself just let may me might more most much must my neither no nor not now of off on once only or other our ours out over own same she should since so some such than that the their them then there these they this those though through thus to too under until up upon very was we were what when where whether which while who whom whose why will with within without would yet you your also called known used uses using many first second third one two three four five six seven eight nine ten often usually example examples include includes including ang ng mga sa ay na at ni si kay para hindi ito iyon may din rin lamang').split(' '));
  const PRON = /^(it|this|that|these|those|they|he|she|there|which|who|we|you|i|its|their|his|her)$/i;

  // ── text clean-up and splitting
  function clean(text) {
    return String(text).replace(/\r/g, '').replace(/</g, '‹').replace(/>/g, '›').replace(/[ \t]+/g, ' ')
      .replace(/-\n(?=[a-z])/g, '') // re-join words hyphenated across lines
      .split('\n').map(l => l.replace(/^\s*(?:[•▪◦●○■□➢➤►\-*–—]|\(?\d{1,2}[.)]|\(?[a-zA-Z][.)](?=\s))\s+/, '').trim()).join('\n');
  }
  function sentences(text) {
    const out = [];
    // keep short "Term: meaning" lines intact; join wrapped paragraph lines otherwise
    const blocks = text.split(/\n\s*\n/).map(b => b.split('\n').filter(Boolean));
    for (const lines of blocks) {
      let buf = '';
      const flush = () => { if (buf) { buf.split(/(?<=[.!?])\s+(?=[A-Z"“‘(0-9])/).forEach(s => out.push(s.trim())); buf = ''; } };
      for (const l of lines) {
        const isHead = !/[.!?:;,]$/.test(l) && l.split(' ').length <= 8 && !/\s[–—-]\s/.test(l) && !(/:\s+\S/.test(l) && l.split(':')[1].trim().split(' ').length >= 3);
        if (isHead) { flush(); continue; }
        if (/^[^:.]{2,60}:\s+\S/.test(l) || /^[^.–—]{2,60}\s[–—-]\s\S/.test(l)) { flush(); out.push(l); continue; }
        buf = buf ? (/[.!?:]$/.test(buf) ? buf + ' ' + l : buf + ' ' + l) : l;
      }
      flush();
    }
    return out.map(s => s.replace(/\s+/g, ' ').trim()).filter(s => { const w = s.split(' ').length, defLine = /^[^:]{2,60}:\s+\S+\s+\S+\s+\S/.test(s) || /\s[–—-]\s\S+\s+\S+\s+\S/.test(s);
      return (defLine ? w >= 4 : w >= 6) && w <= 55 && /[a-z]/i.test(s); });
  }
  const words = s => s.match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu) || [];
  const norm = s => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();
  const strip = s => s.replace(/^[\s"“‘(]+|[\s"”’),;:.]+$/g, '');
  const cut = (s, n = 170) => s.length > n ? s.slice(0, n).replace(/\s\S*$/, '') + '…' : s;
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const findTerm = (sent, term) => { const m = new RegExp(`(^|[^\\p{L}\\p{N}])(${reEsc(term)})(?![\\p{L}\\p{N}])`, 'iu').exec(sent); return m ? { i: m.index + m[1].length, text: m[2] } : null; };

  // ── find definitions: "X is …", "X refers to …", "X: …", "Ang X ay …", "… is called X"
  function definitions(sents) {
    const defs = [], seen = new Set();
    const okTerm = t => { const w = t.split(' '); return w.length <= 6 && t.length >= 2 && !PRON.test(w[0]) && !/^(the|a|an)$/i.test(t) && !/\d{3,}/.test(t) && !/[,;]/.test(t); };
    const add = (term, verb, def, src) => {
      term = strip(term).replace(/^(the|a|an)\s+/i, ''); def = strip(def);
      if (!okTerm(term) || def.split(' ').length < 3 || seen.has(norm(term))) return;
      seen.add(norm(term)); defs.push({ term, verb, def, src });
    };
    for (const s of sents) {
      let m;
      if ((m = s.match(/^(.{2,60}?)\s*:\s+(.{8,})$/))) { add(m[1], ':', m[2], s); continue; }
      if ((m = s.match(/^([^–—]{2,60}?)\s[–—-]\s(.{8,})$/))) { add(m[1], '–', m[2], s); continue; }
      if ((m = s.match(/^(.{8,}?)\s+(?:is|are)\s+(?:called|known as|termed)\s+(?:the\s+|a\s+|an\s+)?(.{2,50}?)[.!]?$/i))) { add(m[2], 'is', m[1], s); continue; }
      if ((m = s.match(/^Ang\s+(.{2,50}?)\s+ay\s+(.{8,})$/i))) { add(m[1], 'ay', m[2], s); continue; }
      if ((m = s.match(/^(?:The\s+|A\s+|An\s+)?(.{2,50}?)\s+(is defined as|refers to|is|are|means|is the term for)\s+(.{8,})$/i))) add(m[1], m[2], m[3], s);
    }
    return defs;
  }

  // ── key terms: defined terms, Capitalized Names, numbers/dates, frequent content words
  function keyTerms(sents, defs) {
    const terms = new Map();
    const put = (text, kind, w = 1) => { text = strip(text); const k = norm(text); if (!k || k.length < 2 || STOP.has(k)) return;
      const t = terms.get(k); if (t) t.count += w; else terms.set(k, { text, kind, count: w }); };
    defs.forEach(d => put(d.term, /\d/.test(d.term) ? 'num' : 'def', 3));
    for (const s of sents) {
      const ws = s.split(' ');
      let run = [];
      const end = () => { if (run.length) { const startIdx = run[0][0], txt = run.map(r => r[1]).join(' ');
        if (!(startIdx === 0 && run.length === 1)) put(txt.replace(/\s+(of|the|de|ng|sa)$/i, '').replace(/^The\s+/, ''), 'cap'); run = []; } };
      ws.forEach((w, i) => { const c = strip(w);
        if (/^\p{Lu}[\p{L}'’\-]+$/u.test(c) && !(i === 0 && STOP.has(c.toLowerCase()))) run.push([i, c]);
        else if (run.length && /^(of|the|de|ng|sa)$/i.test(c)) run.push([i, c]);
        else end();
        if (c !== w) end(); });
      end();
      for (const m of s.matchAll(/\b\d{1,4}(?:[.,]\d+)?(?:\s?(?:%|°C|°F|km|kg|cm|mm|m|g|L|mL|years?|BC|AD|BCE|CE|million|billion))?(?![\p{L}\d])/gu)) put(m[0], 'num');
    }
    const freq = new Map();
    sents.forEach(s => words(s).forEach(w => { const k = w.toLowerCase(); if (k.length >= 5 && !STOP.has(k) && !/\d/.test(k)) freq.set(k, (freq.get(k) || 0) + 1); }));
    const capForm = k => { for (const s of sents) { const m = new RegExp(`[^.!?]\\s(${k[0].toUpperCase()}${k.slice(1)})(?![\\p{L}])`, 'u').exec(s); if (m) return m[1]; } return null; };
    [...freq].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 80).forEach(([k, n]) => { if (terms.has(k)) return; const cf = capForm(k); terms.set(k, cf ? { text: cf, kind: 'cap', count: n } : { text: k, kind: 'word', count: n }); });
    return [...terms.values()].filter(t => t.text.length <= 40);
  }

  function analyze(raw) {
    const text = clean(raw), sents = sentences(text), defs = definitions(sents), terms = keyTerms(sents, defs);
    const rank = { def: 0, cap: 1, num: 2, word: 3 };
    // sentences that contain a usable key term (not the whole sentence)
    const clozes = [];
    for (const s of sents) {
      if (s.length > 280) continue;
      const inS = terms.filter(t => { const f = findTerm(s, t.text); return f && t.text.length < s.length * 0.6; }).sort((a, b) => rank[a.kind] - rank[b.kind] || b.count - a.count);
      if (inS.length) clozes.push({ s, terms: inS.slice(0, 3) });
    }
    const swappable = clozes.filter(c => c.terms.some(t => t.kind !== 'word'));
    return { text, sents, defs, terms, clozes, swappable };
  }

  // ── distractors of the same kind (names with names, numbers with numbers)
  function distractors(A, ans, avoidIn, n = 3) {
    const bad = new Set([norm(ans.text)]), out = [];
    const ok = t => !bad.has(norm(t.text)) && !(avoidIn && findTerm(avoidIn, t.text)) && !norm(t.text).includes(norm(ans.text)) && !norm(ans.text).includes(norm(t.text));
    const rel = { def: 'cap', cap: 'def', word: 'def', num: 'num' }[ans.kind];
    const pools = [A.terms.filter(t => t.kind === ans.kind), A.terms.filter(t => t.kind === rel), A.terms.filter(t => t.kind !== 'num' && ans.kind !== 'num')];
    for (const pool of pools) for (const t of R.shuffle(pool)) { if (out.length >= n) break; if (ok(t)) { bad.add(norm(t.text)); out.push(t.text); } }
    if (ans.kind === 'num' && out.length < n) { // make nearby numbers in the same format
      const m = ans.text.match(/^(\d[\d,]*)(\.\d+)?(.*)$/);
      if (m) { const v = +m[1].replace(/,/g, ''), d = v >= 1000 && v <= 2100 ? 10 : Math.max(1, Math.round(v * 0.25));
        for (const x of R.shuffle([v + d, v - d, v + 2 * d, v * 2, Math.round(v / 2)])) { if (out.length >= n) break; const s = x + (m[2] || '') + m[3]; if (x > 0 && !bad.has(norm(s))) { bad.add(norm(s)); out.push(s); } } }
    }
    return out;
  }
  const quote = s => `<span class="mat-quote">“${s}”</span>`;
  const whereIs = (A, t) => { const s = A.sents.find(x => findTerm(x, t)); return s ? `<b>${t}</b> appears in: ${quote(cut(s, 120))}` : `<b>${t}</b> is another term from your notes`; };
  const mark = (s, f) => s.slice(0, f.i) + '<b>' + s.slice(f.i, f.i + f.text.length) + '</b>' + s.slice(f.i + f.text.length);

  // ── question generators for one material
  function generators(topic, A) {
    const gens = [];
    if (A.defs.length >= 4) {
      gens.push(() => { const d = R.pick(A.defs), wr = R.shuffle(A.defs.filter(x => x !== d)).slice(0, 3);
        return mc(topic, `According to your notes, which term matches this description?<br><i>“${cut(d.def, 220)}”</i>`, d.term, wr.map(x => x.term),
          steps(`Your notes say: ${quote(mark(d.src, findTerm(d.src, d.term) || { i: 0, text: '' }))}`, `The description in the question is exactly what your notes say about <b>${d.term}</b>, so that is the answer.`,
            `The other choices are different terms from your notes. For example, ${wr[0].term} ${wr[0].verb === ':' || wr[0].verb === '–' ? 'is described as' : wr[0].verb} “${cut(wr[0].def, 90)}”.`), { lvl: 1, key: topic + '|d2t|' + norm(d.term) }); });
      gens.push(() => { const d = R.pick(A.defs), wr = R.shuffle(A.defs.filter(x => x !== d)).slice(0, 3);
        return mc(topic, `According to your notes, what ${/^ay$/.test(d.verb) ? 'ang' : 'is'} <b>${d.term}</b>?`, cut(d.def, 150), wr.map(x => cut(x.def, 150)),
          steps(`Find where your notes talk about ${d.term}: ${quote(d.src)}`, `So ${d.term} is: <b>${cut(d.def, 150)}</b>`,
            `The other choices are real definitions from your notes, but of different terms (${wr.map(x => x.term).join(', ')}). Read each choice and ask: does this describe ${d.term}?`), { lvl: 1, key: topic + '|t2d|' + norm(d.term) }); });
    }
    if (A.clozes.length >= 3 && A.terms.length >= 6) {
      gens.push(() => { const c = R.pick(A.clozes), t = R.pick(c.terms), f = findTerm(c.s, t.text); if (!f) return null;
        const kindOf = w => (A.terms.find(x => x.text === w) || {}).kind;
        const fixCase = w => /^\p{Ll}/u.test(f.text) && /^\p{Lu}\p{Ll}/u.test(w) && kindOf(w) !== 'cap' ? w[0].toLowerCase() + w.slice(1) : f.i === 0 && /^\p{Ll}/u.test(w) ? w[0].toUpperCase() + w.slice(1) : w;
        const wr = distractors(A, t, c.s).map(fixCase); if (wr.length < 3 || new Set(wr.map(norm)).size < 3) return null;
        const blank = c.s.slice(0, f.i) + '<span class="mat-blank">_______</span>' + c.s.slice(f.i + f.text.length);
        return mc(topic, `Complete the statement from your notes:<br><i>${blank}</i>`, f.text, wr,
          steps(`This sentence comes straight from your notes: ${quote(mark(c.s, f))}`, `The missing ${t.kind === 'num' ? 'number' : 'word or phrase'} is <b>${f.text}</b>.`,
            `Why not the others? ${wr.slice(0, 2).map(x => whereIs(A, x)).join('; ')}. They are about something else, so they do not fit this sentence.`), { lvl: t.kind === 'word' ? 1 : 2, key: topic + '|cz|' + norm(c.s) + '|' + norm(t.text) }); });
    }
    if (A.swappable.length >= 4) {
      const falsify = c => { const t = c.terms.find(x => x.kind !== 'word'), f = findTerm(c.s, t.text); const alt = distractors(A, t, c.s, 1)[0]; if (!f || !alt) return null;
        const fake = c.s.slice(0, f.i) + alt + c.s.slice(f.i + f.text.length); if (A.sents.some(x => norm(x) === norm(fake))) return null; return { real: c.s, fake, was: f.text, now: alt }; };
      gens.push(() => { const [good, ...rest] = R.sample(A.swappable, 4), fakes = rest.map(falsify).filter(Boolean); if (fakes.length < 3) return null;
        return mc(topic, 'Which statement agrees with your notes?', cut(good.s, 230), fakes.map(x => cut(x.fake, 230)),
          steps(`This one is copied straight from your notes: ${quote(cut(good.s, 230))}`, `Each of the other three has one detail swapped. ${fakes.map(x => `Your notes say <b>${x.was}</b>, not ${x.now}`).join('; ')}.`,
            'Tip: when statements look alike, check the names, numbers and key terms one by one.'), { lvl: 2, key: topic + '|ts|' + norm(good.s) }); });
      gens.push(() => { const pick = R.sample(A.swappable, 4), fx = falsify(pick[0]); if (!fx) return null;
        return mc(topic, 'Which statement does <b>NOT</b> agree with your notes?', cut(fx.fake, 230), pick.slice(1).map(c => cut(c.s, 230)),
          steps(`Your notes actually say: ${quote(cut(fx.real, 230))}`, `The statement changed <b>${fx.was}</b> to <b>${fx.now}</b>, so it does not agree with your notes.`, 'The other three statements are copied exactly from your notes, so they are true.'), { lvl: 2, key: topic + '|fs|' + norm(fx.real) }); });
    }
    // generators may return null when a random pick fails; retry a few times
    return gens.map(g => () => { for (let i = 0; i < 6; i++) { const q = g(); if (q) return q; } return null; });
  }

  // ── storage & registration
  const list = () => Store.get('materials', []);
  const save = l => Store.set('materials', l);
  function register(m) {
    const id = 'mat_' + m.id;
    TOPIC_BY_ID[id] = { id, sec: 'mine', sub: 'My Materials', name: m.name + (m.deleted ? ' (deleted)' : ''),
      u: `Questions made from your own material, “${esc(m.name)}”.`, r: 'Each question quotes or paraphrases a sentence from your notes.',
      a: 'Find the part of your notes the question comes from, then match the exact term, name or number.', t: 'Several choices often come from the same notes, so check the detail (name, number, term) carefully.' };
    if (m.deleted) { delete GEN[id]; return null; }
    const A = analyze(m.text); GEN[id] = generators(id, A); return A;
  }
  list().forEach(register);

  return {
    list, analyze, register, MAX_CHARS,
    add(name, text) {
      const l = list(), m = { id: Date.now().toString(36), name: name.trim() || 'Untitled notes', text: text.slice(0, MAX_CHARS), added: Date.now() };
      const A = register(m);
      if (!GEN['mat_' + m.id].length) { delete GEN['mat_' + m.id]; delete TOPIC_BY_ID['mat_' + m.id]; return { ok: false, A }; }
      l.push(m); save(l); return { ok: true, A, m };
    },
    remove(id) { const l = list(), m = l.find(x => x.id === id); if (!m) return; m.deleted = true; m.text = ''; save(l); register(m); },
  };
})();

// ── file reading (pdf.js / mammoth are loaded only when needed)
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('offline')); document.head.appendChild(s); }); }
async function readMaterialFile(f) {
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  if (ext === 'pdf') {
    if (!window.pdfjsLib) { await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'); pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; }
    const doc = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise; let out = '';
    for (let i = 1; i <= doc.numPages; i++) { const c = await (await doc.getPage(i)).getTextContent(); out += c.items.map(it => it.str + (it.hasEOL ? '\n' : ' ')).join('') + '\n\n'; }
    return out;
  }
  if (ext === 'docx') {
    if (!window.mammoth) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');
    return (await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() })).value;
  }
  if (['txt', 'md', 'text', 'csv'].includes(ext) || f.type.startsWith('text/')) return f.text();
  throw new Error('type');
}

// ───────── MATERIALS PAGE
function vMaterials() {
  const d = S.matDraft = S.matDraft || { name: '', text: '' }, mats = MAT.list().filter(m => !m.deleted), st = topicStats();
  const info = m => { const A = MAT.analyze(m.text); return `${A.sents.length} sentences · ${A.defs.length} definitions · ${A.terms.length} key terms`; };
  return `<div class="card"><h2>My study materials</h2>
    <p class="muted">Add your own notes, handouts or reviewers. The app reads them and makes practice questions from them: fill-in-the-blank, matching terms to definitions, and spotting true or changed statements. Everything stays on this device; nothing is uploaded.</p></div>
  <div class="card mat-add"><h3>Add material</h3>
    <label class="small muted" for="mat-name">Title</label>
    <input id="mat-name" class="mat-input" data-a="mat-name" placeholder="e.g. Biology – Cell structure" value="${esc(d.name)}">
    <label class="small muted" for="mat-text">Paste your notes, or upload a file</label>
    <textarea id="mat-text" class="mat-input" data-a="mat-text" rows="9" placeholder="Paste your notes here…">${esc(d.text)}</textarea>
    <div class="row wrap gap"><label class="btn ghost sm">📄 Upload file (.txt, .md, .pdf, .docx)<input type="file" data-a="mat-file" accept=".txt,.md,.pdf,.docx,text/plain" hidden></label>
      <span class="small muted">${d.status || (d.text ? d.text.trim().split(/\s+/).length.toLocaleString() + ' words ready' : '')}</span><span class="spacer"></span>
      <button class="btn" data-a="mat-add">Make questions</button></div>
    <p class="muted small"><b>Tip:</b> notes written in full sentences work best, especially definitions like “Osmosis is the movement of water across a membrane” or “Osmosis: movement of water across a membrane”. Scanned PDFs (pictures of pages) have no readable text; copy the text instead.</p></div>
  ${mats.length ? `<h2 class="sec-h">Your materials</h2><div class="lib">${mats.map(m => { const id = 'mat_' + m.id, s = st[id];
    return `<div class="card lib-item"><div class="row"><h3>${esc(m.name)}</h3><span class="spacer"></span>${s ? `<span class="tag ${tone(s.mastery)}">${pct(s.recentAcc)} recent</span>` : ''}</div>
      <p class="muted small">${info(m)} · added ${new Date(m.added).toLocaleDateString()}</p>
      <div class="row wrap gap"><button class="btn sm" data-a="mat-practice" data-v="${m.id}" data-n="10">Practice 10</button><button class="btn sm ghost" data-a="mat-practice" data-v="${m.id}" data-n="25">Practice 25</button>
      <span class="spacer"></span><button class="btn sm ghost danger" data-a="mat-del" data-v="${m.id}">Delete</button></div></div>`; }).join('')}</div>` : ''}`;
}

document.addEventListener('input', e => { const a = e.target.dataset.a; if (a === 'mat-name' || a === 'mat-text') { const d = S.matDraft = S.matDraft || { name: '', text: '' }; d[a === 'mat-name' ? 'name' : 'text'] = e.target.value; d.status = ''; } });
document.addEventListener('change', e => {
  if (e.target.dataset.a !== 'mat-file') return;
  const f = e.target.files[0]; if (!f) return;
  const d = S.matDraft = S.matDraft || { name: '', text: '' }; d.status = 'Reading ' + f.name + '…'; render();
  readMaterialFile(f).then(t => {
    d.text = (d.text ? d.text + '\n\n' : '') + t.trim(); if (!d.name) d.name = f.name.replace(/\.[^.]+$/, '');
    d.status = t.trim() ? `Read ${t.trim().split(/\s+/).length.toLocaleString()} words from ${f.name}` : `No text found in ${f.name}. If it is a scanned PDF, copy and paste the text instead.`; render();
  }).catch(err => { d.status = ''; render(); note(err.message === 'type' ? 'That file type is not supported. Use .txt, .md, .pdf or .docx, or paste the text.' : err.message === 'offline' ? 'Could not load the file reader (are you offline?). Paste the text instead.' : 'Could not read that file. Try copying and pasting the text instead.'); });
});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, v = el.dataset.v;
  if (a === 'mat-add') {
    const d = S.matDraft || { name: '', text: '' };
    if (d.text.trim().split(/\s+/).length < 40) return note('Please add more material first: at least a short paragraph (40+ words) so there is enough to make questions from.');
    const r = MAT.add(d.name, d.text);
    if (!r.ok) return note(`I could not find enough clear facts to make questions (found ${r.A.defs.length} definitions and ${r.A.clozes.length} usable sentences). Try notes written in full sentences, or add more material.`);
    S.matDraft = { name: '', text: '' }; render();
    note(`Added “${r.m.name}”. Found ${r.A.defs.length} definitions, ${r.A.terms.length} key terms and ${r.A.clozes.length} fact sentences. Tap Practice to start.`);
  }
  if (a === 'mat-practice') startLearn(['mat_' + v], +el.dataset.n || 10, false);
  if (a === 'mat-del') { const m = MAT.list().find(x => x.id === v); ask(`Delete “${m ? m.name : 'this material'}”? Its questions will no longer appear. Your past scores stay in your progress.`, 'Delete', true).then(y => { if (y) { MAT.remove(v); render(); } }); }
});
