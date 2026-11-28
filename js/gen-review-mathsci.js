// Review-class formats (Mathematics + Science), modelled on the INSAN SASE review compilation:
// arithmetic word problems (discounts, commission, profit, proportion, man-days, averages, ratios, clock, fares),
// number facts (GCF×LCM of three numbers, consecutive integers, parity, powers of i), algebra (binomial terms,
// sum/difference of cubes, inverses), and science (chromosome counts, Punnett squares, ions, oxidation numbers,
// empirical formulas, temperature scales, concept questions). Uses rvmc/rvq/rvList from gen-review-lang.js.
// Explanations: every step in plain words, a check of the answer, and why each wrong choice is wrong.

const rvMixed = (n, d) => { const g = gcd(n, d); n /= g; d /= g; const w = Math.floor(n / d), r = n % d; return w ? (r ? `${w} ${r}/${d}` : `${w}`) : `${r}/${d}`; };
const rvPeso = v => '₱' + Number(Math.round(v * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
const rvSup = n => n === 1 ? '' : String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const rvSub = s => String(s).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const rvGen = 'This number does not come from the correct method; check it against the steps above.';

// ═══════════════════ MATH: discounts, commission, profit ═══════════════════
addGen('percent',
  () => { const d = R.pick([10, 15, 20, 25, 30, 40]), L = R.int(4, 40) * 20, S = L * (100 - d) / 100, k = (100 - d) / 100;
    return rvmc('percent', `A pair of shoes was sold for <b>${rvPeso(S)}</b> after a <b>${d}% discount</b> was taken off the list price. What was the list price?`, rvPeso(L),
      [[rvPeso(S * (1 + d / 100)), `This adds ${d}% of the SALE price back. But the ${d}% was taken from the bigger list price, so adding ${d}% of the smaller sale price does not get you back to the start.`], [rvPeso(S * k), `This takes another ${d}% off, which moves further away from the list price.`], [rvPeso(S + d), `This adds ${d} pesos; a percent is not a number of pesos.`]],
      steps(`A ${d}% discount means the buyer pays the rest: 100% − ${d}% = <b>${100 - d}%</b> of the list price.`,
        `So the sale price is ${100 - d}% of the list price: ${rvPeso(S)} = ${fmt(k)} × (list price).`,
        `To undo “× ${fmt(k)}”, divide: list price = ${rvPeso(S)} ÷ ${fmt(k)} = <b>${rvPeso(L)}</b>.`,
        `Check: ${d}% of ${rvPeso(L)} is ${rvPeso(L * d / 100)}. ${rvPeso(L)} − ${rvPeso(L * d / 100)} = ${rvPeso(S)} ✓`), { lvl: 2, key: 'rvlist|' + d + '|' + L }); },
  () => { const [pct, p, q] = R.pick([['10%', 1, 10], ['12½%', 1, 8], ['16⅔%', 1, 6], ['20%', 1, 5], ['25%', 1, 4]]), m = R.pick([1000, 1200, 1500, 2000, 2400, 3000, 4000, 4800]);
    const sales = q * m, com = p * m, left = sales - com;
    return rvmc('percent', `A company pays its agent a commission of <b>${pct}</b> of the sales. After the commission is paid, the company has <b>${rvPeso(left)}</b> left. What was the total amount of the sales?`, rvPeso(sales),
      [[rvPeso(left + left * p / q), `This takes ${pct} of the amount LEFT and adds it. The commission is ${pct} of the total SALES, which is a bigger amount.`], [rvPeso(com), 'This is only the commission, not the total sales.'], [rvPeso(sales + com), 'This adds the commission on top of the total sales, counting it twice.']],
      steps(`${pct} as a fraction is <b>${p}/${q}</b>. So the agent gets ${p}/${q} of the sales and the company keeps the rest: 1 − ${p}/${q} = <b>${q - p}/${q}</b> of the sales.`,
        `So ${rvPeso(left)} = ${q - p}/${q} × (sales).`, `Divide to undo it: sales = ${rvPeso(left)} ÷ ${q - p}/${q} = ${rvPeso(left)} × ${q}/${q - p} = <b>${rvPeso(sales)}</b>.`,
        `Check: commission = ${p}/${q} × ${rvPeso(sales)} = ${rvPeso(com)}. ${rvPeso(sales)} − ${rvPeso(com)} = ${rvPeso(left)} ✓`)
      + `<p class="trap">Tip: 12½% = 1/8, 16⅔% = 1/6, 33⅓% = 1/3. Using the fraction makes these problems much easier than using decimals.</p>`, { lvl: 3, key: 'rvcom|' + pct + m }); },
  () => { const C = R.int(10, 40) * 100, [p1, p2] = R.sample([10, 15, 20, 25, 30, 40, 50], 2).sort((a, b) => b - a), S1 = C * (100 + p1) / 100, S2 = C * (100 + p2) / 100;
    return rvmc('percent', `A refrigerator was sold for <b>${rvPeso(S1)}</b>, giving a <b>${p1}% profit</b> on the cost. For how much should it be sold to give only a <b>${p2}% profit</b> on the cost?`, rvPeso(S2),
      [[rvPeso(S1 * (100 - (p1 - p2)) / 100), `This takes ${p1 - p2}% off the SELLING price. But profit percents are based on the COST, so you must find the cost first.`], [rvPeso(C), `This is the cost itself (0% profit).`], [rvPeso(C * (100 + p1 + p2) / 100), 'This adds both profit percents together.']],
      steps(`Profit is a percent of the <b>cost</b>. A ${p1}% profit means the selling price is ${100 + p1}% of the cost: ${rvPeso(S1)} = ${fmt((100 + p1) / 100)} × cost.`,
        `Find the cost: ${rvPeso(S1)} ÷ ${fmt((100 + p1) / 100)} = <b>${rvPeso(C)}</b>.`, `For a ${p2}% profit, sell at ${100 + p2}% of the cost: ${fmt((100 + p2) / 100)} × ${rvPeso(C)} = <b>${rvPeso(S2)}</b>.`,
        `Check: ${rvPeso(S2)} − ${rvPeso(C)} = ${rvPeso(S2 - C)}, and ${rvPeso(S2 - C)} ÷ ${rvPeso(C)} = ${p2}% ✓`), { lvl: 3, key: 'rvprofit|' + C + p1 + p2 }); },
  () => { const P = R.int(4, 30) * 100, [d1, d2] = R.sample([10, 15, 20, 25, 30], 2), net = P * (100 - d1) * (100 - d2) / 10000, single = 100 - (100 - d1) * (100 - d2) / 100;
    if (Math.random() < 0.5) return rvmc('percent', `An item listed at <b>${rvPeso(P)}</b> is given successive discounts of <b>${d1}%</b> and <b>${d2}%</b>. What is the final (net) price?`, rvPeso(net),
      [[rvPeso(P * (100 - d1 - d2) / 100), `This adds the discounts (${d1}% + ${d2}% = ${d1 + d2}%) and takes them off once. Successive discounts do not add: the second one is taken from an already-lower price.`], [rvPeso(P * (100 - d1) / 100), 'This applies only the first discount.'], [rvPeso(P * (100 - d1) / 100 - d2), `This subtracts ${d2} pesos instead of ${d2}%.`]],
      steps(`“Successive” means one after the other. Take the first discount: ${100 - d1}% of ${rvPeso(P)} = ${rvPeso(P * (100 - d1) / 100)}.`,
        `Now take the second discount from the NEW price: ${100 - d2}% of ${rvPeso(P * (100 - d1) / 100)} = <b>${rvPeso(net)}</b>.`,
        `Shortcut: multiply by both “remaining” decimals: ${rvPeso(P)} × ${fmt((100 - d1) / 100)} × ${fmt((100 - d2) / 100)} = ${rvPeso(net)}.`), { lvl: 2, key: 'rvsucc|' + P + d1 + d2 });
    return rvmc('percent', `Successive discounts of <b>${d1}%</b> and <b>${d2}%</b> are equal to a single discount of`, fmt(single) + '%',
      [[(d1 + d2) + '%', `This simply adds the two discounts. The second discount is taken from a smaller price, so the total saving is less than ${d1 + d2}%.`], [fmt(Math.abs(d1 - d2)) + '%', 'This subtracts the discounts, which has no meaning here.'], [fmt(d1 * d2 / 100) + '%', 'This multiplies the two percents; it is the small “overlap”, not the total discount.']],
      steps(`Imagine a price of ₱100 (any price works; 100 makes percents easy).`, `After ${d1}% off: ₱${100 - d1}. After ${d2}% off that: ${100 - d2}% of ₱${100 - d1} = ₱${fmt((100 - d1) * (100 - d2) / 100)}.`,
        `Total saved from ₱100: ₱100 − ₱${fmt((100 - d1) * (100 - d2) / 100)} = ₱${fmt(single)}, so the single equivalent discount is <b>${fmt(single)}%</b>.`,
        `Shortcut: d₁ + d₂ − (d₁ × d₂)/100 = ${d1} + ${d2} − ${fmt(d1 * d2 / 100)} = ${fmt(single)}%.`), { lvl: 3, key: 'rvsucc2|' + d1 + d2 }); },
  () => { const p = R.pick([10, 20, 30, 40, 50]), up = Math.random() < 0.5, f = (1 + (up ? p : -p) / 100) ** 2, ch = Math.round(Math.abs(f - 1) * 100), dir = up ? 'increase' : 'decrease', nv = Math.round(f * 100);
    const what = R.pick([['y = x²', 'x', 'y'], ['the area of a square', 'the length of each side', 'the area']]);
    return rvmc('percent', `${what[0] === 'y = x²' ? 'Given <b>y = x²</b>. If x' : `If ${what[1]} of a square`} is <b>${up ? 'increased' : 'decreased'} by ${p}%</b>, what is the corresponding percentage change in ${what[2]}?`, `${ch}% ${dir}`,
      [[`${2 * p}% ${dir}`, `This doubles the percent because of the square. But squaring works on the multiplier (${fmt(1 + (up ? p : -p) / 100)}), not on the percent.`], [`${p}% ${dir}`, `This assumes ${what[2]} changes by the same percent as ${what[0] === 'y = x²' ? 'x' : 'the side'}; squaring makes the change bigger.`], [nv !== ch ? `${nv}% ${dir}` : `${p * p / 100}% ${dir}`, nv !== ch ? `${nv}% is what ${what[2]} BECOMES (${nv}% of the original), not how much it changed.` : 'This squares the percent instead of the multiplier.']],
      steps(`A ${p}% ${dir} means the new value is ${up ? 100 + p : 100 - p}% of the old one, so it is multiplied by <b>${fmt(1 + (up ? p : -p) / 100)}</b>.`,
        `${what[2] === 'y' ? 'y = x²' : 'Area = side²'}, so ${what[2]} is multiplied by ${fmt(1 + (up ? p : -p) / 100)}² = <b>${fmt(f)}</b>.`,
        `Try it with numbers: if ${what[0] === 'y = x²' ? 'x' : 'the side'} = 10, then ${what[2]} = 100. After the change, ${what[0] === 'y = x²' ? 'x' : 'the side'} = ${fmt(10 * (1 + (up ? p : -p) / 100))} and ${what[2]} = ${fmt(100 * f)}.`,
        `From 100 to ${fmt(100 * f)} is a change of ${ch}, which is a <b>${ch}% ${dir}</b>.`), { lvl: 3, key: 'rvsq|' + p + up + what[0] }); },
  () => { const kind = R.int(0, 2); let a, b, u1, u2, conv, ans;
    if (kind === 0) { b = R.pick([2, 3, 4, 5]); a = b * R.pick([5, 10, 15, 20, 25]); u1 = 'centimeters'; u2 = 'meters'; conv = 100; }
    else if (kind === 1) { b = R.pick([2, 3, 4, 5]); a = 3 * b * R.pick([1, 2, 3, 4, 5]); u1 = 'minutes'; u2 = 'hours'; conv = 60; }
    else { b = R.pick([2, 3, 4, 6]); a = 3 * b * R.pick([1, 2]); u1 = 'inches'; u2 = 'feet'; conv = 12; }
    ans = a / (b * conv) * 100;
    return rvmc('percent', `Express <b>${a} ${u1}</b> as a percentage of <b>${b} ${u2}</b>.`, fmt(ans) + '%',
      [[fmt(a / b * 100) + '%', `This divides ${a} by ${b} without changing the units first. ${a} ${u1} and ${b} ${u2} cannot be compared until they are in the same unit.`], [fmt(a / b) + '%', 'This skips the unit conversion AND the ×100.'], [fmt(ans * 10) + '%', 'This is off by a factor of 10; recheck the conversion.']],
      steps(`A percentage compares two amounts in the <b>same unit</b>. Change ${u2} into ${u1}: 1 ${{ meters: 'meter', hours: 'hour', feet: 'foot' }[u2]} = ${conv} ${u1}, so ${b} ${u2} = ${b} × ${conv} = <b>${b * conv} ${u1}</b>.`,
        `Now divide the part by the whole: ${a} ÷ ${b * conv} = ${fmt(a / (b * conv))}.`, `Multiply by 100 to get a percent: ${fmt(a / (b * conv))} × 100 = <b>${fmt(ans)}%</b>.`), { lvl: 2, key: 'rvunitpct|' + a + u1 + b }); },
);

// ═══════════════════ MATH: proportion, work, averages, ratios, clock, fares, interest ═══════════════════
addGen('rates',
  () => { const a = R.pick([2, 3, 4, 5]), h = R.pick([3, 4, 5, 6, 7, 8]), H = R.int(h + 2, 12); if ((a * H) % h === 0) return null;
    const ans = rvMixed(a * H, h) + ' cm';
    return rvmc('rates', `During a storm, <b>${a} cm</b> of rain fell in <b>${h} hours</b>. At the same rate, how much rain will fall in <b>${H} hours</b>?`, ans,
      [[rvMixed(a * h, H) + ' cm', `This divides the wrong way (${a} × ${h} ÷ ${H}). More hours must give MORE rain.`], [(a + H - h) + ' cm', `This adds the extra hours to the rainfall, but the rate is ${frac(a, h)} cm per hour, not 1 cm per hour.`], [rvMixed(a * H + h, h) + ' cm', 'This is one centimeter too much; recheck the multiplication.']],
      steps(`“At the same rate” means this is a <b>direct proportion</b>: more hours → more rain, in the same ratio.`,
        `Rain per hour = ${a} ÷ ${h} = ${frac(a, h)} cm per hour.`, `In ${H} hours: ${frac(a, h)} × ${H} = ${a * H}/${h} cm.`, `Change it to a mixed number: ${a * H} ÷ ${h} = ${Math.floor(a * H / h)} remainder ${a * H % h}, so it is <b>${ans}</b>.`), { lvl: 2, key: 'rvdir|' + a + h + H }); },
  () => { let m, h, M; do { m = R.pick([4, 6, 8, 9, 10, 12]); h = R.pick([3, 4, 5, 6, 8, 10, 12]); M = R.pick([2, 3, 4, 5, 6, 8, 12, 15, 16, 18, 20, 24]); } while (M === m || (m * h) % M);
    const ans = m * h / M;
    return rvmc('rates', `<b>${m} workers</b> can finish a job in <b>${h} hours</b>. Working at the same rate, how many hours will <b>${M} workers</b> need to finish the same job?`, fmt(ans) + ' hours',
      [[fmt(h * M / m) + ' hours', `This treats it as a direct proportion. But MORE workers finish FASTER, so this is an inverse proportion.`], [fmt(Math.max(1, h + m - M)) + ' hours', 'This adds or subtracts workers and hours, which mixes up different units.'], [fmt(m * h) + ' hours', `This is the total number of worker-hours (${m * h}), not the time for ${M} workers.`]],
      steps(`First find the total amount of work in <b>worker-hours</b>: ${m} workers × ${h} hours = <b>${m * h} worker-hours</b>. The job always needs this much work.`,
        `More workers share the same work, so the time goes down. This is an <b>inverse proportion</b>.`, `Time for ${M} workers = ${m * h} ÷ ${M} = <b>${fmt(ans)} hours</b>.`,
        `Check: ${M} workers × ${fmt(ans)} hours = ${m * h} worker-hours ✓`), { lvl: 2, key: 'rvinv|' + m + h + M }); },
  () => { const r = R.pick([1, 2]), m = R.pick([4, 5, 6, 7, 8]), d = R.pick([2, 3, 4, 5]), M = R.pick([3, 5, 6, 9, 10]), D = R.pick([3, 6, 7, 8]); if (M === m && D === d) return null;
    const C = r * m * d, ans = r * M * D;
    return rvmc('rates', `<b>${C} cans</b> of food are needed to feed <b>${m} people</b> for <b>${d} days</b>. How many cans are needed to feed <b>${M} people</b> for <b>${D} days</b>?`, String(ans),
      [[fmt(C * M / m), `This adjusts for the number of people but forgets the number of days.`], [fmt(C * D / d), 'This adjusts for the days but forgets the number of people.'], [String(C + (M - m) + (D - d)), 'This adds the differences, but the food depends on people × days.']],
      steps(`Food depends on BOTH the number of people and the number of days. Find how much one person eats in one day.`,
        `${m} people × ${d} days = ${m * d} “person-days”. So each person-day uses ${C} ÷ ${m * d} = <b>${r} can${r > 1 ? 's' : ''}</b>.`,
        `New situation: ${M} people × ${D} days = ${M * D} person-days.`, `Cans needed: ${M * D} × ${r} = <b>${ans}</b>.`), { lvl: 3, key: 'rvmd|' + C + m + d + M + D }); },
  () => { let N, A, k, B, ans; do { N = R.pick([8, 10, 12, 15, 20]); k = R.int(3, N - 3); A = R.int(75, 90); B = R.int(70, 92); ans = (N * A - k * B) / (N - k); } while (!Number.isInteger(ans) || ans > 100 || ans < 60 || B === A);
    return rvmc('rates', `The average score of <b>${N} students</b> is <b>${A}</b>. The average of the first <b>${k}</b> students is <b>${B}</b>. What is the average of the other <b>${N - k}</b> students?`, String(ans),
      [[String(2 * A - B), 'This assumes the two groups are the same size. They are not, so you must work with totals.'], [fmt((A + B) / 2), 'This averages the two averages, which ignores how many students are in each group.'], [String(A + (A - B)), 'This just reflects the difference; it ignores group sizes.']],
      steps(`Averages cannot be added or subtracted directly, but <b>totals</b> can. Total = average × number of students.`,
        `Total of all ${N}: ${A} × ${N} = <b>${N * A}</b>.`, `Total of the first ${k}: ${B} × ${k} = <b>${k * B}</b>.`,
        `Total of the other ${N - k}: ${N * A} − ${k * B} = <b>${N * A - k * B}</b>.`, `Their average: ${N * A - k * B} ÷ ${N - k} = <b>${ans}</b>.`), { lvl: 3, key: 'rvavg|' + N + A + k + B }); },
  () => { let a, b, x, k, c, d, g; for (let t = 0; t < 200; t++) { [a, b] = R.pick([[3, 8], [2, 5], [3, 5], [4, 7], [2, 7], [5, 9], [3, 7]]); x = R.int(2, 8); k = R.pick([4, 6, 8, 10, 12, 16, 20]); g = gcd(a * x + k, b * x + k); c = (a * x + k) / g; d = (b * x + k) / g; if (g > 1 && d <= 20) break; }
    if (g === 1) return null;
    return rvmc('rates', `Two numbers are in the ratio <b>${a} : ${b}</b>. If <b>${k}</b> is added to each number, the ratio becomes <b>${c} : ${d}</b>. What is the larger of the original numbers?`, String(b * x),
      [[String(a * x), 'This is the SMALLER original number.'], [String(b * x + k), `This is the larger number AFTER ${k} was added.`], [String(d), `${d} is only a ratio term, not the actual number.`]],
      steps(`Write the numbers using one unknown: the numbers are <b>${a}x</b> and <b>${b}x</b> (this keeps the ratio ${a} : ${b}).`,
        `After adding ${k} to each: (${a}x + ${k}) : (${b}x + ${k}) = ${c} : ${d}. Cross-multiply: ${d}(${a}x + ${k}) = ${c}(${b}x + ${k}).`,
        `Expand: ${d * a}x + ${d * k} = ${c * b}x + ${c * k}. Move the x terms to one side: ${d * a - c * b}x = ${c * k - d * k}, so x = <b>${x}</b>.`,
        `Original numbers: ${a} × ${x} = ${a * x} and ${b} × ${x} = ${b * x}. The larger is <b>${b * x}</b>.`, `Check: (${a * x} + ${k}) : (${b * x} + ${k}) = ${a * x + k} : ${b * x + k} = ${c} : ${d} ✓`), { lvl: 3, key: 'rvratk|' + a + b + x + k }); },
  () => { const [a, b] = R.pick([[5, 7], [3, 5], [4, 7], [2, 5], [5, 8], [3, 4]]), u = R.int(3, 12), D = (b - a) * u;
    return rvmc('rates', `The ratio of two numbers is <b>${b} : ${a}</b>, and their difference is <b>${D}</b>. Find the <b>smaller</b> number.`, String(a * u),
      [[String(b * u), 'This is the LARGER number.'], [String(D * a), `This multiplies the difference by ${a} without first finding the value of one part.`], [String(a * u + D), 'This adds the difference to the smaller number, which gives the larger one again.']],
      steps(`Think of the numbers as “parts”: the larger has ${b} parts and the smaller has ${a} parts.`, `Their difference is ${b} − ${a} = <b>${b - a} parts</b>, and that equals ${D}. So one part = ${D} ÷ ${b - a} = <b>${u}</b>.`,
        `Smaller number = ${a} parts = ${a} × ${u} = <b>${a * u}</b>. (Larger = ${b} × ${u} = ${b * u}.)`, `Check: ${b * u} − ${a * u} = ${D} ✓ and ${b * u} : ${a * u} = ${b} : ${a} ✓`), { lvl: 2, key: 'rvratd|' + a + b + u }); },
  () => { const k = R.pick([4, 5]), F = R.pick([40, 45, 50]), f = R.pick([2.5, 5, 10]), n = R.int(12, 30), T = F + n * f;
    const dist = rvMixed(n + 1, k) + ' km';
    return rvmc('rates', `A taxi charges <b>${rvPeso(F)}</b> for the first <b>1/${k} km</b> and <b>${rvPeso(f)}</b> for each additional 1/${k} km. How far can you travel for <b>${rvPeso(T)}</b>?`, dist,
      [[rvMixed(n, k) + ' km', `This counts only the additional 1/${k}-km pieces and forgets the first 1/${k} km that the ${rvPeso(F)} paid for.`], [rvMixed(Math.round(T / f), k) + ' km', `This divides the whole fare by ${rvPeso(f)}, but the first part costs ${rvPeso(F)}, not ${rvPeso(f)}.`], [rvMixed(n + 2, k) + ' km', `This counts one 1/${k} km too many.`]],
      steps(`The first ${rvPeso(F)} pays for the first 1/${k} km. Money left: ${rvPeso(T)} − ${rvPeso(F)} = <b>${rvPeso(T - F)}</b>.`,
        `Each extra 1/${k} km costs ${rvPeso(f)}, so the extra pieces are ${rvPeso(T - F)} ÷ ${rvPeso(f)} = <b>${n}</b>.`,
        `Total pieces of 1/${k} km: 1 (the first) + ${n} = <b>${n + 1}</b>.`, `Distance: ${n + 1} × 1/${k} km = ${n + 1}/${k} km = <b>${dist}</b>.`), { lvl: 3, key: 'rvtaxi|' + k + F + f + n }); },
  () => { const P = R.int(4, 40) * 500, r = R.pick([4, 5, 6, 8, 10, 12]), t = R.pick([2, 3, 4, 5]), I = P * r * t / 100;
    return rvmc('rates', `Ahmad invests <b>${rvPeso(P)}</b> at <b>${r}% simple interest</b> per year for <b>${t} years</b>. How much interest will he earn?`, rvPeso(I),
      [[rvPeso(P + I), 'This is the total amount (principal + interest), not the interest alone.'], [rvPeso(P * r / 100), 'This is the interest for only ONE year.'], [rvPeso(I * 2), 'This doubles the interest; recheck the multiplication.']],
      steps(`Simple interest formula: <b>I = P × r × t</b>, where P is the amount invested, r the yearly rate (as a decimal) and t the time in years.`,
        `Interest for one year: ${r}% of ${rvPeso(P)} = ${fmt(r / 100)} × ${rvPeso(P)} = ${rvPeso(P * r / 100)}.`, `For ${t} years: ${rvPeso(P * r / 100)} × ${t} = <b>${rvPeso(I)}</b>.`), { lvl: 1, key: 'rvsi|' + P + r + t }); },
);
addGen('angles',
  () => { const h = R.int(1, 12), m = R.pick([0, 0, 10, 15, 20, 30, 40, 45, 50]), raw = Math.abs(30 * (h % 12) - 5.5 * m), ang = raw > 180 ? 360 - raw : raw;
    if (ang === 0 || ang === 180 || ang === 30) return null;
    const wrong1 = Math.abs(30 * (h % 12) - 6 * m) > 180 ? 360 - Math.abs(30 * (h % 12) - 6 * m) : Math.abs(30 * (h % 12) - 6 * m);
    const ws = [[fmt(360 - ang) + '°', 'This is the LARGER angle (the reflex angle) between the hands. Questions usually ask for the smaller one.']];
    if (m) ws.push([fmt(wrong1) + '°', `This treats the hour hand as if it were exactly on the ${h}. In ${m} minutes the hour hand also moves, by ${fmt(m / 2)}°.`]);
    ws.push([fmt(ang + 30) + '°', 'This is one hour-mark (30°) too many.'], [fmt(Math.abs(ang - 30)) + '°', 'This is one hour-mark (30°) too few.']);
    return rvmc('angles', `What is the smaller angle between the hour hand and the minute hand of a clock at <b>${h}:${String(m).padStart(2, '0')}</b>?`, fmt(ang) + '°', ws,
      steps(`A full circle is 360° and the clock has 12 hour marks, so each hour mark is 360 ÷ 12 = <b>30°</b> apart.`,
        `The minute hand moves 6° per minute (360° ÷ 60). At ${m} minutes it is at ${m} × 6 = <b>${6 * m}°</b> from 12.`,
        `The hour hand moves 30° per hour AND half a degree per minute. At ${h}:${String(m).padStart(2, '0')} it is at ${h % 12} × 30 + ${m} × 0.5 = <b>${fmt(30 * (h % 12) + 0.5 * m)}°</b> from 12.`,
        `Difference: |${fmt(30 * (h % 12) + 0.5 * m)} − ${6 * m}| = ${fmt(raw)}°.${raw > 180 ? ` That is more than 180°, so the smaller angle is 360 − ${fmt(raw)} = ${fmt(ang)}°.` : ''} The answer is <b>${fmt(ang)}°</b>.`,
        `Shortcut formula: angle = |30H − 5.5M| = |30(${h % 12}) − 5.5(${m})| = ${fmt(raw)}°.`), { lvl: 3, key: 'rvclock|' + h + m }); });
addGen('triangles', () => { const [p, q, r] = R.pick([[1, 2, 3], [2, 3, 4], [3, 4, 5], [4, 5, 6], [1, 3, 5], [2, 3, 5], [5, 6, 7], [1, 4, 5], [3, 5, 7], [2, 3, 7]]), s = p + q + r, u = 180 / s;
  const set = (k, x) => [p, q, r].map(v => fmt(v * k + (x || 0))).join('°, ') + '°';
  return rvmc('triangles', `The three angles of a triangle are in the ratio <b>${p} : ${q} : ${r}</b>. Find the measure of each angle.`, set(u),
    [[set(360 / s), 'This uses 360°, which is the angle sum of a QUADRILATERAL. A triangle’s angles add up to 180°.'], [set(100 / s), 'This uses 100° as the total. The angles of a triangle always add up to 180°.'], [set(u, 5), `These angles add up to ${180 + 15}°, not 180°.`]],
    steps(`The angles of any triangle add up to <b>180°</b>.`, `The ratio ${p} : ${q} : ${r} means the angles are ${p} parts, ${q} parts and ${r} parts: ${p} + ${q} + ${r} = <b>${s} parts</b> in all.`,
      `One part = 180° ÷ ${s} = <b>${fmt(u)}°</b>.`, `Angles: ${p} × ${fmt(u)} = ${fmt(p * u)}°, ${q} × ${fmt(u)} = ${fmt(q * u)}°, ${r} × ${fmt(u)} = ${fmt(r * u)}°.`, `Check: ${fmt(p * u)} + ${fmt(q * u)} + ${fmt(r * u)} = 180 ✓`), { lvl: 2, key: 'rvtri|' + p + q + r }); });

// ═══════════════════ MATH: fractions ═══════════════════
addGen('fractions',
  () => { const M = R.pick([12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 50]), h = R.int(7, 11), m1 = R.int(20, 55), t = h * 60 + m1 + M, h2 = Math.floor(t / 60), m2 = t % 60;
    const tm = (H, Mi) => `${((H - 1) % 12) + 1}:${String(Mi).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`;
    return rvmc('fractions', `A technician recorded that a repair job started at <b>${tm(h, m1)}</b> and ended at <b>${tm(h2, m2)}</b>. What fraction of an hour did the job take?`, frac(M, 60),
      [[frac(M, 100), `This treats the minutes as if an hour had 100 minutes. An hour has 60.`], [frac(60 - M, 60), 'This is the part of the hour that was NOT used.'], [frac(M + 10, 60), 'The minutes were counted wrongly; count them in two parts.']],
      steps(`Count the minutes from ${tm(h, m1)} to ${tm(h2, m2)}. ${h2 > h ? `From ${tm(h, m1)} to ${tm(h2, 0)} is ${60 - m1} minutes, and from ${tm(h2, 0)} to ${tm(h2, m2)} is ${m2} minutes, so ${60 - m1} + ${m2} = <b>${M} minutes</b>.` : `${m2} − ${m1} = <b>${M} minutes</b>.`}`,
        `One hour = 60 minutes, so the fraction is ${M}/60.`, `Simplify by dividing top and bottom by ${gcd(M, 60)}: ${M}/60 = <b>${frac(M, 60)}</b>.`), { lvl: 2, key: 'rvtime|' + h + m1 + M }); },
  () => { const [[a, b], [c, d]] = R.pick([[[5, 8], [5, 6]], [[1, 3], [1, 2]], [[2, 5], [1, 2]], [[3, 4], [5, 6]], [[1, 4], [1, 3]], [[2, 3], [3, 4]], [[3, 5], [2, 3]], [[1, 6], [1, 4]]]);
    const n = a * d + c * b, den = 2 * b * d;
    return rvmc('fractions', `Find the fraction halfway between <b>${a}/${b}</b> and <b>${c}/${d}</b>.`, frac(n, den),
      [[frac(a + c, b + d), 'This adds the tops and adds the bottoms. That is not how fractions are added, and it does not give the midpoint.'], [frac(n, b * d), 'This is the SUM of the two fractions. You still have to divide by 2.'], [frac(a + c, 2 * Math.max(b, d)), 'This averages the numerators without first using a common denominator.']],
      steps(`The number halfway between two numbers is their <b>average</b>: add them and divide by 2.`,
        `Add with a common denominator: ${a}/${b} + ${c}/${d} = ${a * d}/${b * d} + ${c * b}/${b * d} = ${n}/${b * d}.`,
        `Divide by 2 (multiply the denominator by 2): ${n}/${b * d} ÷ 2 = ${n}/${den} = <b>${frac(n, den)}</b>.`,
        `Check with decimals: ${a}/${b} = ${fmt(a / b)}, ${c}/${d} = ${fmt(c / d)}, and the answer = ${fmt(n / den)}, which is exactly between them ✓`), { lvl: 2, key: 'rvhalf|' + a + b + c + d }); },
  () => { const w = R.int(2, 6), k = R.pick([3, 4, 5, 6, 8]), names = { 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 8: 'eighths' }, v = k * (2 * w + 1) / 2;
    const show = x => Number.isInteger(x) ? String(x) : `${Math.floor(x)}½`;
    return rvmc('fractions', `How many <b>${names[k]}</b> are there in <b>${w}½</b>?`, show(v),
      [[String(k * w), `This counts the ${names[k]} in ${w} only and forgets the ½.`], [show(v + 0.5), 'This is half a piece too many.'], [frac(2 * w + 1, 2 * k), `This divides by ${k} instead of dividing by 1/${k}.`]],
      steps(`“How many ${names[k]} are in ${w}½?” means: <b>${w}½ ÷ 1/${k}</b>.`, `Change the mixed number to an improper fraction: ${w}½ = ${2 * w + 1}/2.`,
        `Dividing by 1/${k} is the same as multiplying by ${k}: ${2 * w + 1}/2 × ${k} = ${(2 * w + 1) * k}/2 = <b>${show(v)}</b>.`, `Check: each whole has ${k} ${names[k]}, so ${w} wholes have ${k * w}; half a whole has ${k}/2 = ${show(k / 2)} more. ${k * w} + ${show(k / 2)} = ${show(v)} ✓`), { lvl: 2, key: 'rvhowmany|' + w + k }); },
  () => { const [p, q] = R.pick([[3, 5], [2, 3], [3, 4], [4, 5], [5, 6], [2, 7], [3, 8], [5, 9]]), N = p * R.int(2, 9), ans = N * q / p;
    return rvmc('fractions', `<b>${N}</b> is <b>${p}/${q}</b> of what number?`, fmt(ans),
      [[fmt(N * p / q), `This finds ${p}/${q} OF ${N}. The question says ${N} is the PART, so the whole must be bigger than ${N}.`], [fmt(N + q), 'This adds instead of dividing.'], [fmt(N * q), `This multiplies by ${q} but forgets to divide by ${p}.`]],
      steps(`Let the unknown number be n. “${N} is ${p}/${q} of n” means <b>${p}/${q} × n = ${N}</b>.`, `Undo “× ${p}/${q}” by multiplying both sides by the reciprocal ${q}/${p}: n = ${N} × ${q}/${p}.`,
        `${N} ÷ ${p} = ${N / p}, then × ${q} = <b>${fmt(ans)}</b>.`, `Check: ${p}/${q} of ${fmt(ans)} = ${fmt(ans)} ÷ ${q} × ${p} = ${N} ✓`), { lvl: 1, key: 'rvwhole|' + N + p + q }); },
  () => { const L = [[1, 8, '12½'], [1, 6, '16⅔'], [1, 3, '33⅓'], [2, 9, '22 2/9'], [1, 9, '11 1/9'], [3, 8, '37½'], [5, 6, '83⅓'], [2, 3, '66⅔'], [1, 12, '8⅓'], [5, 8, '62½'], [7, 8, '87½'], [4, 9, '44 4/9']];
    const it = R.pick(L), others = R.sample(L.filter(x => x !== it), 2);
    const [p, q, pc] = it, whole = Math.floor(100 * p / q), rem = 100 * p - whole * q;
    return rvmc('fractions', `Write <b>${pc}%</b> as a fraction in lowest terms.`, `${p}/${q}`,
      [...others.map(o => [`${o[0]}/${o[1]}`, `${o[0]}/${o[1]} = ${o[2]}%, a different value.`]), [frac(whole, 100), `This drops the fraction part of ${pc}% and keeps only ${whole}%.`]],
      steps(`Percent means “out of 100”, so ${pc}% = ${pc} ÷ 100.`, `Write the mixed number as an improper fraction: ${pc} = ${whole} + ${rem}/${q} = ${100 * p}/${q}.`,
        `Divide by 100: ${100 * p}/${q} ÷ 100 = ${100 * p}/${100 * q} = <b>${p}/${q}</b>.`, `Check: ${p} ÷ ${q} = ${fmt(p / q)} = ${fmt(100 * p / q)}% ✓`)
      + `<p class="trap">Worth memorizing: 12½% = 1/8, 16⅔% = 1/6, 33⅓% = 1/3, 66⅔% = 2/3, 11 1/9% = 1/9, 8⅓% = 1/12.</p>`, { lvl: 2, key: 'rvpctfrac|' + p + q }); },
  () => { const [p, q] = R.pick([[4, 5], [3, 7], [2, 9], [5, 8], [7, 4], [9, 2]]), add = Math.random() < 0.5;
    const ans = add ? `${p}/${q}` : `−${q}/${p}`;
    return rvmc('fractions', `What is the <b>${add ? 'additive' : 'multiplicative'} inverse</b> of <b>−${p}/${q}</b>?`, ans,
      [[add ? `−${q}/${p}` : `${p}/${q}`, add ? 'This is the MULTIPLICATIVE inverse (reciprocal); it multiplies with −' + p + '/' + q + ' to give 1, not 0.' : 'This is the ADDITIVE inverse; it adds with −' + p + '/' + q + ' to give 0, not 1.'], [`${q}/${p}`, add ? 'This flips the fraction and changes the sign; that is neither inverse.' : 'The reciprocal keeps the sign: a negative number’s reciprocal is negative.'], [`−${p}/${q}`, 'This is the original number unchanged.']],
      steps(add ? `The <b>additive inverse</b> (opposite) of a number is what you ADD to it to get <b>0</b>. Just change the sign.` : `The <b>multiplicative inverse</b> (reciprocal) of a number is what you MULTIPLY it by to get <b>1</b>. Flip the fraction and keep the sign.`,
        add ? `−${p}/${q} + ${p}/${q} = 0, so the additive inverse is <b>${p}/${q}</b>.` : `−${p}/${q} × (−${q}/${p}) = ${p * q}/${p * q} = 1, so the multiplicative inverse is <b>−${q}/${p}</b>.`), { lvl: 1, key: 'rvinvf|' + add + p + q }); },
);

// ═══════════════════ MATH: number facts ═══════════════════
function rvFactor(n) { const f = {}; let d = 2; while (n > 1) { while (n % d === 0) { f[d] = (f[d] || 0) + 1; n /= d; } d++; } return f; }
const rvFstr = f => Object.keys(f).map(p => p + rvSup(f[p])).join(' × ');
addGen('factors',
  () => { let a, b, c; do { const g = R.pick([2, 3, 6, 9]); [a, b, c] = R.sample([2, 3, 4, 5, 6, 7, 10, 11, 15], 3).map(x => x * g); } while (Math.max(a, b, c) > 120);
    const G = gcd(gcd(a, b), c), L = lcm(lcm(a, b), c), fa = rvFactor(a), fb = rvFactor(b), fc = rvFactor(c);
    return rvmc('factors', `What is the product of the GCF and the LCM of <b>${a}</b>, <b>${b}</b> and <b>${c}</b>?`, String(G * L),
      [[String(a * b * c), 'This multiplies the three numbers. The rule GCF × LCM = product works for TWO numbers only, not three.'], [String(L), 'This is only the LCM.'], [String(G), 'This is only the GCF.']],
      steps(`Break each number into prime factors: ${a} = ${rvFstr(fa)}, ${b} = ${rvFstr(fb)}, ${c} = ${rvFstr(fc)}.`,
        `<b>GCF</b>: take only the primes that appear in ALL three, with the SMALLEST power. GCF = <b>${G}</b>.`,
        `<b>LCM</b>: take EVERY prime that appears, with the LARGEST power. LCM = ${rvFstr(rvFactor(L))} = <b>${L}</b>.`,
        `Product: ${G} × ${L} = <b>${G * L}</b>.`), { lvl: 3, key: 'rvgl|' + [a, b, c].sort() }); },
  () => { const mult = R.sample([12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48, 51, 54, 57, 60, 63], 3), bad = R.pick([16, 20, 22, 25, 28, 31, 32, 34, 40, 44, 46, 49, 50, 52, 55, 56, 58, 62, 64, 65]);
    const ds = n => String(n).split('').reduce((s, x) => s + +x, 0);
    return rvmc('factors', 'Which of the following is <b>NOT</b> the sum of three consecutive integers?', String(bad),
      mult.map(m => [String(m), `${m} = ${m / 3 - 1} + ${m / 3} + ${m / 3 + 1}, so it IS such a sum.`]),
      steps(`Call the three consecutive integers <b>n − 1, n, n + 1</b>. Their sum is (n − 1) + n + (n + 1) = <b>3n</b>.`, `So the sum of ANY three consecutive integers is a <b>multiple of 3</b>, and every multiple of 3 works: just divide by 3 to find the middle number.`,
        `Test each choice for divisibility by 3 (add the digits): ${[...mult, bad].map(m => `${m} → ${ds(m)}${ds(m) % 3 ? ' ✗' : ' ✓'}`).join(', ')}.`, `<b>${bad}</b> is not a multiple of 3, so it cannot be written as the sum of three consecutive integers.`), { lvl: 2, key: 'rvc3|' + [...mult, bad].sort() }); },
  () => { const prods = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(k => [2 * k, 2 * k + 2, 4 * k * (k + 1)]), three = R.sample(prods, 3), bad = R.pick([36, 64, 100, 144, 196, 256, 324, 400, 60, 96, 150]);
    return rvmc('factors', 'Which of the following is <b>NOT</b> the product of two consecutive even numbers?', String(bad),
      three.map(([x, y, p]) => [String(p), `${p} = ${x} × ${y}, which ARE consecutive even numbers.`]),
      steps(`Consecutive even numbers differ by 2: 2 × 4, 4 × 6, 6 × 8, … List their products: ${prods.slice(0, 10).map(([x, y, p]) => `${x}×${y} = ${p}`).join(', ')}.`,
        `Find which choice is NOT on the list. ${bad} is not, because ${Number.isInteger(Math.sqrt(bad)) ? `${bad} = ${Math.sqrt(bad)} × ${Math.sqrt(bad)}, which are the SAME number, not consecutive even numbers` : `no two consecutive even numbers multiply to ${bad}`}.`,
        `So the answer is <b>${bad}</b>.`), { lvl: 2, key: 'rvce|' + three.map(x => x[2]) + bad }); },
  () => { const odd = Math.random() < 0.4, m = odd ? 2 * R.int(10, 40) + 1 : 2 * R.int(10, 40), S = 3 * m, kind = odd ? 'odd' : 'even';
    const t = (a, b, c) => `${a}, ${b}, ${c}`;
    return rvmc('factors', `Find three consecutive <b>${kind}</b> integers whose sum is <b>${S}</b>.`, t(m - 2, m, m + 2),
      [[t(m - 4, m, m + 4), `These also add up to ${S}, but they are 4 apart, so they are not CONSECUTIVE ${kind} integers (those differ by 2).`], [t(m - 1, m, m + 1), `These add up to ${S} too, but they are consecutive integers, not all ${kind}.`], [t(m, m + 2, m + 4), `These are consecutive ${kind} integers, but they add up to ${3 * m + 6}, not ${S}.`]],
      steps(`Consecutive ${kind} integers differ by 2. Call them <b>x − 2, x, x + 2</b> (x is the middle one).`, `Their sum: (x − 2) + x + (x + 2) = 3x. So 3x = ${S}, and x = ${S} ÷ 3 = <b>${m}</b>.`,
        `The three integers are ${m - 2}, ${m} and ${m + 2}. Check: ${m - 2} + ${m} + ${m + 2} = ${S} ✓, and all are ${kind} ✓`)
      + `<p class="trap">Two wrong choices also add up to ${S}. Always check BOTH conditions: the sum AND “consecutive ${kind}”.</p>`, { lvl: 2, key: 'rvconsec|' + S + kind }); },
  () => { const nOdd = Math.random() < 0.6, want = R.pick(['odd', 'even']);
    const pool = [['n + 1', 1, 1], ['n − 1', 1, 1], ['2n', 0, 2], ['n + 2', 1, 0], ['n + 4', 1, 0], ['3n', 0, 3], ['n²', 0, 0], ['2n + 1', 0, 1], ['n² + 1', 0, 1], ['3n + 1', 0, 1], ['5n', 0, 5], ['n + 3', 1, 1], ['4n', 0, 4]];
    const ev = (e, n) => ({ 'n + 1': n + 1, 'n − 1': n - 1, '2n': 2 * n, 'n + 2': n + 2, 'n + 4': n + 4, '3n': 3 * n, 'n²': n * n, '2n + 1': 2 * n + 1, 'n² + 1': n * n + 1, '3n + 1': 3 * n + 1, '5n': 5 * n, 'n + 3': n + 3, '4n': 4 * n })[e];
    const t1 = nOdd ? 3 : 4, t2 = nOdd ? 7 : 6, par = v => v % 2 ? 'odd' : 'even';
    const good = pool.filter(([e]) => par(ev(e, t1)) === want && par(ev(e, t2)) === want), bad = pool.filter(([e]) => par(ev(e, t1)) !== want && par(ev(e, t2)) !== want);
    if (!good.length || bad.length < 3) return null;
    const a = R.pick(good)[0], ws = R.sample(bad, 3).map(([e]) => [e, `With n = ${t1}: ${e} = ${ev(e, t1)}, which is ${par(ev(e, t1))}. It is always ${par(ev(e, t1))} when n is ${nOdd ? 'odd' : 'even'}.`]);
    return rvmc('factors', `If <b>n</b> is an <b>${nOdd ? 'odd' : 'even'}</b> integer, which of the following must be an <b>${want}</b> integer?`, a, ws,
      steps(`Easiest method: <b>test with real numbers</b>. Pick two ${nOdd ? 'odd' : 'even'} values for n, say n = ${t1} and n = ${t2}.`,
        `Try the correct choice: ${a} = ${ev(a, t1)} (n = ${t1}) and ${ev(a, t2)} (n = ${t2}). Both are ${want} ✓`,
        `Rules behind it: even ± even = even; odd ± odd = even; odd ± even = odd; even × anything = even; odd × odd = odd.`), { lvl: 2, key: 'rvpar|' + nOdd + want + a + ws.map(x => x[0]).sort() }); },
  () => { const [n, k] = R.pick([[25, 0], [7, 0], [13, 0], [0, 9], [0, 4], [0, 0]]); let q, ans, why;
    if (n === 0 && k === 0) { q = '0 ÷ 0'; ans = 'indeterminate'; why = 'Any number times 0 is 0, so 0 ÷ 0 could be ANY number. Because there is no single answer, we call it <b>indeterminate</b>.'; }
    else if (n === 0) { q = `${k} ÷ 0`; ans = 'undefined'; why = `Division asks “what times 0 gives ${k}?”. Nothing times 0 gives ${k} (anything × 0 = 0), so ${k} ÷ 0 is <b>undefined</b>.`; }
    else { q = `0 ÷ ${n}`; ans = '0'; why = `Division asks “what times ${n} gives 0?”. The answer is 0, because 0 × ${n} = 0. So 0 ÷ ${n} = <b>0</b>.`; }
    const all = ['0', 'undefined', 'indeterminate', String(n || k || 1), '1'];
    return rvmc('factors', `<b>${q}</b> = ?`, ans, all.filter(x => x !== ans).map(x => [x, {
      '0': 'Only 0 divided by a NONZERO number is 0.', 'undefined': 'Undefined is for a nonzero number divided by 0.', 'indeterminate': 'Indeterminate is only for 0 ÷ 0.', '1': 'A number divided by itself is 1, but only when it is not 0.' }[x] || 'Dividing by or into zero never gives this number.']),
      steps(`Turn the division into a multiplication question: a ÷ b = c means c × b = a.`, why, 'Summary: 0 ÷ (nonzero) = 0; (nonzero) ÷ 0 = undefined; 0 ÷ 0 = indeterminate.'), { lvl: 1, key: 'rvzero|' + q }); },
);

// ═══════════════════ MATH: powers of i, signs with exponents ═══════════════════
addGen('exponents',
  () => { const ex = R.sample([2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 17, 18, 20, 21, 23], 3).sort((a, b) => a - b), sg = [1, R.pick([1, -1]), R.pick([1, -1])];
    const val = e => [[1, 0], [0, 1], [-1, 0], [0, -1]][e % 4], name = e => ['1', 'i', '−1', '−i'][e % 4];
    let re = 0, im = 0; ex.forEach((e, k) => { const [a, b] = val(e); re += sg[k] * a; im += sg[k] * b; });
    const show = (a, b) => { const r = a ? neg(a) : '', s = b ? (Math.abs(b) === 1 ? 'i' : Math.abs(b) + 'i') : ''; if (!a && !b) return '0'; if (!b) return r; if (!a) return (b < 0 ? '−' : '') + s; return `${r} ${b < 0 ? '−' : '+'} ${s}`; };
    const ans = show(re, im), expr = ex.map((e, k) => (k ? (sg[k] > 0 ? ' + ' : ' − ') : '') + 'i' + rvSup(e)).join('');
    const pool = ['0', '1', '−1', 'i', '−i', '2', '−2', '2i', '1 + i', '1 − i', '−1 + i'].filter(x => x !== ans);
    return rvmc('exponents', `Simplify: <b>${expr}</b>`, ans, R.sample(pool, 3).map(x => [x, rvGen]),
      steps(`Powers of i repeat every 4: i¹ = i, i² = −1, i³ = −i, i⁴ = 1, then the pattern starts again.`,
        `To find iⁿ, divide n by 4 and use the <b>remainder</b>: ${ex.map(e => `i${rvSup(e)}: ${e} ÷ 4 leaves ${e % 4} → ${e % 4 === 0 ? 'i⁴ = 1' : 'i' + rvSup(e % 4) + ' = ' + name(e)}`).join('; ')}.`,
        `Substitute: ${ex.map((e, k) => (k ? (sg[k] > 0 ? ' + ' : ' − ') : '') + '(' + name(e) + ')').join('')} = <b>${ans}</b>.`), { lvl: 3, key: 'rvi|' + expr }); },
  () => { const a = R.pick([2, 3, 4, 5]), n = R.pick([2, 3, 4]), v = R.int(0, 2);
    const p = a ** n, pn = (-a) ** n;
    const [expr, ans, note] = [[`${a}${rvSup(n)} + (−${a})${rvSup(n)}`, p + pn, `(−${a})${rvSup(n)} = ${neg(pn)} because ${n % 2 ? 'an ODD power of a negative number is negative' : 'an EVEN power of a negative number is positive'}.`],
      [`−${a}${rvSup(n)} + (−${a})${rvSup(n)}`, -p + pn, `−${a}${rvSup(n)} means −(${a}${rvSup(n)}) = ${neg(-p)}: the exponent belongs only to ${a}, NOT to the minus sign. But (−${a})${rvSup(n)} = ${neg(pn)}.`],
      [`(−${a})${rvSup(n)} − ${a}${rvSup(n)}`, pn - p, `(−${a})${rvSup(n)} = ${neg(pn)}, and ${a}${rvSup(n)} = ${p}.`]][v];
    return rvmc('exponents', `Evaluate: <b>${expr}</b>`, neg(ans), [[neg(2 * p), 'This treats every power as positive.'], [neg(-ans || -2 * p), 'This has the wrong sign; check whether the minus sign is inside the parentheses.'], [neg(ans === 0 ? p : 0), 'This assumes the two terms always cancel (or never cancel); check each sign separately.'], [neg(p), 'This is only one of the two terms.'], [neg(-2 * p), 'This makes both terms negative; check each sign separately.']],
      steps(`Look carefully at the parentheses. <b>(−${a})${rvSup(n)}</b> means (−${a}) multiplied by itself ${n} times. <b>−${a}${rvSup(n)}</b> means “the negative of ${a}${rvSup(n)}”.`,
        note, `Now combine: <b>${neg(ans)}</b>.`), { lvl: 2, key: 'rvsgn|' + expr }); },
);

// ═══════════════════ MATH: algebra (binomial terms, cubes) ═══════════════════
const rvC = (n, r) => { let x = 1; for (let i = 0; i < r; i++) x = x * (n - i) / (i + 1); return x; };
addGen('factoring',
  () => { const n = R.int(3, 6), c = R.pick([1, 2, 3]), k = R.int(2, Math.min(4, n)), r = k - 1;
    const term = (co, xp, yp) => `${co === 1 ? '' : co}${xp ? 'x' + rvSup(xp) : ''}${yp ? 'y' + rvSup(yp) : ''}`;
    const ans = term(rvC(n, r) * c ** r, n - r, r), pascal = Array.from({ length: n + 1 }, (_, i) => rvC(n, i)).join(', ');
    const ws = [[term(rvC(n, r), n - r, r), `This uses only the Pascal coefficient ${rvC(n, r)} and forgets to raise the ${c} to the power ${r}.`], [term(rvC(n, k) * c ** k, n - k, k), `This is term number ${k + 1}. Term number k uses the power k − 1 = ${r} on the second part, not ${k}.`], [term(rvC(n, r) * c, n - r, r), `This multiplies by ${c} only once; (${c}y)${rvSup(r)} needs ${c}${rvSup(r)} = ${c ** r}.`]];
    return rvmc('factoring', `What is the <b>${['', 'first', 'second', 'third', 'fourth'][k]}</b> term in the expansion of <b>(x + ${c === 1 ? '' : c}y)${rvSup(n)}</b>?`, ans, ws,
      steps(`For (a + b)${rvSup(n)}, term number k is <b>C(${n}, k − 1) × a<sup>${n} − (k − 1)</sup> × b<sup>k − 1</sup></b>. The power on b is always ONE LESS than the term number (the 1st term has b⁰, the 2nd has b¹, …).`,
        `Here a = x, b = ${c === 1 ? 'y' : c + 'y'}, and for the ${['', 'first', 'second', 'third', 'fourth'][k]} term the power on b is <b>${r}</b>.`,
        `The coefficient C(${n}, ${r}) comes from row ${n} of Pascal’s triangle: ${pascal}. Entry number ${k} is <b>${rvC(n, r)}</b>.`,
        `Put it together: ${rvC(n, r)} · x${rvSup(n - r)} · (${c === 1 ? 'y' : c + 'y'})${rvSup(r)} = ${rvC(n, r)} · ${c ** r} · x${rvSup(n - r)}y${rvSup(r)} = <b>${ans}</b>.`), { lvl: 3, key: 'rvbin|' + n + c + k }); },
  () => { const a = R.pick([1, 2, 3, 4, 5]), plus = Math.random() < 0.5, a3 = a ** 3, A = a === 1 ? '' : a;
    const sq = s => `x² ${s} ${A}x + ${a * a}`.replace(' 1x', ' x');
    const ans = plus ? sq('−') : sq('+');
    return rvmc('factoring', `One factor of <b>x³ ${plus ? '+' : '−'} ${a3}</b> is <b>(x ${plus ? '+' : '−'} ${a})</b>. What is the other factor?`, ans,
      [[plus ? sq('+') : sq('−'), 'The middle sign is wrong. The middle sign is always the OPPOSITE of the sign in the first factor.'], [`x² + ${a * a}`, 'This is missing the middle term; a cube factors into a binomial times a TRINOMIAL.'], [`x² − ${a * a}`, `This factors a difference of SQUARES, not of cubes.`], [`x² ${plus ? '+' : '−'} ${2 * a}x + ${a * a}`, `This is the square (x ${plus ? '+' : '−'} ${a})², which has a middle term of ${2 * a}x, not ${a === 1 ? '' : a}x.`]],
      steps(`${a3} = ${a}³, so this is a ${plus ? 'sum' : 'difference'} of two cubes: x³ ${plus ? '+' : '−'} ${a}³.`,
        `Formula: a³ ${plus ? '+' : '−'} b³ = (a ${plus ? '+' : '−'} b)(a² ${plus ? '−' : '+'} ab + b²). Memory aid “SOAP”: <b>S</b>ame sign, <b>O</b>pposite sign, <b>A</b>lways <b>P</b>ositive.`,
        `With a = x and b = ${a}: the other factor is x² ${plus ? '−' : '+'} ${A}x + ${a * a}.`.replace(' 1x', ' x'),
        `Check by multiplying: (x ${plus ? '+' : '−'} ${a})(${ans}) = x³ ${plus ? '+' : '−'} ${a3} ✓ (the middle terms cancel).`), { lvl: 2, key: 'rvcube|' + a + plus }); },
);

// ═══════════════════ SCIENCE: chromosome numbers ═══════════════════
const RV_ORG = [['humans', 46], ['dogs', 78], ['cats', 38], ['rice plants', 24], ['corn plants', 20], ['fruit flies', 8], ['potato plants', 48], ['horses', 64], ['onion plants', 16], ['pea plants', 14], ['chimpanzees', 48], ['kangaroos', 12]];
addGen('meiosis', () => { const [org, d] = R.pick(RV_ORG), h = d / 2, v = R.int(0, 2);
  const [q, ans, st] = [
    [`The body cells of ${org} have <b>${d} chromosomes</b>. How many chromosomes are in each of their ${org.includes('plant') ? 'pollen (sperm) cells' : 'egg cells'}?`, h, [`Body cells are <b>diploid (2n)</b>: they have two sets of chromosomes, one set from each parent. So 2n = ${d}.`, `${org.includes('plant') ? 'Pollen and egg cells are' : 'Egg and sperm cells are'} made by <b>meiosis</b>, which halves the number. They are <b>haploid (n)</b>.`, `n = ${d} ÷ 2 = <b>${h}</b>.`]],
    [`In ${org}, an egg cell has <b>${h} chromosomes</b>. How many chromosomes does the zygote formed at fertilization have?`, d, [`An egg is a <b>haploid (n)</b> sex cell, so n = ${h}.`, `At fertilization the egg (n) joins a sperm (n), so the zygote gets both sets: n + n = <b>2n</b>.`, `2n = ${h} + ${h} = <b>${d}</b>. This restores the body-cell number.`]],
    [`In ${org}, a body cell with <b>${d} chromosomes</b> divides by <b>mitosis</b>. How many chromosomes does each daughter cell have?`, d, [`<b>Mitosis</b> makes two identical copies of the parent cell for growth and repair.`, `Before dividing, every chromosome is copied, and then the copies are shared equally, so the number does NOT change.`, `Each daughter cell has <b>${d}</b> chromosomes, the same as the parent cell.`]]][v];
  return rvmc(v === 2 ? 'mitosis' : 'meiosis', q, String(ans), [[String(v === 0 ? d : h), v === 0 ? 'This is the body-cell (diploid) number; sex cells have half.' : v === 1 ? 'This is the egg’s number; the zygote combines the egg AND the sperm.' : 'Halving happens in MEIOSIS (sex cells), not in mitosis.'], [String(v === 0 ? d * 2 : ans * 2), 'This doubles the number. The chromosome number never doubles in a living generation; that would double it every generation.'], [String(v === 0 ? (h % 2 ? h + 1 : h / 2) : ans + 2), 'This does not follow from either halving (meiosis) or keeping the number (mitosis).']],
    steps(...st) + `<p class="trap">Meiosis → sex cells → HALF (n). Fertilization → zygote → back to 2n. Mitosis → body cells → SAME number.</p>`, { lvl: 2, key: 'rvchr|' + org + v }); });

// ═══════════════════ SCIENCE: Punnett squares ═══════════════════
const RV_TRAITS = [['flower color', 'purple', 'white', 'P'], ['seed shape', 'round', 'wrinkled', 'R'], ['seed color', 'yellow', 'green', 'Y'], ['plant height', 'tall', 'short', 'T'], ['pod color', 'green', 'yellow', 'G']];
function rvPunnett(p1, p2) {
  const a = [...p1], b = [...p2], cell = (x, y) => [x, y].sort((u, v) => (u === u.toLowerCase()) - (v === v.toLowerCase())).join('');
  return `<table class="rv-pun"><tr><th></th><th>${b[0]}</th><th>${b[1]}</th></tr>` + a.map(x => `<tr><th>${x}</th><td>${cell(x, b[0])}</td><td>${cell(x, b[1])}</td></tr>`).join('') + '</table>';
}
addGen('genetics', () => { const [tr, dom, rec, L] = R.pick(RV_TRAITS), l = L.toLowerCase(), v = R.int(0, 3);
  const all = x => `All ${x}`, r31 = `3 ${dom} : 1 ${rec}`, r11 = `1 ${dom} : 1 ${rec}`, gen121 = `1 ${L}${L} : 2 ${L}${l} : 1 ${l}${l}`;
  const plants = `pea plants (${tr}: <b>${dom}</b> is completely dominant over <b>${rec}</b>)`;
  const set = [
    [`Pure-breeding ${dom} ${plants.split(' (')[0]} are crossed with pure-breeding ${rec} ones. ${dom[0].toUpperCase() + dom.slice(1)} is completely dominant over ${rec}. What will the F1 offspring look like?`, all(dom), [`${L}${L}`, `${l}${l}`], `Every offspring is ${L}${l}. Each has one dominant allele, so every one shows the dominant trait.`, [[all(rec), `The recessive trait shows only with TWO recessive alleles (${l}${l}); every F1 plant has a dominant ${L}.`], [r31, 'The 3 : 1 ratio appears in the F2 generation (F1 × F1), not in the F1.'], [r11, 'A 1 : 1 ratio comes from crossing a hybrid with a recessive plant.']]],
    [`Two hybrid (${L}${l}) pea plants are crossed. ${dom[0].toUpperCase() + dom.slice(1)} ${tr} is completely dominant over ${rec}. What is the expected PHENOTYPE ratio of the offspring?`, r31, [`${L}${l}`, `${L}${l}`], `The boxes give 1 ${L}${L}, 2 ${L}${l}, 1 ${l}${l}. ${L}${L} and ${L}${l} both look ${dom} (3 boxes); only ${l}${l} looks ${rec} (1 box).`, [[gen121, 'This is the GENOTYPE ratio (the allele combinations). The question asks for the PHENOTYPE (what the plants look like).'], [r11, `A 1 : 1 ratio comes from ${L}${l} × ${l}${l}, not from two hybrids.`], [all(dom), `One box in four is ${l}${l}, which looks ${rec}.`]]],
    [`A hybrid ${dom} pea plant (${L}${l}) is crossed with a ${rec} plant (${l}${l}). What is the expected ratio of the offspring?`, r11, [`${L}${l}`, `${l}${l}`], `The boxes give 2 ${L}${l} (${dom}) and 2 ${l}${l} (${rec}), so the ratio is 2 : 2 = 1 : 1.`, [[r31, `A 3 : 1 ratio comes from crossing two hybrids (${L}${l} × ${L}${l}).`], [all(dom), `Half the boxes are ${l}${l}, which look ${rec}.`], [all(rec), `Half the boxes have a dominant ${L}, so they look ${dom}.`]]],
    [`Two hybrid (${L}${l}) pea plants are crossed. What percent of the offspring are expected to be <b>${rec}</b>?`, '25%', [`${L}${l}`, `${L}${l}`], `Only 1 of the 4 boxes is ${l}${l}, and only ${l}${l} looks ${rec}. 1 out of 4 = 25%.`, [['75%', `75% is the percent that look ${dom}.`], ['50%', `50% are hybrids (${L}${l}); hybrids LOOK ${dom}.`], ['0%', `The ${l}${l} box shows that ${rec} offspring are possible.`]]],
  ][v];
  const [q, ans, [p1, p2], read, ws] = set;
  return rvmc('genetics', q, ans, ws,
    steps(`Write the genotypes of the parents. Capital <b>${L}</b> = ${dom} (dominant); small <b>${l}</b> = ${rec} (recessive). Parents: <b>${p1}</b> × <b>${p2}</b>.`,
      `Each parent passes ONE allele to each offspring. Put one parent’s alleles across the top and the other’s down the side, then fill each box:` + rvPunnett(p1, p2),
      `Read the boxes: ${read}`, `So the answer is <b>${ans}</b>.`), { lvl: 2, key: 'rvpun|' + tr + v }); });

// ═══════════════════ SCIENCE: atoms and ions ═══════════════════
const RV_EL = [['sodium', 'Na', 11, 12, 1], ['magnesium', 'Mg', 12, 12, 2], ['aluminum', 'Al', 13, 14, 3], ['chlorine', 'Cl', 17, 18, -1], ['oxygen', 'O', 8, 8, -2], ['calcium', 'Ca', 20, 20, 2], ['potassium', 'K', 19, 20, 1], ['sulfur', 'S', 16, 16, -2], ['zinc', 'Zn', 30, 34, 2], ['fluorine', 'F', 9, 10, -1], ['nitrogen', 'N', 7, 7, -3], ['lithium', 'Li', 3, 4, 1]];
const rvCh = c => Math.abs(c) + (c > 0 ? '+' : '−');
addGen('atomic', () => { const [nm, sy, p, n, c] = R.pick(RV_EL), e = p - c, A = p + n, v = R.int(0, 3), ion = `${sy}${rvCh(c).replace(/^1(?=\D)/, '').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).replace('+', '⁺').replace('−', '⁻')}`;
  const base = `Protons are in the nucleus and decide which element it is. <b>Mass number = protons + neutrons</b> (electrons are too light to count). <b>Charge = protons − electrons</b>.`;
  const V = [
    [`A particle has <b>${p} protons</b>, <b>${e} electrons</b> and <b>${n} neutrons</b>. What is its mass number?`, String(A), [[String(p + e + n), 'This adds the electrons too. Electrons have almost no mass, so they are not counted in the mass number.'], [String(e + n), 'This uses electrons instead of protons.'], [String(p), 'This is the atomic number (protons only).']], [`Mass number = ${p} + ${n} = <b>${A}</b>.`]],
    [`A particle has <b>${p} protons</b> and <b>${e} electrons</b>. What is its charge?`, rvCh(c), [[rvCh(-c), 'The sign is reversed. More electrons than protons gives a NEGATIVE charge; fewer electrons gives a POSITIVE charge.'], ['0 (neutral)', 'It is neutral only when protons = electrons.'], [rvCh(c > 0 ? c + 1 : c - 1), 'Count the difference again.']], [`Charge = ${p} − ${e} = ${c > 0 ? '+' : '−'}${Math.abs(c)}, written <b>${rvCh(c)}</b>. ${c > 0 ? 'It LOST electrons, so it is a positive ion (cation).' : 'It GAINED electrons, so it is a negative ion (anion).'}`]],
    [`How many electrons are in the <b>${ion}</b> ion? (${nm}: atomic number ${p})`, String(e), [[String(p), `This is the number of electrons in a NEUTRAL ${nm} atom. The ion has a charge, so it has ${c > 0 ? 'lost' : 'gained'} electrons.`], [String(p + c), 'The charge was applied the wrong way round. A positive charge means electrons were LOST; a negative charge means they were GAINED.'], [String(A), 'This is the mass number, not the number of electrons.']], [`A neutral ${nm} atom has ${p} electrons (same as protons).`, `The charge ${rvCh(c)} means it ${c > 0 ? `LOST ${Math.abs(c)}` : `GAINED ${Math.abs(c)}`} electron${Math.abs(c) > 1 ? 's' : ''}: ${p} ${c > 0 ? '−' : '+'} ${Math.abs(c)} = <b>${e}</b>.`]],
    [`An atom of ${nm} has atomic number <b>${p}</b> and mass number <b>${A}</b>. How many neutrons does it have?`, String(n), [[String(A + p), 'This adds instead of subtracting.'], [String(p), 'This is the number of protons.'], [String(A), 'This is the mass number itself.'], [String(n + 2), 'Recheck the subtraction: mass number minus atomic number.']], [`Neutrons = mass number − atomic number = ${A} − ${p} = <b>${n}</b>.`]],
  ][v];
  return rvmc('atomic', V[0], V[1], V[2], steps(base, ...V[3]), { lvl: 2, key: 'rvion|' + sy + v }); });

// ═══════════════════ SCIENCE: oxidation numbers, empirical formulas, temperature ═══════════════════
// [formula, target symbol, target count, [[symbol, count, oxidation number]...]]
const RV_OX = [['K2CrO4', 'Cr', 1, [['K', 2, 1], ['O', 4, -2]]], ['KMnO4', 'Mn', 1, [['K', 1, 1], ['O', 4, -2]]], ['H2SO4', 'S', 1, [['H', 2, 1], ['O', 4, -2]]], ['HNO3', 'N', 1, [['H', 1, 1], ['O', 3, -2]]],
  ['Na2CO3', 'C', 1, [['Na', 2, 1], ['O', 3, -2]]], ['K2Cr2O7', 'Cr', 2, [['K', 2, 1], ['O', 7, -2]]], ['H3PO4', 'P', 1, [['H', 3, 1], ['O', 4, -2]]], ['SO2', 'S', 1, [['O', 2, -2]]], ['NH3', 'N', 1, [['H', 3, 1]]],
  ['Fe2O3', 'Fe', 2, [['O', 3, -2]]], ['NaClO', 'Cl', 1, [['Na', 1, 1], ['O', 1, -2]]], ['KClO3', 'Cl', 1, [['K', 1, 1], ['O', 3, -2]]], ['MnO2', 'Mn', 1, [['O', 2, -2]]], ['CaCO3', 'C', 1, [['Ca', 1, 2], ['O', 3, -2]]]];
const rvOx = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
addGen('reactions', () => { const [f, t, tc, others] = R.pick(RV_OX), sum = others.reduce((s, [, c, o]) => s + c * o, 0), ans = -sum / tc, noSub = -others.reduce((s, [, , o]) => s + o, 0);
  const ws = [[rvOx(-ans), 'The sign is reversed. The other atoms’ charges must be CANCELLED, so the unknown has the opposite sign of their total.'], [rvOx(noSub), 'This ignores the subscripts (the small numbers that tell how many of each atom there are).'], [rvOx(ans + (ans > 0 ? 1 : -1)), 'This is one off; recheck the total of the other atoms.'], [rvOx(ans + (ans > 0 ? -2 : 2)), 'This is two off; recount the oxygen atoms (each is −2).'], [rvOx(-sum), `This is the total for all ${tc} ${t} atoms together; divide by ${tc} to get the value for ONE ${t} atom.`]].filter(x => x[0] !== rvOx(ans));
  if (tc > 1) ws.unshift(ws.pop());
  return rvmc('reactions', `What is the oxidation number of <b>${t}</b> in <b>${rvSub(f)}</b>?`, rvOx(ans), ws,
    steps(`Rule: in a neutral compound, all the oxidation numbers add up to <b>0</b>.`,
      `Use the known values: ${others.map(([s, c, o]) => `${s} is ${rvOx(o)}${c > 1 ? ` (and there are ${c}, so ${c} × ${rvOx(o)} = ${rvOx(c * o)})` : ''}`).join('; ')}. Total of the known atoms: <b>${rvOx(sum)}</b>.`,
      `Let the oxidation number of ${t} be x. There ${tc > 1 ? `are ${tc} ${t} atoms` : `is 1 ${t} atom`}: ${tc > 1 ? tc : ''}x + (${rvOx(sum)}) = 0, so ${tc > 1 ? tc : ''}x = ${rvOx(-sum)}${tc > 1 ? ` and x = ${rvOx(-sum)} ÷ ${tc}` : ''}.`,
      `The oxidation number of ${t} is <b>${rvOx(ans)}</b>.`)
    + `<p class="trap">Usual known values: group 1 metals (H, Na, K) are +1, group 2 metals (Ca, Mg) are +2, and oxygen is −2.</p>`, { lvl: 3, key: 'rvox|' + f, ordered: true }); });
const RV_NONEMP = [['C2H4', 'CH2'], ['C6H12O6', 'CH2O'], ['C2H4O2', 'CH2O'], ['H2O2', 'HO'], ['N2O4', 'NO2'], ['C6H6', 'CH'], ['C4H8', 'CH2'], ['C2H6', 'CH3'], ['B2H6', 'BH3'], ['C4H10', 'C2H5'], ['C8H18', 'C4H9'], ['P4O10', 'P2O5']];
const RV_EMP = ['C3H8', 'CH4', 'H2O', 'CO2', 'NO2', 'C2H6O', 'C5H12', 'NH3', 'C3H8O'];
const rvSubs = f => [...f.matchAll(/[A-Z][a-z]?(\d*)/g)].map(m => +(m[1] || 1));
addGen('bonding',
  () => { const emp = R.pick(RV_EMP), three = R.sample(RV_NONEMP, 3);
    return rvmc('bonding', 'Which of the following is an <b>empirical</b> formula?', rvSub(emp),
      three.map(([m, e]) => [rvSub(m), `All its subscripts (${rvSubs(m).join(', ')}) can be divided by ${rvSubs(m).reduce(gcd)}, so it reduces to ${rvSub(e)}. It is a molecular formula, not an empirical one.`]),
      steps(`An <b>empirical formula</b> shows the SIMPLEST whole-number ratio of atoms. Its subscripts cannot all be divided by the same number (greater than 1).`,
        `Test each choice: find the largest number that divides all its subscripts.`,
        `${rvSub(emp)}: subscripts ${rvSubs(emp).join(', ')}; nothing larger than 1 divides all of them, so it is already in simplest form. It is the empirical formula.`), { lvl: 2, key: 'rvemp1|' + emp + three.map(x => x[0]) }); },
  () => { const [m, e] = R.pick(RV_NONEMP), g = rvSubs(m).reduce(gcd), others = R.sample([...new Set(RV_NONEMP.map(x => x[1]).concat(RV_EMP))].filter(x => x !== e), 2);
    return rvmc('bonding', `What is the empirical formula of a compound whose molecular formula is <b>${rvSub(m)}</b>?`, rvSub(e),
      [[rvSub(m), 'This is the molecular formula itself; it has not been reduced to the simplest ratio.'], ...others.map(o => [rvSub(o), 'This has a different ratio of atoms.'])],
      steps(`The empirical formula is the simplest whole-number ratio, so divide every subscript by their greatest common factor.`,
        `Subscripts of ${rvSub(m)}: ${rvSubs(m).join(', ')}. Their GCF is <b>${g}</b>.`, `Divide each by ${g}: ${rvSubs(m).map(s => s / g).join(', ')} → <b>${rvSub(e)}</b> (a subscript of 1 is not written).`), { lvl: 2, key: 'rvemp2|' + m }); },
);
addGen('units', () => { const v = R.int(0, 3); let q, ans, ws, st;
  if (v === 0) { const C = R.pick([-10, 0, 10, 25, 37, 50, 100]); ans = `${C + 273} K`; q = `What is <b>${neg(C)} °C</b> on the Kelvin scale?`; ws = [[`${C - 273 < 0 ? '−' : ''}${Math.abs(C - 273)} K`, 'This subtracts 273. To go from Celsius to Kelvin you ADD 273.'], [`${C + 100} K`, 'The Kelvin and Celsius scales are 273 apart, not 100.'], ['273 K', '273 K is 0 °C only.']]; st = [`Kelvin and Celsius degrees are the same size; the scales are just shifted by 273. 0 °C = 273 K.`, `So K = °C + 273 = ${neg(C)} + 273 = <b>${C + 273} K</b>.`, 'Note: Kelvin has no negative values and no degree sign (write “K”, not “°K”).']; }
  else if (v === 1) { const K = R.pick([200, 250, 300, 310, 350, 373, 400]); ans = `${neg(K - 273)} °C`; q = `What is <b>${K} K</b> in degrees Celsius?`; ws = [[`${K + 273} °C`, 'This adds 273. To go from Kelvin to Celsius you SUBTRACT 273.'], [`${K - 100} °C`, 'The scales are 273 apart, not 100.'], [`${neg(K - 273 + 10)} °C`, 'Recheck the subtraction.']]; st = [`°C = K − 273.`, `${K} − 273 = <b>${neg(K - 273)} °C</b>.`]; }
  else if (v === 2) { const C = R.pick([-40, -10, 10, 20, 25, 30, 35, 40, 100]), F = C * 9 / 5 + 32; ans = `${neg(F)} °F`; q = `Convert <b>${neg(C)} °C</b> to degrees Fahrenheit.`; ws = [[`${neg(fmt(Math.round((C * 5 / 9 + 32) * 10) / 10))} °F`, 'This multiplies by 5/9 instead of 9/5. Fahrenheit degrees are smaller, so the number gets bigger: use 9/5.'], [`${neg(C + 32)} °F`, 'This adds 32 but forgets to multiply by 9/5.'], [`${neg((C + 32) * 9 / 5)} °F`, 'This adds 32 BEFORE multiplying; multiply first, then add 32.']]; st = [`Formula: <b>°F = (9/5 × °C) + 32</b>.`, `9/5 × ${neg(C)} = ${neg(C * 9 / 5)}.`, `${neg(C * 9 / 5)} + 32 = <b>${neg(F)} °F</b>.`]; }
  else { const C = R.pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 100]), F = C * 9 / 5 + 32; ans = `${C} °C`; q = `Convert <b>${F} °F</b> to degrees Celsius.`; ws = [[`${fmt(F * 5 / 9 - 32)} °C`, 'This multiplies first and subtracts 32 after; you must subtract 32 FIRST.'], [`${fmt(F - 32)} °C`, 'This subtracts 32 but forgets to multiply by 5/9.'], [`${fmt((F - 32) * 9 / 5)} °C`, 'This multiplies by 9/5; going from °F to °C uses 5/9.']]; st = [`Formula: <b>°C = 5/9 × (°F − 32)</b>. Subtract 32 first.`, `${F} − 32 = ${F - 32}.`, `5/9 × ${F - 32} = <b>${C} °C</b>.`]; }
  return rvmc('units', q, ans, ws, steps(...st), { lvl: 1, key: 'rvtemp|' + q }); });

