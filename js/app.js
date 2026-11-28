// ═══════════ App UI ═══════════
const $app = () => document.getElementById('app');
const S = { view: 'home', session: null, result: null, timer: null };
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const isHtml = s => /<[a-z\/]/i.test(s);
const pct = x => Math.round(x * 100) + '%';
const mmss = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0'); };
const tone = a => a >= 0.8 ? 'good' : a >= 0.6 ? 'ok' : 'bad';
// Running inside an embedded viewer (e.g. a shared link)? Pop-ups, printing and downloads are blocked there.
const EMBED = (() => { try { return window.self !== window.top; } catch { return true; } })();
if (EMBED) document.documentElement.classList.add('embed');

// ── In-page dialogs (replace alert/confirm so they work everywhere)
function dialog({ msg, ok = 'OK', cancel = null, danger = false, input = null }) {
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'dlg-back';
    d.innerHTML = `<div class="dlg" role="dialog" aria-modal="true"><p>${esc(msg).replace(/\n/g, '<br>')}</p>
      ${input !== null ? `<textarea class="dlg-in" rows="6">${esc(input)}</textarea>` : ''}
      <div class="dlg-b">${cancel ? `<button class="btn ghost" data-r="0">${cancel}</button>` : ''}<button class="btn ${danger ? 'danger' : ''}" data-r="1">${ok}</button></div></div>`;
    const done = r => { d.remove(); document.removeEventListener('keydown', key, true); res(r ? (input !== null ? d.querySelector('.dlg-in').value : true) : false); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); done(false); } else if (e.key === 'Enter' && input === null) { e.preventDefault(); e.stopPropagation(); done(true); } };
    d.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) done(b.dataset.r === '1'); else if (e.target === d && cancel) done(false); });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(d); (d.querySelector('.dlg-in') || d.querySelector('[data-r="1"]')).focus();
  });
}
const note = msg => dialog({ msg });
const ask = (msg, ok = 'Yes', danger = false) => dialog({ msg, ok, cancel: 'Cancel', danger });
function importBackup(text) {
  try { const d = JSON.parse(text); if (!Array.isArray(d.runs)) throw 0; Store.set('runs', d.runs); if (d.settings) Store.set('settings', d.settings); note('Imported ' + d.runs.length + ' runs.'); render(); }
  catch { note('That is not a valid backup.'); }
}

function go(view) { stopTimer(); S.view = view; render(); window.scrollTo(0, 0); }
function render() {
  document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.dataset.go === S.view || (S.view.startsWith(a.dataset.go) && a.dataset.go !== 'home')));
  const v = { home: vHome, test: vSession, learn: vSession, review: vSession, 'learn-setup': vLearnSetup, result: vResult, stats: vStats, guide: vGuide, library: vLibrary, materials: vMaterials }[S.view] || vHome;
  $app().innerHTML = v();
  if (S.view === 'test' || S.view === 'learn' || S.view === 'review') startTimer();
}

// ───────── HOME
function vHome() {
  const st = Store.settings(), runs = Store.runs(), tests = runs.filter(r => r.mode === 'test');
  const ip = Store.get('inprogress', null), ipr = Store.get('inprogress_review', null);
  const secs = st.secPerQ, sizes = [[1, 'Full exam', 180], [0.5, 'Half exam', 90], [0.2, 'Quick drill', 36]];
  const weak = weakTopics(3);
  const allAcc = runs.length ? runs.flatMap(r => r.items) : [];
  const acc = allAcc.length ? allAcc.filter(i => i.correct).length / allAcc.length : null;
  return `
  ${ip ? `<div class="banner">You have an unfinished test (question ${ip.idx + 1} of ${ip.qs.length}). <button class="btn sm" data-a="resume">Resume</button> <button class="btn sm ghost" data-a="discard">Discard</button></div>` : ''}
  ${ipr ? `<div class="banner">You have an unfinished ${ipr.level ? LEVELS[ipr.level].label.toLowerCase() + ' ' : ''}review exam (question ${ipr.idx + 1} of ${ipr.qs.length}). <button class="btn sm" data-a="resume-review">Resume</button> <button class="btn sm ghost" data-a="discard-review">Discard</button></div>` : ''}
  <section class="hero">
    <h1>Collegio Advance Exam Simulator</h1>
    <p class="muted">180 items · Language 80 · Math 40 · Science 30 · Aptitude 30. Every topic in your study guide, with fresh generated questions on every run.</p>
  </section>
  <div class="grid2">
    <div class="card mode">
      <div class="mode-h"><span class="pill test">Test Mode</span><h2>Simulate the real exam</h2></div>
      <p class="muted">Multiple-choice, timed, no hints. Results feed your weakness tracker.</p>
      <label class="lbl">Exam length</label>
      <div class="seg" data-name="size">${sizes.map(([v, l, n]) => `<button class="${st.size == v ? 'on' : ''}" data-a="set" data-k="size" data-v="${v}">${l}<small>${n} items</small></button>`).join('')}</div>
      <label class="lbl">Timer</label>
      <div class="seg">${[['perq', 'Per question', 'auto-advances when time runs out'], ['total', 'Total time', 'free navigation, flag & return']].map(([v, l, d]) => `<button class="${st.timerMode === v ? 'on' : ''}" data-a="set" data-k="timerMode" data-v="${v}">${l}<small>${d}</small></button>`).join('')}</div>
      <label class="lbl">Seconds per question <input type="number" min="10" max="180" value="${secs}" data-a="secs" class="num"></label>
      <p class="muted small">Time limit: <b>${mmss(Math.round(180 * st.size) * secs)}</b> for ${Math.round(180 * st.size)} questions${st.timerMode === 'perq' ? ` (${secs}s each)` : ''}.</p>
      <button class="btn big" data-a="start-test">Start test</button>
    </div>
    <div class="card mode">
      <div class="mode-h"><span class="pill learn">Learning Mode</span><h2>Practice with solutions</h2></div>
      <p class="muted">Answer a question, then see exactly how it’s solved plus the key idea from the guide. Choose topics or let it target your weak spots.</p>
      <ul class="ticks"><li>Step-by-step solutions</li><li>Common traps highlighted</li><li>Unlimited new questions</li></ul>
      <button class="btn big alt" data-a="go" data-v="learn-setup">Choose topics</button>
      ${weak.length ? `<button class="btn ghost" data-a="learn-weak">Practice my ${weak.length} weakest topics</button>` : ''}
      <button class="btn ghost" data-a="go" data-v="materials">📄 Make questions from my own notes</button>
    </div>
  </div>
  <div class="card mode review-card">
    <div class="review-l">
      <div class="mode-h"><span class="pill review">Review Exam</span><h2>Full exam set with instant solutions</h2></div>
      <p class="muted">A complete exam built from the same blueprint (Language → Math → Science → Aptitude). Pick <b>Easy</b>, <b>Medium</b> or <b>Hard</b>. Right after you answer, <b>whether you got it right or wrong</b>, it shows how it’s solved. The next question only comes when you click <b>Next</b>, so you can review as long as you like.</p>
      <ul class="ticks"><li>Fresh, unique questions every set</li><li>Timer pauses while you review the solution</li><li>Leave anytime and resume later; your score and weak areas are saved</li></ul>
    </div>
    <div class="review-r">
      <label class="lbl">Difficulty</label>
      <div class="seg lvl">${[['easy', 'Easy', `simpler items · ${levelSecs('easy')}s · hints`], ['medium', 'Medium', `real-exam mix · ${levelSecs('medium')}s`], ['hard', 'Hard', `toughest items · ${levelSecs('hard')}s`]].map(([v, l, d]) => `<button class="${st.reviewLevel === v ? 'on' : ''}" data-a="set" data-k="reviewLevel" data-v="${v}">${l}<small>${d}</small></button>`).join('')}</div>
      <label class="lbl">Set length</label>
      <div class="seg">${sizes.map(([v, l, n]) => `<button class="${st.reviewSize == v ? 'on' : ''}" data-a="set" data-k="reviewSize" data-v="${v}">${l}<small>${n} items</small></button>`).join('')}</div>
      <label class="check"><input type="checkbox" data-a="rtimed" ${st.reviewTimed ? 'checked' : ''}> ${levelSecs(st.reviewLevel)}s answer timer per question</label>
      <button class="btn big rev" data-a="start-review">Start review exam</button>
    </div>
  </div>
  <div class="grid3">
    <div class="card stat"><div class="k">Tests taken</div><div class="v">${tests.length}</div><div class="muted small">${tests.length ? 'Last: ' + pct(tests[tests.length - 1].score / tests[tests.length - 1].total) : 'No tests yet'}</div></div>
    <div class="card stat"><div class="k">Questions answered</div><div class="v">${allAcc.length}</div><div class="muted small">${acc === null ? '—' : 'Overall accuracy ' + pct(acc)}</div></div>
    <div class="card stat"><div class="k">Weakest topics</div>${weak.length ? weak.map(w => `<div class="small">${TOPIC_BY_ID[w.id].name} <span class="tag ${tone(w.acc)}">${pct(w.acc)}</span></div>`).join('') : '<div class="muted small">Answer more questions to find them.</div>'}</div>
  </div>`;
}

