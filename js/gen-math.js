// Parametric generators — MATH. Each returns a question object via mc().
const GEN = {};
const addGen = (topic, ...fns) => { (GEN[topic] = GEN[topic] || []).push(...fns); };
const steps = (...lines) => '<ol class="steps">' + lines.map(l => `<li>${l}</li>`).join('') + '</ol>';

// ── ORDER OF OPERATIONS
addGen('order_ops',
  () => { const a = R.int(2, 20), b = R.int(2, 9), c = R.int(2, 9), d = R.int(1, 15);
    const ans = a + b * c - d, ltr = (a + b) * c - d;
    return mc('order_ops', `Evaluate: <b>${a} + ${b} × ${c} − ${d}</b>`, ans, [ltr, a + b * (c - d), ans + b],
      steps(`Multiply first: ${b} × ${c} = ${b * c}`, `Then add/subtract left to right: ${a} + ${b * c} − ${d} = <b>${ans}</b>`) +
      `<p class="trap">Trap: working left to right gives ${ltr}.</p>`); },
  () => { const c = R.int(2, 6), d = R.int(2, 5), q = R.int(2, 9), b = c * q, a = R.int(10, 40);
    const ans = a - q * d, wrong = Math.round((a - b) / c * d);
    return mc('order_ops', `Evaluate: <b>${a} − ${b} ÷ ${c} × ${d}</b>`, ans, [wrong, a - b / (c * d), ans + d, ans - d].map(fmt),
      steps(`÷ and × have equal priority, so go left to right: ${b} ÷ ${c} = ${q}`, `${q} × ${d} = ${q * d}`, `${a} − ${q * d} = <b>${ans}</b>`)); },
  () => { const a = R.int(2, 9), b = R.int(2, 9), c = R.int(2, 5), d = R.int(1, 9);
    const ans = (a + b) ** 2 - c * d;
    return mc('order_ops', `Evaluate: <b>(${a} + ${b})² − ${c} × ${d}</b>`, ans, [a * a + b * b - c * d, ((a + b) ** 2 - c) * d, (a + b) * 2 - c * d],
      steps(`Parentheses: ${a} + ${b} = ${a + b}`, `Exponent: ${a + b}² = ${(a + b) ** 2}`, `Multiply: ${c} × ${d} = ${c * d}`, `Subtract: ${(a + b) ** 2} − ${c * d} = <b>${ans}</b>`) +
      '<p class="trap">Trap: (a + b)² ≠ a² + b².</p>'); },
  () => { const a = R.int(2, 6), b = R.int(3, 12), c = R.int(1, b - 1), d = R.int(2, 9);
    const ans = a * (b - c) + d * d;
    return mc('order_ops', `Evaluate: <b>${a}(${b} − ${c}) + ${d}²</b>`, ans, [a * b - c + d * d, a * (b - c) + 2 * d, (a * (b - c) + d) ** 2],
      steps(`Parentheses: ${b} − ${c} = ${b - c}`, `Exponent: ${d}² = ${d * d}`, `Multiply: ${a} × ${b - c} = ${a * (b - c)}`, `Add: ${a * (b - c)} + ${d * d} = <b>${ans}</b>`)); },
);

// ── FRACTIONS, DECIMALS, RATIOS
addGen('fractions',
  () => { const b = R.int(2, 9), d = R.int(2, 9), a = R.int(1, b - 1 || 1), c = R.int(1, d - 1 || 1);
    const L = lcm(b, d), num = a * L / b + c * L / d, ans = frac(num, L);
    return mc('fractions', `Simplify: <b>${a}/${b} + ${c}/${d}</b>`, ans, [frac(a + c, b + d), frac(a * c, b * d), frac(num + 1, L), frac(a * d + c * b, b + d)],
      steps(`LCD of ${b} and ${d} is ${L}`, `${a}/${b} = ${a * L / b}/${L}; ${c}/${d} = ${c * L / d}/${L}`, `Add numerators: ${num}/${L} = <b>${ans}</b>`) +
      '<p class="trap">Trap: never add denominators.</p>'); },
  () => { const a = R.int(1, 8), b = R.int(a + 1, 9), c = R.int(1, 8), d = R.int(c + 1, 9);
    const ans = frac(a * d, b * c);
    return mc('fractions', `Simplify: <b>${a}/${b} ÷ ${c}/${d}</b>`, ans, [frac(a * c, b * d), frac(b * c, a * d), frac(a + d, b + c)],
      steps(`Dividing = multiplying by the reciprocal: ${a}/${b} × ${d}/${c}`, `= ${a * d}/${b * c} = <b>${ans}</b>`)); },
  () => { const a = R.int(1, 8), b = R.int(a + 1, 9), c = R.int(1, 8), d = R.int(c + 1, 9);
    const ans = frac(a * c, b * d);
    return mc('fractions', `Simplify: <b>${a}/${b} × ${c}/${d}</b>`, ans, [frac(a * d, b * c), frac(a + c, b + d), frac(a * c, b + d)],
      steps(`Multiply numerators: ${a} × ${c} = ${a * c}`, `Multiply denominators: ${b} × ${d} = ${b * d}`, `${a * c}/${b * d} = <b>${ans}</b>`)); },
  () => { const a = R.int(1, 5), b = R.int(a + 1, 7), unit = R.int(5, 40), total = (a + b) * unit;
    const names = R.pick([['Ana', 'Ben'], ['Carla', 'Dino'], ['Ella', 'Franco']]);
    return mc('fractions', `₱${total} is shared between ${names[0]} and ${names[1]} in the ratio ${a} : ${b}. How much does ${names[1]} get?`, '₱' + b * unit,
      ['₱' + a * unit, '₱' + Math.round(total / 2), '₱' + (b * unit + unit), '₱' + Math.round(total * b / (a + b + 1))],
      steps(`Total parts = ${a} + ${b} = ${a + b}`, `One part = ${total} ÷ ${a + b} = ${unit}`, `${names[1]}: ${b} × ${unit} = <b>₱${b * unit}</b>`)); },
  () => { const a = R.int(2, 9), b = R.int(2, 9), k = R.int(2, 6), d = b * k;
    return mc('fractions', `Solve the proportion: <b>${a}/${b} = x/${d}</b>`, a * k, numWrongs(a * k, { extra: [a + d - b, d / a] }),
      steps(`Cross multiply: ${b}x = ${a} × ${d} = ${a * d}`, `x = ${a * d} ÷ ${b} = <b>${a * k}</b>`)); },
  () => { const [dec, f] = R.pick([['0.25', '1/4'], ['0.75', '3/4'], ['0.125', '1/8'], ['0.375', '3/8'], ['0.6', '3/5'], ['0.45', '9/20'], ['0.625', '5/8'], ['0.35', '7/20'], ['0.875', '7/8'], ['0.04', '1/25']]);
    const all = ['1/4', '3/4', '1/8', '3/8', '3/5', '9/20', '5/8', '7/20', '7/8', '1/25', '2/5', '1/3'];
    return mc('fractions', `Which fraction equals <b>${dec}</b>?`, f, R.shuffle(all.filter(x => x !== f)),
      steps(`Write ${dec} over a power of 10: ${dec} = ${Math.round(parseFloat(dec) * 1000)}/1000`, `Simplify → <b>${f}</b>`)); },
);

