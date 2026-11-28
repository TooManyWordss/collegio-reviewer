// Review-class formats (English + Aptitude), modelled on the INSAN SASE review compilation:
// idiomatic prepositions, "choose the correct alternative", word-in-sentence vocabulary, identifying errors (A–E / No error),
// agreement in context, correct usage, reading passages, harder number/letter/number-letter series, five-choice odd-one-out
// and figure analogies. All sentences, passages and numbers are original.
// Every explanation walks through the reasoning step by step AND says why each wrong choice is wrong.

const RV_L = ['A', 'B', 'C', 'D', 'E'];
const rvIsHtml = s => /<[a-z][^>]*>/i.test(String(s));
// Append a "Why the other choices are wrong" list, labelled with the letters the student actually sees.
function rvWhy(q, reasons) {
  const rows = q.choices.map((c, i) => {
    if (i === q.answer || !reasons.has(c)) return '';
    const label = /<svg/.test(c) ? '' : ' ' + (rvIsHtml(c) ? c : esc(c));
    return `<li><b>${RV_L[i]}.${label}</b> — ${reasons.get(c)}</li>`;
  }).join('');
  if (rows) q.explain += `<div class="rv-why"><p class="rv-h">Why the other choices are wrong</p><ul class="why">${rows}</ul></div>`;
  return q;
}
// Build a question from explicit choices (keeps 4 or 5 options; no automatic padding).
function rvq(topic, q, choices, answer, explain, extra = {}) {
  const t = TOPIC_BY_ID[topic];
  choices = choices.map(String);
  return { uid: 'q' + (++_qid) + '_' + Date.now().toString(36), key: extra.key || contentKey(topic, q, choices), topic, sec: t ? t.sec : '?',
    q, choices, answer, explain, passage: null, passageId: null, html: !!extra.html, lvl: extra.lvl || 0 };
}
// wrongs: [[text, reason], ...] (or plain text). extra.n = how many wrongs to show (default 3); extra.all = show every wrong.
function rvmc(topic, q, ans, wrongs, explain, extra = {}) {
  const ws = [], seen = new Set([String(ans)]);
  for (const w of wrongs) { const p = Array.isArray(w) ? w : [w, extra.generic || '']; const s = String(p[0]); if (!seen.has(s)) { seen.add(s); ws.push([s, p[1]]); } }
  // top up numeric answers (keeps units/prefixes such as "₱", "%", " km") when too few distinct wrongs remain
  const m = String(ans).match(/^(.*?)(−?\d[\d,]*(?:\.\d+)?)(.*)$/s), need = extra.n || 3;
  if (ws.length < need && m && !rvIsHtml(ans)) {
    const n0 = parseFloat(m[2].replace(/,/g, '').replace('−', '-')), comma = /,/.test(m[2]) || n0 >= 1000;
    for (const v of [n0 * 2, n0 + 10, n0 / 2, n0 + 5, n0 - 5, n0 * 3, n0 + 1, n0 - 1]) {
      if (ws.length >= need) break;
      const r = Math.round(v * 100) / 100; if (n0 > 0 && r <= 0) continue;
      let t = comma ? r.toLocaleString('en-US', { maximumFractionDigits: 2 }) : fmt(r); t = m[1] + t.replace(/^-/, '−') + m[3];
      if (!seen.has(t)) { seen.add(t); ws.push([t, 'No correct method gives this value. Follow the steps above to see where the right number comes from.']); }
    }
  }
  const pick = extra.all ? ws : extra.ordered ? ws.slice(0, need) : R.shuffle(ws).slice(0, need);
  let choices = R.shuffle([String(ans), ...pick.map(w => w[0])]);
  if (extra.sortNum) choices.sort((a, b) => parseFloat(a.replace(/[^\d.−-]/g, '').replace('−', '-')) - parseFloat(b.replace(/[^\d.−-]/g, '').replace('−', '-')));
  const qq = rvq(topic, q, choices, choices.indexOf(String(ans)), explain, extra);
  return rvWhy(qq, new Map(pick.filter(w => w[1])));
}
const rvList = (items, cls = '') => `<ul class="rv-list ${cls}">${items.map(x => /^<li[\s>]/.test(x) ? x : `<li>${x}</li>`).join('')}</ul>`;

// ═══════════════════ ENGLISH: idiomatic prepositions ═══════════════════
// [sentence, answer, wrongs, word(s) that "choose" the preposition, note, {wrong: special reason}]
const RV_PREP = [
  ['The children are afraid ___ the dark.', 'of', ['from', 'with', 'at'], 'afraid', 'Fear words take “of”: afraid of, scared of, frightened of, terrified of.'],
  ['Our team is capable ___ winning the regional meet.', 'of', ['for', 'to', 'in'], 'capable', '“Capable of” + an -ing verb means “able to do”.', { to: 'You can say “able <i>to</i> win”, but “capable” always takes “of”: capable <i>of</i> winning.' }],
  ['As class treasurer, you will be responsible ___ the class funds.', 'for', ['of', 'to', 'with'], 'responsible', '“Responsible for” a thing or a task; “responsible to” a person you report to.', { to: '“Responsible to” is used for the PERSON you answer to (responsible to the adviser), not for the thing you take care of.' }],
  ['My father insists ___ paying for dinner every Sunday.', 'on', ['in', 'to', 'for'], 'insists', '“Insist on” + noun or -ing verb means to demand firmly.'],
  ['Lola is very fond ___ orchids and grows them in the yard.', 'of', ['with', 'to', 'in'], 'fond', '“Fond of” means liking something very much.'],
  ['Were you aware ___ the change in the exam schedule?', 'of', ['with', 'in', 'for'], 'aware', '“Aware of” means knowing about something. (Its partner “conscious of” also takes “of”.)'],
  ['The suspect was accused ___ stealing a motorcycle.', 'of', ['for', 'with', 'in'], 'accused', 'We are “accused OF” a wrongdoing.', { with: '“With” goes with a different verb: “charged <i>with</i> theft”. After “accused” it must be “of”.', for: '“For” goes with “blamed”: “blamed <i>for</i> the theft”. After “accused” it must be “of”.' }],
  ['After three tries, she finally succeeded ___ passing the board exam.', 'in', ['on', 'at', 'to'], 'succeeded', '“Succeed in” + -ing verb means to manage to do it.'],
  ['The heavy rain prevented us ___ leaving the house.', 'from', ['to', 'of', 'with'], 'prevented', '“Prevent (someone) from” + -ing verb. Other “stopping” verbs work the same way: stop from, keep from, discourage from.'],
  ['Water consists ___ hydrogen and oxygen.', 'of', ['in', 'from', 'with'], 'consists', '“Consist of” lists the parts something is made of.', { in: '“Consist in” exists but means “to have as its main point” (“Happiness consists in helping others”). For listing the parts, use “consist of”.' }],
  ['All visitors must comply ___ the safety rules of the laboratory.', 'with', ['to', 'at', 'for'], 'comply', '“Comply with” means to obey or follow.'],
  ['Too much screen time at night can result ___ poor sleep.', 'in', ['to', 'from', 'of'], 'result', '“Result IN” points to the effect; “result FROM” points to the cause.', { from: '“Result from” points to the CAUSE (“poor sleep results from screen time”). Here poor sleep is the EFFECT, so it must be “result in”.' }],
  ['Farmers rely ___ the rainy season to water their crops.', 'on', ['in', 'to', 'at'], 'rely', '“Rely on” (and “depend on”, “count on”) means to need or trust.'],
  ['Your answer is very similar ___ mine.', 'to', ['with', 'as', 'from'], 'similar', '“Similar to” compares two things.', { as: '“As” is used in “the same AS”, not after “similar”.' }],
  ['He apologized ___ arriving late to the meeting.', 'for', ['of', 'on', 'with'], 'apologized', 'You apologize TO a person FOR what you did.'],
  ['This blue backpack belongs ___ my sister.', 'to', ['for', 'with', 'at'], 'belongs', '“Belong to” shows who owns something.'],
  ['We congratulated Amina ___ her graduation.', 'on', ['in', 'at', 'to'], 'congratulated', 'You congratulate someone ON an achievement.'],
  ['The new phone model is superior ___ the old one.', 'to', ['than', 'from', 'with'], 'superior', '“Superior” and “inferior” already mean “better than” and “worse than”, so they take “to”, never “than”.', { than: '“Than” follows comparative words like “better” or “bigger”. “Superior” is not a comparative form; it always takes “to”.' }],
  ['Please listen ___ the instructions before you begin.', 'to', ['at', 'on', 'for'], 'listen', 'You “listen TO” something; you “hear” it with no preposition.'],
  ['The plane arrived ___ the airport at exactly noon.', 'at', ['to', 'on', 'for'], 'arrived', 'You arrive AT a specific place (a building, an airport) and IN a city or country. English never uses “arrive to”.', { to: '“Arrive to” is never correct English. Use “at” for a specific place or “in” for a city or country.' }],
  ['My cousin is married ___ a nurse from Iloilo.', 'to', ['with', 'for', 'at'], 'married', 'You are “married TO” someone.', { with: '“Married with” is a common Filipino-English error. Standard English uses “married to”.' }],
  ['The museum is famous ___ its old manuscripts.', 'for', ['of', 'with', 'in'], 'famous', 'A place or person is famous FOR the thing that makes it known.'],
  ['The store ran out ___ bread by eight in the morning.', 'of', ['from', 'with', 'off'], 'ran out', '“Run out of” means to have none left.'],
  ['The village is proud ___ its weaving tradition.', 'of', ['for', 'with', 'on'], 'proud', '“Proud of” shows pleasure in something you or your group has done.'],
  ['The old bridge was in danger ___ collapsing after the earthquake.', 'of', ['to', 'from', 'for'], 'in danger', '“In danger of” + -ing verb means likely to suffer something bad.'],
  ['She takes good care ___ her younger brothers.', 'of', ['for', 'to', 'with'], 'takes care', '“Take care of” means to look after.', { for: '“Care for” (without “take”) is correct, but after “take care” it must be “of”.' }],
];
addGen('parts_speech', () => {
  const [s, a, ws, trig, note, special = {}] = R.pick(RV_PREP);
  const full = s.replace('___', `<b>${a}</b>`);
  return rvmc('parts_speech', `Choose the correct preposition to complete the sentence.<br><b>${s}</b>`, a,
    ws.map(w => [w, special[w] || `“${trig} ${w}” is not a standard English pair. The word “${trig}” always takes a particular preposition, and “${w}” is not it.`]),
    steps(`Look at the word just before the blank: <b>“${trig}”</b>. Some words are always followed by one particular preposition. These pairs are fixed expressions (also called <i>collocations</i>), so you learn them together, as if they were one word.`,
      `The fixed pair here is <b>“${trig} ${a}”</b>. ${note}`,
      `Put it back into the sentence and read it aloud: “${full}” It sounds natural and follows the rule, so <b>${a}</b> is correct.`)
    + `<p class="trap">Do not translate from Filipino word by word (for example, “sa” can mean at, in, on, to or for). Learn each English pair as a unit.</p>`, { lvl: 1, key: 'rvprep|' + s });
});

