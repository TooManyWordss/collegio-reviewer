// Question formats modelled on the SASE/UPCAT reviewer structure:
// "Correct as is" revisions, sentence combining, paragraph and word ordering (5-2-1-3-4),
// word-in-context, pair analogies, I/II/III combination items, and diagram-based science and math.
// All passages, sentences and numbers are original. Uses mc/steps/R from util.js and F/FIG from gen-figures.js.

const CAI = 'Correct as is';
// move a fixed choice (e.g. "Correct as is", "Infinitely many") to the last slot, like printed exams
function lastChoice(q, text) {
  const i = q.choices.indexOf(text); if (i < 0) return q;
  const ans = q.choices[q.answer]; q.choices.splice(i, 1); q.choices.push(text); q.answer = q.choices.indexOf(ans); return q;
}
// plausible wrong orderings: small swaps that keep most of the sequence intact
function orderWrongs(seq) {
  const n = seq.length, out = new Set(), key = s => s.join('-'), good = key(seq);
  const tries = [s => { const t = s.slice(); [t[1], t[2]] = [t[2], t[1]]; return t; }, s => { const t = s.slice(); [t[n - 2], t[n - 1]] = [t[n - 1], t[n - 2]]; return t; },
    s => { const t = s.slice(); [t[0], t[1]] = [t[1], t[0]]; return t; }, s => [s[0], ...s.slice(1).reverse()], s => [...s.slice(1), s[0]], s => { const t = s.slice(); const x = t.splice(n - 1, 1)[0]; t.splice(1, 0, x); return t; }];
  for (const f of R.shuffle(tries)) { const k = key(f(seq)); if (k !== good) out.add(k); }
  while (out.size < 4) { const k = key(R.shuffle(seq)); if (k !== good) out.add(k); }
  return [...out];
}
const numbered = items => '<ol class="sase-list">' + items.map((s, i) => `<li><b>(${i + 1})</b> ${s}</li>`).join('') + '</ol>';

// ═════════ LANGUAGE: "Correct as is" revision
const REVISE = [
  ['Marites finished her report, printed two copies, and submitting them before noon.', 'Marites finished her report, printed two copies, and submitted them before noon.', ['Marites finished her report, printing two copies, and submitted them before noon.', 'Marites finished her report and she printed two copies and submitted them before noon.', CAI], 'Items in a series must be parallel: finished, printed, submitted (all past tense).'],
  ['The new bridge connects the two barangays together across the river.', 'The new bridge connects the two barangays across the river.', ['The new bridge connects together the two barangays across the river.', 'The new bridge, it connects the two barangays across the river.', CAI], '“Connects … together” is redundant; “connects” already means joins.'],
  ['Hanging on the classroom wall, the students admired the new map.', 'The students admired the new map hanging on the classroom wall.', ['Hanging on the classroom wall, the new map was admired by the students hanging.', 'The students, hanging on the classroom wall, admired the new map.', CAI], 'The opening phrase must sit next to what it describes: the map, not the students.'],
  ['The typhoon damaged many crops, the farmers asked the town for help.', 'The typhoon damaged many crops, so the farmers asked the town for help.', ['The typhoon damaged many crops the farmers asked the town for help.', 'The typhoon damaged many crops, and so, the farmers, asked the town for help.', CAI], 'Two complete sentences joined only by a comma is a comma splice; add a conjunction (or use a semicolon).'],
  ['Although it rained all morning, the parade started on time.', CAI, ['Although it rained all morning; the parade started on time.', 'It rained all morning, although the parade started on time.', 'Although it rained all morning the parade, started on time.'], 'A dependent clause (“Although …”) followed by a comma and a main clause is correct.'],
  ['Each of the volunteers have brought their own water bottle.', 'Each of the volunteers has brought a water bottle.', ['Each of the volunteers have brought a water bottle.', 'Each of the volunteers were bringing their own water bottle.', CAI], '“Each” is singular, so it takes “has”.'],
  ['Neither the coach nor the players was ready for the early game.', 'Neither the coach nor the players were ready for the early game.', ['Neither the coach or the players were ready for the early game.', 'Neither the coach nor the players is ready for the early game.', CAI], 'With neither…nor, the verb agrees with the nearer subject: “players were”.'],
  ['My lola, who taught for thirty years, still remembers most of her students’ names.', CAI, ['My lola who taught for thirty years, still remembers most of her students’ names.', 'My lola, who taught for thirty years still remembers most of her students names.', 'My lola, that taught for thirty years, still remembers most of her students’ names.'], 'The non-essential clause is correctly set off by two commas, and “who” refers to a person.'],
  ['The reason he was late is because the jeepney broke down.', 'He was late because the jeepney broke down.', ['The reason he was late is due to because the jeepney broke down.', 'The reason why he was late is because of the jeepney broke down.', CAI], '“The reason … is because” is redundant; say it directly.'],
  ['Running quickly to the gate, the bus had already left when Paolo arrived.', 'Running quickly to the gate, Paolo saw that the bus had already left.', ['The bus had already left, running quickly to the gate when Paolo arrived.', 'Running quickly to the gate the bus, had already left when Paolo arrived.', CAI], 'Dangling modifier: the bus was not running to the gate — Paolo was.'],
  ['She likes to sing, dancing, and to paint during weekends.', 'She likes to sing, dance, and paint during weekends.', ['She likes singing, to dance, and painting during weekends.', 'She likes to sing, dancing, and painting during weekends.', CAI], 'Keep the list parallel: to sing, (to) dance, and (to) paint.'],
  ['If I was the class president, I would plant more trees around the campus.', 'If I were the class president, I would plant more trees around the campus.', ['If I am the class president, I would plant more trees around the campus.', 'If I was the class president, I will plant more trees around the campus.', CAI], 'Imaginary (contrary-to-fact) conditions use the subjunctive “were”.'],
];
addGen('sentence_errors',
  () => { const [s, a, w, e] = R.pick(REVISE), wr = a === CAI ? w : w.filter(x => x !== CAI).concat(CAI);
    return lastChoice(mc('sentence_errors', `<i>Read the sentence. There may be a mistake in its structure. Choose the version written most clearly and correctly. If there is no mistake, choose “${CAI}”.</i><br><b>${s}</b>`, a, wr, steps(e, `Best version: <b>${a}</b>`), { lvl: 2 }), CAI); },
);