// ── PERCENT
addGen('percent',
  () => { const p = R.pick([5, 10, 12, 15, 20, 25, 30, 35, 40, 60, 75]), n = R.pick([40, 60, 80, 120, 160, 200, 240, 360, 400, 480]);
    const ans = p * n / 100;
    return mc('percent', `What is <b>${p}%</b> of <b>${n}</b>?`, fmt(ans), numWrongs(ans, { extra: [n / p, p * n / 10, n - ans] }),
      steps(`Convert: ${p}% = ${p / 100}`, `${p / 100} × ${n} = <b>${fmt(ans)}</b>`)); },
  () => { const o = R.pick([20, 40, 50, 80, 120, 200, 250, 400, 500, 800]), p = R.pick([10, 20, 25, 40, 50, 60, 75]), up = Math.random() < 0.5;
    const n = up ? o * (1 + p / 100) : o * (1 - p / 100);
    const wrongBase = Math.round(Math.abs(n - o) / n * 100);
    return mc('percent', `A value changes from <b>${o}</b> to <b>${fmt(n)}</b>. What is the percent ${up ? 'increase' : 'decrease'}?`, p + '%',
      [wrongBase + '%', fmt(Math.abs(n - o)) + '%', (p + 5) + '%', (100 - p) + '%'],
      steps(`Change = ${fmt(n)} − ${o} = ${fmt(n - o)}`, `Divide by the ORIGINAL: ${fmt(Math.abs(n - o))} ÷ ${o} = ${p / 100}`, `× 100% = <b>${p}%</b>`) +
      `<p class="trap">Trap: dividing by the new value gives ${wrongBase}%.</p>`); },
  () => { const price = R.pick([250, 400, 480, 600, 750, 800, 1200, 1500, 2000]), d = R.pick([10, 15, 20, 25, 30, 40]);
    const ans = price * (1 - d / 100);
    return mc('percent', `A bag costs ₱${price}. It is sold at <b>${d}% off</b>. What is the sale price?`, '₱' + fmt(ans),
      ['₱' + fmt(price * d / 100), '₱' + fmt(price - d), '₱' + fmt(price * (1 + d / 100)), '₱' + fmt(ans - 10)],
      steps(`Discount = ${d}% × ${price} = ${fmt(price * d / 100)}`, `Sale price = ${price} − ${fmt(price * d / 100)} = <b>₱${fmt(ans)}</b>`, `(Shortcut: ${price} × ${(100 - d) / 100})`)); },
  () => { const whole = R.pick([20, 25, 40, 50, 80, 200]), p = R.pick([10, 15, 20, 30, 35, 45, 60, 85]);
    const part = whole * p / 100;
    return mc('percent', `<b>${fmt(part)}</b> is what percent of <b>${whole}</b>?`, p + '%', [fmt(whole / part * 100) + '%', (p + 10) + '%', fmt(part) + '%', (p / 10) + '%'],
      steps(`Percent = part ÷ whole × 100%`, `${fmt(part)} ÷ ${whole} = ${p / 100}`, `= <b>${p}%</b>`)); },
  () => { const orig = R.pick([200, 250, 400, 500, 800, 1000]), p = R.pick([20, 25, 50]), now = orig * (1 + p / 100);
    return mc('percent', `After a ${p}% increase, a price is ₱${now}. What was the original price?`, '₱' + orig,
      ['₱' + fmt(now * (1 - p / 100)), '₱' + fmt(now - p), '₱' + fmt(now * p / 100), '₱' + (orig + 50)],
      steps(`New = original × ${1 + p / 100}`, `Original = ${now} ÷ ${1 + p / 100} = <b>₱${orig}</b>`) +
      `<p class="trap">Trap: subtracting ${p}% of ${now} gives ₱${fmt(now * (1 - p / 100))} — wrong base.</p>`); },
);

// ── FACTORS, MULTIPLES, INTEGERS
addGen('factors',
  () => { const g = R.pick([2, 3, 4, 5, 6, 8, 9, 12]), a = g * R.int(2, 7), b0 = R.int(2, 9); let b = g * b0; if (gcd(a / g, b0) !== 1) b = g * (b0 + 1);
    const G = gcd(a, b);
    return mc('factors', `Find the GCF of <b>${a}</b> and <b>${b}</b>.`, G, [lcm(a, b), G * 2, Math.max(1, G / 2), g === G ? G + 1 : g].map(String),
      steps(`List or factor: ${a} and ${b}`, `Largest number dividing both = <b>${G}</b>`)); },
  () => { const a = R.pick([4, 6, 8, 9, 10, 12, 14, 15]), b = R.pick([6, 9, 10, 12, 15, 16, 18, 20]);
    if (a === b) return GEN.factors[1]();
    const L = lcm(a, b);
    return mc('factors', `Find the LCM of <b>${a}</b> and <b>${b}</b>.`, L, [a * b === L ? L * 2 : a * b, gcd(a, b), L / 2 === Math.floor(L / 2) ? L / 2 : L + a, L + b].map(String),
      steps(`Multiples of ${b}: ${b}, ${2 * b}, ${3 * b}, …`, `Smallest one also divisible by ${a}: <b>${L}</b>`)); },
  () => { const a = R.int(2, 9), b = R.int(2, 9), c = R.pick([1, 2, 3]);
    const val = (-a) * (-b) * (c % 2 ? -1 : 1) ;
    const expr = c % 2 ? `(−${a}) × (−${b}) × (−1)` : `(−${a}) × (−${b})`;
    return mc('factors', `Evaluate: <b>${expr}</b>`, neg(val), [neg(-val), neg(val + 1), neg(a + b)],
      steps(`Count the negative signs: ${c % 2 ? 'three (odd)' : 'two (even)'}`, `${c % 2 ? 'Odd → negative' : 'Even → positive'}: <b>${neg(val)}</b>`)); },
  () => { const a = R.int(3, 15), b = R.int(3, 15);
    const ans = -a - (-b);
    return mc('factors', `Evaluate: <b>−${a} − (−${b})</b>`, neg(ans), [neg(-a - b), neg(a - b), neg(a + b)],
      steps(`Subtracting a negative = adding: −${a} + ${b}`, `= <b>${neg(ans)}</b>`)); },
  () => { const d = R.pick([3, 4, 6, 9]); const good = d * R.int(12, 99);
    const bads = []; while (bads.length < 3) { const x = R.int(30, 900); if (x % d && !bads.includes(x)) bads.push(x); }
    const rule = { 3: 'sum of digits divisible by 3', 4: 'last two digits divisible by 4', 6: 'even AND divisible by 3', 9: 'sum of digits divisible by 9' }[d];
    return mc('factors', `Which number is divisible by <b>${d}</b>?`, good, bads, steps(`Rule for ${d}: ${rule}`, `<b>${good}</b> = ${d} × ${good / d}`)); },
);

// ── EXPONENTS
const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const sup = n => String(n).split('').map(c => SUP[c] || c).join('');
addGen('exponents',
  () => { const a = R.int(2, 9), b = R.int(2, 9);
    return mc('exponents', `Simplify: <b>x${sup(a)} · x${sup(b)}</b>`, 'x' + sup(a + b), ['x' + sup(a * b), '2x' + sup(a + b), 'x' + sup(Math.abs(a - b)), 'x' + sup(a + b + 1), 'x' + sup(a + b - 1)],
      steps('Same base, multiplying → ADD exponents', `${a} + ${b} = ${a + b} → <b>x${sup(a + b)}</b>`)); },
  () => { const a = R.int(2, 6), b = R.int(2, 5);
    return mc('exponents', `Simplify: <b>(x${sup(a)})${sup(b)}</b>`, 'x' + sup(a * b), ['x' + sup(a + b), 'x' + sup(a ** b), b + 'x' + sup(a), 'x' + sup(a * b + 1), 'x' + sup(a * b - 1)],
      steps('Power of a power → MULTIPLY exponents', `${a} × ${b} = ${a * b} → <b>x${sup(a * b)}</b>`)); },
  () => { const a = R.int(6, 12), b = R.int(2, 5);
    return mc('exponents', `Simplify: <b>x${sup(a)} ÷ x${sup(b)}</b>`, 'x' + sup(a - b), ['x' + sup(a + b), 'x' + sup(Math.round(a / b)), 'x' + sup(a * b), 'x' + sup(a - b + 1), 'x' + sup(a - b - 1)],
      steps('Same base, dividing → SUBTRACT exponents', `${a} − ${b} = ${a - b} → <b>x${sup(a - b)}</b>`)); },
  () => { const [b, n] = R.pick([[2, 3], [2, 4], [3, 2], [5, 2], [10, 3], [4, 2], [2, 5]]);
    const v = b ** n;
    return mc('exponents', `Evaluate: <b>${b}${sup(-n)}</b>`, '1/' + v, ['−' + v, '−' + b * n, String(v), '1/' + b * n],
      steps('A negative exponent means reciprocal: a⁻ⁿ = 1/aⁿ', `${b}${sup(n)} = ${v} → <b>1/${v}</b>`)); },
  () => { const m = R.pick([1.2, 2.5, 3.4, 4.5, 6.02, 7.8, 9.1]), e = R.int(2, 5);
    const val = Math.round(m * 10 ** e);
    return mc('exponents', `Write <b>${m} × 10${sup(e)}</b> in standard form.`, val.toLocaleString('en-US'),
      [Math.round(m * 10 ** (e - 1)).toLocaleString('en-US'), Math.round(m * 10 ** (e + 1)).toLocaleString('en-US'), String(m * e)],
      steps(`Move the decimal point ${e} places to the right`, `<b>${val.toLocaleString('en-US')}</b>`)); },
  () => { const r = R.int(4, 20), v = r * r;
    return mc('exponents', `Evaluate: <b>√${v} + ${R.pick([0, 0])}${''}</b>`.replace(' + 0', ''), r, [v / 2, r + 1, r - 1, 2 * r].map(String),
      steps(`Which number squared is ${v}? ${r} × ${r} = ${v}`, `√${v} = <b>${r}</b>`)); },
  () => { const a = R.int(2, 99);
    return mc('exponents', `Evaluate: <b>${a}⁰ + 1</b>`, '2', ['1', String(a + 1), '0'],
      steps('Any nonzero number to the power 0 equals 1', '1 + 1 = <b>2</b>')); },
);