// ═══════════════════ ENGLISH: choose the correct alternative ═══════════════════
// [topic, sentence, answer, [[wrong, why]...], [steps...]]
const RV_ALT = [
  ['parts_speech', 'She waited for ___ hour before the bus came.', 'an',
    [['a', '“A” goes before a consonant SOUND. “Hour” is spelled with h, but the h is silent, so the word begins with a vowel sound (“OW-er”).'], ['the', '“The” points to one particular hour the reader already knows. The sentence means “one hour”, not a specific one.'], ['many', '“Many” needs a plural noun (“many hours”), but “hour” is singular.']],
    ['To choose between “a” and “an”, listen to the first <b>sound</b> of the next word, not its first letter.', '“Hour” is pronounced “OW-er”. The h is silent, so the word begins with a vowel sound.', 'A vowel sound takes <b>an</b>: “an hour”. (The same goes for “an honest man”, “an MRI” and “an X-ray”.)']],
  ['parts_speech', 'My cousin studies at ___ university in Iloilo.', 'a',
    [['an', '“University” begins with the letter u, but the sound is “YOO”, a consonant (y) sound. Consonant sounds take “a”.'], ['much', '“Much” is for things you cannot count (much water). A university can be counted, and it is singular.'], ['few', '“Few” needs a plural noun (“few universities”).']],
    ['Look at the first <b>sound</b> of “university”: it is pronounced “YOO-ni-ver-si-ty”.', 'That starts with a consonant sound (like the y in “yes”), even though the letter is a vowel.', 'A consonant sound takes <b>a</b>: “a university”, “a uniform”, “a European”.']],
  ['parts_speech', 'There is not ___ milk left in the refrigerator.', 'much',
    [['many', '“Many” is only for things you can count one by one (many bottles). Milk is uncountable.'], ['few', '“Few” is also for countable plurals (few bottles), not for milk.'], ['a few', '“A few” is for countable plurals (a few eggs). Milk cannot be counted.']],
    ['Ask yourself: can you count the noun one by one? You cannot count “milk” (one milk, two milks…). It is an <b>uncountable</b> noun.', 'Uncountable nouns take <b>much / little</b>. Countable plural nouns take <b>many / few</b>.', 'So the answer is “not <b>much</b> milk”. (With a countable noun you would say “not many bottles of milk”.)']],
  ['parts_speech', 'How ___ chairs do we need for the meeting?', 'many',
    [['much', '“Much” is for uncountable nouns (how much rice). Chairs can be counted.'], ['little', '“Little” is for uncountable nouns and means “not much”. It does not fit a question about number.'], ['less', '“Less” compares amounts of uncountable things (less sugar). It does not go with “how”.']],
    ['Can you count chairs? Yes: one chair, two chairs. “Chairs” is a <b>countable plural</b> noun.', 'To ask about the NUMBER of a countable noun, use <b>how many</b>. To ask about an AMOUNT of an uncountable noun, use “how much”.', 'So: “How <b>many</b> chairs…?”']],
  ['parts_speech', 'Hurry up! We have very ___ time before the train leaves.', 'little',
    [['few', '“Few” goes with countable plural nouns (few minutes). “Time” here is uncountable.'], ['many', '“Many” goes with countable plurals and means “a large number”, the opposite of what the sentence means.'], ['a few', '“A few” goes with countable plurals (a few minutes), not with “time”.']],
    ['The sentence says “Hurry up!”, so the meaning is “not much time”.', '“Time” here is <b>uncountable</b> (you cannot say “one time, two times” in this sense).', 'Uncountable + “not much” = <b>little</b>: “very little time”.']],
  ['parts_speech', '___ students passed the quiz this year than last year, so the teacher was worried.', 'Fewer',
    [['Less', '“Less” is for uncountable amounts (less water). Students can be counted, so we need “fewer”.'], ['Lesser', '“Lesser” means “smaller in importance” (a lesser problem). It does not describe a number of people.'], ['Little', '“Little” is for uncountable nouns and cannot be followed by “than”.']],
    ['“Students” can be counted (one student, two students), so it is a <b>countable</b> noun.', 'For a smaller NUMBER of countable things, use <b>fewer</b>. For a smaller AMOUNT of uncountable things, use “less”.', 'So the answer is “<b>Fewer</b> students passed…”.']],
  ['parts_speech', 'Ana doesn’t like durian, and her brother doesn’t ___.', 'either',
    [['too', '“Too” is used to agree with a POSITIVE sentence (“Ana likes durian, and her brother does too”).'], ['neither', '“Neither” is already negative. “Doesn’t neither” would be a double negative.'], ['also', '“Also” is for positive statements and does not normally come at the end after a negative verb.']],
    ['Both parts of the sentence are <b>negative</b>: Ana doesn’t like it, and her brother doesn’t like it.', 'To agree with a negative statement, use <b>either</b> at the end: “… doesn’t either.” (Or say “and neither does her brother”, with no “not”.)', 'Use “too” only to agree with positive statements.']],
  ['parts_speech', 'I can’t swim, and ___ can my sister.', 'neither',
    [['either', '“Either” needs a negative verb with it: “my sister can’t either”. Here the verb “can” is positive.'], ['so', '“So can my sister” agrees with a POSITIVE statement (“I can swim, and so can my sister”).'], ['also', '“Also can my sister” is not correct English word order.']],
    ['The first statement is negative: “I can’t swim.”', 'In the second part, the verb “can” has no “not”. When the verb is positive, the negative word must be <b>neither</b>: “and neither can my sister.”', 'Notice the word order: neither + helping verb + subject (neither <b>can my sister</b>).']],
  ['tense_voice', 'Malik has lived in Marawi ___ 2015.', 'since',
    [['for', '“For” is followed by a LENGTH of time (for ten years). “2015” is a starting point.'], ['during', '“During” means “within a period” (during the holidays). It does not mark when something began.'], ['from', '“From 2015” needs an end point (from 2015 to 2020), and it does not go with “has lived”.']],
    ['The verb “has lived” (present perfect) describes something that started in the past and is still true now.', '“2015” is a <b>starting point</b> in time, not a length of time.', 'Use <b>since</b> + starting point (since 2015, since Monday). Use “for” + length of time (for ten years).']],
  ['parts_speech', 'This road is wider ___ the old national highway.', 'than',
    [['then', '“Then” is about time (first this, then that). Comparisons use “than”.'], ['as', '“As” is used in “as wide AS”. After the comparative “wider” we need “than”.'], ['from', '“From” is not used after comparatives in standard English.']],
    ['“Wider” is a <b>comparative</b> adjective (wide → wider).', 'A comparative is always followed by <b>than</b>: wider than, faster than, more useful than.', 'Do not confuse “than” (comparison) with “then” (time).']],
  ['parts_speech', 'Of the three sisters, Noraisa is the ___.', 'tallest',
    [['taller', '“Taller” compares only TWO people. Here there are three sisters.'], ['most tall', 'Short adjectives like “tall” add -est; we do not say “most tall”.'], ['more taller', '“More taller” is a double comparative (more + -er), and it compares only two.']],
    ['Count how many people are being compared: <b>three</b> sisters.', 'For two, use the comparative (-er): taller. For three or more, use the superlative (-est): <b>tallest</b>.', 'Short adjectives take -er/-est; long ones take more/most (more beautiful, most beautiful). Never use both together.']],
  ['parts_speech', 'This year’s harvest is ___ than last year’s.', 'better',
    [['gooder', '“Good” is irregular. Its comparative is “better”, never “gooder”.'], ['more better', '“Better” is already a comparative, so adding “more” is a double comparative.'], ['best', '“Best” is the superlative (for three or more). The word “than” tells you we are comparing two things.']],
    ['The word <b>than</b> tells you two things are being compared: this year’s harvest and last year’s.', 'So we need the comparative form of “good”.', '“Good” is irregular: good → <b>better</b> → best.']],
  ['parts_speech', 'You have already finished the report, ___?', 'haven’t you',
    [['have you', 'A positive sentence needs a NEGATIVE tag. “Have you?” is positive.'], ['didn’t you', 'The tag must repeat the same helping verb as the sentence. The sentence uses “have”, not “did”.'], ['don’t you', 'The helping verb in the sentence is “have”, so the tag uses “have”, not “do”.']],
    ['Find the helping verb in the sentence: “You <b>have</b> finished”. The tag repeats it.', 'The sentence is positive, so the tag is <b>negative</b> (positive sentence → negative tag; negative sentence → positive tag).', 'Negative of “have” + the same subject: <b>haven’t you?</b>']],
  ['parts_speech', 'She can’t drive a car, ___?', 'can she',
    [['can’t she', 'The sentence is already negative (“can’t”), so the tag must be POSITIVE.'], ['does she', 'The helping verb in the sentence is “can”, so the tag uses “can”.'], ['is she', 'The helping verb in the sentence is “can”, not “is”.']],
    ['Helping verb in the sentence: <b>can</b> (in “can’t”).', 'The sentence is negative, so the tag is <b>positive</b>.', 'Positive “can” + “she”: <b>can she?</b>']],
  ['parts_speech', 'Everyone was on time for the flag ceremony, ___?', 'weren’t they',
    [['wasn’t he', 'Tags after “everyone / everybody / someone / no one” use “they”, not “he”.'], ['wasn’t it', '“It” refers to things, not to people.'], ['were they', 'The sentence is positive, so the tag must be negative.']],
    ['After <b>everyone, everybody, someone, nobody</b>, the tag uses the pronoun <b>they</b>.', 'With “they”, the verb becomes plural: “was” → <b>were</b>.', 'The sentence is positive, so the tag is negative: <b>weren’t they?</b>']],
  ['parts_speech', 'Let’s review our notes together, ___?', 'shall we',
    [['will you', '“Will you?” is the tag for commands (“Close the door, will you?”). A sentence with “Let’s” is a suggestion.'], ['don’t we', '“Let’s” contains no “do”, and suggestions do not take a “do” tag.'], ['aren’t we', '“Let’s” contains no “are”.']],
    ['A sentence that starts with <b>“Let’s”</b> (let us) is a suggestion that includes the speaker.', 'The standard tag for “Let’s …” is always <b>shall we?</b>', 'Compare: a command (“Sit down, <i>will you</i>?”) versus a suggestion (“Let’s sit down, <i>shall we</i>?”).']],
  ['parts_speech', 'Can you tell me where ___?', 'the post office is',
    [['is the post office', 'This is QUESTION word order. Inside a longer question (“Can you tell me…”), the hidden question uses statement order.'], ['does the post office be', '“Does … be” is not correct English.'], ['was the post office', 'This is question word order again, and the tense changes for no reason.']],
    ['The sentence already asks a question: “Can you tell me …?”', 'The part after “where” is a hidden (embedded) question. Embedded questions use <b>statement word order</b>: subject first, then verb.', 'Subject “the post office” + verb “is” → “where <b>the post office is</b>”.']],
  ['parts_speech', 'I wonder what time ___.', 'the program starts',
    [['does the program start', 'This is question word order. After “I wonder”, the hidden question uses statement order.'], ['starts the program', 'In English the subject normally comes before the verb in statements.'], ['the program start', 'The subject “the program” is singular, so the verb needs -s: “starts”.']],
    ['“I wonder …” is a statement, so the hidden question after it uses <b>statement word order</b>.', 'Statement order is subject + verb: “the program starts”. Drop the helping verb “does” that a direct question would use.', 'So: “I wonder what time <b>the program starts</b>.”']],
  ['parts_speech', 'Please ___ your homework before you watch TV.', 'do',
    [['make', '“Make” is for creating something new (make a cake, make noise). Homework uses “do”.'], ['take', '“Take” is used for tests and breaks (take a test), not for homework.'], ['give', 'Teachers “give” homework; students “do” it.']],
    ['English pairs certain nouns with <b>do</b> and others with <b>make</b>.', '<b>Do</b> is for tasks, duties and work: do homework, do the dishes, do a favor, do your best.', '<b>Make</b> is for creating or causing: make a decision, make a mistake, make noise, make a request.']],
  ['parts_speech', 'Try not to ___ so much noise; the baby is sleeping.', 'make',
    [['do', '“Do” is for tasks and duties. Noise is something you produce, so we “make” noise.'], ['give', '“Give noise” is not an English expression.'], ['take', '“Take noise” is not an English expression.']],
    ['Noise is something you <b>produce</b> or cause.', 'Things you produce or cause take <b>make</b>: make noise, make a mess, make a mistake.', 'So: “Try not to <b>make</b> so much noise.”']],
  ['parts_speech', 'Students ___ wear uniforms on Fridays; casual clothes are allowed.', 'don’t have to',
    [['mustn’t', '“Mustn’t” means it is FORBIDDEN. But the sentence says casual clothes are allowed, so wearing a uniform is not forbidden, just not required.'], ['haven’t to', '“Haven’t to” is not correct English; the negative is “don’t have to”.'], ['needn’t to', '“Needn’t” is followed by a bare verb (needn’t wear), never by “to”.']],
    ['Read the clue: “casual clothes are allowed.” So wearing a uniform is <b>not required</b>, but it is not forbidden either.', '<b>Don’t have to</b> = not necessary (you may if you want). <b>Mustn’t</b> = not allowed.', 'The meaning is “not necessary”, so the answer is <b>don’t have to</b>.']],
  ['parts_speech', 'You ___ touch those wires; they are live!', 'mustn’t',
    [['don’t have to', '“Don’t have to” means it is not necessary but allowed. Touching live wires is dangerous, so it is forbidden.'], ['needn’t', '“Needn’t” means “it is not necessary”, which is far too weak for a danger warning.'], ['haven’t to', '“Haven’t to” is not correct English.']],
    ['The clue “they are live!” is a <b>warning</b>: touching them is dangerous.', 'To say something is forbidden, use <b>mustn’t</b> (must not).', 'Compare: “You <b>mustn’t</b> touch” (forbidden) versus “You <b>don’t have to</b> touch” (not necessary).']],
  ['parts_speech', 'I didn’t buy ___ at the market today.', 'anything',
    [['nothing', '“Didn’t … nothing” is a double negative. With a negative verb, use “anything”.'], ['not anything', '“Didn’t … not anything” has two negatives.'], ['no', '“No” must come before a noun (no rice). It cannot stand alone here.']],
    ['The verb is already negative: <b>didn’t</b> buy.', 'Standard English allows only <b>one</b> negative word per clause, so after a negative verb use the any- words: anything, anyone, anywhere.', 'So: “I didn’t buy <b>anything</b>.” (Or, with a positive verb: “I bought nothing.”)']],
  ['tense_voice', 'The phone rang while I ___ a bath.', 'was taking',
    [['am taking', 'The sentence is in the past (“rang”). “Am taking” is present tense.'], ['have taken', '“Have taken” is present perfect, which does not fit a story told in the past.'], ['will take', '“Will take” is future, but the phone already rang.']],
    ['There are two actions: the phone <b>rang</b> (short, sudden) and I <b>was taking</b> a bath (longer, already in progress).', 'A longer action that was already happening in the past uses the <b>past continuous</b>: was/were + -ing.', 'The short action that interrupts it uses the simple past (“rang”). So: “while I <b>was taking</b> a bath.”']],
  ['tense_voice', 'If it rains tomorrow, the game ___ cancelled.', 'will be',
    [['would be', '“Would” is used for imaginary or unlikely situations (“If it rained, it would be…”). With “if it rains”, use “will”.'], ['was', '“Was” is past tense, but the game is tomorrow.'], ['is being', '“Is being cancelled” describes something happening right now.']],
    ['This is a <b>real, possible</b> future situation: it may really rain tomorrow.', 'Pattern (first conditional): <b>If + present tense, will + verb</b>.', '“If it <b>rains</b> tomorrow, the game <b>will be</b> cancelled.” Never put “will” in the if-part.']],
  ['tense_voice', 'When she ___, please give her this letter.', 'arrives',
    [['will arrive', 'After time words like “when, before, after, as soon as”, English uses the PRESENT tense for the future, not “will”.'], ['arrived', '“Arrived” is past, but she has not come yet.'], ['would arrive', '“Would arrive” is conditional and does not fit a simple request about the future.']],
    ['The action is in the future: she has not arrived yet.', 'After time words (<b>when, before, after, until, as soon as</b>) English uses the <b>simple present</b> for future meaning.', 'So: “When she <b>arrives</b>, please give her this letter.”']],
  ['tense_voice', 'By the time we reached the cinema, the film ___.', 'had already started',
    [['has already started', '“Has started” is present perfect. The story is in the past (“reached”).'], ['already starts', 'Present tense does not fit a past story.'], ['will have started', 'This is future perfect, but the events have already happened.']],
    ['Two past events: we <b>reached</b> the cinema, and the film <b>started</b>. Which happened first? The film started first.', 'For the EARLIER of two past actions, use the <b>past perfect</b>: had + past participle.', 'So: “the film <b>had already started</b>.”']],
  ['tense_voice', 'Have you ___ your science project yet?', 'finished',
    [['finish', 'After “have”, the verb must be in past participle form, not the base form.'], ['finishing', '“Have finishing” is not a correct verb form.'], ['did finish', 'You cannot put “did” after “have”.']],
    ['“Have you … yet?” is the <b>present perfect</b>: have/has + past participle.', 'The past participle of “finish” is <b>finished</b>.', 'So: “Have you <b>finished</b> your project yet?”']],
  ['sva', 'Every one of the boxes ___ labeled before shipping.', 'was',
    [['were', '“Were” agrees with “boxes”, but “boxes” is not the subject. The subject is “every one”, which is singular.'], ['are', '“Are” is plural and present tense; the subject is singular.'], ['have', '“Have labeled” would mean the boxes did the labeling, and it is plural.']],
    ['Find the real subject. Cross out the describing phrase “of the boxes”: <s>of the boxes</s>.', 'What is left is “<b>Every one</b>”, which means each single one, so it is <b>singular</b>.', 'Singular past verb: <b>was</b>.']],
];
addGen('parts_speech', () => { const it = R.pick(RV_ALT.filter(x => x[0] === 'parts_speech')); return rvAlt(it); });
addGen('tense_voice', () => rvAlt(R.pick(RV_ALT.filter(x => x[0] === 'tense_voice'))), () => rvAlt(R.pick(RV_ALT.filter(x => x[0] === 'tense_voice'))));
function rvAlt([topic, s, a, ws, st]) {
  const full = s.replace('___', `<b>${a}</b>`);
  return rvmc(topic, `Choose the correct alternative.<br><b>${s}</b>`, a, ws, steps(...st, `Read the whole sentence with your answer: “${full}”`), { lvl: 2, key: 'rvalt|' + s });
}