// ═════════ LANGUAGE: sentence combining
const COMBINE = [
  ['The library closes at five. Students may borrow books until four-thirty.', 'Although the library closes at five, students may borrow books only until four-thirty.', ['The library closes at five, where students may borrow books until four-thirty.', 'Closing at five, students may borrow books until four-thirty.', 'The library closes at five, whereupon students may borrow books until four-thirty.'], '“Although” shows the contrast between closing time and borrowing time; the other choices misuse connectors or dangle.'],
  ['Mt. Apo is the highest mountain in the Philippines. It stands in Mindanao.', 'Mt. Apo, the highest mountain in the Philippines, stands in Mindanao.', ['Mt. Apo is the highest mountain in the Philippines, where it stands in Mindanao.', 'Standing in Mindanao, the highest mountain in the Philippines is where Mt. Apo is.', 'Mt. Apo is the highest mountain in the Philippines, it stands in Mindanao.'], 'An appositive (“the highest mountain in the Philippines”) combines the facts neatly.'],
  ['Prices of rice went up. Many families bought less.', 'Because prices of rice went up, many families bought less.', ['Prices of rice went up, many families bought less.', 'Despite prices of rice going up, many families bought less.', 'Prices of rice went up so that many families bought less.'], 'The first sentence is the cause of the second, so use “Because”.'],
  ['Jose Rizal wrote Noli Me Tangere. The novel exposed abuses of the colonial government.', 'Jose Rizal wrote Noli Me Tangere, a novel that exposed abuses of the colonial government.', ['Jose Rizal wrote Noli Me Tangere, where the novel exposed abuses of the colonial government.', 'Writing Noli Me Tangere, the abuses of the colonial government were exposed by Jose Rizal.', 'Jose Rizal wrote Noli Me Tangere, the novel exposed abuses of the colonial government.'], 'A noun phrase with “that” attaches the description to the novel without a comma splice.'],
  ['The experiment failed twice. The students did not give up.', 'The experiment failed twice, yet the students did not give up.', ['The experiment failed twice, so the students did not give up.', 'Because the experiment failed twice, the students did not give up.', 'The experiment failed twice, the students did not give up.'], 'The ideas contrast, so use “yet” (or “but”).'],
  ['The volcano showed signs of unrest. Residents near it were evacuated.', 'When the volcano showed signs of unrest, residents near it were evacuated.', ['The volcano showed signs of unrest, although residents near it were evacuated.', 'Showing signs of unrest, residents near the volcano were evacuated.', 'The volcano showed signs of unrest, residents near it were evacuated.'], '“When” links the event and the response; the participle version wrongly makes residents show unrest.'],
];
addGen('sentence_errors', () => { const [s, a, w, e] = R.pick(COMBINE);
  return mc('sentence_errors', `Choose the sentence that BEST combines the two sentences.<br><b>${s}</b>`, a, w, steps(e, `→ <b>${a}</b>`), { lvl: 2 }); });