// ═══════════════════ SCIENCE: concept questions with full reasons ═══════════════════
// [topic, question, answer, [[wrong, why]...], [explanation steps]]
const RV_SCI = [
  ['tropism', 'In a leaf, the column-shaped cells packed tightly just below the upper surface, where MOST photosynthesis happens, form the', 'palisade layer', [['spongy layer', 'loosely packed cells with air spaces, mainly for gas exchange'], ['cuticle', 'a waxy, waterproof coating with no chloroplasts'], ['lower epidermis', 'a thin protective skin that holds most of the stomata']], ['Photosynthesis needs light, and the top of the leaf gets the most light.', 'The palisade cells sit right under the upper surface and are packed with chloroplasts, so they do most of the photosynthesis.']],
  ['thermo', 'A salt dissolves in water, and the beaker becomes noticeably COLDER. The dissolving process is', 'endothermic, because it absorbs heat from the water', [['exothermic, because it releases heat into the water', 'If heat were released, the water would get WARMER'], ['exothermic, because it absorbs heat from the water', 'Absorbing heat is the definition of endothermic, not exothermic'], ['endothermic, because it releases heat into the water', 'Endothermic means taking heat IN, not giving it out']], ['If the water gets colder, heat is leaving the water.', 'That heat is going INTO the dissolving process, which is called <b>endothermic</b> (endo = in). Exothermic (exo = out) processes warm their surroundings.']],
  ['body_systems', 'Which type of muscle is found ONLY in the walls of the heart?', 'cardiac muscle', [['skeletal muscle', 'attached to bones and moved by choice (voluntary)'], ['smooth muscle', 'found in the walls of the stomach, intestines and blood vessels, not in the heart'], ['voluntary muscle', 'another name for skeletal muscle; the heart beats without conscious control']], ['There are three muscle types: skeletal (voluntary, on bones), smooth (involuntary, in hollow organs) and cardiac (involuntary, heart only).', 'Cardiac muscle never tires and beats on its own. It is found only in the heart.']],
  ['organization', 'Which of these is an ABIOTIC factor in a pond ecosystem?', 'water temperature', [['algae', 'living organisms, so biotic'], ['frogs', 'living animals, so biotic'], ['bacteria', 'living microorganisms, so biotic']], ['Biotic = living (bio = life). Abiotic = non-living (a- = not).', 'Water temperature is a physical condition, not a living thing, so it is abiotic. Sunlight, soil, pH and oxygen level are other examples.']],
  ['organization', 'In an energy pyramid, which level contains the MOST available energy?', 'producers (green plants and algae)', [['primary consumers (plant eaters)', 'they receive only about 10% of the producers’ energy'], ['top predators', 'they are at the top, where the least energy remains'], ['secondary consumers', 'they are two steps away from the energy source']], ['Producers capture energy directly from sunlight, so they form the wide base of the pyramid.', 'At each step up, about 90% of the energy is lost (mostly as heat), so each higher level has much less. The base, the producers, has the most.']],
  ['organization', 'A tick feeding on the blood of a dog is an example of', 'parasitism', [['mutualism', 'both partners benefit; the dog does not benefit here'], ['commensalism', 'one benefits and the other is NOT affected; the dog is harmed'], ['predation', 'the predator kills and eats its prey; the tick lives on the dog without killing it']], ['Ask two questions: who benefits, and who is harmed?', 'The tick benefits (food) and the dog is harmed (blood loss, disease), but the dog is not killed. That is <b>parasitism</b>.']],
  ['taxonomy', 'Which list goes from the LARGEST (most general) to the SMALLEST group?', 'Kingdom, Phylum, Class, Order', [['Phylum, Kingdom, Class, Order', 'Kingdom is larger than phylum, so it must come first'], ['Class, Order, Phylum, Kingdom', 'This list goes mostly from small to large'], ['Order, Family, Class, Phylum', 'Class is larger than order and family']], ['The order is: <b>K</b>ingdom, <b>P</b>hylum, <b>C</b>lass, <b>O</b>rder, <b>F</b>amily, <b>G</b>enus, <b>S</b>pecies.', 'Memory aid: “<b>K</b>ing <b>P</b>hilip <b>C</b>ame <b>O</b>ver <b>F</b>or <b>G</b>ood <b>S</b>oup.” Each group is inside the one before it.']],
  ['taxonomy', 'Viruses are NOT considered living cells mainly because they', 'can reproduce only inside a living host cell', [['contain DNA or RNA', 'having genetic material is a trait of living things, so it does not explain why viruses are excluded'], ['are too small to see with a light microscope', 'size does not decide whether something is alive; many bacteria are tiny too'], ['cause diseases', 'many living bacteria and fungi also cause disease']], ['Living things can carry out life processes on their own: getting energy, growing and reproducing.', 'A virus has no cell parts of its own. It must take over a host cell to make copies of itself, so it is not considered a free-living cell.']],
  ['tropism', 'Water and minerals travel from the roots up to the leaves through the', 'xylem', [['phloem', 'carries FOOD (sugars) made in the leaves to other parts of the plant'], ['stomata', 'tiny pores in leaves for gas exchange, not tubes for water'], ['cambium', 'a growing layer that makes new xylem and phloem cells']], ['Plants have two kinds of transport tubes: xylem and phloem.', 'Memory aid: <b>x</b>ylem carries water up like a straw; <b>ph</b>loem carries <b>f</b>ood (“ph” sounds like “f”).']],
  ['body_systems', 'A long-term lack of vitamin C in the diet causes', 'scurvy', [['rickets', 'caused by lack of vitamin D (soft, weak bones)'], ['beriberi', 'caused by lack of vitamin B1 (thiamine)'], ['night blindness', 'caused by lack of vitamin A']], ['Each deficiency disease is linked to one vitamin.', 'Vitamin C (from citrus fruits, guava and calamansi) keeps gums and skin healthy; without it, gums bleed and wounds heal slowly. That disease is <b>scurvy</b>.']],
  ['body_systems', 'Which blood vessels carry blood AWAY from the heart?', 'arteries', [['veins', 'carry blood BACK to the heart'], ['capillaries', 'tiny vessels where materials are exchanged with cells'], ['valves', 'flaps that stop blood flowing backward; they are not vessels']], ['Memory aid: <b>A</b>rteries carry blood <b>A</b>way from the heart.', 'Veins return blood to the heart, and capillaries connect arteries to veins.']],
  ['cell', 'An enzyme’s activity rises as temperature increases up to about 37–40 °C, then drops sharply at higher temperatures. Why does it drop?', 'High heat changes the enzyme’s shape (denatures it).', [['The enzyme runs out of energy.', 'enzymes are not fuel; they are not used up in reactions'], ['Molecules move more slowly at high temperatures.', 'the opposite is true: molecules move FASTER when hotter'], ['The enzyme turns into a carbohydrate.', 'enzymes are proteins and do not become carbohydrates']], ['Enzymes are proteins with a specific shape. The substrate fits the enzyme’s active site like a key in a lock.', 'Too much heat breaks the bonds holding that shape. The active site changes and the substrate no longer fits, so activity falls. This is called <b>denaturation</b>.']],
  ['reactions', 'Which of these is a CHEMICAL change?', 'an iron nail rusting', [['ice melting', 'only the state changes; it is still water (physical)'], ['sugar dissolving in water', 'the sugar is still sugar and can be recovered by evaporation (physical)'], ['water boiling', 'only the state changes, from liquid to gas (physical)']], ['A chemical change makes a NEW substance. Signs include a color change, gas, heat or light, or a precipitate.', 'Rust (iron oxide) is a new substance formed when iron reacts with oxygen and water, so rusting is a chemical change.']],
  ['mixtures', 'Which method separates the parts of a liquid mixture by their different BOILING POINTS?', 'distillation', [['filtration', 'separates by particle size (a solid from a liquid)'], ['chromatography', 'separates by how far substances travel on paper or another medium'], ['decantation', 'pours off a liquid from settled solids']], ['Distillation heats the mixture: the part with the lower boiling point turns to vapor first.', 'The vapor is cooled in a condenser and collected separately. This is how alcohol and water can be separated.']],
  ['mixtures', 'Which describes a PHYSICAL property of table salt?', 'It forms white cube-shaped crystals.', [['It is made of sodium and chlorine.', 'this describes its composition, what it is made of'], ['It reacts with silver nitrate to form a white solid.', 'reacting to form a new substance is a chemical property'], ['It can be broken down by electricity into sodium and chlorine.', 'breaking down into new substances is a chemical property']], ['A physical property can be observed WITHOUT changing the substance into something new: color, shape, smell, melting point.', 'Seeing that salt forms white crystals does not change the salt, so that is a physical property.']],
  ['kmt', 'Tiny dust specks seen in a sunbeam dart about in random directions. This is mainly because', 'invisible air molecules keep bumping into them', [['the dust specks are alive', 'dust is not alive; non-living particles move this way too'], ['the dust specks attract one another', 'attraction would pull them together, not scatter them randomly'], ['sunlight pushes them forward', 'light would push them in one direction, not randomly']], ['This zigzag movement is called <b>Brownian motion</b>.', 'Fast-moving air molecules hit each speck unevenly from all sides, so the speck is pushed this way and that. It is evidence that particles of matter are always moving.']],
  ['kmt', 'Gases diffuse (spread out) faster than liquids because gas particles', 'are far apart and move freely at high speed', [['are larger than liquid particles', 'gas particles are not bigger; the same substance has the same particles in any state'], ['are heavier than liquid particles', 'heavier particles would move more slowly'], ['stick closely together', 'that describes solids and, partly, liquids']], ['In a gas, particles are far apart with very weak attractions, so they move quickly in all directions.', 'In a liquid, particles are close together and keep bumping into neighbours, so they spread out more slowly.']],
  ['matter_phases', 'While a block of ice is melting at 0 °C, what happens to its temperature?', 'It stays at 0 °C until all the ice has melted.', [['It rises steadily the whole time.', 'during a change of state the temperature stays the same'], ['It falls below 0 °C.', 'the ice is absorbing heat, so it cannot get colder'], ['It rises to 100 °C immediately.', '100 °C is the boiling point of water']], ['During melting, the heat being absorbed is used to break the attractions between particles, not to make them move faster.', 'Since temperature measures particle speed, the temperature stays flat at the melting point until all the solid is gone (a flat part on a heating curve).']],
  ['atomic', 'All isotopes of carbon have the same number of', 'protons', [['neutrons', 'isotopes DIFFER in their number of neutrons'], ['mass number', 'mass number changes when the number of neutrons changes'], ['protons plus neutrons', 'that is the mass number, which differs between isotopes']], ['Isotopes are atoms of the same element with different numbers of neutrons (for example carbon-12 and carbon-14).', 'The number of protons (the atomic number) decides which element it is, so every carbon atom has 6 protons.']],
  ['acids', 'A solution has a pH of 3. It is', 'acidic', [['basic', 'basic solutions have pH above 7'], ['neutral', 'neutral solutions have pH exactly 7'], ['a pure element', 'pH describes solutions, not whether something is an element']], ['The pH scale goes from 0 to 14: below 7 is acidic, 7 is neutral, above 7 is basic.', 'pH 3 is below 7, so the solution is <b>acidic</b> (like vinegar or calamansi juice).']],
  ['mixtures', 'Which of the following is a COMPOUND?', 'carbon dioxide (CO₂)', [['oxygen gas (O₂)', 'made of only one element (oxygen), so it is an element'], ['helium (He)', 'a single element'], ['iron (Fe)', 'a single element']], ['A compound contains TWO OR MORE different elements chemically joined.', 'CO₂ contains carbon and oxygen bonded together, so it is a compound. O₂ has two atoms, but both are oxygen, so it is still an element.']],
  ['bonding', 'What is the shape of a methane (CH₄) molecule?', 'tetrahedral', [['linear', 'linear molecules have two bonds pointing in opposite directions (like CO₂)'], ['trigonal planar', 'that shape has three bonds on a flat plane (like BF₃)'], ['square planar', 'four bonds on a flat plane would squeeze the electron pairs closer than needed']], ['Carbon in CH₄ has four bonding pairs of electrons and no lone pairs.', 'Electron pairs push each other as far apart as possible. For four pairs, that is a <b>tetrahedron</b> with 109.5° angles. CCl₄ has the same shape.']],
  ['bonding', 'The attraction between NONPOLAR molecules, such as I₂ or CH₄, is mainly', 'London dispersion forces', [['hydrogen bonding', 'needs H bonded to N, O or F'], ['dipole–dipole attraction', 'needs POLAR molecules with permanent partial charges'], ['ionic bonding', 'happens between ions, not between neutral molecules']], ['Nonpolar molecules have no permanent charges.', 'But their electrons move, creating brief, temporary dipoles that attract neighbouring molecules. These weak attractions are <b>London dispersion forces</b>, and every molecule has them.']],
  ['reactions', 'Which statement best describes a catalyst?', 'It speeds up a reaction without being used up.', [['It is a reactant that is used up in the reaction.', 'a catalyst is recovered unchanged at the end'], ['It slows down the reaction.', 'that is an inhibitor'], ['It raises the activation energy.', 'a catalyst LOWERS the activation energy; that is why the reaction goes faster']], ['A catalyst provides an easier path for the reaction, with lower activation energy.', 'It takes part in the reaction but is unchanged at the end, so a small amount can be used again and again (enzymes are biological catalysts).']],
  ['genetics', 'Which statement correctly describes the relationship of DNA, genes and chromosomes?', 'Chromosomes are made of DNA, and genes are short sections of that DNA.', [['Genes are made of chromosomes.', 'it is the other way around: chromosomes contain genes'], ['DNA is made of chromosomes and genes.', 'DNA is the material; chromosomes and genes are made OF DNA'], ['Chromosomes are found inside genes.', 'genes are found ON chromosomes']], ['Think from largest to smallest: a <b>chromosome</b> is one long, coiled DNA molecule.', 'A <b>gene</b> is one short section of that DNA that codes for one trait. So chromosome → DNA → gene.']],
  ['genetics', 'The observable traits of an organism, such as flower color or height, make up its', 'phenotype', [['genotype', 'the allele combination (like Tt), which you cannot see directly'], ['allele', 'one version of a gene'], ['karyotype', 'a picture of an organism’s full set of chromosomes']], ['<b>Pheno</b>type = what is <b>shown</b> (appearance). <b>Geno</b>type = the <b>genes</b> (letters like TT, Tt, tt).', 'Flower color can be seen, so it is part of the phenotype.']],
  ['meiosis', 'Which process produces FOUR genetically different cells, each with HALF the chromosome number?', 'meiosis', [['mitosis', 'produces two identical cells with the SAME number'], ['binary fission', 'how bacteria divide into two identical cells'], ['fertilization', 'joins two cells; it does not divide one']], ['Meiosis has two divisions (meiosis I and II), so one cell becomes <b>four</b>.', 'Crossing over and random sorting of chromosomes make each cell genetically different, and each has half the chromosomes. These are the sex cells.']],
  ['tropism', 'The growth of a plant stem toward a sunny window is called', 'phototropism', [['geotropism', 'growth in response to gravity (roots grow down)'], ['hydrotropism', 'growth toward water'], ['thigmotropism', 'growth in response to touch (vines curling around a support)']], ['<b>Tropism</b> = growth toward or away from a stimulus. The prefix names the stimulus.', '<b>Photo</b> = light, so growing toward light is <b>phototropism</b>.']],
  ['atmosphere', 'The greenhouse effect becomes stronger mainly because of increasing amounts of ___ in the atmosphere.', 'carbon dioxide', [['oxygen', 'oxygen does not trap much heat'], ['nitrogen', 'nitrogen is the most common gas, but it does not trap heat'], ['argon', 'argon is an inert gas that does not trap heat']], ['Sunlight passes through the atmosphere and warms the Earth. The Earth gives off heat (infrared rays).', 'Greenhouse gases such as carbon dioxide and methane absorb that heat and keep it in. Burning fossil fuels adds more CO₂, which strengthens the effect.']],
  ['taxonomy', 'Organisms whose cells have NO nucleus, such as bacteria, belong to kingdom', 'Monera', [['Protista', 'protists have a true nucleus (eukaryotes)'], ['Fungi', 'fungi have a true nucleus'], ['Plantae', 'plant cells have a true nucleus']], ['Cells without a nucleus are <b>prokaryotic</b>; their DNA floats in the cytoplasm.', 'In the five-kingdom system, all prokaryotes (bacteria) are grouped in kingdom <b>Monera</b>, the most primitive kingdom.']],
  ['body_systems', 'The process in which cartilage is gradually replaced by bone is called', 'ossification', [['peristalsis', 'wave-like muscle movements that push food through the digestive tract'], ['osmosis', 'movement of water across a membrane'], ['phagocytosis', 'a cell engulfing particles, such as white blood cells eating bacteria']], ['A baby’s skeleton is partly made of soft cartilage.', 'As the child grows, minerals such as calcium are deposited and the cartilage hardens into bone. This is <b>ossification</b> (from “os”, Latin for bone).']],
  ['gas_laws', 'If the product of two quantities always equals the same constant (for example, P × V of a gas at constant temperature), the quantities are', 'inversely proportional', [['directly proportional', 'in a direct proportion the RATIO is constant, and both rise together'], ['always equal', 'the product is constant, not the quantities themselves'], ['unrelated', 'a constant product means they are closely related']], ['If x × y = constant, then when x doubles, y must halve to keep the product the same.', 'One goes up while the other goes down: that is an <b>inverse proportion</b> (Boyle’s law: P₁V₁ = P₂V₂).']],
  ['genetics', 'In humans, whether a baby is a boy or a girl depends on', 'whether the sperm carries an X or a Y chromosome', [['whether the egg carries an X or a Y chromosome', 'every egg carries an X; the mother has no Y to give'], ['the age of the mother', 'age does not decide the sex chromosomes'], ['the time of day of fertilization', 'timing does not decide the chromosomes']], ['Females are XX, so every egg carries an <b>X</b>.', 'Males are XY, so half the sperm carry X and half carry Y. X sperm + egg → XX (girl); Y sperm + egg → XY (boy). The sperm decides.']],
  ['cell', 'Which organelle releases energy from food through cellular respiration?', 'mitochondrion', [['chloroplast', 'captures light energy to MAKE food (photosynthesis)'], ['ribosome', 'makes proteins'], ['vacuole', 'stores water, food and wastes']], ['Cellular respiration breaks down glucose using oxygen and releases energy (ATP).', 'This happens in the <b>mitochondria</b>, the “powerhouse of the cell”. Photosynthesis : chloroplast :: respiration : mitochondrion.']],
  ['body_systems', 'Which organ filters wastes such as urea from the blood and forms urine?', 'kidney', [['liver', 'makes urea and bile, but does not filter blood into urine'], ['stomach', 'part of the digestive system; it breaks down food'], ['large intestine', 'absorbs water from undigested food']], ['The excretory system removes wastes produced by the body’s cells.', 'The <b>kidneys</b> filter the blood, keep useful substances, and send urea and extra water out as urine.']],
  ['natural_selection', 'Which idea is part of Darwin’s theory of natural selection?', 'Individuals best suited to their environment are more likely to survive and reproduce.', [['Traits acquired during a lifetime are passed to offspring.', 'this was Lamarck’s idea (for example, giraffes stretching their necks)'], ['All individuals of a species are exactly alike.', 'Darwin’s theory depends on VARIATION among individuals'], ['Organisms change on purpose to meet their needs.', 'variation is random; nature “selects” among what already exists']], ['Darwin’s main points: individuals vary, many more are born than can survive, and those with helpful traits survive and reproduce more.', 'Over many generations, helpful inherited traits become more common: “survival of the fittest”.']],
];
for (const tp of [...new Set(RV_SCI.map(x => x[0]))]) addGen(tp, () => { const [t, q, a, ws, st] = R.pick(RV_SCI.filter(x => x[0] === tp));
  return rvmc(t, q, a, ws.map(([w, why]) => [w, why.charAt(0).toUpperCase() + why.slice(1) + '.']), steps(...st), { lvl: 2, key: 'rvsci|' + q }); });

// ═══════════════════ Focus: give the review-class formats extra weight ═══════════════════
// Each topic picks a generator at random, so listing a generator more than once makes it come up more often.
// RV_WEIGHT = 3 means each review-class generator is about three times as likely as an older one in the same topic.
const RV_WEIGHT = 3;
(function () {
  const isRv = f => /rvmc|rvq\(|R\.pick\(fns\)|rvAlt|rvAgree/.test(f.toString());
  for (const t of Object.keys(GEN)) { const extra = GEN[t].filter(isRv); for (let k = 1; k < RV_WEIGHT; k++) GEN[t].push(...extra); }
})();