// ── RATES / AVERAGES / WORD PROBLEMS
addGen('rates',
  () => { const v = R.pick([40, 45, 50, 60, 72, 80, 90]), t = R.pick([1.5, 2, 2.5, 3, 3.5, 4]);
    const d = v * t;
    return mc('rates', `A bus travels at <b>${v} km/h</b> for <b>${t} hours</b>. How far does it travel?`, fmt(d) + ' km', [fmt(v / t) + ' km', fmt(v + t) + ' km', fmt(d + v) + ' km', fmt(d / 2) + ' km'],
      steps('distance = rate × time', `${v} × ${t} = <b>${fmt(d)} km</b>`)); },
  () => { const v = R.pick([40, 50, 60, 75, 80]), t = R.pick([2, 3, 4, 5]), d = v * t;
    return mc('rates', `How long does it take to travel <b>${d} km</b> at <b>${v} km/h</b>?`, t + ' hours', [(t + 1) + ' hours', fmt(v / d * 10) + ' hours', (d * v / 1000) + ' hours', (t - 1) + ' hours'],
      steps('time = distance ÷ rate', `${d} ÷ ${v} = <b>${t} hours</b>`)); },
  () => { const n = R.int(4, 6); const xs = Array.from({ length: n }, () => R.int(70, 98)); let s = xs.reduce((a, b) => a + b, 0);
    const extra = (n - (s % n)) % n; xs[0] += extra; s += extra; const mean = s / n;
    return mc('rates', `A student’s quiz scores are <b>${xs.join(', ')}</b>. What is the average?`, mean, numWrongs(mean, { extra: [Math.round(s / (n - 1)), Math.round(s / (n + 1))] }),
      steps(`Sum = ${s}`, `Count = ${n}`, `Mean = ${s} ÷ ${n} = <b>${mean}</b>`)); },
  () => { const [a, b, t] = R.pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [2, 6, 1.5], [10, 15, 6], [12, 6, 4], [20, 30, 12], [4, 4, 2]]);
    return mc('rates', `Pipe A fills a tank in <b>${a} hours</b>; pipe B fills it in <b>${b} hours</b>. Working together, how long will they take?`, fmt(t) + ' hours',
      [fmt((a + b) / 2) + ' hours', fmt(a + b) + ' hours', fmt(Math.abs(a - b) || 1) + ' hours', fmt(t + 1) + ' hours'],
      steps(`Rates: 1/${a} + 1/${b} of the tank per hour`, `= ${frac(a + b, a * b)} per hour`, `Time = 1 ÷ ${frac(a + b, a * b)} = <b>${fmt(t)} hours</b>`) +
      '<p class="trap">Trap: averaging the times is wrong; add the RATES.</p>'); },
  () => { const n = R.pick([3, 4]), target = R.pick([85, 88, 90]); const xs = Array.from({ length: n }, () => R.int(78, 95));
    const need = target * (n + 1) - xs.reduce((a, b) => a + b, 0);
    if (need > 100 || need < 60) return GEN.rates[4]();
    return mc('rates', `Your first ${n} test scores are ${xs.join(', ')}. What score on the next test gives an average of <b>${target}</b>?`, need, numWrongs(need, { extra: [target, need + n] }),
      steps(`Needed total = ${target} × ${n + 1} = ${target * (n + 1)}`, `Current total = ${xs.reduce((a, b) => a + b, 0)}`, `Needed score = <b>${need}</b>`)); },
  () => { const v1 = R.pick([40, 60]), v2 = v1 === 40 ? 60 : 40, avg = 2 * v1 * v2 / (v1 + v2);
    return mc('rates', `A car goes to a town at ${v1} km/h and returns along the same road at ${v2} km/h. What is the average speed for the round trip?`, avg + ' km/h', ['50 km/h', '100 km/h', '45 km/h'],
      steps('Let one-way distance = 120 km', `Time = 120/${v1} + 120/${v2} = ${120 / v1} + ${120 / v2} = ${120 / v1 + 120 / v2} h`, `Average speed = 240 ÷ ${120 / v1 + 120 / v2} = <b>${avg} km/h</b>`) +
      '<p class="trap">Trap: averaging the speeds (50) is wrong because more time is spent at the slower speed.</p>'); },
);

// ── EXPRESSIONS
addGen('expressions',
  () => { const a = R.int(2, 6), b = R.int(1, 9), c = R.nz(-5, 5);
    const xc = a + c, k = a * b; const ans = `${sgnTerm(xc, 'x', true) || '0'} + ${k}`;
    return mc('expressions', `Simplify: <b>${a}(x + ${b}) ${c < 0 ? '−' : '+'} ${Math.abs(c)}x</b>`, ans, [`${a + c}x + ${b}`, `${a * c}x + ${k}`, `${xc}x + ${a + b}`].map(s => s.replace('1x', 'x')),
      steps(`Distribute: ${a}x + ${k}`, `Combine like terms: ${a}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}x = ${xc}x`, `Result: <b>${ans}</b>`)); },
  () => { const x = R.int(-4, 5), a = R.int(2, 5), b = R.int(1, 9), c = R.int(1, 6);
    const ans = a * x * x - b * x + c;
    return mc('expressions', `Evaluate <b>${a}x² − ${b}x + ${c}</b> when x = ${neg(x)}.`, neg(ans), [neg(-a * x * x - b * x + c), neg(a * x * x + b * x + c), neg((a * x) ** 2 - b * x + c)],
      steps(`Substitute with parentheses: ${a}(${neg(x)})² − ${b}(${neg(x)}) + ${c}`, `= ${a}(${x * x}) ${-b * x < 0 ? '−' : '+'} ${Math.abs(b * x)} + ${c}`, `= <b>${neg(ans)}</b>`) +
      '<p class="trap">Trap: (−x)² is positive; 2x² means 2·(x²), not (2x)².</p>'); },
  () => { const a = R.int(2, 9), b = R.int(2, 9), c = R.int(1, 9), d = R.int(1, 9);
    return mc('expressions', `Simplify: <b>${a}x + ${c}y + ${b}x − ${d}y</b>`, `${a + b}x ${c - d < 0 ? '−' : '+'} ${Math.abs(c - d)}y`.replace(' + 0y', '').replace(' − 0y', ''),
      [`${a + b + c - d}xy`, `${a + b}x + ${c + d}y`, `${a + b}x² ${c - d < 0 ? '−' : '+'} ${Math.abs(c - d)}y²`],
      steps('Combine only like terms', `x-terms: ${a} + ${b} = ${a + b}`, `y-terms: ${c} − ${d} = ${c - d}`)); },
);

// ── LINEAR EQUATIONS
addGen('linear_eq',
  () => { const x = R.int(-6, 12), a = R.nz(2, 9), b = R.int(-15, 15), c = a * x + b;
    return mc('linear_eq', `Solve: <b>${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${neg(c)}</b>`, 'x = ' + neg(x), numWrongs(x, { extra: [(c + b) / a, c - b, -x] }).map(v => 'x = ' + neg(v)),
      steps(`${b < 0 ? 'Add' : 'Subtract'} ${Math.abs(b)} on both sides: ${a}x = ${neg(c - b)}`, `Divide by ${a}: <b>x = ${neg(x)}</b>`, `Check: ${a}(${neg(x)}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${neg(c)} ✓`)); },
  () => { const x = R.int(-5, 9), a = R.int(3, 9), c = R.int(1, a - 1), b = R.int(-10, 10), d = (a - c) * x + b;
    return mc('linear_eq', `Solve: <b>${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${c}x ${d < 0 ? '−' : '+'} ${Math.abs(d)}</b>`, 'x = ' + neg(x),
      numWrongs(x, { extra: [-x, (d + b) / (a - c)] }).map(v => 'x = ' + neg(v)),
      steps(`Move x-terms left: ${a}x − ${c}x = ${a - c}x`, `Move constants right: ${neg(d)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${neg(d - b)}`, `${a - c}x = ${neg(d - b)} → <b>x = ${neg(x)}</b>`)); },
  () => { const n = R.int(3, 15), k = R.int(2, 5), m = R.int(1, 12), tot = k * n + m;
    return mc('linear_eq', `${m} more than ${k} times a number is ${tot}. What is the number?`, n, numWrongs(n, { extra: [(tot + m) / k, tot / k] }),
      steps(`Translate: ${k}n + ${m} = ${tot}`, `${k}n = ${tot - m}`, `n = <b>${n}</b>`)); },
  () => { const age = R.int(8, 16), k = R.pick([2, 3, 4]), sum = age + k * age;
    return mc('linear_eq', `A mother is ${k} times as old as her child. The sum of their ages is ${sum}. How old is the child?`, age, numWrongs(age, { extra: [sum / k, k * age] }),
      steps(`Let child = c, mother = ${k}c`, `c + ${k}c = ${sum} → ${k + 1}c = ${sum}`, `c = <b>${age}</b>`)); },
);