// ═════════ LANGUAGE: same meaning in context
const SAMEWORD = [
  ['The cold air <u>mass</u> moved slowly over Luzon.', 'mass', 'A <u>mass</u> of clouds gathered over the mountain.', ['The concert drew <u>mass</u> attention online.', 'The choir will <u>mass</u> at the plaza on Sunday.', 'The family attended the evening <u>Mass</u>.'], 'Here “mass” means a large body of something (air, clouds).'],
  ['The teacher asked us to <u>draw</u> a conclusion from the data.', 'draw', 'Detectives <u>draw</u> inferences from small clues.', ['She will <u>draw</u> a portrait of her lola.', 'The game ended in a <u>draw</u>.', 'Please <u>draw</u> the curtains before the film starts.'], '“Draw a conclusion” means to arrive at or derive.'],
  ['Her argument was <u>sound</u> and convinced the panel.', 'sound', 'The engineer said the old bridge was still <u>sound</u>.', ['The <u>sound</u> of the waves helped me sleep.', 'Do not <u>sound</u> the alarm yet.', 'They sailed across the <u>sound</u> at dawn.'], '“Sound” here means solid, reliable, free from flaws.'],
  ['The company will <u>launch</u> its new app next month.', 'launch', 'The school plans to <u>launch</u> a reading program in June.', ['They boarded the <u>launch</u> to cross the bay.', 'The rocket’s <u>launch</u> was delayed by rain.', 'He tried to <u>launch</u> the ball over the fence.'], '“Launch” here means to start or introduce something new.'],
  ['The scientist will <u>check</u> the samples for bacteria.', 'check', 'Please <u>check</u> your answers before passing the paper.', ['She paid the bill with a <u>check</u>.', 'His king was in <u>check</u> after the move.', 'The <u>check</u> pattern on the shirt is bright.'], '“Check” here means to examine or verify.'],
  ['The farmer will <u>plant</u> rice before the rains.', 'plant', 'We will <u>plant</u> mango seedlings along the road.', ['The power <u>plant</u> supplies the whole province.', 'A spy was a <u>plant</u> in the rival company.', 'The <u>plant</u> on the windowsill needs water.'], 'Here “plant” is a verb meaning to put seeds or seedlings in the ground.'],
];
addGen('vocabulary', () => { const [s, w, a, wr, e] = R.pick(SAMEWORD);
  return mc('vocabulary', `<i>${s}</i><br>In which sentence does the word <b>${w}</b> mean the same thing as in the sentence above?`, a, wr, steps(e, `Same meaning: <b>${a}</b>`), { html: true, lvl: 2 }); });

// ═════════ LANGUAGE: pair analogies (A : B as …)
addGen('analogies', () => {
  const [rel, pairs] = R.pick(ANALOG), [p, q] = R.sample(pairs, 2), pair = x => `${x[0]} : ${x[1]}`;
  const wrongs = R.shuffle(ANALOG.filter(a => a[0] !== rel)).slice(0, 4).map(a => pair(R.pick(a[1])));
  return mc('analogies', `Select the pair that has the same relationship as <b>${pair(p)}</b>.`, pair(q), wrongs.concat([pair([q[1], q[0]])]),
    steps(`${p[0]} → ${p[1]}: ${rel}`, `Only <b>${pair(q)}</b> has the same relationship, in the same order`) + '<p class="trap">Check the order too: a reversed pair is a different relationship.</p>', { lvl: 2 });
});

// ═════════ LANGUAGE: paragraph ordering
const JUMBLE_EN = [
  ['Mangroves grow along muddy coastlines where rivers meet the sea.', 'Their tangled roots trap mud and slow down incoming waves.', 'Because of this, they protect coastal villages during storms.', 'They also serve as nurseries for many young fish and crabs.', 'For these reasons, many towns now replant mangroves along their shores.'],
  ['Before the exam, Lea made a simple study plan.', 'First, she listed the topics she found hardest.', 'Next, she set aside an hour each night for one topic.', 'Then, she answered practice questions to check her progress.', 'Finally, on the eve of the exam, she rested instead of cramming.'],
  ['Plastic waste has become a serious problem in Philippine rivers.', 'Much of it comes from single-use sachets and bags.', 'When it rains, this waste is washed into waterways.', 'It then clogs drainage and worsens flooding in cities.', 'Reducing single-use plastics is therefore one practical solution.'],
  ['A volcano forms where magma rises through cracks in the crust.', 'Over time, the magma collects in a chamber beneath the surface.', 'As pressure builds, gases push the magma upward.', 'Eventually, the magma erupts as lava, ash, and gas.', 'Layers of these materials then pile up and build the volcano higher.'],
  ['The town decided to build a new public library.', 'However, it had very little money for books.', 'So the mayor asked residents to donate books they had already read.', 'Within a month, more than two thousand books arrived.', 'The library opened on time with full shelves.'],
];
addGen('argument', () => {
  const para = R.pick(JUMBLE_EN), idx = R.shuffle([0, 1, 2, 3, 4]), shown = idx.map(i => para[i]);
  const seq = [0, 1, 2, 3, 4].map(k => idx.indexOf(k) + 1), ans = seq.join('-');
  return mc('argument', `Choose the correct sequence of sentences that will make the paragraph organized and logical.${numbered(shown)}`, ans, orderWrongs(seq),
    steps(`The topic sentence comes first: (${seq[0]}) “${para[0]}”`, 'Follow the transition words and pronouns (first/next/then, this, they, however, therefore) to link each sentence to the one before it',
      `Order: <b>${ans}</b>`), { lvl: 2, key: 'order|' + para[0] });
});