// ───────── SESSION (test, review exam & learn share a question screen)
// 'review' = full exam set that shows the solution right after each answer
const IP_KEY = { test: 'inprogress', review: 'inprogress_review' };
const instant = s => s.kind !== 'test';
function newSession(kind, qs, opts = {}) {
  const st = Store.settings();
  return { kind, qs, idx: 0, answers: qs.map(() => null), times: qs.map(() => 0), flags: qs.map(() => false), revealed: qs.map(() => false),
    secPerQ: st.secPerQ, timerMode: kind === 'test' ? st.timerMode : opts.timed ? 'perq' : 'none', scale: st.size, started: Date.now(),
    topics: opts.topics || null, target: opts.target || qs.length, used: new Set(), passageQueue: [] };
}
function startTest() {
  const st = Store.settings();
  $app().innerHTML = '<div class="card center"><h2>Building your exam…</h2><p class="muted">Generating fresh questions across every topic.</p></div>';
  setTimeout(() => { S.session = newSession('test', buildTest(st.size)); saveProgress(); go('test'); }, 30);
}
function saveProgress() { const s = S.session; if (!s || !IP_KEY[s.kind]) return; const { used, ...rest } = s; Store.set(IP_KEY[s.kind], rest); }
function levelSecs(level) { return Math.max(10, Math.round(Store.settings().secPerQ * (LEVELS[level] || LEVELS.medium).secMul)); }
function startReview() {
  const st = Store.settings();
  $app().innerHTML = '<div class="card center"><h2>Building your ' + (LEVELS[st.reviewLevel] || LEVELS.medium).label.toLowerCase() + ' review exam…</h2><p class="muted">Generating a fresh full set across every topic.</p></div>';
  setTimeout(() => { const lv = st.reviewLevel || 'medium'; S.session = newSession('review', buildTest(st.reviewSize, lv), { timed: st.reviewTimed }); Object.assign(S.session, { level: lv, secPerQ: levelSecs(lv), hints: S.session.qs.map(() => false) }); saveProgress(); go('review'); }, 30);
}