// ── INEQUALITIES
addGen('inequalities',
  () => { const a = R.int(2, 6), k = R.int(-6, 6), b = R.int(-9, 9), c = -a * k + b, gt = Math.random() < 0.5;
    const sym = gt ? '&gt;' : '&lt;', symT = gt ? '>' : '<', flipT = gt ? '<' : '>';
    return mc('inequalities', `Solve: <b>−${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} ${sym} ${neg(c)}</b>`, `x ${flipT} ${neg(k)}`, [`x ${symT} ${neg(k)}`, `x ${flipT} ${neg(-k)}`, `x ${symT} ${neg(-k)}`],
      steps(`${b < 0 ? 'Add' : 'Subtract'} ${Math.abs(b)}: −${a}x ${sym} ${neg(c - b)}`, `Divide by −${a} and <b>reverse</b> the sign: x ${flipT === '<' ? '&lt;' : '&gt;'} ${neg(k)}`) +
      '<p class="trap">Dividing by a negative flips the inequality.</p>'); },
  () => { const a = R.int(2, 7), k = R.int(-4, 8), b = R.int(1, 9), c = a * k + b;
    return mc('inequalities', `Solve: <b>${a}x + ${b} ≤ ${neg(c)}</b>`, `x ≤ ${neg(k)}`, [`x ≥ ${neg(k)}`, `x ≤ ${neg(k + 1)}`, `x ≥ ${neg(-k)}`],
      steps(`Subtract ${b}: ${a}x ≤ ${neg(c - b)}`, `Divide by ${a} (positive, no flip): <b>x ≤ ${neg(k)}</b>`)); },
  () => { const lo = R.int(-5, 2), hi = lo + R.int(2, 6);
    const ints = []; for (let i = lo + 1; i < hi; i++) ints.push(i);
    return mc('inequalities', `How many integers satisfy <b>${neg(lo)} &lt; x &lt; ${neg(hi)}</b>?`, ints.length, [ints.length + 1, ints.length + 2, Math.max(0, ints.length - 1)].map(String),
      steps(`Strict inequalities exclude the endpoints`, `Integers: ${ints.map(neg).join(', ')}`, `Count = <b>${ints.length}</b>`)); },
);