// ═════════ FILIPINO: paragraph and word ordering
const JUMBLE_FIL = [
  ['Ang bayanihan ay isang magandang kaugalian ng mga Pilipino.', 'Ito ay ang pagtutulungan ng magkakapitbahay nang walang hinihintay na kapalit.', 'Halimbawa nito ang sama-samang pagbuhat sa bahay-kubo upang ilipat ito.', 'Sa ganitong paraan, gumagaan ang anumang mabigat na gawain.', 'Kaya nararapat lamang na panatilihin natin ang kaugaliang ito.'],
  ['Maagang gumising si Ana upang maghanda sa pagsusulit.', 'Una, binasa niya muli ang kanyang mga tala.', 'Pagkatapos, sumagot siya ng ilang pagsasanay.', 'Bago umalis, kumain siya ng masustansiyang almusal.', 'Dahil sa kanyang paghahanda, panatag ang kanyang loob sa pagsusulit.'],
];
const WORDS_FIL = [
  ['Ang', 'kalusugan', 'ay', 'tunay', 'na', 'kayamanan'],
  ['Ang', 'wika', 'ay', 'salamin', 'ng', 'kultura'],
  ['Ang', 'kabataan', 'ay', 'pag-asa', 'ng', 'bayan'],
  ['Ang', 'masipag', 'na', 'mag-aaral', 'ay', 'nagtatagumpay'],
  ['Ang', 'edukasyon', 'ay', 'susi', 'sa', 'magandang', 'kinabukasan'],
  ['Ang', 'katapatan', 'ay', 'mahalagang', 'katangian', 'ng', 'pinuno'],
];
addGen('fil_pangungusap',
  () => { const para = R.pick(JUMBLE_FIL), idx = R.shuffle([0, 1, 2, 3, 4]), shown = idx.map(i => para[i]);
    const seq = [0, 1, 2, 3, 4].map(k => idx.indexOf(k) + 1), ans = seq.join('-');
    return mc('fil_pangungusap', `Piliin ang wastong pagkakasunod-sunod ng mga pangungusap upang makabuo ng maayos na talata.${numbered(shown)}`, ans, orderWrongs(seq),
      steps(`Unahin ang pangungusap na nagpapakilala ng paksa: (${seq[0]})`, 'Sundan ang mga pananda gaya ng una, pagkatapos, halimbawa, kaya', `Sagot: <b>${ans}</b>`), { lvl: 2, key: 'order|' + para[0] }); },
  () => { const s = R.pick(WORDS_FIL), idx = R.shuffle(s.map((_, i) => i));
    const shown = idx.map((i, k) => `<span class="sase-word"><u>${s[i].toLowerCase()}</u><small>${k + 1}</small></span>`).join(' ');
    const seq = s.map((_, k) => idx.indexOf(k) + 1), ans = seq.join('-');
    return mc('fil_pangungusap', `Ayusin ang mga sumusunod na salita upang makabuo ng makabuluhang pangungusap.<div class="sase-words">${shown}</div>`, ans, orderWrongs(seq),
      steps('Hanapin ang paksa (“ang …”) at ang panaguri; ang “ay” ang nag-uugnay sa kanila sa karaniwang ayos', `Pangungusap: <b>${s.join(' ')}.</b>`, `Sagot: <b>${ans}</b>`), { lvl: 1, key: 'words|' + s.join(' ') }); },
);

// ═════════ MATH: I / II / III combination items
const ROMAN = ['I only', 'II only', 'III only', 'I and II only', 'I and III only', 'II and III only', 'I, II and III'];
const romanKey = t => { const on = ['I', 'II', 'III'].filter((_, i) => t[i]); return on.length === 3 ? 'I, II and III' : on.length === 1 ? on[0] + ' only' : on.join(' and ') + ' only'; };
addGen('factors', () => {
  const pool = [ // [statement, odd?] where x is even and y is odd
    ['x + y', true], ['xy', false], ['x + 2y', false], ['3x + y', true], ['y²', true], ['x² + y', true], ['2y + 1', true], ['x − y', true], ['xy + 1', true], ['y − 1', false], ['x + y + 1', false], ['y(x + 1)', true],
  ];
  let st; do { st = R.sample(pool, 3); } while (!st.some(s => s[1]));
  const ans = romanKey(st.map(s => s[1]));
  return mc('factors', `If x is an even integer and y is an odd integer, which of the following must be ODD?<br>I. ${st[0][0]} &nbsp; II. ${st[1][0]} &nbsp; III. ${st[2][0]}`, ans, R.shuffle(ROMAN.filter(r => r !== ans)),
    steps('Test with x = 2 and y = 3 (any even/odd pair works)', ...st.map((s, i) => `${['I', 'II', 'III'][i]}. ${s[0]} is ${s[1] ? 'odd ✓' : 'even ✗'}`), `Answer: <b>${ans}</b>`), { lvl: 2 });
});
// signed numbers in a story
addGen('factors', () => {
  const ctx = R.pick([['A diver', 'descends', 'rises', 'feet', 'depth'], ['A hiker', 'descends', 'climbs', 'meters', 'position relative to the start']]);
  const moves = [-R.int(20, 90), R.int(5, 40), -R.int(5, 30), R.int(10, 60)], end = moves.reduce((a, b) => a + b, 0);
  const txt = moves.map(m => `${m < 0 ? ctx[1] : ctx[2]} ${Math.abs(m)} ${ctx[3]}`);
  return mc('factors', `${ctx[0]} starts at 0, ${txt.slice(0, 3).join(', ')}, and then ${txt[3]}. What is its final ${ctx[4]}?`, neg(end),
    [neg(-end), neg(moves.reduce((a, b) => a + Math.abs(b), 0)), neg(end + 2 * moves[2]), neg(end - 2 * moves[1])],
    steps('Going down is negative, going up is positive', `${moves.map(m => '(' + neg(m) + ')').join(' + ')}`, `Group like signs: (${neg(moves[0] + moves[2])}) + (${moves[1] + moves[3]})`, `= <b>${neg(end)}</b>`), { lvl: 1 });
});