function curSectionInfo(s) {
  const q = s.qs[s.idx], secQs = s.qs.filter(x => x.sec === q.sec), first = s.qs.findIndex(x => x.sec === q.sec);
  return { sec: SECTION_BY_ID[q.sec], n: s.idx - first + 1, of: secQs.length, isFirst: s.idx === first };
}
function vSession() {
  const s = S.session; if (!s) return vHome();
  const q = s.qs[s.idx], t = TOPIC_BY_ID[q.topic], si = curSectionInfo(s);
  const isLearn = s.kind === 'learn', isReview = s.kind === 'review', revealed = s.revealed[s.idx], chosen = s.answers[s.idx];
  const passage = q.passageId ? PASSAGE_BY_ID[q.passageId] : null;
  const showFeedback = instant(s) && revealed;
  const totalLeft = s.timerMode === 'total' ? s.qs.length * s.secPerQ - s.times.reduce((a, b) => a + b, 0) : 0;
  const choice = (c, i) => {
    let cls = 'choice';
    if (showFeedback) { if (i === q.answer) cls += ' right'; else if (i === chosen) cls += ' wrong'; else cls += ' dim'; }
    else if (i === chosen) cls += ' sel';
    return `<button class="${cls}" data-a="choose" data-i="${i}" ${showFeedback ? 'disabled' : ''}><span class="letter">${LETTERS[i]}</span><span class="ctext">${q.html || isHtml(c) ? c : esc(c)}</span></button>`;
  };
  const progress = isLearn ? `${s.idx + 1}${isFinite(s.target) ? ' / ' + s.target : ''}` : `${s.idx + 1} / ${s.qs.length}`;
  return `
  <div class="exam-top">
    <div><span class="pill ${s.kind}">${isLearn ? 'Learning' : isReview ? 'Review exam' + (s.level ? ' · ' + LEVELS[s.level].label : '') : 'Test'}</span> <b>${si.sec.name}</b> <span class="muted">· ${t.sub} · ${isLearn ? t.name : 'item ' + si.n + ' of ' + si.of}${isReview && revealed ? ' · ' + t.name : ''}</span></div>
    <div class="exam-meta">
      <span class="muted">Question <b>${progress}</b></span>
      ${s.timerMode !== 'none' ? `<span class="timer" id="timer">${s.timerMode === 'perq' ? mmss(s.secPerQ - s.times[s.idx]) : mmss(totalLeft)}</span>` : ''}
    </div>
  </div>
  ${s.timerMode === 'perq' ? `<div class="tbar"><div id="tbar" style="width:${100 * (1 - s.times[s.idx] / s.secPerQ)}%"></div></div>` : `<div class="tbar"><div style="width:${100 * (s.idx + 1) / (isFinite(s.target) ? s.target : s.idx + 1)}%"></div></div>`}
  ${!isLearn && si.isFirst ? `<div class="section-note">Section: <b>${si.sec.name}</b> — ${si.of} items</div>` : ''}
  <div class="qwrap ${passage ? 'has-passage' : ''}">
    ${passage ? `<aside class="passage"><h4>${passage.title}</h4><div>${passage.text}</div></aside>` : ''}
    <div class="card qcard">
      <div class="qtext">${q.q}</div>
      <div class="choices">${q.choices.map(choice).join('')}</div>
      ${isReview && !revealed && (s.hints || [])[s.idx] ? `<div class="hint"><b>Hint · ${t.name}:</b> ${t.a}</div>` : ''}
      ${showFeedback ? feedback(q, chosen) : ''}
      <div class="qactions">
        ${instant(s) ? (revealed ? `<button class="btn" data-a="next">${isReview && s.idx === s.qs.length - 1 ? 'Finish & see results' : 'Next question →'}</button>` : `${isReview && s.level === 'easy' && !(s.hints || [])[s.idx] ? '<button class="btn ghost" data-a="hint">Show hint</button>' : ''}<button class="btn ghost" data-a="idk">I don’t know — show me</button>`) :
          s.timerMode === 'total' ? `<button class="btn ghost" data-a="prev" ${s.idx === 0 ? 'disabled' : ''}>← Prev</button><button class="btn ghost ${s.flags[s.idx] ? 'flagged' : ''}" data-a="flag">⚑ ${s.flags[s.idx] ? 'Flagged' : 'Flag'}</button><button class="btn" data-a="next">${s.idx === s.qs.length - 1 ? 'Review & submit' : 'Next →'}</button>`
          : `<button class="btn" data-a="next">${s.idx === s.qs.length - 1 ? 'Finish' : 'Next →'}</button>`}
        <span class="spacer"></span>
        <button class="btn ghost sm" data-a="end">${isLearn ? 'End session' : isReview ? 'End & see results' : 'Submit test'}</button>
      </div>
      ${isReview && revealed ? `<p class="muted small">Take your time reviewing — the timer is paused. Score so far: <b>${s.qs.filter((x, i) => s.revealed[i] && s.answers[i] === x.answer).length} / ${s.revealed.filter(Boolean).length}</b></p>` : ''}
      <p class="muted small kbd">Keys: 1–4 or A–D to choose · Enter for next</p>
    </div>
  </div>
  ${!isLearn && s.timerMode === 'total' ? palette(s) : ''}`;
}
// ── Detailed solution panel (used after answering and in result reviews)
const _plain = x => String(x).replace(/<[^>]+>/g, '').toLowerCase().replace(/[.“”"'()]/g, '').trim();
const _sing = x => x.replace(/(?<=[a-z]{3})(es|s)$/, '');
// Glossary of "term = meaning" pairs from the guide notes, plus answers of other bank questions
const GLOSSARY = (() => {
  const g = {};
  for (const t of TOPICS) for (const f of [t.u, t.a, t.t]) for (const part of f.split(/;|\. /)) {
    const m = part.match(/^\s*([^=:]{2,40}?)\s*(?:=|:)\s*(.{8,})$/);
    if (m) for (const term of m[1].split(/\/| or /)) { const k = _sing(_plain(term)); if (k.length > 2 && !g[k]) g[k] = { sec: t.sec, d: m[2].trim().replace(/\.$/, '') }; }
  }
  for (const st of STATIC) if (!st.passageId && TOPIC_BY_ID[st.topic].sec === 'sci') {
    const k = _sing(_plain(st.ans)), prompt = st.q.replace(/<[^>]+>/g, '');
    if (k.length < 5 || !/\s/.test(k) || /\?\s*$/.test(prompt) || g[k]) continue;
    g[k] = { sec: 'sci', alt: true, d: prompt.trim().replace(/[,:]\s*$/, '') + ' ___' };
  }
  return g;
})();
function choiceNotes(q, chosen) {
  const t = TOPIC_BY_ID[q.topic];
  if (!t || !['sci', 'apt'].includes(t.sec) && !['parts_speech', 'tense_voice', 'fil_bahagi', 'fil_pokus', 'fil_panlapi', 'fil_aspekto', 'fil_pangungusap'].includes(q.topic)) return '';
  const rows = [];
  q.choices.forEach((c, i) => {
    if (i === q.answer || isHtml(c)) return;
    const k = _sing(_plain(c)), e = GLOSSARY[k];
    if (e && (e.sec === t.sec || t.sec === 'lang')) rows.push(`<li><b>${LETTERS[i]}. ${esc(c)}</b>${i === chosen ? ' <span class="tag bad">your pick</span>' : ''}${e.alt ? `: this is the answer to a different question, “${esc(e.d)}”` : ` means ${esc(e.d)}`}. It does not match what this question asks.</li>`);
  });
  return rows.length ? `<div class="fb-sec"><h4>What the other choices mean</h4><ul class="why">${rows.join('')}</ul></div>` : '';
}
function solutionPanel(q, chosen, { compact = false } = {}) {
  const t = TOPIC_BY_ID[q.topic], d = DEEP[q.topic], ok = chosen === q.answer;
  const show = c => q.html || isHtml(c) ? c : esc(c);
  const head = `<div class="fb-h">${chosen === null || chosen === undefined ? '◌ Not answered' : ok ? '✓ Correct!' : '✗ Not quite'}</div>
    <div class="fb-ans"><div><span class="muted small">Correct answer</span><div class="good-t"><b>${LETTERS[q.answer]}.</b> ${show(q.choices[q.answer])}</div></div>
    ${!ok && chosen !== null && chosen !== undefined ? `<div><span class="muted small">Your answer</span><div class="bad-t"><b>${LETTERS[chosen]}.</b> ${show(q.choices[chosen])}</div></div>` : ''}</div>`;
  // pull "trap" notes out of the explanation into their own Watch-out box
  const traps = [], body = q.explain.replace(/<p class="trap">([\s\S]*?)<\/p>/g, (_, t) => { { const x = t.replace(/^\s*(Trap|Watch out|Note)\s*:\s*/i, ''); traps.push(x.charAt(0).toUpperCase() + x.slice(1)); } return ''; });
  const isSteps = /<ol class="steps">/.test(body), ansC = q.choices[q.answer];
  const final = `<p class="fb-final">So the answer is <b>${LETTERS[q.answer]}${/<svg/.test(ansC) ? '' : '. ' + show(ansC)}</b>${/<svg/.test(ansC) ? ' (the picture shown in that choice)' : ''}.</p>`;
  return `<div class="feedback ${ok ? 'ok' : 'no'}">${head}
    <div class="fb-sec"><h4>${isSteps ? 'How to solve it, step by step' : 'Why this is the answer'}</h4>${body}${final}</div>
    ${traps.length ? `<div class="fb-sec fb-watch"><h4>⚠ Watch out</h4>${traps.map(t => `<p>${t}</p>`).join('')}</div>` : ''}
    ${choiceNotes(q, chosen)}
    <details class="fb-more" ${ok || compact ? '' : 'open'}><summary>Concept review: ${t.name}</summary>
      <dl class="concept"><dt>What it is</dt><dd>${t.u}</dd><dt>How to spot it</dt><dd>${t.r}</dd><dt>How to answer</dt><dd>${t.a}</dd><dt>Common trap</dt><dd class="trap">${t.t}</dd></dl></details>
    ${d ? `<details class="fb-more" ${ok || compact ? '' : 'open'}><summary>Deep dive: key facts and a worked example</summary>
      <ul class="keys">${d.k.map(x => `<li>${x}</li>`).join('')}</ul>
      <div class="worked"><div class="small muted">Worked example</div><p><b>${d.ex[0]}</b></p><p>${d.ex[1]}</p></div>
      <p class="hook"><b>Remember it:</b> ${d.m}</p></details>` : ''}
    <p class="strategy small"><b>${SECTION_BY_ID[t.sec].short} exam tip:</b> ${STRATEGY[t.sec]}</p>
  </div>`;
}
const feedback = (q, chosen) => solutionPanel(q, chosen);
function palette(s) {
  return `<div class="card palette"><div class="pal-h"><b>Question map</b><span class="muted small">■ answered · ⚑ flagged · □ blank</span></div><div class="pal">${s.qs.map((q, i) =>
    `<button class="p ${s.answers[i] !== null ? 'ans' : ''} ${s.flags[i] ? 'flag' : ''} ${i === s.idx ? 'cur' : ''}" data-a="jump" data-i="${i}" title="${SECTION_BY_ID[q.sec].short}">${i + 1}</button>`).join('')}</div></div>`;
}

// timers
let lastTick = 0, saveTick = 0;
function startTimer() {
  stopTimer(); const s = S.session; if (!s) return; lastTick = performance.now();
  S.timer = setInterval(() => {
    const now = performance.now(), dt = (now - lastTick) / 1000; lastTick = now;
    if (document.hidden && s.kind === 'learn') return;
    if (instant(s) && s.revealed[s.idx]) return;
    s.times[s.idx] += dt;
    const el = document.getElementById('timer'), bar = document.getElementById('tbar');
    if (s.timerMode === 'perq') {
      const left = s.secPerQ - s.times[s.idx];
      if (el) { el.textContent = mmss(left); el.classList.toggle('warn', left <= 10); }
      if (bar) bar.style.width = Math.max(0, 100 * left / s.secPerQ) + '%';
      if (left <= 0) { s.times[s.idx] = s.secPerQ; if (instant(s)) { s.revealed[s.idx] = true; saveProgress(); render(); } else advance(true); }
    } else if (s.timerMode === 'total') {
      const left = s.qs.length * s.secPerQ - s.times.reduce((a, b) => a + b, 0);
      if (el) { el.textContent = mmss(left); el.classList.toggle('warn', left <= 300); }
      if (left <= 0) { finish(); note('Time is up! Your test was submitted.'); }
    }
    if (now - saveTick > 3000) { saveTick = now; saveProgress(); }
  }, 250);
}
function stopTimer() { if (S.timer) clearInterval(S.timer); S.timer = null; }

function advance(timedOut) {
  const s = S.session;
  if (s.kind === 'test') {
    if (s.idx < s.qs.length - 1) { s.idx++; saveProgress(); render(); }
    else if (s.timerMode === 'perq' || timedOut) finish();
    else { const blank = s.answers.filter(a => a === null).length, fl = s.flags.filter(Boolean).length;
      ask(`Submit now?\n${blank} unanswered, ${fl} flagged.`, 'Submit').then(y => { if (y) finish(); }); }
    return;
  }
  if (s.kind === 'review') { if (s.idx < s.qs.length - 1) { s.idx++; saveProgress(); render(); window.scrollTo(0, 0); } else finish(); return; }
  // learning: extend with a new question
  if (s.idx + 1 >= s.target) return finish();
  if (s.idx === s.qs.length - 1) { const q = nextLearnQ(s); if (!q) return finish(); s.qs.push(q); s.answers.push(null); s.times.push(0); s.flags.push(false); s.revealed.push(false); }
  s.idx++; render();
}
function nextLearnQ(s) {
  if (s.passageQueue.length) return s.passageQueue.shift();
  const st = topicStats();
  const ws = s.topics.map(id => ({ id, w: 1 + 2 * (1 - (st[id] ? st[id].mastery : 0.5)) }));
  let r = Math.random() * ws.reduce((a, b) => a + b.w, 0), topic = ws[0].id;
  for (const x of ws) { r -= x.w; if (r <= 0) { topic = x.id; break; } }
  if (PASSAGE_TOPICS.has(topic)) {
    const qs = makePassageQuestions(topic, 5, s.used);
    if (!qs.length) { PASSAGES.filter(p => p.topic === topic).forEach(p => p.qs.forEach((_, i) => s.used.delete(p.id + '|' + i))); return nextLearnQ(s); }
    s.passageQueue = qs.slice(1); Seen.add(qs); return qs[0];
  }
  let q = makeQuestion(topic, s.used);
  for (const t of R.shuffle(s.topics.filter(t => !PASSAGE_TOPICS.has(t)))) { if (q) break; q = makeQuestion(t, s.used); }
  if (!q) { s.used = new Set(s.qs.slice(-20).map(x => x.key)); q = makeQuestion(topic, s.used); } // everything used: start a new cycle, still avoiding the last 20
  if (q) Seen.add([q]);
  return q;
}
function startLearn(topics, target, timed) {
  if (!topics.length) return note('Pick at least one topic.');
  const s = newSession('learn', [], { topics, target, timed });
  const q = nextLearnQ(s); s.qs.push(q); s.answers.push(null); s.times.push(0); s.flags.push(false); s.revealed.push(false);
  S.session = s; go('learn');
}

function finish() {
  stopTimer();
  const s = S.session; if (!s) return;
  const n = instant(s) ? s.qs.filter((_, i) => s.revealed[i]).length : s.qs.length;
  const items = s.qs.slice(0, n).map((q, i) => ({
    topic: q.topic, sec: q.sec, correct: s.answers[i] === q.answer, answered: s.answers[i] !== null, time: Math.round(s.times[i] * 10) / 10,
    q: q.q, choices: q.choices, answer: q.answer, chosen: s.answers[i], explain: q.explain, passageId: q.passageId, html: q.html,
  }));
  if (!items.length) { if (IP_KEY[s.kind]) Store.set(IP_KEY[s.kind], null); S.session = null; return go('home'); }
  const run = { id: Date.now(), mode: s.kind, date: new Date().toISOString(), total: items.length, score: items.filter(i => i.correct).length,
    duration: Math.round(s.times.reduce((a, b) => a + b, 0)), secPerQ: s.secPerQ, timerMode: s.timerMode, level: s.level || null, items };
  Store.saveRun(run);
  if (IP_KEY[s.kind]) Store.set(IP_KEY[s.kind], null);
  S.session = null; S.result = run; S.reviewFilter = 'wrong'; go('result');
}

// ───────── RESULT
function vResult() {
  const r = S.result; if (!r) return vHome();
  const bySec = {}, byTopic = {};
  for (const it of r.items) {
    const a = bySec[it.sec] = bySec[it.sec] || { n: 0, c: 0, t: 0 }; a.n++; if (it.correct) a.c++; a.t += it.time;
    const b = byTopic[it.topic] = byTopic[it.topic] || { n: 0, c: 0 }; b.n++; if (it.correct) b.c++;
  }
  const timedOut = r.items.filter(i => !i.answered).length;
  const topicRows = Object.entries(byTopic).sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n);
  const f = S.reviewFilter || 'wrong';
  const list = r.items.map((it, i) => ({ it, i })).filter(({ it }) => f === 'all' || (f === 'wrong' && !it.correct) || (f === 'blank' && !it.answered));
  return `
  <div class="card result-hero">
    <div><span class="pill ${r.mode}">${r.mode === 'test' ? 'Test result' : r.mode === 'review' ? 'Review exam result' + (r.level ? ' · ' + LEVELS[r.level].label : '') : 'Learning session'}</span>
      <h1>${r.score} / ${r.total} <span class="muted">(${pct(r.score / r.total)})</span></h1>
      <p class="muted">Time used: ${mmss(r.duration)} · avg ${Math.round(r.duration / r.total)}s per question${timedOut ? ` · <b>${timedOut}</b> unanswered/timed out` : ''}</p></div>
    <div class="actions-col"><button class="btn" data-a="go" data-v="guide">Open my study guide</button><button class="btn ghost" data-a="learn-missed">Practice the topics I missed</button><button class="btn ghost" data-a="go" data-v="home">Home</button></div>
  </div>
  <div class="grid2">
    <div class="card"><h3>By section</h3>${SECTIONS.filter(s => bySec[s.id]).map(s => { const a = bySec[s.id]; return bar(s.name, a.c / a.n, `${a.c}/${a.n} · ${Math.round(a.t / a.n)}s avg`); }).join('')}</div>
    <div class="card"><h3>By topic <span class="muted small">(weakest first)</span></h3><div class="scroll">${topicRows.map(([id, b]) => bar(TOPIC_BY_ID[id].name, b.c / b.n, `${b.c}/${b.n}`)).join('')}</div></div>
  </div>
  <div class="card"><div class="row"><h3>Review answers</h3><span class="spacer"></span>
    <div class="seg small">${[['wrong', 'Wrong'], ['blank', 'Unanswered'], ['all', 'All']].map(([v, l]) => `<button class="${f === v ? 'on' : ''}" data-a="rfilter" data-v="${v}">${l}</button>`).join('')}</div></div>
    ${list.length ? list.map(({ it, i }) => reviewItem(it, i)).join('') : '<p class="muted">Nothing here — nice work!</p>'}
  </div>`;
}
function bar(label, v, right) {
  return `<div class="bar"><div class="bar-l">${label}</div><div class="bar-t"><div class="bar-f ${tone(v)}" style="width:${Math.max(2, v * 100)}%"></div></div><div class="bar-r">${pct(v)} <span class="muted small">${right || ''}</span></div></div>`;
}
function reviewItem(it, i) {
  const t = TOPIC_BY_ID[it.topic], p = it.passageId ? PASSAGE_BY_ID[it.passageId] : null;
  return `<details class="review ${it.correct ? 'ok' : 'no'}"><summary><span class="num">#${i + 1}</span> <span class="tag ${it.correct ? 'good' : 'bad'}">${it.correct ? '✓' : it.answered ? '✗' : '—'}</span> ${t.name}<span class="muted small"> · ${Math.round(it.time)}s</span></summary>
    ${p ? `<details class="pass-mini"><summary>Show passage: ${p.title}</summary><div>${p.text}</div></details>` : ''}
    <div class="qtext">${it.q}</div>
    <div class="choices">${it.choices.map((c, j) => `<div class="choice ${j === it.answer ? 'right' : j === it.chosen ? 'wrong' : 'dim'}"><span class="letter">${LETTERS[j]}</span><span class="ctext">${it.html || isHtml(c) ? c : esc(c)}</span></div>`).join('')}</div>
    ${solutionPanel({ topic: it.topic, choices: it.choices, answer: it.answer, explain: it.explain, html: it.html }, it.chosen, { compact: true })}</details>`;
}

// ───────── LEARN SETUP
function vLearnSetup() {
  const st = topicStats(), sel = S.learnSel = S.learnSel || new Set();
  const cnt = S.learnCount || 20;
  return `<div class="card"><h2>Learning Mode — choose what to practice</h2>
    <p class="muted">Each answer reveals the full solution. Topics you miss more often come up more often.</p>
    <div class="row wrap gap">
      <button class="btn sm ghost" data-a="lsel-all">Select all</button><button class="btn sm ghost" data-a="lsel-none">Clear</button>
      ${SECTIONS.map(s => `<button class="btn sm ghost" data-a="lsel-sec" data-v="${s.id}">+ All ${s.short}</button>`).join('')}
      <button class="btn sm ghost" data-a="lsel-weak">+ My weak topics</button><button class="btn sm ghost" data-a="lsel-new">+ Never practiced</button>
    </div>
    ${SECTIONS.map(sec => {
      const subs = [...new Set(TOPICS.filter(t => t.sec === sec.id).map(t => t.sub))];
      return `<h3 class="sec-h">${sec.name}</h3>${subs.map(sub => `<div class="subh">${sub}</div><div class="chips">${TOPICS.filter(t => t.sec === sec.id && t.sub === sub).map(t => {
        const s = st[t.id]; return `<button class="chip ${sel.has(t.id) ? 'on' : ''}" data-a="lsel" data-v="${t.id}">${t.name}${s ? ` <span class="tag ${tone(s.acc)}">${pct(s.acc)}</span>` : ''}</button>`; }).join('')}</div>`).join('')}`;
    }).join('')}
    <div class="sticky-start">
      <span><b>${sel.size}</b> topic(s) selected</span>
      <label>Questions <select data-a="lcount">${[10, 20, 30, 50, 100, 0].map(n => `<option value="${n}" ${n === cnt ? 'selected' : ''}>${n || 'Unlimited'}</option>`).join('')}</select></label>
      <label><input type="checkbox" data-a="ltimed" ${S.learnTimed ? 'checked' : ''}> Use ${Store.settings().secPerQ}s timer</label>
      <button class="btn" data-a="learn-start" ${sel.size ? '' : 'disabled'}>Start learning</button>
    </div></div>`;
}

// ───────── PROGRESS / STATS
function vStats() {
  const runs = Store.runs(); if (!runs.length) return `<div class="card center"><h2>No data yet</h2><p class="muted">Take a test or a learning session — every answer is tracked here.</p><button class="btn" data-a="go" data-v="home">Get started</button></div>`;
  const st = topicStats(), sec = sectionStats(), tests = runs.filter(r => r.mode === 'test');
  const untested = TOPICS.filter(t => !st[t.id]);
  const maxN = Math.max(...tests.map(t => t.total), 1);
  return `
  <div class="grid2">
    <div class="card"><h3>Accuracy by section</h3>${SECTIONS.map(s => sec[s.id] ? bar(s.name, sec[s.id].cor / sec[s.id].att, `${sec[s.id].att} answered · ${Math.round(sec[s.id].time / sec[s.id].att)}s avg`) : `<div class="bar"><div class="bar-l">${s.name}</div><div class="muted small">no data</div></div>`).join('')}</div>
    <div class="card"><h3>Test score history</h3>${tests.length ? `<div class="hist">${tests.slice(-20).map(t => { const v = t.score / t.total; return `<div class="hcol" title="${new Date(t.date).toLocaleString()} — ${t.score}/${t.total}"><div class="hval">${pct(v)}</div><div class="hbar ${tone(v)}" style="height:${Math.max(4, v * 140)}px"></div><div class="hlab">${t.total}q</div></div>`; }).join('')}</div>` : '<p class="muted">No tests yet — learning sessions still count toward topic accuracy.</p>'}
      <p class="muted small">${tests.length} test(s), ${runs.filter(r => r.mode === 'review').length} review exam(s), ${runs.filter(r => r.mode === 'learn').length} learning session(s).</p></div>
  </div>
  <div class="card"><div class="row"><h3>Every topic</h3><span class="spacer"></span><span class="muted small">sorted weakest first · mastery uses your last 20 answers</span></div>
    <table class="tbl"><thead><tr><th>Topic</th><th>Section</th><th>Answered</th><th>Accuracy</th><th>Recent</th><th>Avg time</th><th></th></tr></thead><tbody>
    ${Object.entries(st).filter(([id]) => TOPIC_BY_ID[id]).sort((a, b) => a[1].mastery - b[1].mastery).map(([id, s]) => `<tr><td>${TOPIC_BY_ID[id].name}</td><td class="muted">${SECTION_BY_ID[TOPIC_BY_ID[id].sec].short}</td><td>${s.att}</td><td><span class="tag ${tone(s.acc)}">${pct(s.acc)}</span></td><td>${pct(s.recentAcc)}</td><td class="${s.avgTime > Store.settings().secPerQ * 0.8 ? 'slow' : ''}">${Math.round(s.avgTime)}s</td><td><button class="btn sm ghost" data-a="learn-one" data-v="${id}">Practice</button></td></tr>`).join('')}
    </tbody></table></div>
  ${untested.length ? `<div class="card"><h3>Not practiced yet (${untested.length})</h3><div class="chips">${untested.map(t => `<button class="chip" data-a="learn-one" data-v="${t.id}">${t.name}</button>`).join('')}</div></div>` : ''}
  <div class="card row wrap gap"><b>Your data</b><span class="muted small">Stored only in this browser.</span><span class="spacer"></span>
    <button class="btn sm ghost" data-a="export">${EMBED ? 'Copy backup' : 'Export backup'}</button>${EMBED ? '<button class="btn sm ghost" data-a="paste-backup">Paste backup</button>' : ''}<label class="btn sm ghost">Import backup<input type="file" accept=".json" data-a="import" hidden></label><button class="btn sm danger" data-a="reset">Reset all data</button></div>`;
}

// ───────── PERSONAL STUDY GUIDE
function vGuide() {
  const runs = Store.runs();
  if (!runs.length) return `<div class="card center"><h2>Your study guide builds itself from your answers</h2><p class="muted">Take a test (even a quick drill) and come back — you’ll get a guide focused on what you got wrong.</p><button class="btn" data-a="go" data-v="home">Take a test</button></div>`;
  const st = topicStats(), sec = sectionStats(), weak = weakTopics(12), all = runs.flatMap(r => r.items);
  const untested = TOPICS.filter(t => !st[t.id]);
  const timedOut = all.filter(i => !i.answered).length, slowSecs = SECTIONS.filter(s => sec[s.id] && sec[s.id].time / sec[s.id].att > Store.settings().secPerQ * 0.75);
  const secOrder = SECTIONS.filter(s => sec[s.id]).sort((a, b) => sec[a.id].cor / sec[a.id].att - sec[b.id].cor / sec[b.id].att);
  // 7-day plan: spread weak topics over 6 days, day 7 = mixed timed test (from the PDF's study method)
  const plan = Array.from({ length: 6 }, () => []); weak.forEach((w, i) => plan[i % 6].push(w.id));
  if (weak.length < 6) untested.slice(0, 6 - weak.length).forEach((t, i) => plan[(weak.length + i) % 6].push(t.id));
  return `<div class="guide">
  <div class="card guide-head"><div><span class="pill learn">Personal study guide</span><h1>What to study next</h1>
    <p class="muted">Built from ${all.length} answers across ${runs.length} session(s) · generated ${new Date().toLocaleDateString()}</p></div>
    <div class="actions-col noprint">${EMBED ? '' : '<button class="btn" data-a="print">Print / save as PDF</button>'}${weak.length ? `<button class="btn ghost" data-a="learn-weak">Practice all weak topics</button>` : ''}</div></div>
  <div class="card"><h3>Summary</h3><ul class="summary">
    <li>Overall accuracy: <b>${pct(all.filter(i => i.correct).length / all.length)}</b>${secOrder.length ? ` · weakest section: <b>${secOrder[0].name}</b> (${pct(sec[secOrder[0].id].cor / sec[secOrder[0].id].att)})` : ''}.</li>
    <li>${weak.length ? `<b>${weak.length}</b> topic(s) below 72% mastery — they are listed below, weakest first.` : 'No topic is below 72% mastery yet. Keep testing to confirm.'}</li>
    ${timedOut ? `<li>Time: <b>${timedOut}</b> question(s) ran out of time or were left blank. Answer every item — there’s no penalty for guessing; eliminate choices, guess, and move on.</li>` : ''}
    ${slowSecs.length ? `<li>Pace: you average over 75% of the time limit in <b>${slowSecs.map(s => s.short).join(', ')}</b>. Mark long items and return to them.</li>` : ''}
    ${untested.length ? `<li><b>${untested.length}</b> topic(s) never practiced: ${untested.slice(0, 8).map(t => t.name).join(', ')}${untested.length > 8 ? '…' : ''}</li>` : '<li>Every topic in the guide has been practiced at least once. ✓</li>'}
  </ul></div>
  <div class="card"><h3>7-day plan</h3><p class="muted small">Based on the guide’s 7-day method: one block of weak topics a day, then a timed mixed test on day 7. For every miss, write the concept, the correct method, and why your choice was wrong.</p>
    <div class="plan">${plan.map((d, i) => `<div class="day"><b>Day ${i + 1}</b>${d.length ? d.map(id => `<div>${TOPIC_BY_ID[id].name}</div>`).join('') : '<div class="muted">Review mistakes</div>'}</div>`).join('')}<div class="day"><b>Day 7</b><div>Timed mixed test + correct every mistake</div></div></div></div>
  ${weak.map((w, n) => { const t = TOPIC_BY_ID[w.id], mis = recentMistakes(w.id, 3); return `
  <div class="card topic-guide"><div class="row"><h2>${n + 1}. ${t.name}</h2><span class="spacer"></span><span class="tag ${tone(w.acc)}">${pct(w.acc)} of ${w.att}</span></div>
    <p class="muted small">${SECTION_BY_ID[t.sec].name} › ${t.sub} · avg ${Math.round(w.avgTime)}s per question</p>
    <div class="notes"><p><b>Understand:</b> ${t.u}</p><p><b>How to recognize it:</b> ${t.r}</p><p><b>How to answer:</b> ${t.a}</p><p class="trap"><b>Common trap:</b> ${t.t}</p></div>
    ${DEEP[w.id] ? `<div class="notes deep"><p><b>Key facts</b></p><ul class="keys">${DEEP[w.id].k.map(x => `<li>${x}</li>`).join('')}</ul><div class="worked"><div class="small muted">Worked example</div><p><b>${DEEP[w.id].ex[0]}</b></p><p>${DEEP[w.id].ex[1]}</p></div><p class="hook"><b>Remember it:</b> ${DEEP[w.id].m}</p></div>` : ''}
    ${mis.length ? `<h4>Your recent mistakes</h4>${mis.map(m => `<div class="mistake"><div class="qtext">${m.q}</div><div class="small">Your answer: <span class="bad-t">${m.chosen === null ? '(none)' : (isHtml(m.choices[m.chosen]) ? m.choices[m.chosen] : esc(m.choices[m.chosen]))}</span> · Correct: <span class="good-t">${isHtml(m.choices[m.answer]) ? m.choices[m.answer] : esc(m.choices[m.answer])}</span></div><div class="small expl">${m.explain}</div></div>`).join('')}` : ''}
    <button class="btn sm noprint" data-a="learn-one" data-v="${w.id}">Practice ${t.name}</button></div>`; }).join('')}
  </div>`;
}

// ───────── LIBRARY (all topic notes)
function vLibrary() {
  const st = topicStats(), qf = (S.libQ || '').toLowerCase();
  return `<div class="card"><div class="row"><h2>Topic library</h2><span class="spacer"></span><input class="search" placeholder="Search topics…" value="${esc(S.libQ || '')}" data-a="libq"></div>
    <p class="muted">Every topic from your Collegio Advance guide. Tap Practice to drill one topic in Learning Mode.</p></div>
  ${SECTIONS.map(sec => { const ts = TOPICS.filter(t => t.sec === sec.id && (!qf || (t.name + t.u + t.a).toLowerCase().includes(qf))); if (!ts.length) return '';
    return `<h2 class="sec-h">${sec.name}</h2><div class="lib">${ts.map(t => { const s = st[t.id]; return `<div class="card lib-item"><div class="row"><h3>${t.name}</h3><span class="spacer"></span>${s ? `<span class="tag ${tone(s.acc)}">${pct(s.acc)}</span>` : '<span class="tag">new</span>'}</div>
      <p class="muted small">${t.sub}</p><p>${t.u}</p><details><summary>How to recognize & answer</summary><p><b>Recognize:</b> ${t.r}</p><p><b>Answer:</b> ${t.a}</p><p class="trap"><b>Trap:</b> ${t.t}</p></details>
      <button class="btn sm ghost" data-a="learn-one" data-v="${t.id}">Practice</button></div>`; }).join('')}</div>`; }).join('')}`;
}

// ───────── EVENTS
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, v = el.dataset.v, s = S.session;
  if (el.tagName === 'INPUT' || el.tagName === 'SELECT') return;
  if (el.tagName === 'A') e.preventDefault();
  switch (a) {
    case 'go': go(v); break;
    case 'set': { const st = Store.settings(); st[el.dataset.k] = /size/i.test(el.dataset.k) ? +v : v; Store.set('settings', st); render(); break; }
    case 'start-test': if (Store.get('inprogress')) ask('Starting a new test discards your unfinished one. Continue?', 'Start new test').then(y => y && startTest()); else startTest(); break;
    case 'start-review': if (Store.get('inprogress_review')) ask('Starting a new review exam discards your unfinished one. Continue?', 'Start new set').then(y => y && startReview()); else startReview(); break;
    case 'resume-review': { const ip = Store.get('inprogress_review'); S.session = Object.assign(ip, { used: new Set(), passageQueue: [] }); go('review'); break; }
    case 'discard-review': ask('Discard the unfinished review exam?', 'Discard', true).then(y => { if (y) { Store.set('inprogress_review', null); render(); } }); break;
    case 'resume': { const ip = Store.get('inprogress'); S.session = Object.assign(ip, { used: new Set(), passageQueue: [] }); go('test'); break; }
    case 'discard': ask('Discard the unfinished test?', 'Discard', true).then(y => { if (y) { Store.set('inprogress', null); render(); } }); break;
    case 'choose': {
      const i = +el.dataset.i; if (!s) return;
      if (instant(s)) { if (s.revealed[s.idx]) return; s.answers[s.idx] = i; s.revealed[s.idx] = true; saveProgress(); render(); }
      else { s.answers[s.idx] = i; saveProgress(); document.querySelectorAll('.choice').forEach((b, j) => b.classList.toggle('sel', j === i)); updatePalette(); }
      break; }
    case 'hint': if (s && s.hints) { s.hints[s.idx] = true; saveProgress(); render(); } break;
    case 'idk': s.revealed[s.idx] = true; saveProgress(); render(); break;
    case 'next': advance(false); break;
    case 'prev': if (s.idx > 0) { s.idx--; render(); } break;
    case 'flag': s.flags[s.idx] = !s.flags[s.idx]; saveProgress(); render(); break;
    case 'jump': s.idx = +el.dataset.i; render(); break;
    case 'end': if (s.kind === 'learn') finish();
      else ask(s.kind === 'review' ? `End the review exam now? Your ${s.revealed.filter(Boolean).length} answered question(s) will be scored and saved.` : `Submit the test now? ${s.answers.filter(x => x === null).length} question(s) unanswered will be marked wrong.`, s.kind === 'review' ? 'End & score' : 'Submit').then(y => { if (y && S.session === s) finish(); });
      break;
    case 'rfilter': S.reviewFilter = v; render(); break;
    case 'learn-weak': { const w = weakTopics(12).map(x => x.id); if (!w.length) return note('No weak topics yet.'); startLearn(w, 20, false); break; }
    case 'learn-missed': { const ids = [...new Set(S.result.items.filter(i => !i.correct).map(i => i.topic))]; if (!ids.length) return note('You got everything right!'); startLearn(ids, 20, false); break; }
    case 'learn-one': startLearn([v], 10, false); break;
    case 'lsel': S.learnSel.has(v) ? S.learnSel.delete(v) : S.learnSel.add(v); render(); break;
    case 'lsel-all': TOPICS.forEach(t => S.learnSel.add(t.id)); render(); break;
    case 'lsel-none': S.learnSel.clear(); render(); break;
    case 'lsel-sec': TOPICS.filter(t => t.sec === v).forEach(t => S.learnSel.add(t.id)); render(); break;
    case 'lsel-weak': { const w = weakTopics(20); if (!w.length) note('No weak topics yet — answer more questions first.'); w.forEach(x => S.learnSel.add(x.id)); render(); break; }
    case 'lsel-new': { const st = topicStats(); TOPICS.filter(t => !st[t.id]).forEach(t => S.learnSel.add(t.id)); render(); break; }
    case 'learn-start': startLearn([...S.learnSel], S.learnCount === 0 ? Infinity : (S.learnCount || 20), !!S.learnTimed); break;
    case 'print': window.print(); break;
    case 'export': { const json = JSON.stringify({ runs: Store.runs(), settings: Store.settings() });
      if (EMBED) { const fallback = () => dialog({ msg: 'Copy this backup text and keep it somewhere safe:', input: json, ok: 'Done' });
        if (navigator.clipboard) navigator.clipboard.writeText(json).then(() => note('Backup copied to your clipboard. Paste it into a note or file to keep it.'), fallback); else fallback(); break; }
      const u = URL.createObjectURL(new Blob([json], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = `collegio-progress-${new Date().toISOString().slice(0, 10)}.json`; l.click(); URL.revokeObjectURL(u); break; }
    case 'paste-backup': dialog({ msg: 'Paste your backup text below. It replaces the progress saved here.', input: '', ok: 'Import', cancel: 'Cancel' }).then(t => { if (t) importBackup(t); }); break;
    case 'reset': ask('Delete ALL past runs and progress? This cannot be undone.', 'Delete everything', true).then(y => { if (y) { Store.set('runs', []); Store.set('inprogress', null); Store.set('inprogress_review', null); render(); } }); break;
  }
});
document.addEventListener('change', e => {
  const a = e.target.dataset.a;
  if (a === 'secs') { const st = Store.settings(); st.secPerQ = Math.min(180, Math.max(10, +e.target.value || 50)); Store.set('settings', st); render(); }
  if (a === 'lcount') S.learnCount = +e.target.value;
  if (a === 'ltimed') S.learnTimed = e.target.checked;
  if (a === 'rtimed') { const st = Store.settings(); st.reviewTimed = e.target.checked; Store.set('settings', st); }
  if (a === 'import') { const f = e.target.files[0]; if (!f) return; f.text().then(importBackup); }
});
document.addEventListener('input', e => { if (e.target.dataset.a === 'libq') { S.libQ = e.target.value; const pos = e.target.selectionStart; render(); const i = document.querySelector('[data-a=libq]'); i.focus(); i.setSelectionRange(pos, pos); } });
document.addEventListener('keydown', e => {
  if (!(S.view === 'test' || S.view === 'learn' || S.view === 'review') || !S.session || e.target.tagName === 'INPUT' || document.querySelector('.dlg-back')) return;
  const k = e.key.toLowerCase(), map = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
  if (k in map) { const b = document.querySelector(`.choice[data-i="${map[k]}"]`); if (b && !b.disabled) b.click(); }
  else if (k === 'enter') { const n = document.querySelector('[data-a=next]'); if (n) n.click(); }
});
function updatePalette() { const s = S.session; document.querySelectorAll('.pal .p').forEach((b, i) => b.classList.toggle('ans', s.answers[i] !== null)); }
window.addEventListener('beforeunload', () => saveProgress());

render();