// ═══════════════════ ENGLISH: vocabulary in a sentence ═══════════════════
// [sentence (word underlined), word, answer, [[wrong, its meaning / why]...], clue in the sentence, meaning, opposite]
const RV_VOC = [
  ['Even after hearing all the evidence, Datu remained <u>adamant</u> that he was right.', 'adamant', 'unyielding', [['uncertain', 'means “not sure”, the opposite of someone who refuses to change his mind'], ['apologetic', 'means “saying sorry”; nothing in the sentence shows regret'], ['careless', 'means “not paying attention”, which has nothing to do with holding an opinion']], 'Even after hearing all the evidence … remained … that he was right', 'He kept his opinion even when shown evidence, so he refused to change his mind.', 'refusing to change one’s mind', 'flexible'],
  ['The family lived a <u>frugal</u> life, spending money only on what they truly needed.', 'frugal', 'thrifty', [['wasteful', 'means “using too much”, the opposite of the clue'], ['lavish', 'means “very luxurious and expensive”, again the opposite'], ['miserable', 'means “very unhappy”; the sentence talks about spending, not feelings']], 'spending money only on what they truly needed', 'People who spend only on what they need are careful with money.', 'careful with money; not wasteful', 'wasteful'],
  ['After the twelve-kilometer hike, the students felt <u>lethargic</u> and wanted only to sleep.', 'lethargic', 'sluggish', [['energetic', 'means “full of energy”, the opposite'], ['anxious', 'means “worried”; the clue is about tiredness, not worry'], ['hungry', 'is a possible feeling after a hike, but the clue “wanted only to sleep” points to low energy, not hunger']], 'after the twelve-kilometer hike … wanted only to sleep', 'After a long hike, wanting only to sleep means having no energy.', 'tired and slow; lacking energy', 'energetic'],
  ['The engineer was <u>meticulous</u>, checking every measurement three times.', 'meticulous', 'very careful', [['hasty', 'means “too quick, without care”, the opposite'], ['lazy', 'means “unwilling to work”; checking everything three times is hard work'], ['talented', 'means “naturally skilled”; the clue is about care, not natural skill']], 'checking every measurement three times', 'Checking everything three times shows great attention to detail.', 'paying great attention to every detail', 'careless'],
  ['The instructions were so <u>ambiguous</u> that half the class did the wrong activity.', 'ambiguous', 'unclear', [['detailed', 'means “with many specific parts”; detailed instructions would help, not confuse'], ['strict', 'means “firm about rules”; strictness does not cause people to misunderstand'], ['brief', 'means “short”; short instructions can still be clear, and the clue is about confusion']], 'half the class did the wrong activity', 'If half the class misunderstood, the instructions could be understood in more than one way.', 'having more than one possible meaning; unclear', 'clear'],
  ['Copying the old records by hand was a <u>tedious</u> task that took the whole afternoon.', 'tedious', 'boring and tiring', [['exciting', 'means “thrilling”, the opposite'], ['dangerous', 'means “risky”; copying records is not risky'], ['simple', 'means “easy”; but the clue stresses how long and dull it was']], 'copying the old records by hand … took the whole afternoon', 'Long, repetitive work that takes all afternoon is dull and tiring.', 'long, dull and tiring', 'interesting'],
  ['The <u>benevolent</u> mayor donated half of her salary to the flood victims.', 'benevolent', 'kind and generous', [['strict', 'means “firm about rules”; nothing in the sentence is about rules'], ['wealthy', 'means “rich”; giving away money shows kindness, not wealth'], ['famous', 'means “well known”; the sentence does not mention fame']], 'donated half of her salary to the flood victims', 'Giving away money to help victims shows kindness.', 'kind and wanting to help others', 'cruel'],
  ['Hamid was <u>reluctant</u> to speak in front of the crowd, so his friend went first.', 'reluctant', 'unwilling', [['eager', 'means “very willing”, the opposite'], ['proud', 'means “pleased with oneself”; that would not make him let his friend go first'], ['able', 'means “having the skill”; the sentence is about willingness, not skill']], 'so his friend went first', 'He let his friend go first, so he did not want to speak.', 'not wanting to do something', 'eager'],
  ['Dark clouds and a sudden silence gave the afternoon an <u>ominous</u> feeling.', 'ominous', 'threatening', [['cheerful', 'means “happy and bright”; dark clouds and silence are not cheerful'], ['peaceful', 'means “calm”; “sudden” silence with dark clouds feels like danger, not peace'], ['familiar', 'means “well known”; nothing suggests the scene was usual']], 'Dark clouds and a sudden silence', 'Dark clouds and sudden silence suggest that something bad is coming.', 'suggesting that something bad will happen', 'promising'],
  ['Relief trucks came to <u>replenish</u> the town’s supply of drinking water.', 'replenish', 'refill', [['inspect', 'means “check carefully”; relief trucks bring supplies'], ['reduce', 'means “make smaller”, the opposite of what relief trucks do'], ['measure', 'means “find the size or amount of”; trucks bringing water add to the supply']], 'Relief trucks came to … supply of drinking water', 'Relief trucks bring water, so they fill the supply up again.', 'to fill something up again', 'drain'],
  ['The thief tried to <u>conceal</u> the stolen phone inside his jacket.', 'conceal', 'hide', [['break', 'means “damage”; you do not put something in your jacket to break it'], ['sell', 'means “exchange for money”; putting it inside a jacket is about hiding'], ['show', 'means “let people see”, the opposite']], 'the thief … inside his jacket', 'A thief puts a stolen item inside his jacket so nobody can see it.', 'to keep out of sight', 'reveal'],
  ['Without repairs, the old wooden bridge will continue to <u>deteriorate</u>.', 'deteriorate', 'grow worse', [['improve', 'means “get better”, the opposite'], ['collapse', 'means “fall down suddenly”. “Continue to” shows a slow, ongoing process, not one sudden fall'], ['stay the same', 'contradicts “continue to”, which shows ongoing change']], 'Without repairs … will continue to', 'Something old that is not repaired slowly gets worse.', 'to become gradually worse', 'improve'],
  ['The auditor will <u>scrutinize</u> every receipt before approving the budget.', 'scrutinize', 'examine closely', [['sign quickly', 'is the opposite of a careful check'], ['throw away', 'means “discard”; an auditor keeps receipts as proof'], ['photocopy', 'means “make copies”; it is not the check an auditor does']], 'every receipt before approving', 'An auditor looks at every receipt carefully before saying yes.', 'to look at very carefully', 'skim'],
  ['Fish were so <u>abundant</u> in the lake that every fisher went home with a full net.', 'abundant', 'plentiful', [['rare', 'means “hard to find”, the opposite'], ['small', 'means “little in size”; the clue is about number, not size'], ['dangerous', 'means “risky”; nothing in the sentence is about danger']], 'every fisher went home with a full net', 'Full nets for everyone mean there were a lot of fish.', 'existing in large amounts', 'scarce'],
  ['The crowd turned <u>hostile</u> and began shouting insults at the referee.', 'hostile', 'unfriendly', [['quiet', 'means “silent”; the crowd was shouting'], ['curious', 'means “wanting to know”; shouting insults is not curiosity'], ['large', 'describes size, but the clue is about behavior']], 'began shouting insults at the referee', 'Shouting insults shows anger and unfriendliness.', 'unfriendly and ready to fight', 'friendly'],
  ['Let’s not waste the meeting on <u>trivial</u> matters; we have serious problems to solve.', 'trivial', 'unimportant', [['urgent', 'means “needing quick action”, which is the opposite of what we should skip'], ['complicated', 'means “hard to understand”; the sentence contrasts trivial with serious, not with simple'], ['secret', 'means “hidden”; nothing in the sentence is about hiding']], 'we have serious problems to solve', 'The semicolon sets up a contrast: trivial matters versus serious problems.', 'of little importance', 'important'],
  ['The witness gave a <u>vivid</u> description of the car, down to the scratch on its door.', 'vivid', 'clear and detailed', [['vague', 'means “unclear”, the opposite'], ['false', 'means “untrue”; the clue is about detail, not truth'], ['short', 'is about length; mentioning even a scratch shows detail']], 'down to the scratch on its door', 'Mentioning even a small scratch means the description was very detailed.', 'very clear and full of detail', 'vague'],
  ['The new ordinance will <u>prohibit</u> the use of plastic bags in public markets.', 'prohibit', 'ban', [['encourage', 'means “support”, the opposite'], ['allow', 'means “permit”, also the opposite'], ['tax', 'means “charge money for”. A tax still allows the bags; “prohibit” stops them completely']], 'ordinance … the use of plastic bags', 'An ordinance (local law) about plastic bags most likely stops their use.', 'to forbid by law', 'allow'],
  ['Her <u>diligent</u> study habits earned her the highest grade in the class.', 'diligent', 'hardworking', [['lazy', 'means “unwilling to work”, the opposite'], ['unusual', 'means “not common”; the clue links the habits to success'], ['secret', 'means “hidden”; nothing suggests her habits were hidden']], 'earned her the highest grade', 'Study habits that earn the highest grade are steady and careful.', 'showing steady effort and care', 'lazy'],
  ['The two reports <u>contradict</u> each other: one says the bridge is safe, the other says it is not.', 'contradict', 'disagree with', [['support', 'means “agree with and help”, the opposite'], ['copy', 'means “repeat the same thing”, but the reports say opposite things'], ['explain', 'means “make clear”; the reports conflict instead']], 'one says the bridge is safe, the other says it is not', 'The colon introduces the example: the two reports say opposite things.', 'to say the opposite of', 'agree with'],
  ['After the storm, the tiny island was <u>isolated</u> for days because no boats could reach it.', 'isolated', 'cut off', [['flooded', 'means “covered with water”. Possible after a storm, but the clue is that no boats could REACH it'], ['crowded', 'means “full of people”; nothing suggests that'], ['rebuilt', 'means “built again”; the sentence is about not being reachable']], 'because no boats could reach it', 'If no boats could reach the island, it was separated from other places.', 'separated from others', 'connected'],
  ['The coach urged us to <u>persevere</u> even when the training became hard.', 'persevere', 'keep going', [['give up', 'is the opposite'], ['complain', 'means “express unhappiness”; a coach would not urge that'], ['rest', 'means “stop to relax”; the clue “even when … hard” asks us to continue']], 'even when the training became hard', '“Even when it became hard” tells us to continue despite difficulty.', 'to continue despite difficulty', 'quit'],
  ['The medicine will <u>alleviate</u> the pain, though it will not cure the illness.', 'alleviate', 'ease', [['worsen', 'means “make worse”, the opposite'], ['cause', 'means “make happen”; a medicine does not cause pain'], ['cure', 'means “heal completely”. The sentence says it will NOT cure the illness, so alleviate is something less than curing']], 'though it will not cure the illness', 'It helps the pain but does not cure, so it only makes the pain smaller.', 'to make pain or trouble less severe', 'aggravate'],
  ['A judge must remain <u>impartial</u> and listen to both sides equally.', 'impartial', 'fair and unbiased', [['friendly', 'means “kind and warm”; the clue is about equal treatment'], ['strict', 'means “firm”; a strict judge can still favor one side'], ['silent', 'means “not speaking”; the clue is about equal listening']], 'listen to both sides equally', 'Treating both sides equally means not favoring anyone.', 'not favoring either side', 'biased'],
  ['Water is <u>scarce</u> in the village during the dry months, so families store rainwater.', 'scarce', 'in short supply', [['dirty', 'means “not clean”; storing rainwater is about having enough, not cleanliness'], ['expensive', 'means “costly”. That might follow from scarcity, but the clue is that families must save water'], ['cold', 'is about temperature, which is unrelated']], 'during the dry months … families store rainwater', 'People store water when there is not enough of it.', 'not enough; hard to find', 'abundant'],
  ['The rumor turned out to be completely <u>unfounded</u>; there was no proof at all.', 'unfounded', 'without basis', [['widespread', 'means “known by many”; the clue is about proof, not spread'], ['harmful', 'means “causing damage”; the clue is about the lack of proof'], ['surprising', 'means “unexpected”; the clue is about having no proof']], 'there was no proof at all', 'A claim with no proof has no basis.', 'not based on facts', 'well-founded'],
  ['Because the old map was <u>obsolete</u>, the tourists got lost on the new roads.', 'obsolete', 'out of date', [['torn', 'means “ripped”; a torn map could still show the right roads'], ['expensive', 'means “costly”, which would not make tourists get lost'], ['too small', 'is about size, but the clue is that it did not show the NEW roads']], 'got lost on the new roads', 'The map did not show the new roads, so it was no longer current.', 'no longer in use or no longer up to date', 'current'],
];
// answers of OTHER items that would be too close to this item's opposite (would make two choices correct)
const RV_ANT_CONFLICT = { abundant: ['in short supply'], scarce: ['plentiful'], ambiguous: ['clear and detailed'], vivid: ['unclear'], diligent: ['sluggish'], hostile: ['kind and generous'], benevolent: ['unfriendly', 'threatening'], alleviate: ['grow worse'], lethargic: ['hardworking', 'keep going'], reluctant: ['keep going'], deteriorate: ['ease'] };
addGen('vocabulary',
  () => { const [s, w, a, ws, clue, why, mean] = R.pick(RV_VOC);
    const swapped = s.replace(/<u>.*?<\/u>/, `<u>${a}</u>`);
    return rvmc('vocabulary', `Choose the word or phrase that means the same, or nearly the same, as the underlined word.<br><b>${s}</b>`, a, ws.map(([x, m]) => [x, `“${x}” ${m}.`]),
      steps(`Do not guess from the word alone. Look for a <b>clue</b> in the rest of the sentence. Here the clue is: <i>“${clue}”</i>.`,
        `${why}`, `So <b>${w}</b> means <b>${mean}</b>. The closest choice is <b>${a}</b>.`,
        `Check it by putting your answer in place of the underlined word: “${swapped}” The sentence keeps its meaning, so the answer fits.`), { lvl: 2, key: 'rvvoc|' + w }); },
  () => { const it = R.pick(RV_VOC.filter(x => x[7])), [s, w, a, ws, clue, why, mean, opp] = it;
    const bad = RV_ANT_CONFLICT[w] || [], others = R.sample(RV_VOC.filter(x => x !== it && !bad.includes(x[2])), 2).map(x => x[2]);
    return rvmc('vocabulary', `Which word is most nearly <b>OPPOSITE</b> in meaning to the underlined word?<br><b>${s}</b>`, opp,
      [[a, `“${a}” has the SAME meaning as “${w}”. It is a synonym, but the question asks for the opposite. This is the most common trap in antonym items.`], ...others.map(o => [o, `“${o}” is unrelated to “${w}”; it is neither a synonym nor an opposite.`])],
      steps(`First work out what the underlined word means. The clue in the sentence is <i>“${clue}”</i>. ${why}`, `So <b>${w}</b> means <b>${mean}</b>.`, `Now look for the word with the <b>reverse</b> meaning: <b>${opp}</b>.`)
      + `<p class="trap">Read the question word: OPPOSITE. The synonym “${a}” is placed among the choices on purpose.</p>`, { lvl: 2, key: 'rvant|' + w }); },
);