// ═════════ MATH: circles in a rectangle with a radical radius
addGen('circles', () => {
  const n = R.pick([2, 3, 4]), k = R.pick([2, 3, 5, 6]), r = '√' + k, A = 4 * n * k;
  const z = 180 / n, cy = 10 + z / 2;
  let d = F.pl([[10, 10], [190, 10], [190, 10 + z], [10, 10 + z]]);
  for (let i = 0; i < n; i++) d += F.c(10 + z * (i + .5), cy, z / 2);
  const c0 = 10 + z * (n - .5); d += F.dot(c0, cy) + F.l(c0, cy, c0 + z / 2 * .7071, cy - z / 2 * .7071, 'thin') + F.t(c0 + z * .22 + 10, cy - z * .22 - 4, r, 's halo');
  const fig = F.svg(200, z + 20, d, 'Circles inside a rectangle');
  return FIG('circles', `${n} identical circles, each with radius ${r}, fit exactly inside a rectangle as shown. Find the area of the rectangle.${fig}`, String(A),
    [String(A / 2), String(2 * n * k), `${4 * n}√${k}`, String(A * 2)],
    steps(`Length = ${n} diameters = ${n} × 2${r} = ${2 * n}${r}`, `Width = one diameter = 2${r}`, `Area = ${2 * n}${r} × 2${r} = ${4 * n} × (${r})² = ${4 * n} × ${k} = <b>${A}</b>`) +
    '<p class="trap">√k × √k = k, so the radical disappears.</p>', 2);
});

// ═════════ MATH: lines figure (perpendicular, parallel, intersections)
addGen('angles', () => {
  const [H, P, Q, O] = R.shuffle(['l', 'm', 'n', 'o']);
  const X0 = [150, 100], A = [90, 100], foot = [111.6, 128.8], ext = (p, d, a, b) => [[p[0] + d[0] * a, p[1] + d[1] * a], [p[0] + d[0] * b, p[1] + d[1] * b]];
  const lineArr = (seg, name, end) => { const [p1, p2] = seg, ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
    return F.l(...p1, ...p2) + F.ah(...p2, ang) + F.ah(...p1, ang + Math.PI) + F.t(p2[0] + Math.cos(ang) * 12, p2[1] + Math.sin(ang) * 12, name, 'm it'); };
  const fig = F.svg(250, 200, lineArr([[12, 100], [236, 100]], H) + lineArr(ext(X0, [.8, -.6], -110, 90), P) + lineArr(ext(A, [.6, .8], -95, 110), Q) +
    lineArr(ext(X0, [.55, .835], -100, 95), O) + F.rt(foot, [foot[0] + 8, foot[1] - 6], [foot[0] + 6, foot[1] + 8], 8) + F.dot(...A) + F.t(A[0] - 6, A[1] + 12, 'A', 'm b'), 'Four lines and point A');
  const qs = [
    ['Which two lines are perpendicular?', `${P} and ${Q}`, [`${H} and ${P}`, `${O} and ${H}`, `${Q} and ${O}`], [`The right-angle mark sits where lines ${P} and ${Q} meet`, `So <b>${P} ⊥ ${Q}</b>`]],
    [`How many lines can be drawn through point A that are parallel to line ${P}?`, '1', ['0', '2', 'Infinitely many'], ['Through a point not on a line, exactly one parallel line can be drawn (Parallel Postulate)', 'Answer: <b>1</b>']],
    [`How many points do lines ${H} and ${P} have in common?`, '1', ['0', '2', 'Infinitely many'], ['Two distinct lines that intersect meet at exactly one point', 'Answer: <b>1</b>']],
    ['Point A lies on which lines?', `${H} and ${Q}`, [`${H} only`, `${Q} only`, `${P} and ${Q}`], [`A is where line ${Q} crosses line ${H}`, `So A is on <b>${H} and ${Q}</b>`]],
    [`How many lines can be drawn through point A perpendicular to line ${H}?`, '1', ['0', '2', 'Infinitely many'], ['In a plane, exactly one perpendicular passes through a given point on a line', 'Answer: <b>1</b>']],
  ];
  const qi = R.int(0, qs.length - 1), [q, a, w, e] = qs[qi];
  return lastChoice(FIG('angles', `Use the figure. ${q}${fig}`, a, w, steps(...e), 1, { key: 'lines|' + qi }), 'Infinitely many');
});