// ── SLOPE
addGen('slope',
  () => { let x1 = R.int(-5, 5), y1 = R.int(-5, 5), x2 = R.int(-5, 5), y2 = R.int(-5, 5); if (x1 === x2) x2 = x1 + R.pick([2, 3]);
    const m = frac(y2 - y1, x2 - x1);
    return mc('slope', `Find the slope of the line through <b>(${neg(x1)}, ${neg(y1)})</b> and <b>(${neg(x2)}, ${neg(y2)})</b>.`, neg(m),
      [neg(frac(x2 - x1, y2 - y1 || 1)), neg(frac(-(y2 - y1), x2 - x1)), neg(frac(y2 + y1, x2 + x1 || 1)), neg(frac(y2 - y1 + 1, x2 - x1))],
      steps('m = (y₂ − y₁)/(x₂ − x₁)', `= (${neg(y2)} − (${neg(y1)}))/(${neg(x2)} − (${neg(x1)})) = ${y2 - y1}/${x2 - x1}`.replace(/-/g, '−'), `= <b>${neg(m)}</b>`)); },
  () => { const n = R.nz(-5, 5), d = R.int(1, 4), b = R.int(-6, 6); const m = frac(n, d), perp = frac(-d, n);
    return mc('slope', `What is the slope of a line PERPENDICULAR to <b>y = ${m === '1' ? '' : m === '-1' ? '−' : neg(m)}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}</b>?`, neg(perp),
      [neg(m), neg(frac(d, n)), neg(frac(-n, d))],
      steps(`Given slope m = ${neg(m)}`, 'Perpendicular slope = negative reciprocal = −1/m', `= <b>${neg(perp)}</b>`)); },
  () => { const m = R.nz(-4, 4), x = R.int(-3, 4), y = R.int(-5, 5), b = y - m * x;
    const eq = `y = ${m === 1 ? '' : m === -1 ? '−' : neg(m)}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
    return mc('slope', `Which is the equation of the line with slope ${neg(m)} passing through (${neg(x)}, ${neg(y)})?`, eq,
      [`y = ${neg(m)}x ${-b < 0 ? '−' : '+'} ${Math.abs(b)}`, `y = ${neg(m)}x ${y < 0 ? '−' : '+'} ${Math.abs(y)}`, `y = ${neg(-m)}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`].map(s => s.replace(/y = 1x/, 'y = x').replace(/y = −1x/, 'y = −x')),
      steps('y = mx + b', `${neg(y)} = ${neg(m)}(${neg(x)}) + b → b = ${neg(b)}`, `<b>${eq}</b>`)); },
  () => { const a = R.nz(-6, 6), b = R.nz(-6, 6), c = a * R.int(-3, 3) ;
    const m = frac(-a, b), yi = frac(c, b);
    return mc('slope', `What is the slope of <b>${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}y = ${neg(c)}</b>?`, neg(m), [neg(frac(a, b)), neg(frac(b, a)), neg(frac(-b, a))],
      steps(`Solve for y: ${neg(b)}y = ${neg(-a)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}`, `Divide by ${neg(b)}: y = (${neg(m)})x + (${neg(yi)})`, `Slope = coefficient of x = <b>${neg(m)}</b>`)); },
);

// ── SYSTEMS
addGen('systems',
  () => { const x = R.int(-3, 9), y = R.int(-3, 9);
    return mc('systems', `Solve: <b>x + y = ${neg(x + y)}</b> and <b>x − y = ${neg(x - y)}</b>`, `(${neg(x)}, ${neg(y)})`, [`(${neg(y)}, ${neg(x)})`, `(${neg(x + 1)}, ${neg(y - 1)})`, `(${neg(-x)}, ${neg(y)})`],
      steps(`Add the equations: 2x = ${x + y + x - y} → x = ${neg(x)}`, `Substitute: ${neg(x)} + y = ${neg(x + y)} → y = ${neg(y)}`, `Solution: <b>(${neg(x)}, ${neg(y)})</b>`)); },
  () => { const x = R.int(-4, 6), y = R.int(-4, 6), a = R.int(2, 4), b = R.int(1, 3), c = R.int(1, 3), d = R.int(2, 4);
    if (a * d - b * c === 0) return GEN.systems[0]();
    return mc('systems', `Solve the system:<br><b>${a}x + ${b}y = ${neg(a * x + b * y)}</b><br><b>${c}x + ${d}y = ${neg(c * x + d * y)}</b>`, `(${neg(x)}, ${neg(y)})`,
      [`(${neg(y)}, ${neg(x)})`, `(${neg(x + 1)}, ${neg(y)})`, `(${neg(x)}, ${neg(y - 2)})`],
      steps('Use elimination (multiply to match a coefficient, then subtract) or substitution', `Solution: <b>x = ${neg(x)}, y = ${neg(y)}</b>`, `Check in BOTH: ${a}(${neg(x)}) + ${b}(${neg(y)}) = ${neg(a * x + b * y)} ✓, ${c}(${neg(x)}) + ${d}(${neg(y)}) = ${neg(c * x + d * y)} ✓`)); },
  () => { const ad = R.int(3, 8), ch = R.int(2, 6), pa = R.pick([50, 60, 80, 100]), pc = R.pick([20, 25, 30, 40]);
    const tix = ad + ch, tot = ad * pa + ch * pc;
    return mc('systems', `Adult tickets cost ₱${pa} and child tickets ₱${pc}. A family bought ${tix} tickets for ₱${tot}. How many child tickets were bought?`, ch, numWrongs(ch, { extra: [ad, tix - 1] }),
      steps(`a + c = ${tix} and ${pa}a + ${pc}c = ${tot}`, `Substitute a = ${tix} − c: ${pa}(${tix} − c) + ${pc}c = ${tot}`, `${pa * tix} − ${pa - pc}c = ${tot} → c = <b>${ch}</b>`)); },
  () => { const m = R.nz(-3, 3), b1 = R.int(-5, 5), b2 = b1 + R.nz(-4, 4);
    return mc('systems', `How many solutions does the system <b>y = ${neg(m)}x ${b1 < 0 ? '−' : '+'} ${Math.abs(b1)}</b> and <b>y = ${neg(m)}x ${b2 < 0 ? '−' : '+'} ${Math.abs(b2)}</b> have?`, 'no solution', ['exactly one', 'exactly two', 'infinitely many'],
      steps('Same slope, different y-intercepts → parallel lines', 'Parallel lines never meet → <b>no solution</b>')); },
);

// ── FACTORING
const poly = (b, c) => `x²${b ? (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x' : ''}${c ? (c < 0 ? ' − ' : ' + ') + Math.abs(c) : ''}`;
const fac = r => r === 0 ? 'x' : `(x ${r < 0 ? '+' : '−'} ${Math.abs(r)})`; // factor for root r
addGen('factoring',
  () => { const r1 = R.nz(-7, 7), r2 = R.nz(-7, 7); const b = -(r1 + r2), c = r1 * r2;
    const ans = fac(r1) + fac(r2);
    return mc('factoring', `Factor: <b>${poly(b, c)}</b>`, ans, [fac(-r1) + fac(-r2), fac(r1) + fac(-r2), fac(-r1) + fac(r2)],
      steps(`Find two numbers that multiply to ${neg(c)} and add to ${neg(b)}`, `They are ${neg(-r1)} and ${neg(-r2)}`, `<b>${ans}</b> — expand to check`)); },
  () => { const k = R.int(2, 12), a = R.pick([1, 1, 2, 3]);
    const q = a === 1 ? `x² − ${k * k}` : `${a * a}x² − ${k * k}`, ans = a === 1 ? `(x − ${k})(x + ${k})` : `(${a}x − ${k})(${a}x + ${k})`;
    return mc('factoring', `Factor: <b>${q}</b>`, ans, [a === 1 ? `(x − ${k})²` : `(${a}x − ${k})²`, a === 1 ? `(x + ${k})²` : `(${a}x + ${k})²`, a === 1 ? `(x − ${k * k})(x + 1)` : `${a}(x − ${k})(x + ${k})`],
      steps('Difference of squares: A² − B² = (A − B)(A + B)', `A = ${a === 1 ? 'x' : a + 'x'}, B = ${k}`, `<b>${ans}</b>`)); },
  () => { const g = R.pick([2, 3, 4, 5, 6]), p = R.int(1, 5), q = R.int(1, 7); if (gcd(p, q) !== 1) return GEN.factoring[0]();
    const ans = `${g}x(${p === 1 ? '' : p}x + ${q})`;
    return mc('factoring', `Factor completely: <b>${g * p}x² + ${g * q}x</b>`, ans, [`${g}(${p}x² + ${q}x)`.replace('(1x', '(x'), `x(${g * p}x + ${g * q})`, `${g}x²(${p} + ${q}x)`],
      steps(`GCF of the coefficients is ${g}; both terms contain x`, `Factor out ${g}x: <b>${ans}</b>`) + '<p class="trap">“Completely” means take out the greatest common factor.</p>'); },
);

// ── QUADRATICS
addGen('quadratics',
  () => { const r1 = R.int(-6, 6), r2 = R.int(-6, 6); const b = -(r1 + r2), c = r1 * r2;
    const ans = r1 === r2 ? `x = ${neg(r1)}` : `x = ${neg(Math.min(r1, r2))} or x = ${neg(Math.max(r1, r2))}`;
    const w = (a, b2) => a === b2 ? `x = ${neg(a)}` : `x = ${neg(Math.min(a, b2))} or x = ${neg(Math.max(a, b2))}`;
    return mc('quadratics', `Solve: <b>${poly(b, c)} = 0</b>`, ans, [w(-r1, -r2), w(r1, -r2), w(-r1, r2), w(r1 + 1, r2)],
      steps(`Factor: ${fac(r1)}${fac(r2)} = 0`, 'Set each factor to zero (zero-product property)', `<b>${ans}</b>`)); },
  () => { const a = R.int(1, 4), b = R.int(-8, 8), c = R.int(-6, 6); const D = b * b - 4 * a * c;
    const ans = D > 0 ? 'two distinct real roots' : D === 0 ? 'one repeated real root' : 'no real roots';
    return mc('quadratics', `How many real roots does <b>${a === 1 ? '' : a}x²${b ? (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x' : ''}${c ? (c < 0 ? ' − ' : ' + ') + Math.abs(c) : ''} = 0</b> have?`, ans,
      ['two distinct real roots', 'one repeated real root', 'no real roots', 'infinitely many roots'].filter(x => x !== ans),
      steps('Discriminant D = b² − 4ac', `D = (${neg(b)})² − 4(${a})(${neg(c)}) = ${neg(D)}`, `D ${D > 0 ? '&gt; 0' : D === 0 ? '= 0' : '&lt; 0'} → <b>${ans}</b>`)); },
  () => { const r1 = R.int(-6, 7), r2 = R.int(-6, 7); const b = -(r1 + r2), c = r1 * r2, ask = R.pick(['sum', 'product']);
    const ans = ask === 'sum' ? r1 + r2 : r1 * r2;
    return mc('quadratics', `What is the <b>${ask}</b> of the roots of <b>${poly(b, c)} = 0</b>?`, neg(ans), [neg(-ans), neg(ask === 'sum' ? c : -b), neg(ans + 1)],
      steps('For x² + bx + c = 0: sum of roots = −b, product = c', `${ask === 'sum' ? `Sum = −(${neg(b)})` : `Product = ${neg(c)}`} = <b>${neg(ans)}</b>`)); },
);

// ── FUNCTIONS
addGen('functions',
  () => { const a = R.int(1, 4), b = R.int(-6, 6), c = R.int(-9, 9), x = R.int(-3, 4);
    const v = a * x * x + b * x + c;
    return mc('functions', `If <b>f(x) = ${a === 1 ? '' : a}x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}</b>, find <b>f(${neg(x)})</b>.`, neg(v),
      [neg(-a * x * x + b * x + c), neg(a * x * x - b * x + c), neg(v + a)],
      steps(`Replace x with (${neg(x)}): ${a}(${neg(x)})² + ${neg(b)}(${neg(x)}) + ${neg(c)}`, `= ${a * x * x} + ${neg(b * x)} + ${neg(c)} = <b>${neg(v)}</b>`)); },
  () => { const a = R.int(2, 5), b = R.int(-5, 5), c = R.int(2, 4), d = R.int(-4, 4), k = R.int(-2, 3);
    const g = c * k + d, f = a * g + b;
    return mc('functions', `If f(x) = ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} and g(x) = ${c}x ${d < 0 ? '−' : '+'} ${Math.abs(d)}, find <b>f(g(${neg(k)}))</b>.`, neg(f),
      [neg(c * (a * k + b) + d), neg(a * k + b + g), neg(f + a)],
      steps(`Inside first: g(${neg(k)}) = ${c}(${neg(k)}) + ${neg(d)} = ${neg(g)}`, `Then f(${neg(g)}) = ${a}(${neg(g)}) + ${neg(b)} = <b>${neg(f)}</b>`)); },
  () => { const a = R.nz(-6, 6);
    return mc('functions', `What value must be EXCLUDED from the domain of <b>f(x) = 5/(x ${a < 0 ? '+' : '−'} ${Math.abs(a)})</b>?`, 'x = ' + neg(a), ['x = ' + neg(-a), 'x = 0', 'x = 5'],
      steps('A denominator cannot be zero', `x ${a < 0 ? '+' : '−'} ${Math.abs(a)} = 0 → <b>x = ${neg(a)}</b>`)); },
  () => { const a = R.int(2, 6), b = R.int(-9, 9), y = R.int(-10, 20); const x = (y - b) / a;
    if (!Number.isInteger(x)) return GEN.functions[0]();
    return mc('functions', `If f(x) = ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} and f(k) = ${neg(y)}, what is k?`, neg(x), [neg(a * y + b), neg(x + 1), neg(-x)],
      steps(`Set ${a}k ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${neg(y)}`, `${a}k = ${neg(y - b)}`, `k = <b>${neg(x)}</b>`)); },
);

// ── ANGLES
addGen('angles',
  () => { const a = R.int(12, 78);
    return mc('angles', `What is the complement of a <b>${a}°</b> angle?`, (90 - a) + '°', [(180 - a) + '°', (360 - a) + '°', a + '°'],
      steps('Complementary angles add to 90°', `90° − ${a}° = <b>${90 - a}°</b>`)); },
  () => { const a = R.int(20, 160);
    return mc('angles', `What is the supplement of a <b>${a}°</b> angle?`, (180 - a) + '°', [(90 - a > 0 ? 90 - a : 270 - a) + '°', (360 - a) + '°', a + '°'],
      steps('Supplementary angles add to 180°', `180° − ${a}° = <b>${180 - a}°</b>`)); },
  () => { const a = R.int(25, 90), b = R.int(20, 160 - a - 5);
    return mc('angles', `Two angles of a triangle measure <b>${a}°</b> and <b>${b}°</b>. Find the third angle.`, (180 - a - b) + '°', [(360 - a - b) + '°', (90 - Math.abs(a - b)) + '°', (180 - a) + '°', (a + b) + '°'],
      steps('Triangle angles sum to 180°', `180° − ${a}° − ${b}° = <b>${180 - a - b}°</b>`)); },
  () => { const a = R.int(30, 150);
    return mc('angles', `Two lines intersect. One angle is <b>${a}°</b>. What is the angle vertically opposite it?`, a + '°', [(180 - a) + '°', (90 + a > 180 ? a - 90 : 90 + a) + '°', (360 - a) + '°'],
      steps('Vertical angles are equal', `<b>${a}°</b> (the adjacent angles would be ${180 - a}°)`)); },
  () => { const a = R.int(35, 145), kind = R.pick(['alternate interior', 'corresponding', 'same-side (consecutive) interior']);
    const ans = kind.startsWith('same') ? 180 - a : a;
    return mc('angles', `Two parallel lines are cut by a transversal. One angle is ${a}°. What is its <b>${kind}</b> angle?`, ans + '°', [(180 - ans) + '°', (90 - a > 0 ? 90 - a : a - 90) + '°', (360 - a) + '°'],
      steps(kind.startsWith('same') ? 'Same-side interior angles are supplementary (sum 180°)' : `${kind[0].toUpperCase() + kind.slice(1)} angles are equal`, `Answer: <b>${ans}°</b>`)); },
);

// ── TRIANGLES
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [9, 40, 41]];
addGen('triangles',
  () => { const [a, b, c] = R.pick(TRIPLES), k = R.pick([1, 1, 2, 3]);
    return mc('triangles', `A right triangle has legs <b>${a * k}</b> and <b>${b * k}</b>. Find the hypotenuse.`, c * k, [a * k + b * k, c * k + 1, Math.round(Math.sqrt(Math.abs((b * k) ** 2 - (a * k) ** 2))) || c * k - 2].map(String),
      steps('c² = a² + b²', `c² = ${(a * k) ** 2} + ${(b * k) ** 2} = ${(c * k) ** 2}`, `c = <b>${c * k}</b>`)); },
  () => { const [a, b, c] = R.pick(TRIPLES), k = R.pick([1, 2]);
    return mc('triangles', `A right triangle has hypotenuse <b>${c * k}</b> and one leg <b>${a * k}</b>. Find the other leg.`, b * k, [Math.round(Math.sqrt((c * k) ** 2 + (a * k) ** 2)), c * k - a * k, b * k + 1].map(String),
      steps('b² = c² − a²', `b² = ${(c * k) ** 2} − ${(a * k) ** 2} = ${(b * k) ** 2}`, `b = <b>${b * k}</b>`)); },
  () => { const b = R.int(4, 20), h = R.int(3, 16);
    return mc('triangles', `Find the area of a triangle with base <b>${b} cm</b> and height <b>${h} cm</b>.`, fmt(b * h / 2) + ' cm²', [b * h + ' cm²', (b + h) + ' cm²', fmt(b * h / 4) + ' cm²'],
      steps('A = ½ × base × height', `½ × ${b} × ${h} = <b>${fmt(b * h / 2)} cm²</b>`)); },
  () => { const big = R.int(91, 140), a = R.int(10, 180 - big - 10);
    return mc('triangles', `A triangle has angles ${a}°, ${180 - big - a}° and ${big}°. Classify it by its angles.`, 'obtuse', ['acute', 'right', 'equiangular'],
      steps('One angle is greater than 90°', '→ <b>obtuse</b> triangle')); },
);

// ── POLYGONS
const PNAMES = { 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
addGen('polygons',
  () => { const n = R.pick([5, 6, 7, 8, 9, 10, 12]);
    return mc('polygons', `What is the sum of the interior angles of a polygon with <b>${n}</b> sides?`, ((n - 2) * 180) + '°', [(n * 180) + '°', ((n - 1) * 180) + '°', ((n - 3) * 180) + '°', '360°'],
      steps('Sum = (n − 2) × 180°', `(${n} − 2) × 180° = <b>${(n - 2) * 180}°</b>`)); },
  () => { const n = R.pick([5, 6, 8, 9, 10, 12]);
    return mc('polygons', `What is the measure of each interior angle of a regular <b>${PNAMES[n]}</b>?`, ((n - 2) * 180 / n) + '°', [(360 / n) + '°', ((n - 2) * 180) + '°', (180 - (n - 2) * 180 / n + 90) + '°'],
      steps(`Sum = (${n} − 2) × 180° = ${(n - 2) * 180}°`, `Each = ${(n - 2) * 180}° ÷ ${n} = <b>${(n - 2) * 180 / n}°</b>`)); },
  () => { const a = R.int(4, 14), b = R.int(a + 2, 22), h = R.int(3, 10);
    return mc('polygons', `A trapezoid has parallel sides <b>${a}</b> m and <b>${b}</b> m and height <b>${h}</b> m. Find its area.`, fmt((a + b) * h / 2) + ' m²', [(a + b) * h + ' m²', a * b * h / 2 + ' m²', (a * b) + ' m²'],
      steps('A = ½(a + b)h', `½(${a} + ${b})(${h}) = <b>${fmt((a + b) * h / 2)} m²</b>`)); },
  () => { const n = R.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]);
    return mc('polygons', `Each exterior angle of a regular polygon is <b>${360 / n}°</b>. How many sides does it have?`, n, [n + 1, n - 1, n * 2].map(String),
      steps('Exterior angles of any polygon sum to 360°', `n = 360° ÷ ${360 / n}° = <b>${n}</b>`)); },
  () => { const b = R.int(5, 15), h = R.int(3, 12), s = h + R.int(1, 4);
    return mc('polygons', `A parallelogram has base ${b} cm, slanted side ${s} cm and perpendicular height ${h} cm. Find its area.`, (b * h) + ' cm²', [(b * s) + ' cm²', (2 * (b + s)) + ' cm²', fmt(b * h / 2) + ' cm²'],
      steps('A = base × PERPENDICULAR height', `${b} × ${h} = <b>${b * h} cm²</b>`) + '<p class="trap">Trap: don’t use the slanted side.</p>'); },
);

// ── CIRCLES
addGen('circles',
  () => { const r = R.int(2, 12), useD = Math.random() < 0.5;
    return mc('circles', `Find the area of a circle with ${useD ? 'diameter' : 'radius'} <b>${useD ? 2 * r : r} cm</b>.`, `${r * r}π cm²`, [`${2 * r}π cm²`, `${4 * r * r}π cm²`, `${r}π cm²`],
      steps(useD ? `r = d ÷ 2 = ${r}` : `r = ${r}`, `A = πr² = π(${r})² = <b>${r * r}π cm²</b>`)); },
  () => { const r = R.int(2, 15), useD = Math.random() < 0.5;
    return mc('circles', `Find the circumference of a circle with ${useD ? 'diameter' : 'radius'} <b>${useD ? 2 * r : r} m</b>.`, `${2 * r}π m`, [`${r * r}π m`, `${r}π m`, `${4 * r}π m`],
      steps('C = 2πr = πd', `= <b>${2 * r}π m</b>`)); },
  () => { const th = R.pick([30, 45, 60, 90, 120, 180, 270]), r = R.pick([6, 12, 18, 24]);
    const arc = frac(th * 2 * r, 360);
    return mc('circles', `Find the arc length of a <b>${th}°</b> central angle in a circle of radius <b>${r}</b>.`, `${arc === '1' ? '' : arc}π`, [`${frac(th * r * r, 360)}π`, `${frac(th * r, 360)}π`, `${2 * r}π`],
      steps('Arc = (θ/360°) × 2πr', `(${th}/360) × 2π(${r}) = <b>${arc}π</b>`)); },
  () => { const th = R.pick([60, 90, 120, 180]), r = R.pick([3, 6, 12]);
    const area = frac(th * r * r, 360);
    return mc('circles', `Find the area of a sector with central angle <b>${th}°</b> and radius <b>${r}</b>.`, `${area}π`, [`${frac(th * 2 * r, 360)}π`, `${r * r}π`, `${frac(th * r * r, 180)}π`],
      steps('Sector = (θ/360°) × πr²', `(${th}/360) × π(${r * r}) = <b>${area}π</b>`)); },
);

// ── VOLUME
addGen('volume',
  () => { const l = R.int(2, 12), w = R.int(2, 10), h = R.int(2, 9);
    return mc('volume', `Find the volume of a rectangular box ${l} cm × ${w} cm × ${h} cm.`, (l * w * h) + ' cm³', [(2 * (l * w + l * h + w * h)) + ' cm³', (l + w + h) + ' cm³', (l * w * h) + ' cm²'],
      steps('V = lwh', `${l} × ${w} × ${h} = <b>${l * w * h} cm³</b>`)); },
  () => { const r = R.int(2, 7), h = R.int(2, 12);
    return mc('volume', `Find the volume of a cylinder with radius ${r} and height ${h}.`, `${r * r * h}π`, [`${2 * r * h}π`, `${r * h}π`, `${frac(r * r * h, 3)}π`],
      steps('V = πr²h', `π(${r * r})(${h}) = <b>${r * r * h}π</b>`)); },
  () => { const r = R.pick([3, 6, 9]), h = R.int(2, 10);
    return mc('volume', `Find the volume of a cone with radius ${r} and height ${h}.`, `${r * r * h / 3}π`, [`${r * r * h}π`, `${2 * r * h / 3}π`.replace(/\.\d+/, ''), `${r * h}π`],
      steps('V = ⅓πr²h', `⅓ × π × ${r * r} × ${h} = <b>${r * r * h / 3}π</b>`) + '<p class="trap">A cone is ⅓ of the cylinder with the same base and height.</p>'); },
  () => { const r = R.pick([3, 6]);
    return mc('volume', `Find the volume of a sphere with radius ${r}.`, `${4 * r ** 3 / 3}π`, [`${4 * r * r}π`, `${r ** 3}π`, `${4 * r ** 3}π`],
      steps('V = (4/3)πr³', `(4/3)π(${r ** 3}) = <b>${4 * r ** 3 / 3}π</b>`)); },
  () => { const s = R.int(2, 10);
    return mc('volume', `Find the total surface area of a cube with edge ${s} cm.`, (6 * s * s) + ' cm²', [(s ** 3) + ' cm²', (4 * s * s) + ' cm²', (12 * s) + ' cm²'],
      steps('A cube has 6 square faces', `6 × ${s}² = <b>${6 * s * s} cm²</b>`)); },
);

// ── SIMILARITY
addGen('similarity',
  () => { const k = R.int(2, 5), a = R.int(2, 9), b = R.int(2, 9);
    return mc('similarity', `Two similar triangles have corresponding sides ${a} cm and ${a * k} cm. If another side of the small triangle is ${b} cm, find the corresponding side of the large one.`, (b * k) + ' cm',
      [(b + a * k - a) + ' cm', (b * k * k) + ' cm', fmt(b / k) + ' cm'],
      steps(`Scale factor k = ${a * k} ÷ ${a} = ${k}`, `${b} × ${k} = <b>${b * k} cm</b>`)); },
  () => { const k = R.int(2, 4), what = R.pick(['area', 'volume']);
    const ans = what === 'area' ? k * k : k ** 3;
    return mc('similarity', `Two similar ${what === 'area' ? 'figures' : 'solids'} have a length ratio of 1 : ${k}. What is the ratio of their ${what}s?`, `1 : ${ans}`, [`1 : ${k}`, `1 : ${what === 'area' ? k ** 3 : k * k}`, `1 : ${2 * k}`],
      steps(`Lengths × k, areas × k², volumes × k³`, `${what} ratio = 1 : ${k}${what === 'area' ? '²' : '³'} = <b>1 : ${ans}</b>`)); },
  () => { const h = R.int(2, 6), s = R.int(2, 5), S = s * R.int(3, 8);
    return mc('similarity', `A ${h} m pole casts a ${s} m shadow. At the same time, a tree casts a ${S} m shadow. How tall is the tree?`, fmt(h * S / s) + ' m', [fmt(S * s / h) + ' m', fmt(h + S - s) + ' m', fmt(h * S) + ' m'],
      steps(`Similar triangles: height/shadow is equal`, `${h}/${s} = x/${S}`, `x = <b>${fmt(h * S / s)} m</b>`)); },
);

// ── TRIG RATIOS
addGen('trig_ratios',
  () => { const [a, b, c] = R.pick(TRIPLES.slice(0, 5)), f = R.pick(['sin', 'cos', 'tan']);
    const ans = { sin: frac(a, c), cos: frac(b, c), tan: frac(a, b) }[f];
    return mc('trig_ratios', `In right triangle ABC (right angle at C), BC = ${a}, AC = ${b}, AB = ${c}. Find <b>${f} A</b>.`, ans,
      [frac(a, c), frac(b, c), frac(a, b), frac(b, a), frac(c, a)].filter(x => x !== ans),
      steps(`Relative to angle A: opposite = BC = ${a}, adjacent = AC = ${b}, hypotenuse = AB = ${c}`, `${f} = ${{ sin: 'opposite/hypotenuse', cos: 'adjacent/hypotenuse', tan: 'opposite/adjacent' }[f]}`, `= <b>${ans}</b>`)); },
  () => { const h = R.pick([4, 6, 8, 10, 12, 14, 20]);
    return mc('trig_ratios', `A ladder ${h} m long leans against a wall making a <b>30°</b> angle with the ground. How high up the wall does it reach?`, (h / 2) + ' m', [`${h / 2}√3 m`, `${h}√3 m`, (h * 2) + ' m'],
      steps('Height is opposite the 30° angle; ladder is the hypotenuse', `sin 30° = height/${h} → height = ${h} × ½ = <b>${h / 2} m</b>`)); },
  () => { const d = R.pick([5, 10, 12, 15, 20, 30]);
    return mc('trig_ratios', `From a point ${d} m from the base of a tower, the angle of elevation to its top is <b>45°</b>. How tall is the tower?`, d + ' m', [`${d}√2 m`, (d / 2) + ' m', `${d}√3 m`],
      steps('tan 45° = height/distance', `1 = h/${d} → h = <b>${d} m</b>`)); },
);

// ── SPECIAL ANGLES
const TRIGV = { sin: { 30: '1/2', 45: '√2/2', 60: '√3/2' }, cos: { 30: '√3/2', 45: '√2/2', 60: '1/2' }, tan: { 30: '√3/3', 45: '1', 60: '√3' } };
addGen('special_angles',
  () => { const f = R.pick(['sin', 'cos', 'tan']), a = R.pick([30, 45, 60]); const ans = TRIGV[f][a];
    const all = ['1/2', '√2/2', '√3/2', '√3/3', '1', '√3', '2'];
    return mc('special_angles', `What is the exact value of <b>${f} ${a}°</b>?`, ans, R.shuffle(all.filter(x => x !== ans)),
      steps('Use the special triangles: 30-60-90 (sides 1 : √3 : 2) and 45-45-90 (sides 1 : 1 : √2)', `${f} ${a}° = <b>${ans}</b>`)); },
  () => { const [a, b, c] = R.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
    return mc('special_angles', `If θ is acute and <b>sin θ = ${a}/${c}</b>, find cos θ.`, `${b}/${c}`, [`${a}/${b}`, `${c}/${b}`, `${c - a}/${c}`],
      steps('sin²θ + cos²θ = 1', `cos²θ = 1 − (${a}/${c})² = ${c * c - a * a}/${c * c}`, `cos θ = <b>${b}/${c}</b>`)); },
  () => { const a = R.pick([20, 35, 50, 73]);
    return mc('special_angles', `Simplify: <b>sin²${a}° + cos²${a}°</b>`, '1', ['0', '2', `sin ${2 * a}°`],
      steps('Pythagorean identity: sin²θ + cos²θ = 1 for ANY θ', '<b>1</b>')); },
);

// ── RADIANS
const DEG2RAD = { 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 360: '2π' };
addGen('radians',
  () => { const d = +R.pick(Object.keys(DEG2RAD)); const ans = DEG2RAD[d];
    return mc('radians', `Convert <b>${d}°</b> to radians.`, ans, R.shuffle(Object.values(DEG2RAD).filter(x => x !== ans)),
      steps('Multiply by π/180', `${d} × π/180 = <b>${ans}</b>`)); },
  () => { const d = +R.pick(Object.keys(DEG2RAD)); const r = DEG2RAD[d];
    return mc('radians', `Convert <b>${r}</b> radians to degrees.`, d + '°', R.shuffle(Object.keys(DEG2RAD).filter(x => +x !== d)).map(x => x + '°'),
      steps('Multiply by 180/π (replace π with 180°)', `${r} → <b>${d}°</b>`)); },
  () => { const [d, pt] = R.pick([[0, '(1, 0)'], [90, '(0, 1)'], [180, '(−1, 0)'], [270, '(0, −1)']]);
    return mc('radians', `On the unit circle, which point corresponds to an angle of <b>${d}°</b>?`, pt, ['(1, 0)', '(0, 1)', '(−1, 0)', '(0, −1)'].filter(x => x !== pt),
      steps('Unit-circle point = (cos θ, sin θ)', `(cos ${d}°, sin ${d}°) = <b>${pt}</b>`)); },
);

// ── SEQUENCES
addGen('sequences',
  () => { const a = R.int(-5, 12), d = R.nz(-4, 7), n = R.int(10, 30);
    const an = a + (n - 1) * d;
    return mc('sequences', `Find the ${n}th term of the arithmetic sequence <b>${[0, 1, 2, 3].map(i => neg(a + i * d)).join(', ')}, …</b>`, neg(an), [neg(a + n * d), neg(a * n), neg(an - d + 1)],
      steps(`a₁ = ${neg(a)}, d = ${neg(d)}`, `aₙ = a₁ + (n − 1)d = ${neg(a)} + ${n - 1}(${neg(d)})`, `= <b>${neg(an)}</b>`)); },
  () => { const a = R.int(1, 9), d = R.int(1, 6), n = R.pick([10, 12, 15, 20]);
    const an = a + (n - 1) * d, S = n * (a + an) / 2;
    return mc('sequences', `Find the sum of the first <b>${n}</b> terms of ${a}, ${a + d}, ${a + 2 * d}, …`, S, numWrongs(S, { extra: [an, n * an, S + an] }),
      steps(`aₙ = ${a} + ${n - 1}(${d}) = ${an}`, `Sₙ = n(a₁ + aₙ)/2 = ${n}(${a} + ${an})/2`, `= <b>${S}</b>`)); },
  () => { const a = R.int(1, 5), r = R.pick([2, 3, -2]), n = R.int(5, 7);
    const an = a * r ** (n - 1);
    return mc('sequences', `Find the ${n}th term of the geometric sequence <b>${[0, 1, 2].map(i => neg(a * r ** i)).join(', ')}, …</b>`, neg(an), [neg(a * r ** n), neg(a * r * (n - 1)), neg(-an)],
      steps(`a₁ = ${a}, r = ${neg(r)}`, `aₙ = a₁·rⁿ⁻¹ = ${a}·(${neg(r)})${sup(n - 1)}`, `= <b>${neg(an)}</b>`)); },
);

// ── EXP / LOG
addGen('exp_log',
  () => { const b = R.pick([2, 3, 5, 10]), k = R.int(2, b === 10 ? 5 : b === 2 ? 7 : 4);
    return mc('exp_log', `Evaluate: <b>log<sub>${b}</sub> ${b ** k}</b>`, k, [b ** k / b, k + 1, b * k].map(String),
      steps(`log_${b}(${b ** k}) asks: ${b} to what power = ${b ** k}?`, `${b}${sup(k)} = ${b ** k} → <b>${k}</b>`)); },
  () => { const b = R.pick([2, 3, 4, 5]), k = R.int(2, 5);
    return mc('exp_log', `Solve: <b>${b}${'<sup>x</sup>'} = ${b ** k}</b>`, 'x = ' + k, ['x = ' + (b ** k / b), 'x = ' + (k + 1), 'x = ' + (k * b)],
      steps(`Write ${b ** k} as a power of ${b}: ${b}${sup(k)}`, `Same base → exponents equal: <b>x = ${k}</b>`)); },
  () => { const P = R.pick([1000, 2000, 5000, 10000]), r = R.pick([10, 20]), t = 2;
    const A = P * (1 + r / 100) ** t;
    return mc('exp_log', `₱${P.toLocaleString()} grows at <b>${r}% per year</b>, compounded yearly. How much after ${t} years?`, '₱' + fmt(A).replace(/\B(?=(\d{3})+(?!\d))/g, ','),
      ['₱' + (P + P * r / 100 * t).toLocaleString(), '₱' + (P * (1 + r / 100)).toLocaleString(), '₱' + (P * (1 + 2 * r / 100) ** 2).toLocaleString()],
      steps(`A = P(1 + r)ᵗ = ${P}(1 + ${r / 100})²`, `= ${P} × ${fmt((1 + r / 100) ** 2)} = <b>₱${fmt(A)}</b>`) + '<p class="trap">Simple interest would give less — compounding earns interest on interest.</p>'); },
  () => { const N = R.pick([800, 1600, 3200, 6400]), h = R.pick([2, 3, 4, 5]), n = R.int(2, 4);
    return mc('exp_log', `A substance has a half-life of ${h} hours. Starting with ${N} g, how much remains after ${h * n} hours?`, (N / 2 ** n) + ' g', [(N / (2 * n)) + ' g', (N / 2 ** (n + 1)) + ' g', (N - N / 2 * n > 0 ? N - N / 2 * n : N / 2 ** (n - 1)) + ' g'],
      steps(`${h * n} h ÷ ${h} h = ${n} half-lives`, `${N} × (½)${sup(n)} = <b>${N / 2 ** n} g</b>`)); },
);

// ── STATS & PROBABILITY
addGen('stats_prob',
  () => { const n = R.pick([5, 6, 7, 8]); const xs = Array.from({ length: n }, () => R.int(2, 30)); const s = [...xs].sort((a, b) => a - b);
    const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    const unsortedMid = n % 2 ? xs[(n - 1) / 2] : (xs[n / 2 - 1] + xs[n / 2]) / 2;
    return mc('stats_prob', `Find the <b>median</b> of: ${xs.join(', ')}`, fmt(med), [fmt(unsortedMid), fmt(xs.reduce((a, b) => a + b, 0) / n), fmt(s[n - 1] - s[0]), fmt(med + 1)],
      steps(`Sort: ${s.join(', ')}`, n % 2 ? `Odd count → middle value = <b>${fmt(med)}</b>` : `Even count → average the two middle values: (${s[n / 2 - 1]} + ${s[n / 2]})/2 = <b>${fmt(med)}</b>`)); },
  () => { const base = R.int(2, 15); const mode = base + R.int(0, 5); const xs = R.shuffle([mode, mode, mode, base, base + 7, base + 9, mode + 2]);
    return mc('stats_prob', `Find the <b>mode</b> of: ${xs.join(', ')}`, mode, [base, base + 9, Math.max(...xs) - Math.min(...xs)].map(String),
      steps('Mode = most frequent value', `${mode} appears 3 times → <b>${mode}</b>`)); },
  () => { const xs = Array.from({ length: 6 }, () => R.int(5, 60));
    const rg = Math.max(...xs) - Math.min(...xs);
    return mc('stats_prob', `Find the <b>range</b> of: ${xs.join(', ')}`, rg, numWrongs(rg, { extra: [Math.max(...xs), xs[xs.length - 1] - xs[0]] }),
      steps(`Range = max − min`, `${Math.max(...xs)} − ${Math.min(...xs)} = <b>${rg}</b>`)); },
  () => { const r = R.int(2, 8), b = R.int(2, 8), g = R.int(1, 6), t = r + b + g, col = R.pick(['red', 'blue']);
    const k = col === 'red' ? r : b;
    return mc('stats_prob', `A bag has ${r} red, ${b} blue and ${g} green marbles. One is drawn at random. What is P(${col})?`, frac(k, t), [frac(k, t - k), frac(t - k, t), frac(1, 3), frac(k + 1, t)],
      steps(`Total = ${t}`, `Favorable (${col}) = ${k}`, `P = ${k}/${t} = <b>${frac(k, t)}</b>`)); },
  () => { const v = R.pick([[1, 6, 'a 6'], [3, 6, 'an even number'], [2, 6, 'a number greater than 4'], [4, 6, 'a number less than 5']]);
    const p = frac(v[0], v[1]), both = frac(v[0], 2 * v[1]);
    return mc('stats_prob', `A fair coin is tossed and a fair die is rolled. What is the probability of getting heads AND ${v[2]}?`, both, [frac(v[0] * 2 + v[1], 2 * v[1]), p, frac(1, 2)],
      steps('Independent events: P(A and B) = P(A) × P(B)', `½ × ${p} = <b>${both}</b>`)); },
  () => { const p = R.pick([[1, 5], [2, 7], [3, 10], [1, 4], [5, 12]]);
    return mc('stats_prob', `The probability that it rains tomorrow is ${p[0]}/${p[1]}. What is the probability it does NOT rain?`, frac(p[1] - p[0], p[1]), [frac(p[0], p[1]), frac(1, p[1]), frac(p[1], p[1] + p[0])],
      steps('Complement: P(not A) = 1 − P(A)', `1 − ${p[0]}/${p[1]} = <b>${frac(p[1] - p[0], p[1])}</b>`)); },
);

// ── TRANSFORMATIONS
addGen('transformations',
  () => { const h = R.nz(-6, 6), k = R.int(-6, 6);
    return mc('transformations', `What is the vertex of <b>y = (x ${h < 0 ? '+' : '−'} ${Math.abs(h)})² ${k < 0 ? '−' : '+'} ${Math.abs(k)}</b>?`, `(${neg(h)}, ${neg(k)})`, [`(${neg(-h)}, ${neg(k)})`, `(${neg(h)}, ${neg(-k)})`, `(${neg(k)}, ${neg(h)})`],
      steps('Vertex form y = (x − h)² + k has vertex (h, k)', `Here h = ${neg(h)} (note the sign flip inside), k = ${neg(k)}`, `<b>(${neg(h)}, ${neg(k)})</b>`)); },
  () => { const h = R.int(1, 7), dir = R.pick(['right', 'left']);
    const inside = dir === 'right' ? `x − ${h}` : `x + ${h}`;
    return mc('transformations', `The graph of y = f(${inside}) is the graph of y = f(x) shifted`, `${h} units ${dir}`, [`${h} units ${dir === 'right' ? 'left' : 'right'}`, `${h} units up`, `${h} units down`],
      steps('Inside changes move the OPPOSITE way of the sign', `f(${inside}) → <b>${h} units ${dir}</b>`)); },
  () => { const a = R.nz(-3, 3), x0 = R.int(-4, 4), b = -2 * a * x0, c = R.int(-5, 5);
    return mc('transformations', `What is the x-coordinate of the vertex of <b>y = ${a === 1 ? '' : a === -1 ? '−' : neg(a)}x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}</b>?`, neg(x0), [neg(-x0), neg(b), neg(x0 + 1)],
      steps('x = −b/(2a)', `= −(${neg(b)})/(2 × ${neg(a)}) = <b>${neg(x0)}</b>`)); },
  () => { const t = R.pick([['−f(x)', 'a reflection across the x-axis'], ['f(−x)', 'a reflection across the y-axis'], ['f(x) + 3', 'a shift 3 units up'], ['f(x) − 3', 'a shift 3 units down'], ['2f(x)', 'a vertical stretch by a factor of 2']]);
    const all = ['a reflection across the x-axis', 'a reflection across the y-axis', 'a shift 3 units up', 'a shift 3 units down', 'a vertical stretch by a factor of 2', 'a shift 3 units left'];
    return mc('transformations', `Compared with y = f(x), the graph of <b>y = ${t[0]}</b> is`, t[1], R.shuffle(all.filter(x => x !== t[1])),
      steps('Outside changes affect y (vertical); inside changes affect x (horizontal)', `<b>${t[1]}</b>`)); },
);