// ═══════════════════ ENGLISH: identifying errors (A–D underlined, E = No error) ═══════════════════
// [sentence with four [segments], error index 0–3 (4 = no error), corrected sentence, [note for each segment]]
const RV_ERR = [
  ['The list of required documents [are] posted [on] the bulletin board [beside] the [registrar’s] office.', 0, 'The list of required documents <b>is</b> posted on the bulletin board beside the registrar’s office.',
    ['The subject is <b>list</b> (singular). “Of required documents” only describes the list, so the verb must be singular: “is”, not “are”.', 'Notices are posted “on” a board (a surface). Correct.', '“Beside” means “next to”. Correct. (Do not confuse it with “besides”, which means “in addition to”.)', 'The office belongs to the registrar, so the possessive “registrar’s” is correct.']],
  ['Each of the players [were] given a new jersey [before] the game [against] the visiting [team].', 0, 'Each of the players <b>was</b> given a new jersey before the game against the visiting team.',
    ['“Each” is the subject, and it is always singular (each = each one). “Of the players” only describes it, so the verb must be “was”.', '“Before the game” correctly tells when. Correct.', 'A team plays “against” another team. Correct.', '“The visiting team” is a normal noun phrase. Correct.']],
  ['My brother and [me] [went] to the market [early] to buy [fresh] fish.', 0, 'My brother and <b>I</b> went to the market early to buy fresh fish.',
    ['“My brother and me” is the subject of “went”, and subjects need subject pronouns (I, he, she, we, they). Test it by removing “my brother”: you would say “<i>I</i> went”, never “me went”.', 'The past tense “went” fits a finished action. Correct.', '“Early” tells when they went. Correct.', '“Fresh” describes the fish. Correct.']],
  ['Malia [has] [lived] in Davao [since] five years and [still] loves the city.', 2, 'Malia has lived in Davao <b>for</b> five years and still loves the city.',
    ['“Has lived” is the present perfect, used for something that started in the past and continues now. Correct.', '“Lived” is the correct past participle. Correct.', '“Since” must be followed by a starting POINT in time (since 2019). “Five years” is a LENGTH of time, which needs “for”.', '“Still” shows the feeling continues. Correct.']],
  ['Hardly [nobody] [came] to the meeting [because of] the [heavy] rain.', 0, 'Hardly <b>anybody</b> came to the meeting because of the heavy rain.',
    ['“Hardly” is already a negative word (it means “almost not”). Adding “nobody” makes a double negative. Use “anybody”.', 'The past tense fits. Correct.', '“Because of” is followed by a noun (the rain). Correct.', '“Heavy rain” is the usual pairing. Correct.']],
  ['Amir [plays] the guitar [good], but his sister plays it [even] [better].', 1, 'Amir plays the guitar <b>well</b>, but his sister plays it even better.',
    ['Singular subject “Amir” with singular verb “plays”. Correct.', '“Good” is an adjective; adjectives describe nouns. Here the word describes HOW he plays (an action), so it needs the adverb “well”.', '“Even” adds emphasis to “better”. Correct.', '“Better” is the comparative of “well”. Correct.']],
  ['The flowers in the garden [smell] [sweetly] [after] the [rain].', 1, 'The flowers in the garden smell <b>sweet</b> after the rain.',
    ['Plural subject “flowers” with plural verb “smell”. Correct.', 'Here “smell” is a <i>linking</i> verb (like seem, look, taste, feel). It links the flowers to a description, so it needs an adjective (“sweet”), not an adverb (“sweetly”). The flowers are not doing the smelling.', '“After the rain” tells when. Correct.', 'Correct.']],
  ['If she [had studied] harder, she [would pass] the [final] exam [last week].', 1, 'If she had studied harder, she <b>would have passed</b> the final exam last week.',
    ['“Had studied” is correct for an imagined condition in the past.', 'The exam was last week, so it is finished. An imagined result in the PAST needs “would have + past participle”: “would have passed”.', 'Correct.', '“Last week” sets the time in the past. It is correct, and it is the clue that B is wrong.']],
  ['The committee [has] [already] [chose] the [winner].', 2, 'The committee has already <b>chosen</b> the winner.',
    ['“Committee” acts as one group here, so the singular “has” is correct.', '“Already” fits between the helping verb and the main verb. Correct.', 'After “has” we need the past participle. The forms are choose – chose – chosen, so it must be “chosen”.', 'Correct.']],
  ['Between you and [I], the [plan] [is not likely] to [work].', 0, 'Between you and <b>me</b>, the plan is not likely to work.',
    ['“Between” is a preposition, and the object of a preposition takes an object pronoun (me, him, her, us, them). So it is “between you and me”.', 'Correct.', 'Singular “plan” with singular “is”. Correct.', 'Correct.']],
  ['The students [who] [passed] the test [will receive] [there] certificates on Friday.', 3, 'The students who passed the test will receive <b>their</b> certificates on Friday.',
    ['“Who” is correct for people.', 'Correct.', 'The future tense matches “on Friday”. Correct.', '“There” points to a place. To show the certificates belong to the students, use “their”.']],
  ['Neither the coach nor the players [was] [aware] [of] the [new] schedule.', 0, 'Neither the coach nor the players <b>were</b> aware of the new schedule.',
    ['With “neither … nor”, the verb agrees with the subject CLOSER to it. The closer subject is “players” (plural), so the verb must be “were”.', 'Correct.', '“Aware of” is the correct pairing. Correct.', 'Correct.']],
  ['The [news] about the typhoon [are] [spreading] [quickly].', 1, 'The news about the typhoon <b>is</b> spreading quickly.',
    ['Correct word.', '“News” ends in -s, but it is a singular, uncountable noun. Say “the news is”.', 'Correct.', '“Quickly” (an adverb) describes how it spreads. Correct.']],
  ['Mathematics [is] the subject [that] [most] students [find] difficult.', 4, '',
    ['“Mathematics” ends in -s but is a singular subject, like “physics” and “news”. “Is” is correct.', '“That” introduces the part that describes “subject”. Correct.', '“Most students” is correct.', 'Plural subject “students” with plural verb “find”. Correct.']],
  ['The criteria for the scholarship [were] [announced] [by] the dean [yesterday].', 4, '',
    ['“Criteria” is the PLURAL of “criterion”, so the plural “were” is correct.', 'Correct passive form (were announced). Correct.', '“By” names who did the action in a passive sentence. Correct.', '“Yesterday” matches the past tense. Correct.']],
  ['She is [more taller] [than] [her] [older] sister.', 0, 'She is <b>taller</b> than her older sister.',
    ['“Taller” is already the comparative (tall → taller). Adding “more” makes a double comparative. Use “taller” alone.', '“Than” is used in comparisons. Correct.', 'Correct.', '“Older sister” is a normal phrase. Correct.']],
  ['There [is] [many] reasons [why] the project [failed].', 0, 'There <b>are</b> many reasons why the project failed.',
    ['In “there is / there are” sentences, the real subject comes AFTER the verb. Here it is “many reasons” (plural), so it must be “there are”.', 'Correct.', 'Correct.', 'Correct.']],
  ['He [don’t] [know] the answer [to] [this] question.', 0, 'He <b>doesn’t</b> know the answer to this question.',
    ['“He” is third-person singular, so it takes “does”: “he doesn’t”. “Don’t” is for I, you, we and they.', 'The base form “know” is correct after doesn’t.', '“The answer to” is the correct pairing.', 'Correct.']],
  ['I [have seen] that movie [yesterday] [with] my [cousins].', 0, 'I <b>saw</b> that movie yesterday with my cousins.',
    ['The present perfect (“have seen”) cannot be used with a finished past time such as “yesterday”. Use the simple past “saw”.', '“Yesterday” is fine. It is the clue that tells you the verb must be simple past.', 'Correct.', 'Correct.']],
  ['The dog wagged [it’s] [tail] [when] its owner [arrived].', 0, 'The dog wagged <b>its</b> tail when its owner arrived.',
    ['“It’s” means “it is” or “it has”. Ownership needs “its” with no apostrophe, just like “his” and “hers”.', 'Correct.', 'Correct.', 'Correct.']],
  ['Water [boils] [at 100 °C] when it [is heated] [at sea level].', 4, '',
    ['General scientific truths use the simple present: “water boils”. Correct.', '“At” + a temperature. Correct.', 'Passive “is heated” fits: the water receives the heating. Correct.', '“At sea level” is the standard phrase. Correct.']],
  ['Please [lie] the books [on] the table [and] [sit] down.', 0, 'Please <b>lay</b> the books on the table and sit down.',
    ['“Lay” means to put something down, and it needs an object (lay <i>the books</i>). “Lie” means to rest or recline and never takes an object. The books are being put down, so it is “lay”.', 'Correct.', 'Correct.', 'Correct.']],
  ['Neither Farhana [or] her sister [knows] [how] to [swim].', 0, 'Neither Farhana <b>nor</b> her sister knows how to swim.',
    ['“Neither” always pairs with “nor”; “either” pairs with “or”.', 'With neither … nor, the verb agrees with the nearer subject, “sister” (singular), so “knows” is correct.', 'Correct.', 'Correct.']],
  ['The reason I [was] absent [is because] I [had] a [fever].', 1, 'The reason I was absent <b>is that</b> I had a fever.',
    ['Correct.', '“The reason … is because” says the same thing twice (reason = because). Use “the reason … is that”, or simply “I was absent because …”.', 'Correct.', 'Correct.']],
  ['The book [who] I borrowed [from] the library [is] [overdue].', 0, 'The book <b>that</b> (or <b>which</b>) I borrowed from the library is overdue.',
    ['“Who” is only for people. For things such as a book, use “that” or “which”.', 'Correct.', 'Singular “book” with singular “is”. Correct.', 'Correct.']],
  ['[Less] people came to the fiesta [this] year [than] [last] year.', 0, '<b>Fewer</b> people came to the fiesta this year than last year.',
    ['“People” can be counted, so it takes “fewer”. Use “less” only for things you cannot count (less water, less time).', 'Correct.', '“Than” follows a comparison. Correct.', 'Correct.']],
  ['After the long [walk], Jamal and Yusuf [was] [too] tired [to] eat.', 1, 'After the long walk, Jamal and Yusuf <b>were</b> too tired to eat.',
    ['Correct.', 'Two subjects joined by “and” (Jamal AND Yusuf) make a plural subject, so the verb is “were”.', '“Too tired to eat” is the correct pattern. Correct.', 'Correct.']],
  ['Each of the boxes [has] [a] label [showing] [its] contents.', 4, '',
    ['The subject is “each” (singular), so “has” is correct. Don’t be fooled by “boxes”.', 'Correct.', 'Correct.', '“Its” refers to “each” box (singular) and shows ownership with no apostrophe. Correct.']],
  ['[Whom] did you [invite] to [the] [party]?', 4, '',
    ['Turn the question into a statement: “You invited <i>whom</i>.” The word is the OBJECT of “invite”, so “whom” is correct.', 'Correct.', 'Correct.', 'Correct.']],
  ['The teacher, along with her students, [are] [planting] trees [in] the [schoolyard].', 0, 'The teacher, along with her students, <b>is</b> planting trees in the schoolyard.',
    ['Phrases like “along with”, “together with” and “as well as” do NOT make the subject plural. The subject is still “the teacher” (singular), so the verb is “is”.', 'Correct.', 'Correct.', 'Correct.']],
];
function rvErrSentence(text) {
  let i = 0;
  return '<span class="rv-err">' + text.replace(/\[([^\]]+)\]/g, (_, s) => `<span class="rv-u"><u>${s}</u><sub>${RV_L[i++]}</sub></span>`) + ` <span class="rv-u"><u>No error</u><sub>E</sub></span></span>`;
}
addGen('sentence_errors', () => {
  const [s, err, fix, notes] = R.pick(RV_ERR), segs = [...s.matchAll(/\[([^\]]+)\]/g)].map(m => m[1]);
  const choices = [...segs, 'No error'];
  const checks = segs.map((g, i) => `<li class="${i === err ? 'rv-bad' : 'rv-ok'}"><b>${RV_L[i]}. “${g}”</b> ${i === err ? '✗ <b>Error.</b>' : '✓'} ${notes[i]}</li>`);
  const explain = steps(
    'Read the whole sentence once for meaning. Then check each underlined part <b>by itself</b>, asking: “Is this the right word, in the right form, for this place in the sentence?”',
    'Checking each part:' + rvList(checks, 'rv-check'),
    err === 4 ? 'All four underlined parts are correct, so the answer is <b>E. No error</b>.' : `The only part that breaks a rule is <b>${RV_L[err]}</b>. Corrected sentence: <i>${fix}</i>`)
    + (err === 4 ? '<p class="trap">Exams include a few sentences with no error on purpose. Choose E only after you have checked all four parts.</p>' : '<p class="trap">Only ONE part is wrong. Once you find it, do not change your mind because another part sounds unusual. Check it against a rule.</p>');
  return rvq('sentence_errors', `<i>Identify the error.</i> One of the underlined parts may be wrong. Choose the letter of the wrong part, or <b>E</b> if there is no error.<br>${rvErrSentence(s)}`, choices, err, explain, { html: true, lvl: 2, key: 'rverr|' + s });
});