// ═════════ SCIENCE: reaction energy diagram
addGen('reactions', () => {
  const exo = Math.random() < 0.5, ch = F.axes({ xmax: 10, ymax: 10, ystep: 10, w: 280, h: 190, xticks: false, xl: 'Progress of reaction', yl: 'Energy' });
  const r = exo ? 6 : 3, p = exo ? 2 : 7, top = 9, X = ch.X, Y = ch.Y;
  const path = `M${X(.5)} ${F.n(Y(r))}H${X(2.5)}C${X(4)} ${F.n(Y(r))} ${X(4)} ${F.n(Y(top))} ${X(5)} ${F.n(Y(top))}C${X(6)} ${F.n(Y(top))} ${X(6)} ${F.n(Y(p))} ${X(7.5)} ${F.n(Y(p))}H${X(9.5)}`;
  const arr = (x, y1, y2, lab) => F.l(X(x), Y(y1), X(x), Y(y2), 'thin') + F.ah(X(x), Y(y2), y2 > y1 ? -Math.PI / 2 : Math.PI / 2, 'dt') + F.t(X(x) + 9, (Y(y1) + Y(y2)) / 2, lab, 'm b halo');
  const fig = F.svg(ch.W, ch.H, F.l(ch.L, ch.B, ch.W - 10, ch.B, 'ax') + F.l(ch.L, ch.B, ch.L, ch.T - 4, 'ax') +
    `<g class="s">${F.t((ch.L + ch.W) / 2, ch.H - 6, 'Progress of reaction')}<text transform="translate(14 ${F.n((ch.T + ch.B) / 2)}) rotate(-90)">Energy</text></g>` +
    `<path class="cv" d="${path}"/>` + F.t(X(1.5), Y(r) - 9, 'Reactants', 's') + F.t(X(8.5), Y(p) - 9, 'Products', 's') +
    arr(3.2, r, top, 'P') + arr(9.8, r, p, 'Q') + F.l(X(2.5), Y(r), X(9.8), Y(r), 'thin dash'), 'Energy diagram of a reaction');
  const asks = [
    ['Which best describes this reaction?', exo ? 'It is exothermic: it releases energy to the surroundings.' : 'It is endothermic: it absorbs energy from the surroundings.',
      [exo ? 'It is endothermic: it absorbs energy from the surroundings.' : 'It is exothermic: it releases energy to the surroundings.', 'The energy of the reactants stays the same as the products.', 'It needs no activation energy to start.'],
      [`Products are ${exo ? 'LOWER' : 'HIGHER'} in energy than reactants`, exo ? 'The extra energy is released → <b>exothermic</b>' : 'Energy had to be taken in → <b>endothermic</b>']],
    ['Which arrow represents the activation energy?', 'P', ['Q', 'the difference between P and Q', 'the energy of the products only'], ['Activation energy = energy needed to go from the reactants up to the peak (the activated complex)', 'That is arrow <b>P</b>; Q is the overall energy change (ΔH)']],
    ['Adding a catalyst would mainly change which quantity?', 'P, the activation energy', ['Q, the overall energy change', 'the energy of the products', 'the energy of the reactants'], ['A catalyst provides an easier pathway with a lower peak', 'It lowers <b>P</b> but does not change the energies of reactants or products (Q stays the same)']],
  ];
  const [q, a, w, e] = R.pick(asks);
  return mc('reactions', `The graph shows the energy change during a chemical reaction. ${q}${fig}`, a, w, steps(...e));
});

// ═════════ SCIENCE: cooling curve
addGen('matter_phases', () => {
  const Tb = R.pick([120, 140, 150, 160, 180]), Tm = R.pick([40, 50, 60, 80, 90]), T0 = Tb + 40, Tend = Tm - 30;
  const ch = F.axes({ xmax: 16, ymax: Math.ceil((T0 + 20) / 40) * 40, y0: 0, ystep: 20, xstep: 2, w: 300, h: 200, xl: 'Time (min)', yl: 'Temperature (°C)', xlabStep: 1 });
  const P = [[0, T0], [2, Tb], [6, Tb], [11, Tm], [14, Tm], [16, Tend]];
  const fig = F.svg(ch.W, ch.H, ch.s + `<path class="cv" d="M${P.map(([x, y]) => F.n(ch.X(x)) + ' ' + F.n(ch.Y(y))).join('L')}"/>` +
    F.l(ch.L, ch.Y(Tb), ch.X(2), ch.Y(Tb), 'thin dash') + F.l(ch.L, ch.Y(Tm), ch.X(11), ch.Y(Tm), 'thin dash'), 'Cooling curve');
  const ask = R.pick(['mp', 'bp', 'liquid']);
  const intro = `A substance starts as a gas at ${T0} °C and is allowed to cool. Its cooling curve is shown.`;
  if (ask === 'mp') return mc('matter_phases', `${intro} What is the melting (freezing) point of the substance?${fig}`, Tm + ' °C', [Tb + ' °C', T0 + ' °C', Tend + ' °C'],
    steps('Flat parts of a cooling curve are phase changes: temperature stays constant while the state changes', `The upper flat part (${Tb} °C) is condensation (gas → liquid)`, `The lower flat part is freezing (liquid → solid): <b>${Tm} °C</b> — freezing and melting happen at the same temperature`));
  if (ask === 'bp') return mc('matter_phases', `${intro} What is the boiling point of the substance?${fig}`, Tb + ' °C', [Tm + ' °C', T0 + ' °C', Tend + ' °C'],
    steps('The first flat part is condensation (gas → liquid)', `Condensation and boiling happen at the same temperature: <b>${Tb} °C</b>`));
  return mc('matter_phases', `${intro} Between which times is the substance entirely liquid?${fig}`, 'from 6 to 11 minutes', ['from 0 to 2 minutes', 'from 2 to 6 minutes', 'from 11 to 14 minutes'],
    steps('0–2 min: gas cooling', '2–6 min: condensing (gas + liquid)', '<b>6–11 min: liquid cooling</b>', '11–14 min: freezing (liquid + solid)'));
});