// ═══════════════════ ENGLISH: agreement in context (pronoun–antecedent, subject–verb) ═══════════════════
// [topic, text with ___, answer, [[wrong, why]...], [steps]]
const RV_AGREE = [
  ['pronouns', 'Sittie left her umbrella on the jeepney. Luckily, the driver found ___ and returned it the next morning.', 'it',
    [['her', '“Her” would mean the driver found Sittie. What he found was the umbrella.'], ['them', '“Them” is plural, but there is only one umbrella.'], ['its', '“Its” shows ownership (its handle) and must be followed by a noun.']],
    ['Ask: what did the driver find? The <b>umbrella</b>. That is the antecedent (the word the pronoun replaces).', '“Umbrella” is one thing, not a person: singular and neuter.', 'The object pronoun for one thing is <b>it</b>.']],
  ['pronouns', 'The members of the rondalla packed ___ instruments before the bus left.', 'their',
    [['its', '“Its” would refer to the rondalla as one unit, but the subject that owns the instruments is “the members” (plural).'], ['his', '“His” is singular. Many members are packing.'], ['there', '“There” points to a place, not ownership.']],
    ['Who owns the instruments? Not “the rondalla” as a single group, but <b>the members</b> of it.', '“Members” is plural.', 'Plural possessive pronoun: <b>their</b>.']],
  ['pronouns', 'After a long discussion, the committee finally announced ___ decision.', 'its',
    [['their', 'In exam English, a group acting together as one unit (one decision) is treated as singular, so it takes “its”.'], ['it’s', '“It’s” means “it is”. “It is decision” makes no sense.'], ['there', '“There” is a place word, not a possessive.']],
    ['The antecedent is <b>committee</b>, a collective noun (one group made of many people).', 'Here the committee acts as <b>one unit</b>: it made one decision together. A group acting as one is singular.', 'Singular possessive for a thing or group: <b>its</b> (no apostrophe).']],
  ['pronouns', 'Neither of the girls remembered to bring ___ notebook.', 'her',
    [['their', '“Neither” means “not one AND not the other”, so it is singular. Formal exam English uses the singular “her”.'], ['its', '“Its” is for things and animals, not for people.'], ['they’re', '“They’re” means “they are”.']],
    ['The subject is <b>neither</b>, not “girls”. Cross out “of the girls”: <s>of the girls</s>.', '“Neither” refers to one girl at a time, so it is <b>singular</b>.', 'The girls are female, so the singular possessive is <b>her</b>.']],
  ['pronouns', 'Fatima taught ___ to play the kulintang by watching videos.', 'herself',
    [['her self', 'The reflexive pronoun is written as ONE word: herself.'], ['her', '“Taught her” would mean she taught a DIFFERENT girl. The learner and the teacher are the same person.'], ['themselves', '“Themselves” is plural; Fatima is one person.']],
    ['Who taught? Fatima. Who learned? <b>Fatima</b>, the same person.', 'When the subject and the object are the same person, use a <b>reflexive pronoun</b> (myself, yourself, himself, herself, itself, ourselves, themselves).', 'For Fatima: <b>herself</b>, written as one word.']],
  ['pronouns', 'The reward will be given to ___ finds the lost wallet.', 'whoever',
    [['whomever', '“Whomever” is an object form. But the word here is the SUBJECT of “finds” (who finds the wallet?).'], ['whom', '“Whom” is an object form, and the verb “finds” needs a subject.'], ['which', '“Which” is for things, and a person will find the wallet.']],
    ['Look at the verb right after the blank: <b>finds</b>. Who finds? The blank is the <b>subject</b> of that verb.', 'Subjects take the subject form: who / <b>whoever</b>. Objects take whom / whomever.', 'The preposition “to” does not change this, because the whole phrase “whoever finds the lost wallet” is its object. So: <b>whoever</b>.']],
  ['pronouns', 'My classmates and ___ will present the report on Monday.', 'I',
    [['me', '“Me” is an object pronoun. Test it: you would not say “Me will present.”'], ['myself', 'A reflexive pronoun needs “I” earlier in the same sentence; it cannot be a subject.'], ['mine', '“Mine” means “belonging to me”.']],
    ['The blank is part of the <b>subject</b> (who will present?).', 'Test by removing “my classmates and”: “<b>I</b> will present” sounds right; “me will present” does not.', 'Subjects take subject pronouns: <b>I</b>.']],
  ['sva', 'The box of old letters ___ found in the attic last week.', 'was',
    [['were', '“Were” agrees with “letters”, but “letters” is inside the phrase “of old letters”. The subject is “box”.'], ['are', '“Are” is plural and present; the subject is singular and the time is “last week”.'], ['have been', '“Have” is plural, and the subject is singular.']],
    ['Find the true subject by crossing out the phrase that begins with a preposition: The box <s>of old letters</s> ___ found.', 'The subject is <b>box</b>, which is singular. The time is past (“last week”).', 'Singular past verb: <b>was</b>.']],
  ['sva', 'Pandesal and coffee ___ my usual breakfast.', 'is',
    [['are', 'Normally “A and B” is plural, but here the two items form ONE breakfast, so they are treated as one thing.'], ['were', '“Were” is plural and past; the sentence describes a habit (present).'], ['have been', '“Have” is plural, and the meaning is a present habit.']],
    ['Usually two subjects joined by “and” take a plural verb.', 'But here “pandesal and coffee” together make <b>one meal</b>: my usual breakfast. When two nouns form a single idea or unit, the verb is singular (compare “Rice and fish is a common meal”).', 'So: “Pandesal and coffee <b>is</b> my usual breakfast.”']],
  ['sva', 'Ten kilometers ___ a long distance to walk under the noon sun.', 'is',
    [['are', 'Amounts of distance, money and time are treated as ONE quantity, so they take a singular verb.'], ['were', 'Plural and past; the sentence is a general statement.'], ['have been', 'Plural; the amount is one quantity.']],
    ['“Ten kilometers” looks plural, but here it names one <b>amount</b> of distance.', 'Amounts of distance, time and money used as one total are <b>singular</b>: “Fifty pesos is enough”, “Two hours is a long wait”.', 'So: “Ten kilometers <b>is</b> a long distance.”']],
  ['sva', 'One of the houses on our street ___ a red roof.', 'has',
    [['have', '“Have” agrees with “houses”, but the subject is “one”.'], ['are having', 'This is plural, and “have” in the sense of owning is not used in the continuous form.'], ['were', 'Plural and past, and it does not mean “owns”.']],
    ['Cross out the phrase: One <s>of the houses on our street</s> ___ a red roof.', 'The subject is <b>one</b>, which is singular.', 'Singular verb: <b>has</b>.']],
  ['sva', 'Neither the manager nor the workers ___ happy with the new schedule.', 'are',
    [['is', '“Is” would agree with “manager”, but the verb must agree with the NEARER subject, “workers”.'], ['was', 'Singular; the nearer subject is plural.'], ['has been', 'Singular; the nearer subject is plural.']],
    ['With <b>neither … nor</b> and <b>either … or</b>, the verb agrees with the subject that is <b>closer</b> to it.', 'The closer subject is <b>workers</b>, which is plural.', 'Plural present verb: <b>are</b>.']],
  ['sva', 'Physics ___ my most difficult subject this semester.', 'is',
    [['are', '“Physics” ends in -s but names one subject, so it is singular.'], ['were', 'Plural and past.'], ['have been', 'Plural.']],
    ['Some nouns end in -s but are <b>singular</b>: physics, mathematics, economics, news, measles.', '“Physics” names one subject.', 'Singular verb: <b>is</b>.']],
  ['sva', 'Aliya is one of the students who ___ always early for class.', 'are',
    [['is', 'In “one of the students who…”, the word “who” refers to “students” (plural), not to “one”.'], ['was', 'Singular and past.'], ['has been', 'Singular.']],
    ['Find the word that <b>who</b> refers to. Aliya belongs to a group: the students who are always early.', 'So “who” stands for <b>students</b>, which is plural.', 'Plural verb: <b>are</b>. (Compare: “Aliya is the only one of the students who <i>is</i> early”, where “who” refers to “the only one”.)']],
  ['sva', 'Everybody in the two sections ___ invited to the program.', 'was',
    [['were', '“Everybody” is always singular, even though it refers to many people.'], ['are', 'Plural; “everybody” is singular.'], ['have been', 'Plural.']],
    ['Cross out the phrase: Everybody <s>in the two sections</s> ___ invited.', 'Indefinite pronouns ending in -body, -one and -thing (everybody, someone, nothing) are always <b>singular</b>.', 'Singular past verb: <b>was</b>.']],
  ['sva', 'The number of tourists in Siargao ___ increased this year.', 'has',
    [['have', '“THE number of …” is one number, so it is singular. (“A number of tourists” would be plural.)'], ['are', 'Plural, and it cannot be followed by “increased” to mean that.'], ['were', 'Plural and past.']],
    ['Compare two patterns: “<b>The</b> number of …” versus “<b>A</b> number of …”.', '<b>The number</b> means one figure (for example 120,000), so it is singular → has. <b>A number of</b> means “many”, so it is plural → have.', 'This sentence uses “The number”, so the answer is <b>has</b>.']],
  ['sva', 'The team ___ wearing new uniforms for the championship game.', 'is',
    [['are', 'In standard exam English, a collective noun acting as ONE unit takes a singular verb.'], ['were', 'Plural and past.'], ['have', '“Have wearing” is not a correct verb form.']],
    ['“Team” is a collective noun: one group made of many people.', 'The team is acting together as <b>one unit</b> (all wearing the new uniforms), so it is singular.', 'Singular verb: <b>is</b>.']],
];
addGen('pronouns', () => rvAgree(R.pick(RV_AGREE.filter(x => x[0] === 'pronouns'))));
addGen('sva', () => rvAgree(R.pick(RV_AGREE.filter(x => x[0] === 'sva'))), () => rvAgree(R.pick(RV_AGREE.filter(x => x[0] === 'sva'))));
function rvAgree([topic, s, a, ws, st]) {
  return rvmc(topic, `Choose the word that correctly completes the passage.<br><i>${s.replace('___', '<b>_____</b>')}</i>`, a, ws,
    steps(...st, `Read it with your answer: “${s.replace('___', `<b>${a}</b>`)}”`), { lvl: 2, key: 'rvagr|' + s });
}

// ═══════════════════ ENGLISH: correct usage (commonly confused words and connectors) ═══════════════════
const RV_USAGE = [
  ['___ her mother, Jalilah loves to cook for big family gatherings.', 'Like', [['Alike', '“Alike” comes AFTER the things being compared (“Jalilah and her mother are alike”). It is not used before a noun.'], ['Likely', '“Likely” means “probably”. It does not compare people.'], ['As', '“As” is followed by a clause with a verb (“As her mother does, …”). Before a noun alone, use “like”.']],
    ['The blank is followed by a noun phrase only: “her mother” (no verb).', 'To compare with a noun, use <b>like</b>: “Like her mother, …”.', '“Alike” comes after the things compared (“They are alike”), and “as” needs a clause with a verb.']],
  ['Bats are not birds, ___ they can fly.', 'although', [['because', '“Because” shows a reason. Flying is not the reason bats are not birds.'], ['so', '“So” shows a result, and “not birds” does not lead to “can fly”.'], ['therefore', '“Therefore” shows a result and needs a semicolon or period before it.']],
    ['Look at how the two ideas relate: “not birds” and “can fly”. Normally flying makes you think of birds, so the ideas <b>contrast</b>.', 'A contrast needs a contrast connector: <b>although</b>, though or but.', 'So: “Bats are not birds, <b>although</b> they can fly.”']],
  ['The water ___ for the seedlings is pumped from the river.', 'needed', [['is needed', 'The sentence already has a main verb (“is pumped”). Adding “is needed” creates two main verbs with no connector.'], ['needs', '“Needs” would make the water the one needing something, which makes no sense.'], ['was needing', 'This is another full verb, giving the sentence two main verbs.']],
    ['Find the main verb of the sentence: “The water … <b>is pumped</b> from the river.”', 'The blank only describes the water (which water? the water <i>that is</i> needed). A short describing word made from a verb is a <b>past participle</b>: needed.', '“The water <b>needed</b> for the seedlings is pumped…” has exactly one main verb.']],
  ['The test was very difficult; ___, most of the students passed.', 'however', [['therefore', '“Therefore” shows a result. A difficult test would make you expect FEW to pass, not most.'], ['for example', '“For example” introduces an example, but passing is not an example of difficulty.'], ['moreover', '“Moreover” adds a similar idea; these ideas contrast.']],
    ['Compare the two ideas: “very difficult” and “most passed”. That is a <b>surprise</b>, or contrast.', 'Contrast connectors: <b>however</b>, nevertheless, but, yet.', 'So: “…very difficult; <b>however</b>, most of the students passed.”']],
  ['The village has no clean water supply; ___, many children often get sick.', 'as a result', [['on the other hand', '“On the other hand” introduces a contrast, but getting sick is the effect of no clean water.'], ['for instance', '“For instance” introduces an example, not a result.'], ['nevertheless', '“Nevertheless” signals a surprise; this result is expected.']],
    ['First idea: no clean water (a <b>cause</b>). Second idea: children get sick (an <b>effect</b>).', 'Cause → effect connectors: <b>as a result</b>, therefore, consequently, thus.', 'So: “…no clean water supply; <b>as a result</b>, many children get sick.”']],
  ['Sound travels faster in water ___ in air.', 'than', [['then', '“Then” is about time order. Comparisons use “than”.'], ['as', '“As” is used in “as fast AS”. After “faster” we need “than”.'], ['that', '“That” does not complete a comparison.']],
    ['“Faster” is a comparative, so the comparison word must be <b>than</b>.', 'Do not confuse it with “then” (first, then, next).', 'So: “Sound travels faster in water <b>than</b> in air.”']],
  ['The farmers, ___ crops were destroyed by the flood, asked for help.', 'whose', [['who’s', '“Who’s” means “who is” or “who has”: “the farmers who is crops” makes no sense.'], ['who', '“Who crops were destroyed” is missing ownership.'], ['whom', '“Whom” is an object pronoun and does not show ownership.']],
    ['The crops <b>belong</b> to the farmers, so we need a word that shows ownership.', 'The possessive relative pronoun is <b>whose</b>.', '“Who’s” is a contraction of “who is / who has”. Test it by expanding it: “who is crops” is wrong.']],
  ['The loud music from the fiesta did not ___ the sleeping baby.', 'affect', [['effect', '“Effect” is usually a NOUN (the effect of the music). After “did not” we need a verb.'], ['effective', '“Effective” is an adjective, not a verb.'], ['affection', '“Affection” is a noun that means love or fondness.']],
    ['After “did not”, the blank must be a <b>verb</b>.', '<b>Affect</b> is the verb (to influence). <b>Effect</b> is the noun (the result).', 'Memory trick: <b>A</b>ffect = <b>A</b>ction (verb); <b>E</b>ffect = <b>E</b>nd result (noun).']],
  ['The new medicine had a strong ___ on the patient’s fever.', 'effect', [['affect', '“Affect” is a verb. After “a strong” we need a noun.'], ['effort', '“Effort” means hard work, and the medicine did not try hard.'], ['infect', '“Infect” is a verb that means to spread disease.']],
    ['After “a strong”, the blank must be a <b>noun</b>.', 'The noun meaning “result or influence” is <b>effect</b>.', 'Memory trick: <b>A</b>ffect = <b>A</b>ction (verb); <b>E</b>ffect = <b>E</b>nd result (noun).']],
  ['The principal, ___ everyone respects, will retire next year.', 'whom', [['who', '“Who” is a subject form. In the clause “everyone respects ___”, the blank is the OBJECT of “respects”.'], ['which', '“Which” is for things, and the principal is a person.'], ['whose', '“Whose” shows ownership and must be followed by a noun.']],
    ['Look only at the clause: “___ everyone respects”. The subject is <b>everyone</b> and the verb is <b>respects</b>.', 'Respects whom? The principal. So the blank is the <b>object</b> of “respects”.', 'Object form for people: <b>whom</b>. (Trick: if you could answer with “him”, use whom; if “he”, use who.)']],
  ['Please ___ the box on the table; it is too heavy to hold.', 'lay', [['lie', '“Lie” means to recline and never takes an object. Here there is an object: “the box”.'], ['lain', '“Lain” is the past participle of “lie” and needs “has/have”.'], ['laid', '“Laid” is past tense, but “Please …” asks for an action now.']],
    ['Is there an object (a thing being moved)? Yes: <b>the box</b>.', '<b>Lay</b> = put something down (needs an object). <b>Lie</b> = rest your body (no object).', 'It is a request in the present, so the base form: “Please <b>lay</b> the box…”.']],
  ['I will ___ your apology, but please be careful next time.', 'accept', [['except', '“Except” means “not including”. You cannot “except” an apology.'], ['expect', '“Expect” means “think something will happen”, which does not fit receiving an apology.'], ['access', '“Access” means “to enter or reach”.']],
    ['The sentence is about <b>receiving</b> an apology.', '<b>Accept</b> = to receive or agree to. <b>Except</b> = not including (everyone except Ana).', 'So: “I will <b>accept</b> your apology.”']],
];
addGen('sentence_errors', () => {
  const [s, a, ws, st] = R.pick(RV_USAGE);
  return rvmc('sentence_errors', `<i>Correct usage.</i> Choose the word or expression that correctly completes the sentence.<br><b>${s}</b>`, a, ws,
    steps(...st), { lvl: 2, key: 'rvuse|' + s });
});

// ═══════════════════ ENGLISH: reading comprehension (original passages, thorough answer reasons) ═══════════════════
const RV_PASSAGES = [
  { id: 'rv1', topic: 'reading_en', title: 'Terraces in the Mountains',
    text: `High in the mountains of the Cordillera, farmers carved flights of terraced rice fields into steep slopes many generations ago. Each terrace is held up by a wall of stone or packed earth, and each one catches water before passing it to the terrace below. The water itself comes from the forests that cover the mountaintops: the trees soak up rain like a sponge and release it slowly into streams, which farmers guide into the fields through a network of bamboo pipes and narrow channels.<br><br>Today some terraces are being abandoned. Many young people leave for jobs in the cities, and fewer hands remain to repair the walls after heavy rain. A wall that is not repaired soon gives way, and once one terrace collapses, the mud and water often damage the terraces beneath it. Some communities have responded by inviting tourists to stay with farming families and by selling their heirloom rice to buyers in the cities, so that farming the terraces once again provides a living.`,
    qs: [
      ['Which title best fits the passage?', 'How the Rice Terraces Work and Why They Are at Risk', ['The History of Rice in Asia', 'Tourism in the Philippine Mountains', 'How to Build a Stone Wall'],
        '<b>How to answer a title question:</b> the best title covers the WHOLE passage, not just one detail. Paragraph 1 explains how the terraces work (walls, water from the forest), and paragraph 2 explains the danger (abandonment, collapse) and the response. The correct title covers both.<br><b>Why not the others:</b> “The History of Rice in Asia” is too broad, since the passage never discusses Asia. “Tourism in the Philippine Mountains” is too narrow: tourism appears only in the last sentence. “How to Build a Stone Wall” is not discussed at all; walls are only mentioned.'],
      ['According to the passage, where does the water for the terraces come from?', 'forests on the mountaintops that release rain slowly into streams', ['rivers in the lowlands that are pumped uphill', 'wells dug beside each terrace', 'water trucks sent from the cities'],
        '<b>This is a detail question:</b> find the exact sentence. Paragraph 1 says: <i>“The water itself comes from the forests that cover the mountaintops: the trees soak up rain like a sponge and release it slowly into streams.”</i><br><b>Why not the others:</b> pumping, wells and water trucks are never mentioned. They are invented details that sound possible, the most common trap in detail questions.'],
      ['Based on the passage, what would most likely happen if the mountaintop forests were cut down?', 'The terraces would receive less steady water.', ['The terraces would get more water all year.', 'More young people would return to farming.', 'The walls would no longer need repairs.'],
        '<b>This is an inference question:</b> the answer is not stated directly, but it must follow from what IS stated. The passage says the forests “soak up rain like a sponge and release it slowly into streams” that water the fields. If the forests are gone, that slow, steady supply is gone too.<br><b>Why not the others:</b> “more water all year” is the opposite of what losing a sponge would cause. Young people returning has nothing to do with forests. Walls needing no repairs contradicts the passage, which says walls fail after heavy rain.'],
      ['The word <b>abandoned</b> in the second paragraph most nearly means', 'left behind and no longer cared for', ['sold to tourists', 'repaired and improved', 'flooded by heavy rain'],
        '<b>Use the context:</b> the next sentences explain why: young people leave for the cities and “fewer hands remain to repair the walls”. Fields that nobody stays to tend are <b>left behind</b>.<br><b>Why not the others:</b> “repaired and improved” is the opposite. “Sold to tourists” is not stated; tourists only visit. Flooding is a RESULT of not repairing the walls, not the meaning of “abandoned”.'],
      ['How have some communities responded to the problem described in the passage?', 'by making terrace farming a source of income again through tourism and rice sales', ['by moving all the terraces closer to the cities', 'by replacing the stone walls with concrete', 'by asking the young people to stop going to school'],
        '<b>Detail question:</b> the last sentence says communities invite tourists to stay with farming families and sell heirloom rice to city buyers, <i>“so that farming the terraces once again provides a living.”</i><br><b>Why not the others:</b> moving terraces is impossible and never mentioned, and so is concrete. Stopping school is never mentioned; only leaving for jobs is.'],
    ] },
  { id: 'rv2', topic: 'reading_en', title: 'The Dance of the Honeybee',
    text: `When a honeybee discovers a rich patch of flowers, she does not keep the news to herself. Back at the hive, she performs a “waggle dance” on the honeycomb: she runs forward in a straight line while shaking her body, circles back, and repeats the run again and again. The other bees crowd around her and feel her movements in the dark hive.<br><br>The dance works like a map. The direction of the straight run, compared with straight up on the comb, shows the direction of the flowers compared with the position of the sun. The length of the run tells how far away the flowers are: the longer she waggles, the longer the flight. Scientists who decoded the dance were amazed that an insect with a brain smaller than a grain of rice could share such precise directions. Their discovery changed how people think about communication in animals.`,
    qs: [
      ['The passage is mainly about', 'how honeybees share the location of food with other bees', ['why bees are attracted to flowers', 'how scientists study the brains of insects', 'how honey is made inside the hive'],
        '<b>Main idea:</b> both paragraphs describe the waggle dance and what it tells other bees: the direction and distance of flowers. That is the passage’s central point.<br><b>Why not the others:</b> why bees like flowers is never explained. Scientists are mentioned only at the end, and not their study of brains. Honey-making is never described.'],
      ['According to the passage, how does a dancing bee show that the flowers are FAR away?', 'She makes the straight waggle run last longer.', ['She dances faster in circles.', 'She points her run straight down.', 'She dances outside the hive.'],
        '<b>Detail:</b> <i>“The length of the run tells how far away the flowers are: the longer she waggles, the longer the flight.”</i><br><b>Why not the others:</b> speed is not mentioned. The DIRECTION of the run shows direction, not distance. The dance happens inside the dark hive, on the comb.'],
      ['Which statement is LEAST supported by the passage?', 'Bees can only find flowers that are close to the hive.', ['The dance happens in the dark.', 'Other bees learn the dance by feeling it.', 'The sun is used as a reference point.'],
        '<b>How to answer “LEAST supported”:</b> three choices are backed by the passage; find the one that is not. The passage says “the longer she waggles, the longer the flight”, so bees share locations at different distances, including far ones. The statement that they find only close flowers is not supported.<br><b>Why the others are supported:</b> “in the dark hive” and the bees “feel her movements” are both stated, and the direction is compared “with the position of the sun”.'],
      ['Why does the author mention that a bee’s brain is “smaller than a grain of rice”?', 'to stress how surprising the bee’s precise communication is', ['to show that bees are not intelligent', 'to compare bees with rice plants', 'to explain how the dance is performed'],
        '<b>Author’s purpose:</b> the sentence says scientists “were amazed that an insect with a brain smaller than a grain of rice could share such precise directions.” The tiny brain is mentioned to make the achievement more <b>surprising</b>.<br><b>Why not the others:</b> the author praises the bee, not calls it unintelligent. Rice is only a size comparison, not a topic. The tiny brain does not explain HOW the dance is done.'],
    ] },
  { id: 'rv3', topic: 'reading_en', title: 'Why Schools Have Discipline Policies',
    text: `A school’s discipline policy is often thought of only as a list of punishments, but it is designed to do more than punish. When a student breaks a serious rule, the response is meant to serve three further purposes. First, it protects the other students, so that everyone can learn in a safe classroom. Second, it discourages others from making the same mistake, because students see that rules are actually enforced. Third, it gives the student who broke the rule a chance to understand the harm done and to repair it, for example by apologizing or by helping to fix what was damaged.<br><br>For these reasons, many schools now pair consequences with conversations. A student who damages a classmate’s project may be asked not only to serve a detention but also to help rebuild the project. Teachers report that students who repair the harm they caused are less likely to repeat the same behavior.`,
    qs: [
      ['According to the passage, how many purposes does a discipline policy serve BEYOND punishment?', 'three', ['one', 'two', 'four'],
        '<b>Detail question, so count carefully:</b> the passage says the response is meant <i>“to serve three further purposes”</i> and then lists them with <b>First</b> (protect other students), <b>Second</b> (discourage others) and <b>Third</b> (help the student repair the harm). Punishment itself is NOT counted, because the question says “beyond punishment”.<br><b>Why not the others:</b> “four” comes from wrongly adding punishment to the three. “One” and “two” stop counting too early.'],
      ['Which is the best example of the THIRD purpose described in the passage?', 'A student who broke a window helps pay for and install a new one.', ['A student is sent home so classmates feel safe.', 'Other students see a classmate get detention and decide to follow the rules.', 'The principal posts the school rules on the bulletin board.'],
        '<b>Match the example to the purpose:</b> the third purpose gives the student <i>“a chance to understand the harm done and to repair it.”</i> Helping replace the window repairs the harm.<br><b>Why not the others:</b> sending a student home so others feel safe matches the FIRST purpose (protection). Others deciding to follow rules matches the SECOND purpose (discouraging others). Posting rules is not one of the three purposes.'],
      ['What can be inferred about the teachers’ view of “consequences with conversations”?', 'They believe it helps reduce repeated misbehavior.', ['They think it is a waste of class time.', 'They prefer longer detentions instead.', 'They believe students should never be punished.'],
        '<b>Inference:</b> the last sentence reports that students who repair the harm are <i>“less likely to repeat the same behavior.”</i> So the teachers see the approach as working.<br><b>Why not the others:</b> “a waste of time” and “prefer longer detentions” contradict that positive report. “Never be punished” is too extreme: the example still includes a detention.'],
    ] },
];
PASSAGES.push(...RV_PASSAGES);