// ═════════ SCIENCE: series–parallel circuit
addGen('electricity', () => {
  const [[a, b], c, pr] = R.pick([[[1, 1], 2, 1], [[2, 4], 3, 2], [[1, 3], 4, 2], [[2, 2], 4, 2], [[3, 3], 6, 3], [[4, 8], 6, 4], [[2, 1], 6, 2], [[5, 7], 12, 6]]);
  const r1 = R.int(1, 5), r2 = R.int(1, 5), total = r1 + pr + r2, findR = Math.random() < 0.5;
  const zig = (x, y, lab) => { let d = `M${x} ${y}`; for (let i = 0; i < 6; i++) d += `L${x + 4 + i * 6} ${y + (i % 2 ? 5 : -5)}`; d += `L${x + 40} ${y}`; return `<path d="${d}"/>` + F.t(x + 20, y - 13, lab, 's'); };
  const y0 = 80, yt = 48, yb = 112;
  let s = F.c(14, y0, 3.4, 'dt') + F.t(8, y0 + 13, 'A', 'm b') + F.l(14, y0, 24, y0) + zig(24, y0, r1 + ' Ω') + F.l(64, y0, 80, y0) +
    F.l(80, yt, 80, yb) + F.l(80, yt, 92, yt) + zig(92, yt, a + ' Ω') + F.l(132, yt, 140, yt) + zig(140, yt, b + ' Ω') + F.l(180, yt, 192, yt) +
    F.l(80, yb, 116, yb) + zig(116, yb, findR ? 'R' : c + ' Ω') + F.l(156, yb, 192, yb) + F.l(192, yt, 192, yb) + F.l(192, y0, 204, y0) + zig(204, y0, r2 + ' Ω') + F.l(244, y0, 254, y0) + F.c(254, y0, 3.4, 'dt') + F.t(262, y0 + 13, 'B', 'm b');
  const fig = F.svg(272, 132, s, 'Resistor circuit');
  const top = a + b, ex = [`The top branch is in series: ${a} + ${b} = ${top} Ω`, `Top branch ∥ ${findR ? 'R' : c + ' Ω'}: 1/R<sub>p</sub> = 1/${top} + 1/${findR ? 'R' : c}`];
  if (findR) return mc('electricity', `The total resistance from A to B is ${total} Ω. Find the resistance R.${fig}`, c + ' Ω', [pr + ' Ω', top + ' Ω', (c + 1) + ' Ω', total + ' Ω'],
    steps(`Series parts: ${r1} Ω + ${r2} Ω = ${r1 + r2} Ω, so the parallel part must be ${total} − ${r1 + r2} = ${pr} Ω`, ex[0], `1/${pr} = 1/${top} + 1/R → 1/R = ${frac(top - pr, top * pr)} → R = <b>${c} Ω</b>`));
  return mc('electricity', `Find the total resistance between A and B.${fig}`, total + ' Ω', [(r1 + r2 + top + c) + ' Ω', (r1 + r2 + top) + ' Ω', (r1 + r2 + c) + ' Ω', (total + 1) + ' Ω'],
    steps(ex[0], `Parallel with ${c} Ω: (${top} × ${c}) ÷ (${top} + ${c}) = ${pr} Ω`, `Add the series resistors: ${r1} + ${pr} + ${r2} = <b>${total} Ω</b>`));
});

// ═════════ SCIENCE: balancing a stick (torque)
addGen('newton', () => {
  const [m1, m2] = R.pick([[4, 6], [6, 4], [3, 7], [7, 3], [2, 8], [8, 2], [1, 4], [4, 1], [2, 3], [3, 2]]);
  const L = 10, d = L * m2 / (m1 + m2), start = Math.min(Math.max(1, d - R.int(0, 3)), L - 4), pts = [0, 1, 2, 3].map(i => start + i), letters = 'ABCD', ansL = letters[pts.indexOf(d)];
  const x0 = 30, u = 22, y = 60;
  let s = `<rect class="b" x="${x0}" y="${y}" width="${L * u}" height="12"/>`;
  for (let i = 1; i < L; i++) s += F.l(x0 + i * u, y, x0 + i * u, y + 12, 'thin');
  pts.forEach((p, i) => { s += F.l(x0 + p * u, y - 4, x0 + p * u, y - 26, 'thin') + F.ah(x0 + p * u, y - 28, -Math.PI / 2) + F.t(x0 + p * u, y - 40, letters[i], 'm b'); });
  s += F.l(x0, y + 12, x0, y + 40) + F.c(x0, y + 54, 14) + F.t(x0, y + 54, m1 + ' kg', 's') + F.l(x0 + L * u, y + 12, x0 + L * u, y + 40) + F.c(x0 + L * u, y + 54, 14) + F.t(x0 + L * u, y + 54, m2 + ' kg', 's');
  const fig = F.svg(x0 * 2 + L * u, 136, s, 'Stick with two hanging masses');
  return mc('newton', `Masses of ${m1} kg and ${m2} kg hang from the ends of a light 100-cm stick marked every 10 cm. At which point should the stick be hung so that it stays level?${fig}`, ansL,
    letters.split('').filter(l => l !== ansL),
    steps('Balanced when clockwise torque = counterclockwise torque: m₁ × d₁ = m₂ × d₂', `Let the pivot be x cm from the ${m1}-kg end: ${m1}x = ${m2}(100 − x)`, `${m1 + m2}x = ${100 * m2} → x = ${d * 10} cm`, `That mark is point <b>${ansL}</b> (closer to the heavier mass)`));
});