// ═══════════════════ APTITUDE: harder number series ═══════════════════
// Show a series with the change written between each pair of neighbours.
function rvSer(seq, ops, blankAt = -1) {
  const t = v => typeof v === 'number' ? neg(v) : v;
  return '<div class="rv-ser">' + seq.map((v, i) => `<span class="rv-n${i === blankAt ? ' rv-q' : ''}">${i === blankAt ? '?' : t(v)}</span>` + (i < seq.length - 1 && ops[i] != null ? `<span class="rv-op">${ops[i]}</span>` : '')).join('') + '</div>';
}
const rvSigned = d => (d >= 0 ? '+' : '−') + Math.abs(d);
const ROMAN_RV = n => { let s = '', v = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; for (const [a, r] of v) while (n >= a) { s += r; n -= a; } return s; };
function rvNumSeries(seq, next, rulesteps, traps, key, lvl, opts = {}) {
  const shown = opts.shown || seq, wrongs = [];
  for (const [v, why] of traps) if (v !== next && isFinite(v) && v > 0) wrongs.push([String(v), why]);
  for (const v of numWrongs(next, { positive: true })) wrongs.push([String(v), 'It is close to the answer, but no single rule that fits every term produces this number.']);
  const q = opts.q || `What number comes next? <b>${shown.map(x => typeof x === 'number' ? neg(x) : x).join(', ')}, ___</b>`;
  return rvmc('number_series', q, String(next), wrongs.slice(0, 3).concat(wrongs.slice(3)), steps(...rulesteps), { lvl, key, n: 3, sortNum: true, html: true, ordered: true });
}
const RV_NS = [
  // growing multiplier: ×2, ×3, ×4 … or ×2, ×4, ×6 …
  () => { const a = R.pick([1, 2, 3]), m0 = R.pick([2, 3]), st = R.pick([1, 2]); const ms = [0, 1, 2, 3].map(i => m0 + i * st); const seq = [a]; ms.forEach(m => seq.push(seq[seq.length - 1] * m)); const nm = m0 + 4 * st, next = seq[4] * nm; if (next > 20000) return null;
    const d = seq[4] - seq[3];
    return rvNumSeries(seq, next, [`Try subtracting neighbours first: the differences (${seq.slice(1).map((x, i) => x - seq[i]).join(', ')}) grow fast and show no simple pattern. When numbers grow this quickly, try <b>dividing</b> each term by the one before it:` + rvSer(seq, ms.map(m => '×' + m)),
      `The multipliers are ${ms.join(', ')}: they go up by ${st} each time.`, `Check every step: ${ms.map((m, i) => `${seq[i]} × ${m} = ${seq[i + 1]} ✓`).join('; ')}.`, `The next multiplier is ${nm}, so the next term is ${seq[4]} × ${nm} = <b>${next}</b>.`],
      [[seq[4] + d, `This assumes the last difference (+${d}) repeats, but the differences are not constant; the MULTIPLIER changes by ${st} each time.`], [seq[4] * ms[3], `This repeats the last multiplier (×${ms[3]}), but the multiplier increases by ${st} each step, so the next one is ×${nm}.`]], 'rvns1|' + seq, 3); },
  // n(n+1) or products of consecutive numbers
  () => { const s = R.int(1, 4), odd = Math.random() < 0.4; const f = n => odd ? (2 * n - 1) * (2 * n) : n * (n + 1); const seq = [0, 1, 2, 3, 4].map(i => f(s + i)), next = f(s + 5); const d = seq.slice(1).map((x, i) => x - seq[i]); const dd = d[1] - d[0];
    const fac = [0, 1, 2, 3, 4].map(i => odd ? `${2 * (s + i) - 1}×${2 * (s + i)}` : `${s + i}×${s + i + 1}`);
    return rvNumSeries(seq, next, [`Find the differences between neighbours:` + rvSer(seq, d.map(rvSigned)), `The differences (${d.join(', ')}) are not equal, but they go up by the same amount each time (+${dd}). That means the NEXT difference is ${d[3]} + ${dd} = ${d[3] + dd}.`, `So the next term is ${seq[4]} + ${d[3] + dd} = <b>${next}</b>.`, `Double-check with a second view: each term is a product of two consecutive numbers: ${fac.join(', ')}. The next is ${odd ? `${2 * (s + 5) - 1}×${2 * (s + 5)}` : `${s + 5}×${s + 6}`} = ${next} ✓`],
      [[seq[4] + d[3], `This repeats the last difference (+${d[3]}), but the differences keep growing by ${dd}.`], [seq[4] + d[3] + dd / 2, 'This adds only part of the growth in the differences.']], 'rvns2|' + seq, 2); },
  // ×2 then ±1 alternating (6, 13, 25, 51, 101 …)
  () => { const a = R.int(3, 9), first = R.pick([1, -1]); const seq = [a]; for (let i = 0; i < 4; i++) seq.push(seq[i] * 2 + (i % 2 === 0 ? first : -first)); const next = seq[4] * 2 + first;
    const ops = [0, 1, 2, 3].map(i => '×2' + (i % 2 === 0 ? rvSigned(first) : rvSigned(-first)));
    return rvNumSeries(seq, next, [`Each term is roughly DOUBLE the one before, which is a hint to try “×2, then adjust”.`, `Compare each term with double the previous one: ${[0, 1, 2, 3].map(i => `${seq[i]}×2 = ${seq[i] * 2}, and the next term is ${seq[i + 1]} (${rvSigned(seq[i + 1] - seq[i] * 2)})`).join('; ')}.` + rvSer(seq, ops),
      `The rule is ×2, then alternately ${rvSigned(first)} and ${rvSigned(-first)}. The last step was ${rvSigned(-first)}, so the next step is ${rvSigned(first)}.`, `Next term: ${seq[4]} × 2 ${first > 0 ? '+' : '−'} 1 = <b>${next}</b>.`],
      [[seq[4] * 2 - first, 'This uses the same adjustment as the LAST step, but the adjustments alternate.'], [seq[4] * 2, 'This doubles without the ±1 adjustment.']], 'rvns3|' + seq, 3); },
  // ×2 then subtract odd numbers 1, 3, 5, 7 … (7, 13, 23, 41, 75 …)
  () => { const a = R.int(5, 9); const seq = [a]; for (let i = 0; i < 4; i++) seq.push(seq[i] * 2 - (2 * i + 1)); const next = seq[4] * 2 - 9;
    return rvNumSeries(seq, next, [`The terms almost double each time. Compare each term with twice the previous term:` + rvSer(seq, [1, 3, 5, 7].map(k => '×2−' + k)),
      `${[0, 1, 2, 3].map(i => `${seq[i]}×2 = ${seq[i] * 2}, minus ${2 * i + 1} = ${seq[i + 1]}`).join('; ')}.`, `The numbers subtracted are the odd numbers 1, 3, 5, 7, so the next one is 9.`, `Next term: ${seq[4]} × 2 − 9 = ${seq[4] * 2} − 9 = <b>${next}</b>.`],
      [[seq[4] * 2 - 7, 'This subtracts 7 again, but the number subtracted grows: 1, 3, 5, 7, then 9.'], [seq[4] * 2 - 1, 'This always subtracts 1; the subtracted numbers increase.']], 'rvns4|' + seq, 3); },
  // differences form an arithmetic sequence with step k (11, 14, 24, 41, 65 …)
  () => { const a = R.int(5, 25), d0 = R.int(2, 5), k = R.int(3, 8); const d = [0, 1, 2, 3].map(i => d0 + i * k); const seq = [a]; d.forEach(x => seq.push(seq[seq.length - 1] + x)); const nd = d0 + 4 * k, next = seq[4] + nd;
    return rvNumSeries(seq, next, [`Find the first differences (how much is added each time):` + rvSer(seq, d.map(rvSigned)), `The differences are ${d.join(', ')}. They are not equal, so look at how THEY change: ${d.slice(1).map((x, i) => rvSigned(x - d[i])).join(', ')}. The differences grow by ${k} each time.`, `The next difference is ${d[3]} + ${k} = ${nd}.`, `Next term: ${seq[4]} + ${nd} = <b>${next}</b>.`],
      [[seq[4] + d[3], `This repeats the last difference (${d[3]}), but the differences increase by ${k} each step.`], [seq[4] + nd + k, 'This adds one step too many to the difference.']], 'rvns5|' + seq, 2); },
  // differences are squares of an arithmetic sequence (23, 27, 43, 79, 143 …)
  () => { const a = R.int(10, 30), b0 = R.pick([1, 2]), bs = R.pick([1, 2]); const roots = [0, 1, 2, 3].map(i => b0 + i * bs); const d = roots.map(r => r * r); const seq = [a]; d.forEach(x => seq.push(seq[seq.length - 1] + x)); const nr = b0 + 4 * bs, next = seq[4] + nr * nr;
    return rvNumSeries(seq, next, [`Find the differences between neighbours:` + rvSer(seq, d.map(rvSigned)), `The differences are ${d.join(', ')}. Do you recognize them? They are perfect squares: ${roots.map(r => r + '²').join(', ')}.`, `The numbers being squared go up by ${bs} (${roots.join(', ')}), so the next one is ${nr}, and the next difference is ${nr}² = ${nr * nr}.`, `Next term: ${seq[4]} + ${nr * nr} = <b>${next}</b>.`],
      [[seq[4] + d[3] + (d[3] - d[2]), `This assumes the differences grow by a fixed amount (${d[3] - d[2]}). Squares do not grow that way; the next difference is ${nr}² = ${nr * nr}.`], [seq[4] + d[3], 'This repeats the last difference.']], 'rvns6|' + seq, 3); },
  // dividing by 6, 5, 4, 3 … (3600, 600, 120, 30 …)
  () => { const end = R.pick([2, 3, 4, 5, 6, 10]), k = R.pick([2, 3]); const divs = [k + 4, k + 3, k + 2, k + 1]; const tail = [end * k]; for (let i = 3; i >= 0; i--) tail.unshift(tail[0] * divs[i]); const seq = tail.slice(0, 5); const next = seq[4] / k;
    return rvNumSeries(seq, next, [`The numbers get much smaller, so try <b>dividing</b> each term by the next one:` + rvSer(seq, divs.map(x => '÷' + x)), `${divs.map((x, i) => `${seq[i]} ÷ ${x} = ${seq[i + 1]}`).join('; ')}.`, `The divisors go down by 1 each time (${divs.join(', ')}), so the next divisor is ${k}.`, `Next term: ${seq[4]} ÷ ${k} = <b>${next}</b>.`],
      [[seq[4] / (k + 1), `This divides by ${k + 1} again, but the divisor decreases by 1 every step.`], [seq[4] - (seq[3] - seq[4]), 'This assumes a constant difference, but the series is made by division.']], 'rvns7|' + seq, 3); },
  // two interleaved series (fill a blank in the middle)
  () => { const a = R.int(3, 15), da = R.int(2, 5), b = R.int(35, 60), db = R.int(1, 4); const seq = []; for (let i = 0; i < 7; i++) seq.push(i % 2 === 0 ? a + (i / 2) * da : b - ((i - 1) / 2) * db); const pos = R.pick([2, 3, 4]); const ans = seq[pos];
    const shown = seq.map((v, i) => i === pos ? '__' : v), oddT = seq.filter((_, i) => i % 2 === 0), evT = seq.filter((_, i) => i % 2 === 1);
    return rvNumSeries(seq, ans, [`The numbers jump up and down (${shown.join(', ')}), a sign that TWO series are mixed together. Split them by position:`,
      `1st, 3rd, 5th, 7th terms: ${oddT.map((v, i) => 2 * i === pos ? '?' : v).join(', ')}. This series goes up by ${da} each time.`, `2nd, 4th, 6th terms: ${evT.map((v, i) => 2 * i + 1 === pos ? '?' : v).join(', ')}. This series goes down by ${db} each time.`,
      `The blank is the ${pos + 1}${['st', 'nd', 'rd', 'th', 'th'][Math.min(pos, 4)]} term, which belongs to the ${pos % 2 === 0 ? 'first (increasing)' : 'second (decreasing)'} series, so it is <b>${ans}</b>.`],
      [[pos % 2 === 0 ? ans - da : ans + db, 'This takes the term BEFORE the blank in the same series instead of continuing it.'], [pos % 2 === 0 ? b - (pos / 2) * db : a + ((pos - 1) / 2) * da, 'This continues the OTHER series. Check which positions belong to which series.']], 'rvns8|' + seq + pos, 3,
      { q: `What number should fill the blank? <b>${shown.join(', ')}</b>` }); },
  // concatenated pairs of numbers (13, 35, 57, 79 …)
  () => { const s = R.pick([1, 2]), st = R.pick([2, 2, 3]); const pr = i => [s + i * st, s + (i + 1) * st]; const seq = [0, 1, 2, 3, 4].map(i => Number(pr(i).join(''))); const nx = pr(5), next = Number(nx.join(''));
    return rvNumSeries(seq, next, [`The terms don’t follow an add-or-multiply rule (the differences ${seq.slice(1).map((x, i) => x - seq[i]).join(', ')} make no pattern). When that happens, look at the <b>digits</b> themselves.`,
      `Split each term into two numbers: ${[0, 1, 2, 3, 4].map(i => pr(i).join('|')).join(', ')}.`, `Each term is one number written next to the following one, and the numbers go up by ${st}: ${s}, ${s + st}, ${s + 2 * st}, …`, `The next pair is ${nx[0]} and ${nx[1]}, written together: <b>${next}</b>.`],
      [[seq[4] + (seq[4] - seq[3]), 'This assumes a constant difference; the pattern is in the digits, not in the differences.'], [Number(String(nx[1]) + String(nx[1] + st)), 'This skips a pair; the next pair starts with the second half of the last term.']], 'rvns9|' + seq, 3); },
  // Roman numeral series with a blank
  () => { const a = R.int(2, 9), d = R.pick([3, 4, 5, -3, -4]); let seq = [0, 1, 2, 3, 4, 5].map(i => a + i * d); if (d < 0) seq = seq.map(x => x - 5 * d + 1); if (seq.some(x => x <= 0)) return null; const pos = R.int(2, 4); const ans = seq[pos];
    const rom = seq.map(ROMAN_RV), shown = rom.map((r, i) => i === pos ? '__' : r);
    const wrongs = [[ROMAN_RV(ans + 1), 'one more than the pattern gives'], [ROMAN_RV(ans - 1), 'one less than the pattern gives'], [ROMAN_RV(ans + d), 'this is the term AFTER the blank, not the blank itself']].map(([r, w]) => [r, `${r} = ${fromRomanRV(r)}: ${w}.`]);
    return rvmc('number_series', `What should fill the blank? <b>${shown.join(', ')}</b>`, ROMAN_RV(ans), wrongs,
      steps(`Change each Roman numeral to an ordinary number (I = 1, V = 5, X = 10, L = 50; a smaller symbol BEFORE a larger one is subtracted: IV = 4, IX = 9): ${rom.map((r, i) => i === pos ? '?' : `${r} = ${seq[i]}`).join(', ')}.`,
        `Now it is an ordinary series. It ${d > 0 ? 'goes up' : 'goes down'} by ${Math.abs(d)} each time.`, `The blank is ${seq[pos - 1]} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${ans}. Check it against the next term: ${ans} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${seq[pos + 1]} ✓`, `Write ${ans} back in Roman numerals: <b>${ROMAN_RV(ans)}</b>.`), { lvl: 2, key: 'rvnsr|' + seq + pos }); },
];
function fromRomanRV(s) { const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }; let t = 0; for (let i = 0; i < s.length; i++) { const a = v[s[i]], b = v[s[i + 1]] || 0; t += a < b ? -a : a; } return t; }
const rvTry = fns => () => { for (let i = 0; i < 12; i++) { const q = R.pick(fns)(); if (q) return q; } return null; };
addGen('number_series', rvTry(RV_NS), rvTry(RV_NS), rvTry(RV_NS));