// ═════════ SCIENCE: rock cycle with I / II / III
addGen('rocks', () => {
  const steps5 = [['Igneous rocks', 'Sediments', 'weathering and erosion'], ['Sediments', 'Sedimentary rocks', 'compaction and cementation'], ['Sedimentary rocks', 'Metamorphic rocks', 'heat and pressure'],
    ['Metamorphic rocks', 'Magma', 'melting'], ['Magma', 'Igneous rocks', 'cooling and crystallization']];
  const wrongProc = { 'weathering and erosion': 'melting', 'compaction and cementation': 'heat and pressure', 'heat and pressure': 'cooling and crystallization', melting: 'compaction and cementation', 'cooling and crystallization': 'weathering and erosion' };
  const labels = R.shuffle(['A', 'B', 'C', 'D', 'E']), pos = [[110, 18], [206, 70], [178, 162], [42, 162], [14, 70]], cx = 110, cy = 92;
  let d = '';
  for (let i = 0; i < 5; i++) { const [x1, y1] = pos[i], [x2, y2] = pos[(i + 1) % 5], mx = (x1 + x2) / 2, my = (y1 + y2) / 2, [ux, uy] = F.unit([x1, y1], [x2, y2]);
    d += F.l(x1 + ux * 42, y1 + uy * 18, x2 - ux * 42, y2 - uy * 18, 'thin') + F.ah(x2 - ux * 40, y2 - uy * 16, Math.atan2(uy, ux)) + F.t(mx + (mx > cx ? 10 : -10), my + (my > cy ? 8 : -8), labels[i], 'm b halo'); }
  pos.forEach(([x, y], i) => { d += F.t(x, y, steps5[i][0].split(' ')[0], 's b halo') + (steps5[i][0].includes(' ') ? F.t(x, y + 11, 'rocks', 's halo') : ''); });
  const fig = F.svg(230, 190, d, 'Rock cycle diagram');
  let pick, truth; do { pick = R.sample([0, 1, 2, 3, 4], 3); truth = pick.map(() => Math.random() < 0.6); } while (!truth.some(Boolean));
  const st = pick.map((k, i) => `Path ${labels[k]} is ${truth[i] ? steps5[k][2] : wrongProc[steps5[k][2]]}.`), ans = romanKey(truth);
  return mc('rocks', `Refer to the rock cycle diagram. Which of the following is TRUE?<br>I. ${st[0]}<br>II. ${st[1]}<br>III. ${st[2]}${fig}`, ans, R.shuffle(ROMAN.filter(r => r !== ans)),
    steps(...pick.map((k, i) => `${['I', 'II', 'III'][i]}. Path ${labels[k]} (${steps5[k][0]} → ${steps5[k][1]}) is ${steps5[k][2]} — statement is ${truth[i] ? 'TRUE' : 'FALSE'}`), `Answer: <b>${ans}</b>`));
});

// ═════════ SCIENCE: half-life from a sample diagram
addGen('atomic', () => {
  const n = R.pick([1, 2, 3]), N = 16, left = N >> n, T = R.pick([2, 5, 8, 1300]), unit = T === 1300 ? 'million years' : 'days';
  const box = (x, filled) => { let s = `<rect x="${x}" y="8" width="96" height="96" rx="4"/>`, k = 0;
    const order = R.shuffle([...Array(N).keys()]);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const isDecayed = filled && order[k] >= left; s += F.c(x + 14 + c * 23, 22 + r * 23, 7, isDecayed ? 'dt' : 'od'); k++; }
    return s; };
  const fig = F.svg(260, 132, box(8, false) + F.l(112, 56, 142, 56) + F.ah(148, 56, 0) + box(156, true) + F.c(20, 122, 5, 'od') + F.t(30, 122, 'undecayed', 's st') + F.c(130, 122, 5, 'dt') + F.t(140, 122, 'decayed', 's st'), 'Radioactive sample before and after');
  return mc('atomic', `The diagram shows a rock sample when it formed (left) and today (right). The isotope has a half-life of ${T} ${unit}. How old is the rock?${fig}`, `${(n * T).toLocaleString('en-US')} ${unit}`,
    [1, 2, 3, 4].filter(x => x !== n).map(x => `${(x * T).toLocaleString('en-US')} ${unit}`).concat(`${((N - left) * T).toLocaleString('en-US')} ${unit}`),
    steps(`Count: ${left} of ${N} atoms are undecayed = ${frac(left, N)} remains`, `Each half-life halves the amount: 1 → ½ → ¼ → ⅛, so ${frac(left, N)} means ${n} half-li${n === 1 ? 'fe' : 'ves'}`, `Age = ${n} × ${T} = <b>${(n * T).toLocaleString('en-US')} ${unit}</b>`));
});