// ═══════════════════ APTITUDE: letter groups and number–letter series ═══════════════════
const rvA = i => String.fromCharCode(65 + ((i % 26) + 26) % 26), rvP = i => ((i % 26) + 26) % 26 + 1;
const rvAbc = () => '<div class="rv-abc">' + Array.from({ length: 26 }, (_, i) => `<span><b>${rvA(i)}</b>${i + 1}</span>`).join('') + '</div>';
function rvLetterQ(shownSeq, ans, wrongs, st, key, lvl, ask) {
  return rvmc('letter_series', `${ask || 'What comes next?'} <b>${shownSeq.join(', ')}</b>`, ans, wrongs,
    steps(`Write the alphabet position of each letter. Numbers are much easier to compare than letters:` + rvAbc(), ...st), { lvl, key, html: true });
}
const RV_LS = [
  // groups like SCD, TEF, UGH → VIJ
  () => { const s = R.int(0, 15), p = R.int(0, 12); const g = i => rvA(s + i) + rvA(p + 2 * i) + rvA(p + 2 * i + 1); const seq = [0, 1, 2, 3].map(g), ans = g(4);
    return rvLetterQ([...seq, '___'], ans, [[rvA(s + 4) + rvA(p + 7) + rvA(p + 8), 'The first letter is right, but the pair moves only 2 letters each group, not 3.'], [rvA(s + 5) + rvA(p + 8) + rvA(p + 9), 'This skips a group: it is the group AFTER the answer.'], [rvA(s + 4) + rvA(p + 9) + rvA(p + 8), 'The pair is reversed; in every group the second and third letters are in alphabetical order.']],
      [`Treat each group as three separate positions. 1st letters: ${seq.map(x => `${x[0]}=${rvP(x.charCodeAt(0) - 65)}`).join(', ')}. They go up by 1.`, `2nd and 3rd letters: ${seq.map(x => x.slice(1)).join(', ')}. Each is a pair of neighbouring letters, and each new pair starts 2 letters later (${seq.map(x => rvP(x.charCodeAt(1) - 65)).join(', ')}).`,
        `So the next group starts with ${rvA(s + 4)} (one after ${rvA(s + 3)}), followed by the next pair ${rvA(p + 8)}${rvA(p + 9)}: <b>${ans}</b>.`], 'rvls1|' + seq, 2); },
  // reversed blocks: DCBA HGFE LKJI → PONM
  () => { const n = R.pick([3, 4]), s = R.int(0, 26 - 5 * n), gap = 0; const blk = i => Array.from({ length: n }, (_, k) => rvA(s + i * (n + gap) + n - 1 - k)).join(''); const seq = [0, 1, 2].map(blk), ans = blk(3);
    const fwd = Array.from({ length: n }, (_, k) => rvA(s + 3 * n + k)).join('');
    return rvLetterQ([...seq, '___'], ans, [[fwd, 'These are the right letters, but in forward order. Every group is written backwards.'], [blk(4), 'This skips one group.'], [Array.from({ length: n }, (_, k) => rvA(s + 4 * n - 2 - k)).join(''), 'This block starts one letter too early, so it overlaps the previous block. The blocks follow each other with no overlap.']],
      [`Look inside each group: ${seq.join(', ')}. Each group is ${n} neighbouring letters written <b>backwards</b> (for example ${seq[0]} is ${[...seq[0]].reverse().join('')} reversed).`, `The groups follow each other with no letters skipped: ${seq.map(x => [...x].reverse().join('')).join(' → ')}.`,
        `The next ${n} letters are ${fwd}. Written backwards: <b>${ans}</b>.`], 'rvls2|' + seq, 2); },
  // number–letter: 3C 5E 8H 12L → 17Q
  () => { const s = R.int(1, 4), g0 = R.int(1, 2); const pos = [s]; for (let i = 0; i < 3; i++) pos.push(pos[i] + g0 + i); const nx = pos[3] + g0 + 3; if (nx > 26) return null; const t = p => p + rvA(p - 1); const seq = pos.map(t), ans = t(nx);
    return rvLetterQ([...seq, '___'], ans, [[nx + rvA(nx), 'The number is right, but the letter is one too far: the letter must be the letter in that position.'], [t(pos[3] + g0 + 2), 'This uses the previous jump again; the jumps grow by 1 each time.'], [(nx + 1) + rvA(nx - 1), 'The letter is right, but the number no longer matches its position.']],
      [`Notice that the number in each term is the <b>position</b> of its letter: ${seq.map(x => `${x} (${x.replace(/\d+/, '')} is letter #${parseInt(x)})`).join(', ')}.`, `So we only need the pattern of the numbers: ${pos.join(', ')}. The jumps are ${pos.slice(1).map((x, i) => '+' + (x - pos[i])).join(', ')}, growing by 1 each time.`,
        `Next jump: +${g0 + 3}, so the number is ${pos[3]} + ${g0 + 3} = ${nx}. Letter #${nx} is ${rvA(nx - 1)}: <b>${ans}</b>.`], 'rvls3|' + seq, 3); },
  // mirror triplets: BCB, DED, FGF → HIH
  () => { const s = R.int(0, 12), st = 2; const g = i => rvA(s + st * i) + rvA(s + st * i + 1) + rvA(s + st * i); const seq = [0, 1, 2, 3].map(g), ans = g(4);
    return rvLetterQ([...seq, '___'], ans, [[rvA(s + 8) + rvA(s + 8) + rvA(s + 9), 'The group must have the same letter at both ends with the next letter in the middle.'], [g(5), 'This skips one group.'], [rvA(s + 7) + rvA(s + 8) + rvA(s + 7), 'This starts one letter too early; each group starts 2 letters after the previous start.']],
      [`Look inside one group: ${seq[0]}. The first and last letters are the same, and the middle letter is the next letter of the alphabet.`, `Now compare the groups’ first letters: ${seq.map(x => `${x[0]}=${rvP(x.charCodeAt(0) - 65)}`).join(', ')}. Each group starts 2 letters later.`,
        `The next group starts with ${rvA(s + 8)}, has ${rvA(s + 9)} in the middle and ${rvA(s + 8)} at the end: <b>${ans}</b>.`], 'rvls4|' + seq, 1); },
  // descending triplets: QPO, NML, KJI → HGF
  () => { const top = R.int(14, 25); const g = i => [0, 1, 2].map(k => rvA(top - 3 * i - k)).join(''); const seq = [0, 1, 2, 3].map(g), ans = g(4); if (top - 14 < 0) return null;
    return rvLetterQ([...seq, '___'], ans, [[[...ans].reverse().join(''), 'Right letters, wrong order: each group runs backwards.'], [g(5), 'This skips one group.'], [[0, 1, 2].map(k => rvA(top - 12 - k + 1)).join(''), 'This overlaps the last group by one letter; the groups follow each other with no overlap.']],
      [`Each group is three neighbouring letters going <b>backwards</b>: ${seq[0]} = ${[...seq[0]].map(c => rvP(c.charCodeAt(0) - 65)).join(', ')}.`, `The groups continue straight on from each other: ${seq.join(' → ')} (the alphabet backwards, three letters at a time).`, `After ${seq[3]} come the next three letters going backwards: <b>${ans}</b>.`], 'rvls5|' + seq, 1); },
  // letter–number–letter with growing multipliers: A2Z, B6Y, C24X → D120W
  () => { const s = R.int(0, 6), n0 = R.pick([1, 2]); const nums = [n0 * 2]; for (let i = 0; i < 3; i++) nums.push(nums[i] * (i + 3)); const t = i => rvA(s + i) + nums[i] + rvA(25 - s - i); const seq = [0, 1, 2].map(t), ans = t(3);
    return rvLetterQ([...seq, '___'], ans, [[rvA(s + 3) + nums[3] + rvA(25 - s - 2), 'The number is right, but the last letter must keep going backwards.'], [rvA(s + 3) + (nums[2] * 3) + rvA(25 - s - 3), `This multiplies by 3 again; the multipliers grow: ×3, ×4, ×5.`], [rvA(s + 3) + (nums[2] + nums[2] - nums[1]) + rvA(25 - s - 3), 'This adds a constant difference; the numbers are made by multiplying.']],
      [`Split each term into three parts and follow each part separately.`, `First letters: ${seq.map(x => x[0]).join(', ')}, going forward one letter at a time, so next is ${rvA(s + 3)}.`, `Last letters: ${seq.map(x => x[x.length - 1]).join(', ')}, going BACKWARD from the end of the alphabet, so next is ${rvA(25 - s - 3)}.`,
        `Numbers: ${nums.slice(0, 3).join(', ')}. ${nums[0]} × 3 = ${nums[1]}, ${nums[1]} × 4 = ${nums[2]}, so the multiplier grows by 1. Next: ${nums[2]} × 5 = ${nums[3]}.`, `Put the parts together: <b>${ans}</b>.`], 'rvls6|' + seq, 3); },
];
addGen('letter_series', rvTry(RV_LS), rvTry(RV_LS), rvTry(RV_LS));

// ═══════════════════ APTITUDE: five-choice odd one out (knowledge and word patterns) ═══════════════════
// [five words, index of the odd one, label for each word, what the four share, trap note]
const RV_ODD = [
  [['Mabini', 'Bonifacio', 'Aguinaldo', 'Jacinto', 'Florante'], 4, ['a real Filipino revolutionary leader', 'a real Filipino revolutionary leader', 'a real Filipino revolutionary leader', 'a real Filipino revolutionary leader', 'a fictional character in Balagtas’s poem “Florante at Laura”'], 'real people who took part in the Philippine Revolution', 'All five are names, so “they are all names” does not separate them. Ask what KIND of name each is.'],
  [['Cebu City', 'Davao City', 'Iloilo City', 'Zamboanga City', 'Visayas'], 4, ['a city', 'a city', 'a city', 'a city', 'a whole island group, not a city'], 'cities', 'Visayas is a place in the Philippines like the others, but it is a much larger kind of place.'],
  [['Japan', 'South Korea', 'China', 'Brazil', 'Mongolia'], 3, ['in East Asia', 'in East Asia', 'in East Asia', 'in South America', 'in East Asia'], 'countries in East Asia', 'All five are countries, so look at WHERE they are.'],
  [['Mercury', 'Venus', 'Mars', 'Earth', 'Moon'], 4, ['a planet', 'a planet', 'a planet', 'a planet', 'a natural satellite that orbits Earth, not the Sun'], 'planets that orbit the Sun', 'All are objects in space. The Moon orbits a planet, not the Sun.'],
  [['whale', 'dolphin', 'shark', 'seal', 'dugong'], 2, ['a mammal (breathes air, feeds milk to its young)', 'a mammal', 'a fish (breathes with gills)', 'a mammal', 'a mammal'], 'sea mammals', 'All five live in the sea, so “lives in water” is not the grouping. Four are mammals; the shark is a fish.'],
  [['spider', 'ant', 'bee', 'beetle', 'butterfly'], 0, ['an arachnid with 8 legs', 'an insect with 6 legs', 'an insect with 6 legs', 'an insect with 6 legs', 'an insect with 6 legs'], 'insects (6 legs, 3 body parts)', 'A spider is often called an insect in everyday speech, but scientifically it is an arachnid.'],
  [['copper', 'iron', 'gold', 'bronze', 'silver'], 3, ['a pure element', 'a pure element', 'a pure element', 'an alloy (a mixture of copper and tin)', 'a pure element'], 'chemical elements', 'All five are metals. The difference is that bronze is a mixture (alloy), not an element.'],
  [['oxygen', 'nitrogen', 'helium', 'water', 'hydrogen'], 3, ['an element', 'an element', 'an element', 'a compound (H₂O)', 'an element'], 'elements', 'Water contains hydrogen and oxygen, but it is a compound made of two elements.'],
  [['triangle', 'square', 'cube', 'pentagon', 'hexagon'], 2, ['a flat (2-D) shape', 'a flat shape', 'a solid (3-D) shape', 'a flat shape', 'a flat shape'], 'flat (two-dimensional) shapes', 'A cube has square faces, but the cube itself is a solid.'],
  [['ROAD', 'TOAD', 'LOAD', 'BROAD', 'GOAD'], 3, ['rhymes with “code”', 'rhymes with “code”', 'rhymes with “code”', 'pronounced “brawd”; does NOT rhyme', 'rhymes with “code”'], 'words that rhyme (-oad pronounced “ode”)', 'All five are spelled with -OAD. Spelling alone does not decide it; say them aloud.'],
  [['LISTEN', 'SILENT', 'ENLIST', 'TINSEL', 'LESSON'], 4, ['L-I-S-T-E-N', 'same letters as LISTEN rearranged', 'same letters as LISTEN rearranged', 'same letters as LISTEN rearranged', 'has two S’s and an O, so it is not made of the letters of LISTEN'], 'anagrams (made of exactly the same six letters)', 'Meaning does not matter here; check the letters one by one.'],
  [['carpenter', 'plumber', 'electrician', 'mason', 'hammer'], 4, ['a worker', 'a worker', 'a worker', 'a worker', 'a tool'], 'jobs (people who work)', 'A hammer is connected to carpentry, but it is a tool, not a person.'],
  [['violin', 'guitar', 'cello', 'harp', 'flute'], 4, ['a string instrument', 'a string instrument', 'a string instrument', 'a string instrument', 'a wind instrument (played by blowing)'], 'string instruments', 'All five are musical instruments; group them by HOW the sound is made.'],
  [['Pacific', 'Atlantic', 'Indian', 'Arctic', 'Mediterranean'], 4, ['an ocean', 'an ocean', 'an ocean', 'an ocean', 'a sea (much smaller, mostly surrounded by land)'], 'oceans', 'All are large bodies of salt water, but only four are oceans.'],
  [['sad', 'gloomy', 'miserable', 'cheerful', 'sorrowful'], 3, ['unhappy', 'unhappy', 'very unhappy', 'happy (the opposite feeling)', 'unhappy'], 'words meaning “unhappy”', 'All five describe feelings, so look at WHICH feeling.'],
  [['27', '36', '45', '58', '63'], 3, ['9 × 3', '9 × 4', '9 × 5', 'not divisible by 9 (5 + 8 = 13)', '9 × 7'], 'multiples of 9 (their digits add up to 9)', 'Quick test for 9: add the digits. If the sum is 9 (or a multiple of 9), the number is a multiple of 9.'],
  [['8', '27', '64', '100', '125'], 3, ['2³', '3³', '4³', '10², a perfect SQUARE but not a cube', '5³'], 'perfect cubes', '64 is both a square and a cube, so do not choose it just because it is also a square.'],
  [['kidney', 'liver', 'lungs', 'skin', 'femur'], 4, ['removes waste (excretory organ)', 'removes waste from the blood', 'remove carbon dioxide', 'removes waste through sweat', 'a bone (support and movement), not an organ that removes waste'], 'organs that help remove wastes from the body', 'All five are body parts; the femur has a different job.'],
];
addGen('odd_one_out', () => {
  const [words, odd, labels, share, trap] = R.pick(RV_ODD);
  const order = R.shuffle([0, 1, 2, 3, 4]), choices = order.map(i => words[i]), ans = order.indexOf(odd);
  const rows = order.map((i, k) => `<li class="${i === odd ? 'rv-bad' : 'rv-ok'}"><b>${RV_L[k]}. ${words[i]}</b>: ${labels[i]}</li>`);
  const q = rvq('odd_one_out', 'Which one does <b>NOT</b> belong with the others?', choices, ans,
    steps('Go through the choices one by one and say what KIND of thing each one is:' + rvList(rows, 'rv-check'), `Four of them have something in common: they are all <b>${share}</b>.`, `<b>${words[odd]}</b> is the only one that is not, so it is the odd one out.`)
    + `<p class="trap">${trap}</p>`, { lvl: 2, key: 'rvodd|' + words.join() });
  return q;
});

// ═══════════════════ APTITUDE: figure analogies (A is to B as C is to ?) ═══════════════════
const RV_SH = ['circle', 'square', 'triangle', 'diamond'];
function rvShape(kind, cx, cy, r, fill, rot = 0) {
  const st = `stroke="currentColor" stroke-width="2.5" fill="${fill}"`;
  if (kind === 'circle') return `<circle cx="${cx}" cy="${cy}" r="${r}" ${st}/>`;
  const n = kind === 'triangle' ? 3 : 4, base = kind === 'square' ? -45 : -90;
  const pts = Array.from({ length: n }, (_, i) => { const a = (base + rot + i * 360 / n) * Math.PI / 180, rr = kind === 'square' ? r * 1.25 : r * 1.15; return (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a) + (kind === 'triangle' ? r * 0.2 * (rot ? -1 : 1) : 0)).toFixed(1); });
  return `<polygon points="${pts.join(' ')}" ${st}/>`;
}
// figure spec: {o: outer shape, i: inner shape, fo: outer filled?, fi: inner filled?, rot: 0|180}
function rvFig(f) {
  const fo = f.fo ? 'currentColor' : 'none', fi = f.fi ? 'currentColor' : (f.fo ? 'var(--bg)' : 'none');
  const iy = f.o === 'triangle' ? (f.rot ? 27.6 : 36.4) : 32;
  return SVG.wrap(rvShape(f.o, 32, 32, 22, fo, f.rot || 0) + (f.i ? rvShape(f.i, 32, iy, f.o === 'triangle' ? 7 : 8, fi, f.rot || 0) : ''));
}
const rvDesc = f => `a ${f.fo ? 'black' : 'white'} ${f.o}${f.rot ? ' turned upside down' : ''}${f.i ? ` with a ${f.fi ? 'black' : 'white'} ${f.i} inside` : ''}`;
const RV_T = {
  swap: { d: 'the inside shape and the outside shape <b>swap places</b> (the small shape becomes the big one and the big one becomes the small one); the colors stay with their positions', f: x => ({ ...x, o: x.i, i: x.o }) },
  invert: { d: 'the <b>colors are reversed</b>: what was black becomes white and what was white becomes black; the shapes stay the same', f: x => ({ ...x, fo: !x.fo, fi: !x.fi }) },
  drop: { d: 'the <b>outer shape disappears</b> and only the inner shape is left, drawn large', f: x => ({ o: x.i, i: null, fo: x.fi, fi: false, rot: x.rot }) },
  flip: { d: 'the whole figure is <b>turned upside down</b> (rotated 180°); shapes and colors stay the same', f: x => ({ ...x, rot: x.rot ? 0 : 180 }) },
};
addGen('analogies', () => {
  const tk = R.pick(Object.keys(RV_T)), T = RV_T[tk];
  const mk = () => { const [o, i] = tk === 'flip' ? ['triangle', R.pick(['circle', 'square', 'diamond'])] : R.sample(RV_SH, 2); const f = { o, i, fo: Math.random() < 0.5, fi: false, rot: 0 }; f.fi = !f.fo && Math.random() < 0.6; return f; };
  let A = mk(), C = mk(), guard = 0;
  while ((JSON.stringify(A) === JSON.stringify(C) || A.o === C.o && A.i === C.i) && guard++ < 20) C = mk();
  // visual signature: rotation only matters when a triangle is drawn (circles, squares and diamonds look the same upside down)
  const B = T.f(A), ans = T.f(C), sig = f => JSON.stringify({ o: f.o, i: f.i || null, fo: !!f.fo, fi: !!f.fi, rot: (f.o === 'triangle' || f.i === 'triangle') ? f.rot || 0 : 0 });
  const wrong = [];
  for (const k of Object.keys(RV_T)) if (k !== tk) { const w = RV_T[k].f(C); if (sig(w) !== sig(ans) && !wrong.some(x => sig(x[0]) === sig(w))) wrong.push([w, `This shows a different change: ${RV_T[k].d.replace(/<\/?b>/g, '')}. The example pair showed ${T.d.replace(/<\/?b>/g, '')}.`]); }
  if (sig(C) !== sig(ans) && !wrong.some(x => sig(x[0]) === sig(C))) wrong.push([C, 'This is the third figure unchanged; the change from the first pair was not applied.']);
  const pick = R.shuffle(wrong).slice(0, 3);
  if (pick.length < 3) return null;
  const row = `<div class="figrow">${[rvFig(A), '<span class="rv-is">is to</span>', rvFig(B), '<span class="rv-is">as</span>', rvFig(C), '<span class="rv-is">is to</span>'].map(x => x.startsWith('<svg') ? `<div class="figcell">${x}</div>` : x).join('')}<div class="figcell q">?</div></div>`;
  return rvmc('analogies', 'Figure analogy: the first figure is related to the second in a certain way. Which figure is related to the third in the SAME way?' + row, rvFig(ans), pick.map(([f, w]) => [rvFig(f), w]),
    steps(`Describe the first figure exactly: ${rvDesc(A)}. Then describe the second: ${rvDesc(B)}.`, `So the change is: ${T.d}.`,
      `Apply exactly the same change to the third figure (${rvDesc(C)}). It becomes <b>${rvDesc(ans)}</b>.`, 'Find that figure among the choices. Check the shape, the size AND the color, because the wrong choices usually get only one of them wrong.'),
    { html: true, lvl: 2, key: 'rvfa|' + tk + sig(A) + sig(C) });
});
