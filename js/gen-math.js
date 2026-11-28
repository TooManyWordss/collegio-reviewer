// Parametric generators — MATH. Each returns a question object via mc().
const GEN = {};
const addGen = (topic, ...fns) => { (GEN[topic] = GEN[topic] || []).push(...fns); };
const steps = (...lines) => '<ol class="steps">' + lines.map(l => `<li>${l}</li>`).join('') + '</ol>';

// ── ORDER OF OPERATIONS
addGen('order_ops',
  () => { const a = R.int(2, 20), b = R.int(2, 9), c = R.int(2, 9), d = R.int(1, 15);
    const ans = a + b * c - d, ltr = (a + b) * c - d;
    return mc('order_ops', `Evaluate: <b>${a} + ${b} × ${c} − ${d}</b>`, ans, [ltr, a + b * (c - d), ans + b],
      steps(`Look at the operations in <b>${a} + ${b} × ${c} − ${d}</b>: an addition, a multiplication and a subtraction. The order-of-operations rule (PEMDAS) says multiplication is done <i>before</i> addition and subtraction, wherever it appears.`, `So do the multiplication first: ${b} × ${c} = ${b * c}. The expression becomes ${a} + ${b * c} − ${d}.`, `Only addition and subtraction are left, so work from left to right: ${a} + ${b * c} = ${a + b * c}, then ${a + b * c} − ${d} = <b>${ans}</b>.`) +
      `<p class="trap">Trap: working left to right gives ${ltr}.</p>`); },
  () => { const c = R.int(2, 6), d = R.int(2, 5), q = R.int(2, 9), b = c * q, a = R.int(10, 40);
    const ans = a - q * d, wrong = Math.round((a - b) / c * d);
    return mc('order_ops', `Evaluate: <b>${a} − ${b} ÷ ${c} × ${d}</b>`, ans, [wrong, a - b / (c * d), ans + d, ans - d].map(fmt),
      steps(`The expression <b>${a} − ${b} ÷ ${c} × ${d}</b> has a division and a multiplication. These two have the <i>same</i> rank, so you do them in the order they appear, from left to right (multiplication does not automatically go first).`, `Division comes first from the left: ${b} ÷ ${c} = ${q}. Then multiply that result: ${q} × ${d} = ${q * d}.`, `The subtraction is last: ${a} − ${q * d} = <b>${ans}</b>.`)); },
  () => { const a = R.int(2, 9), b = R.int(2, 9), c = R.int(2, 5), d = R.int(1, 9);
    const ans = (a + b) ** 2 - c * d;
    return mc('order_ops', `Evaluate: <b>(${a} + ${b})² − ${c} × ${d}</b>`, ans, [a * a + b * b - c * d, ((a + b) ** 2 - c) * d, (a + b) * 2 - c * d],
      steps(`Start inside the parentheses: ${a} + ${b} = ${a + b}.`, `Next is the exponent. Squaring a number means multiplying it by itself: ${a + b}² = ${a + b} × ${a + b} = ${(a + b) ** 2}.`, `Then the multiplication: ${c} × ${d} = ${c * d}.`, `Finally subtract: ${(a + b) ** 2} − ${c * d} = <b>${ans}</b>.`) +
      '<p class="trap">Trap: (a + b)² ≠ a² + b².</p>'); },
  () => { const a = R.int(2, 6), b = R.int(3, 12), c = R.int(1, b - 1), d = R.int(2, 9);
    const ans = a * (b - c) + d * d;
    return mc('order_ops', `Evaluate: <b>${a}(${b} − ${c}) + ${d}²</b>`, ans, [a * b - c + d * d, a * (b - c) + 2 * d, (a * (b - c) + d) ** 2],
      steps(`Parentheses first: ${b} − ${c} = ${b - c}. The expression is now ${a}(${b - c}) + ${d}².`, `Exponent next: ${d}² means ${d} × ${d} = ${d * d}.`, `A number written right next to parentheses means multiply: ${a}(${b - c}) = ${a} × ${b - c} = ${a * (b - c)}.`, `Add the two parts: ${a * (b - c)} + ${d * d} = <b>${ans}</b>.`)); },
);

// ── FRACTIONS, DECIMALS, RATIOS
addGen('fractions',
  () => { const b = R.int(2, 9), d = R.int(2, 9), a = R.int(1, b - 1 || 1), c = R.int(1, d - 1 || 1);
    const L = lcm(b, d), num = a * L / b + c * L / d, ans = frac(num, L);
    return mc('fractions', `Simplify: <b>${a}/${b} + ${c}/${d}</b>`, ans, [frac(a + c, b + d), frac(a * c, b * d), frac(num + 1, L), frac(a * d + c * b, b + d)],
      steps(`You can only add fractions that have the same denominator (bottom number). ${b} and ${d} are different, so find the smallest number both of them divide into. This is the LCD, and here it is ${L}.`, `Rewrite each fraction with ${L} on the bottom. Multiply the top and bottom by the same number so the value does not change: ${a}/${b} = ${a * L / b}/${L} and ${c}/${d} = ${c * L / d}/${L}.`, `Now add only the numerators and keep the denominator: ${a * L / b} + ${c * L / d} = ${num}, so the sum is ${num}/${L}.`, `Reduce to lowest terms if you can: <b>${ans}</b>.`) +
      '<p class="trap">Trap: never add denominators.</p>'); },
  () => { const a = R.int(1, 8), b = R.int(a + 1, 9), c = R.int(1, 8), d = R.int(c + 1, 9);
    const ans = frac(a * d, b * c);
    return mc('fractions', `Simplify: <b>${a}/${b} ÷ ${c}/${d}</b>`, ans, [frac(a * c, b * d), frac(b * c, a * d), frac(a + d, b + c)],
      steps(`Dividing by a fraction is the same as multiplying by its reciprocal (the fraction flipped upside down). So ${a}/${b} ÷ ${c}/${d} becomes ${a}/${b} × ${d}/${c}.`, `Multiply straight across: top × top = ${a} × ${d} = ${a * d}, and bottom × bottom = ${b} × ${c} = ${b * c}.`, `That gives ${a * d}/${b * c}, which reduces to <b>${ans}</b>.`)); },
  () => { const a = R.int(1, 8), b = R.int(a + 1, 9), c = R.int(1, 8), d = R.int(c + 1, 9);
    const ans = frac(a * c, b * d);
    return mc('fractions', `Simplify: <b>${a}/${b} × ${c}/${d}</b>`, ans, [frac(a * d, b * c), frac(a + c, b + d), frac(a * c, b + d)],
      steps(`To multiply fractions you do NOT need a common denominator. Just multiply straight across.`, `Tops: ${a} × ${c} = ${a * c}. Bottoms: ${b} × ${d} = ${b * d}.`, `So the product is ${a * c}/${b * d}. Reduced to lowest terms, that is <b>${ans}</b>.`)); },
  () => { const a = R.int(1, 5), b = R.int(a + 1, 7), unit = R.int(5, 40), total = (a + b) * unit;
    const names = R.pick([['Ana', 'Ben'], ['Carla', 'Dino'], ['Ella', 'Franco']]);
    return mc('fractions', `₱${total} is shared between ${names[0]} and ${names[1]} in the ratio ${a} : ${b}. How much does ${names[1]} get?`, '₱' + b * unit,
      ['₱' + a * unit, '₱' + Math.round(total / 2), '₱' + (b * unit + unit), '₱' + Math.round(total * b / (a + b + 1))],
      steps(`A ratio of ${a} : ${b} means the money is cut into equal "parts": ${names[0]} gets ${a} parts and ${names[1]} gets ${b} parts. That is ${a} + ${b} = ${a + b} parts in all.`, `Find the value of one part by dividing the total by the number of parts: ₱${total} ÷ ${a + b} = ₱${unit}.`, `${names[1]} has ${b} parts, so ${names[1]} gets ${b} × ₱${unit} = <b>₱${b * unit}</b>. (Check: ${names[0]} gets ₱${a * unit}, and ₱${a * unit} + ₱${b * unit} = ₱${total}.)`)); },
  () => { const a = R.int(2, 9), b = R.int(2, 9), k = R.int(2, 6), d = b * k;
    return mc('fractions', `Solve the proportion: <b>${a}/${b} = x/${d}</b>`, a * k, numWrongs(a * k, { extra: [a + d - b, d / a] }),
      steps(`A proportion says two fractions are equal. The quickest way to solve it is to cross-multiply: multiply diagonally across the equals sign.`, `${b} × x = ${a} × ${d}, so ${b}x = ${a * d}.`, `Divide both sides by ${b} to get x alone: x = ${a * d} ÷ ${b} = <b>${a * k}</b>. (Check: ${a}/${b} and ${a * k}/${d} reduce to the same fraction.)`)); },
  () => { const [dec, f] = R.pick([['0.25', '1/4'], ['0.75', '3/4'], ['0.125', '1/8'], ['0.375', '3/8'], ['0.6', '3/5'], ['0.45', '9/20'], ['0.625', '5/8'], ['0.35', '7/20'], ['0.875', '7/8'], ['0.04', '1/25']]);
    const all = ['1/4', '3/4', '1/8', '3/8', '3/5', '9/20', '5/8', '7/20', '7/8', '1/25', '2/5', '1/3'];
    return mc('fractions', `Which fraction equals <b>${dec}</b>?`, f, R.shuffle(all.filter(x => x !== f)),
      steps(`Read the decimal as a fraction over a power of 10. ${dec} has ${dec.split('.')[1].length} digit${dec.split('.')[1].length > 1 ? 's' : ''} after the point, so ${dec} = ${+dec.split('.')[1]}/${10 ** dec.split('.')[1].length}.`, `Reduce the fraction by dividing the top and bottom by their greatest common factor. The result is <b>${f}</b>.`)); },
);

// ── PERCENT
addGen('percent',
  () => { const p = R.pick([5, 10, 12, 15, 20, 25, 30, 35, 40, 60, 75]), n = R.pick([40, 60, 80, 120, 160, 200, 240, 360, 400, 480]);
    const ans = p * n / 100;
    return mc('percent', `What is <b>${p}%</b> of <b>${n}</b>?`, fmt(ans), numWrongs(ans, { extra: [n / p, p * n / 10, n - ans] }),
      steps(`"Percent" means "out of 100", so ${p}% = ${p}/100 = ${p / 100}.`, `In math, "of" means multiply. So ${p}% of ${n} = ${p / 100} × ${n}.`, `${p / 100} × ${n} = <b>${fmt(ans)}</b>.`)); },
  () => { const o = R.pick([20, 40, 50, 80, 120, 200, 250, 400, 500, 800]), p = R.pick([10, 20, 25, 40, 50, 60, 75]), up = Math.random() < 0.5;
    const n = up ? o * (1 + p / 100) : o * (1 - p / 100);
    const wrongBase = Math.round(Math.abs(n - o) / n * 100);
    return mc('percent', `A value changes from <b>${o}</b> to <b>${fmt(n)}</b>. What is the percent ${up ? 'increase' : 'decrease'}?`, p + '%',
      [wrongBase + '%', fmt(Math.abs(n - o)) + '%', (p + 5) + '%', (100 - p) + '%'],
      steps(`First find how much it changed: ${fmt(n)} − ${o} = ${fmt(n - o)}, a ${up ? 'rise' : 'drop'} of ${fmt(Math.abs(n - o))}.`, `Percent change always compares the change with the ORIGINAL (starting) value, which is ${o}. Divide: ${fmt(Math.abs(n - o))} ÷ ${o} = ${p / 100}.`, `Change the decimal to a percent by multiplying by 100: ${p / 100} × 100 = <b>${p}%</b> ${up ? 'increase' : 'decrease'}.`) +
      `<p class="trap">Trap: dividing by the new value gives ${wrongBase}%.</p>`); },
  () => { const price = R.pick([250, 400, 480, 600, 750, 800, 1200, 1500, 2000]), d = R.pick([10, 15, 20, 25, 30, 40]);
    const ans = price * (1 - d / 100);
    return mc('percent', `A bag costs ₱${price}. It is sold at <b>${d}% off</b>. What is the sale price?`, '₱' + fmt(ans),
      ['₱' + fmt(price * d / 100), '₱' + fmt(price - d), '₱' + fmt(price * (1 + d / 100)), '₱' + fmt(ans - 10)],
      steps(`"${d}% off" means you subtract ${d}% of the price. First find the discount: ${d}% of ₱${price} = ${d / 100} × ${price} = ₱${fmt(price * d / 100)}.`, `Subtract the discount from the original price: ₱${price} − ₱${fmt(price * d / 100)} = <b>₱${fmt(ans)}</b>.`, `Shortcut: if ${d}% is taken off, you pay ${100 - d}% of the price, and ${(100 - d) / 100} × ${price} gives the same answer.`)); },
  () => { const whole = R.pick([20, 25, 40, 50, 80, 200]), p = R.pick([10, 15, 20, 30, 35, 45, 60, 85]);
    const part = whole * p / 100;
    return mc('percent', `<b>${fmt(part)}</b> is what percent of <b>${whole}</b>?`, p + '%', [fmt(whole / part * 100) + '%', (p + 10) + '%', fmt(part) + '%', (p / 10) + '%'],
      steps(`This asks what part of the whole the number is. Write it as a division: part ÷ whole = ${fmt(part)} ÷ ${whole}.`, `${fmt(part)} ÷ ${whole} = ${p / 100}.`, `Multiply by 100 to change the decimal to a percent: ${p / 100} × 100 = <b>${p}%</b>.`)); },
  () => { const orig = R.pick([200, 250, 400, 500, 800, 1000]), p = R.pick([20, 25, 50]), now = orig * (1 + p / 100);
    return mc('percent', `After a ${p}% increase, a price is ₱${now}. What was the original price?`, '₱' + orig,
      ['₱' + fmt(now * (1 - p / 100)), '₱' + fmt(now - p), '₱' + fmt(now * p / 100), '₱' + (orig + 50)],
      steps(`After a ${p}% increase, the new price is the original plus ${p}% more, which is ${100 + p}% of the original. As a decimal that is ${1 + p / 100}. So original × ${1 + p / 100} = ₱${now}.`, `To undo a multiplication, divide: ₱${now} ÷ ${1 + p / 100} = <b>₱${orig}</b>.`, `Check: ${p}% of ₱${orig} is ₱${orig * p / 100}, and ₱${orig} + ₱${orig * p / 100} = ₱${now}. ✓`) +
      `<p class="trap">Trap: subtracting ${p}% of ${now} gives ₱${fmt(now * (1 - p / 100))} — wrong base.</p>`); },
);

// ── FACTORS, MULTIPLES, INTEGERS
addGen('factors',
  () => { const g = R.pick([2, 3, 4, 5, 6, 8, 9, 12]), a = g * R.int(2, 7), b0 = R.int(2, 9); let b = g * b0; if (gcd(a / g, b0) !== 1) b = g * (b0 + 1);
    const G = gcd(a, b);
    return mc('factors', `Find the GCF of <b>${a}</b> and <b>${b}</b>.`, G, [lcm(a, b), G * 2, Math.max(1, G / 2), g === G ? G + 1 : g].map(String),
      steps(`The GCF (greatest common factor) is the biggest number that divides both ${a} and ${b} with no remainder.`, `Test the factors from the largest down. ${G} divides ${a} (${a} ÷ ${G} = ${a / G}) and also divides ${b} (${b} ÷ ${G} = ${b / G}).`, `${a / G} and ${b / G} share no common factor except 1, so no bigger number works. The GCF is <b>${G}</b>.`)); },
  () => { const a = R.pick([4, 6, 8, 9, 10, 12, 14, 15]), b = R.pick([6, 9, 10, 12, 15, 16, 18, 20]);
    if (a === b) return GEN.factors[1]();
    const L = lcm(a, b);
    return mc('factors', `Find the LCM of <b>${a}</b> and <b>${b}</b>.`, L, [a * b === L ? L * 2 : a * b, gcd(a, b), L / 2 === Math.floor(L / 2) ? L / 2 : L + a, L + b].map(String),
      steps(`The LCM (least common multiple) is the smallest number that both ${a} and ${b} divide into evenly.`, `List the multiples of ${b}: ${b}, ${2 * b}, ${3 * b}, ${4 * b}, … and stop at the first one that ${a} also divides into.`, `The first one that works is <b>${L}</b> (${L} ÷ ${a} = ${L / a} and ${L} ÷ ${b} = ${L / b}).`)); },
  () => { const a = R.int(2, 9), b = R.int(2, 9), c = R.pick([1, 2, 3]);
    const val = (-a) * (-b) * (c % 2 ? -1 : 1) ;
    const expr = c % 2 ? `(−${a}) × (−${b}) × (−1)` : `(−${a}) × (−${b})`;
    return mc('factors', `Evaluate: <b>${expr}</b>`, neg(val), [neg(-val), neg(val + 1), neg(a + b)],
      steps(`First ignore the signs and multiply the numbers: ${a} × ${b}${c % 2 ? ' × 1' : ''} = ${a * b}.`, `Now decide the sign by counting the negative numbers. There ${c % 2 ? 'are three (an odd number)' : 'are two (an even number)'}.`, `An even number of negatives gives a positive answer, and an odd number gives a negative answer. So the result is <b>${neg(val)}</b>.`)); },
  () => { const a = R.int(3, 15), b = R.int(3, 15);
    const ans = -a - (-b);
    return mc('factors', `Evaluate: <b>−${a} − (−${b})</b>`, neg(ans), [neg(-a - b), neg(a - b), neg(a + b)],
      steps(`Subtracting a negative is the same as adding a positive: "− (−${b})" becomes "+ ${b}". So the problem is really −${a} + ${b}.`, `The signs are different, so subtract the smaller size from the larger one: ${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}. Keep the sign of the number with the bigger size (${a >= b ? `−${a}` : `+${b}`}).`, `So the answer is <b>${neg(ans)}</b>.`)); },
  () => { const d = R.pick([3, 4, 6, 9]); const good = d * R.int(12, 99);
    const bads = []; while (bads.length < 3) { const x = R.int(30, 900); if (x % d && !bads.includes(x)) bads.push(x); }
    const rule = { 3: 'sum of digits divisible by 3', 4: 'last two digits divisible by 4', 6: 'even AND divisible by 3', 9: 'sum of digits divisible by 9' }[d];
    return mc('factors', `Which number is divisible by <b>${d}</b>?`, good, bads, steps(`Divisibility rule for ${d}: a number is divisible by ${d} when its ${rule}.`, `Test each choice with the rule. Only ${good} passes.`, `Check by dividing: ${good} ÷ ${d} = ${good / d}, a whole number, so <b>${good}</b> is divisible by ${d}.`)); },
);

// ── EXPONENTS
const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const sup = n => String(n).split('').map(c => SUP[c] || c).join('');
addGen('exponents',
  () => { const a = R.int(2, 9), b = R.int(2, 9);
    return mc('exponents', `Simplify: <b>x${sup(a)} · x${sup(b)}</b>`, 'x' + sup(a + b), ['x' + sup(a * b), '2x' + sup(a + b), 'x' + sup(Math.abs(a - b)), 'x' + sup(a + b + 1), 'x' + sup(a + b - 1)],
      steps(`When you multiply powers with the same base, you ADD the exponents. Why? x${sup(a)} means ${a} x's multiplied together, and x${sup(b)} is ${b} more x's, so altogether there are ${a} + ${b} of them.`, `${a} + ${b} = ${a + b}, so the answer is <b>x${sup(a + b)}</b>.`)); },
  () => { const a = R.int(2, 6), b = R.int(2, 5);
    return mc('exponents', `Simplify: <b>(x${sup(a)})${sup(b)}</b>`, 'x' + sup(a * b), ['x' + sup(a + b), 'x' + sup(a ** b), b + 'x' + sup(a), 'x' + sup(a * b + 1), 'x' + sup(a * b - 1)],
      steps(`A power raised to another power means you repeat it: (x${sup(a)})${sup(b)} is x${sup(a)} multiplied by itself ${b} times.`, `That is ${b} groups of ${a} x's, so MULTIPLY the exponents: ${a} × ${b} = ${a * b}. The answer is <b>x${sup(a * b)}</b>.`)); },
  () => { const a = R.int(6, 12), b = R.int(2, 5);
    return mc('exponents', `Simplify: <b>x${sup(a)} ÷ x${sup(b)}</b>`, 'x' + sup(a - b), ['x' + sup(a + b), 'x' + sup(Math.round(a / b)), 'x' + sup(a * b), 'x' + sup(a - b + 1), 'x' + sup(a - b - 1)],
      steps(`When you divide powers with the same base, you SUBTRACT the exponents. The ${b} x's on the bottom cancel ${b} of the ${a} x's on top.`, `${a} − ${b} = ${a - b}, so the answer is <b>x${sup(a - b)}</b>.`)); },
  () => { const [b, n] = R.pick([[2, 3], [2, 4], [3, 2], [5, 2], [10, 3], [4, 2], [2, 5]]);
    const v = b ** n;
    return mc('exponents', `Evaluate: <b>${b}${sup(-n)}</b>`, '1/' + v, ['−' + v, '−' + b * n, String(v), '1/' + b * n],
      steps(`A negative exponent does NOT make the number negative. It means "take the reciprocal" (1 over the number): ${b}${sup(-n)} = 1/${b}${sup(n)}.`, `Work out the positive power: ${b}${sup(n)} = ${Array(n).fill(b).join(' × ')} = ${v}.`, `So ${b}${sup(-n)} = <b>1/${v}</b>.`)); },
  () => { const m = R.pick([1.2, 2.5, 3.4, 4.5, 6.02, 7.8, 9.1]), e = R.int(2, 5);
    const val = Math.round(m * 10 ** e);
    return mc('exponents', `Write <b>${m} × 10${sup(e)}</b> in standard form.`, val.toLocaleString('en-US'),
      [Math.round(m * 10 ** (e - 1)).toLocaleString('en-US'), Math.round(m * 10 ** (e + 1)).toLocaleString('en-US'), String(m * e)],
      steps(`Multiplying by 10${sup(e)} moves the decimal point ${e} places to the right (one place for each factor of 10).`, `Start with ${m} and move the point ${e} places to the right, filling empty places with zeros.`, `You get <b>${val.toLocaleString('en-US')}</b>.`)); },
  () => { const r = R.int(4, 20), v = r * r;
    return mc('exponents', `Evaluate: <b>√${v} + ${R.pick([0, 0])}${''}</b>`.replace(' + 0', ''), r, [v / 2, r + 1, r - 1, 2 * r].map(String),
      steps(`The square root of ${v} asks: "what number multiplied by itself gives ${v}?"`, `Try numbers near it: ${r} × ${r} = ${v}.`, `So √${v} = <b>${r}</b>.`)); },
  () => { const a = R.int(2, 99);
    return mc('exponents', `Evaluate: <b>${a}⁰ + 1</b>`, '2', ['1', String(a + 1), '0'],
      steps(`Any nonzero number raised to the power 0 equals 1. (You can see why from a pattern: ${a}² ÷ ${a} = ${a}¹, and ${a}¹ ÷ ${a} = ${a}⁰, which is 1.) So ${a}⁰ = 1.`, `Then 1 + 1 = <b>2</b>.`)); },
);

// ── RATES / AVERAGES / WORD PROBLEMS
addGen('rates',
  () => { const v = R.pick([40, 45, 50, 60, 72, 80, 90]), t = R.pick([1.5, 2, 2.5, 3, 3.5, 4]);
    const d = v * t;
    return mc('rates', `A bus travels at <b>${v} km/h</b> for <b>${t} hours</b>. How far does it travel?`, fmt(d) + ' km', [fmt(v / t) + ' km', fmt(v + t) + ' km', fmt(d + v) + ' km', fmt(d / 2) + ' km'],
      steps(`Use distance = speed × time. The speed is ${v} km every hour, and the bus travels for ${t} hours.`, `Multiply: ${v} × ${t} = ${fmt(d)}. Each hour covers ${v} km, so ${t} hours cover ${fmt(d)} km.`, `The bus travels <b>${fmt(d)} km</b>.`)); },
  () => { const v = R.pick([40, 50, 60, 75, 80]), t = R.pick([2, 3, 4, 5]), d = v * t;
    return mc('rates', `How long does it take to travel <b>${d} km</b> at <b>${v} km/h</b>?`, t + ' hours', [(t + 1) + ' hours', fmt(v / d * 10) + ' hours', (d * v / 1000) + ' hours', (t - 1) + ' hours'],
      steps(`Rearrange distance = speed × time to find the time: time = distance ÷ speed.`, `${d} km ÷ ${v} km/h = ${t}. In other words, ${v} km fits into ${d} km exactly ${t} times, one for each hour.`, `It takes <b>${t} hours</b>.`)); },
  () => { const n = R.int(4, 6); const xs = Array.from({ length: n }, () => R.int(70, 98)); let s = xs.reduce((a, b) => a + b, 0);
    const extra = (n - (s % n)) % n; xs[0] += extra; s += extra; const mean = s / n;
    return mc('rates', `A student’s quiz scores are <b>${xs.join(', ')}</b>. What is the average?`, mean, numWrongs(mean, { extra: [Math.round(s / (n - 1)), Math.round(s / (n + 1))] }),
      steps(`The average (mean) is the total divided by how many numbers there are.`, `Add all the scores: ${xs.join(' + ')} = ${s}.`, `There are ${n} scores, so divide: ${s} ÷ ${n} = <b>${mean}</b>.`)); },
  () => { const [a, b, t] = R.pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [2, 6, 1.5], [10, 15, 6], [12, 6, 4], [20, 30, 12], [4, 4, 2]]);
    return mc('rates', `Pipe A fills a tank in <b>${a} hours</b>; pipe B fills it in <b>${b} hours</b>. Working together, how long will they take?`, fmt(t) + ' hours',
      [fmt((a + b) / 2) + ' hours', fmt(a + b) + ' hours', fmt(Math.abs(a - b) || 1) + ' hours', fmt(t + 1) + ' hours'],
      steps(`Think in "tank per hour". Pipe A fills the whole tank in ${a} hours, so in one hour it fills 1/${a} of the tank. Pipe B fills 1/${b} of the tank each hour.`, `Working together, each hour they fill 1/${a} + 1/${b} = ${frac(a + b, a * b)} of the tank.`, `If they fill ${frac(a + b, a * b)} of the tank every hour, the whole tank takes 1 ÷ ${frac(a + b, a * b)} = <b>${fmt(t)} hours</b>. (It makes sense that this is less than ${Math.min(a, b)} hours, because together they are faster than either pipe alone.)`) +
      '<p class="trap">Trap: averaging the times is wrong; add the RATES.</p>'); },
  () => { const n = R.pick([3, 4]), target = R.pick([85, 88, 90]); const xs = Array.from({ length: n }, () => R.int(78, 95));
    const need = target * (n + 1) - xs.reduce((a, b) => a + b, 0);
    if (need > 100 || need < 60) return GEN.rates[4]();
    return mc('rates', `Your first ${n} test scores are ${xs.join(', ')}. What score on the next test gives an average of <b>${target}</b>?`, need, numWrongs(need, { extra: [target, need + n] }),
      steps(`To average ${target} over ${n + 1} tests, all the scores must add up to ${target} × ${n + 1} = ${target * (n + 1)}.`, `Your first ${n} scores already add up to ${xs.join(' + ')} = ${xs.reduce((a, b) => a + b, 0)}.`, `The next test must make up the difference: ${target * (n + 1)} − ${xs.reduce((a, b) => a + b, 0)} = <b>${need}</b>.`)); },
  () => { const v1 = R.pick([40, 60]), v2 = v1 === 40 ? 60 : 40, avg = 2 * v1 * v2 / (v1 + v2);
    return mc('rates', `A car goes to a town at ${v1} km/h and returns along the same road at ${v2} km/h. What is the average speed for the round trip?`, avg + ' km/h', ['50 km/h', '100 km/h', '45 km/h'],
      steps(`Average speed is total distance ÷ total time, NOT the average of the two speeds. Pick an easy distance that both speeds divide into, say 120 km each way.`, `Going takes 120 ÷ ${v1} = ${120 / v1} h, and coming back takes 120 ÷ ${v2} = ${120 / v2} h. The total time is ${120 / v1 + 120 / v2} h.`, `The total distance is 240 km, so the average speed = 240 ÷ ${120 / v1 + 120 / v2} = <b>${avg} km/h</b>.`) +
      '<p class="trap">Trap: averaging the speeds (50) is wrong because more time is spent at the slower speed.</p>'); },
);

// ── EXPRESSIONS
addGen('expressions',
  () => { const a = R.int(2, 6), b = R.int(1, 9), c = R.nz(-5, 5);
    const xc = a + c, k = a * b; const ans = `${sgnTerm(xc, 'x', true) || '0'} + ${k}`;
    return mc('expressions', `Simplify: <b>${a}(x + ${b}) ${c < 0 ? '−' : '+'} ${Math.abs(c)}x</b>`, ans, [`${a + c}x + ${b}`, `${a * c}x + ${k}`, `${xc}x + ${a + b}`].map(s => s.replace('1x', 'x')),
      steps(`First distribute: multiply ${a} by each term inside the parentheses. ${a} × x = ${a}x and ${a} × ${b} = ${k}. Now you have ${a}x + ${k} ${c < 0 ? '−' : '+'} ${Math.abs(c)}x.`, `Next combine like terms (terms with the same variable part). ${a}x and ${neg(c)}x are both x-terms: ${a} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${xc}, so together they make ${xc}x.`, `${k} has no x, so it stays as it is. The simplified expression is <b>${ans}</b>.`)); },
  () => { const x = R.int(-4, 5), a = R.int(2, 5), b = R.int(1, 9), c = R.int(1, 6);
    const ans = a * x * x - b * x + c;
    return mc('expressions', `Evaluate <b>${a}x² − ${b}x + ${c}</b> when x = ${neg(x)}.`, neg(ans), [neg(-a * x * x - b * x + c), neg(a * x * x + b * x + c), neg((a * x) ** 2 - b * x + c)],
      steps(`Replace every x with (${neg(x)}). Always use parentheses so a negative sign is not lost: ${a}(${neg(x)})² − ${b}(${neg(x)}) + ${c}.`, `Do the exponent first: (${neg(x)})² = ${x * x}, because a negative times a negative is positive. Then ${a} × ${x * x} = ${a * x * x}.`, `Next, ${b} × (${neg(x)}) = ${neg(b * x)}, and subtracting it gives ${-b * x < 0 ? '−' : '+'} ${Math.abs(b * x)}.`, `Add everything up: ${a * x * x} ${-b * x < 0 ? '−' : '+'} ${Math.abs(b * x)} + ${c} = <b>${neg(ans)}</b>.`) +
      '<p class="trap">Trap: (−x)² is positive; 2x² means 2·(x²), not (2x)².</p>'); },
  () => { const a = R.int(2, 9), b = R.int(2, 9), c = R.int(1, 9), d = R.int(1, 9);
    return mc('expressions', `Simplify: <b>${a}x + ${c}y + ${b}x − ${d}y</b>`, `${a + b}x ${c - d < 0 ? '−' : '+'} ${Math.abs(c - d)}y`.replace(' + 0y', '').replace(' − 0y', ''),
      [`${a + b + c - d}xy`, `${a + b}x + ${c + d}y`, `${a + b}x² ${c - d < 0 ? '−' : '+'} ${Math.abs(c - d)}y²`],
      steps(`You can only combine terms that have exactly the same variable: x-terms with x-terms, and y-terms with y-terms.`, `x-terms: ${a}x + ${b}x = ${a + b}x.`, `y-terms: ${c}y − ${d}y = ${neg(c - d)}y${c - d === 0 ? ', so they cancel out' : ''}.`, `Put them together: <b>${`${a + b}x ${c - d < 0 ? '−' : '+'} ${Math.abs(c - d)}y`.replace(' + 0y', '').replace(' − 0y', '')}</b>. An x-term and a y-term cannot be merged into one term.`)); },
);

// ── LINEAR EQUATIONS
addGen('linear_eq',
  () => { const x = R.int(-6, 12), a = R.nz(2, 9), b = R.int(-15, 15), c = a * x + b;
    return mc('linear_eq', `Solve: <b>${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${neg(c)}</b>`, 'x = ' + neg(x), numWrongs(x, { extra: [(c + b) / a, c - b, -x] }).map(v => 'x = ' + neg(v)),
      steps(`The goal is to get x alone. First undo the ${b < 0 ? 'subtraction' : 'addition'}: ${b < 0 ? 'add' : 'subtract'} ${Math.abs(b)} on both sides (whatever you do to one side, do to the other). ${a}x = ${neg(c)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${neg(c - b)}.`, `x is being multiplied by ${a}, so divide both sides by ${a}: x = ${neg(c - b)} ÷ ${a} = <b>${neg(x)}</b>.`, `Check by putting it back in: ${a}(${neg(x)}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${neg(c)}. ✓`)); },
  () => { const x = R.int(-5, 9), a = R.int(3, 9), c = R.int(1, a - 1), b = R.int(-10, 10), d = (a - c) * x + b;
    return mc('linear_eq', `Solve: <b>${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${c}x ${d < 0 ? '−' : '+'} ${Math.abs(d)}</b>`, 'x = ' + neg(x),
      numWrongs(x, { extra: [-x, (d + b) / (a - c)] }).map(v => 'x = ' + neg(v)),
      steps(`Get all the x-terms on one side. Subtract ${c}x from both sides: ${a}x − ${c}x = ${a - c}x, so ${a - c}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${neg(d)}.`, `Move the plain numbers to the other side: ${b < 0 ? 'add' : 'subtract'} ${Math.abs(b)} on both sides. ${a - c}x = ${neg(d)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${neg(d - b)}.`, `Divide both sides by ${a - c}: x = <b>${neg(x)}</b>.`)); },
  () => { const n = R.int(3, 15), k = R.int(2, 5), m = R.int(1, 12), tot = k * n + m;
    return mc('linear_eq', `${m} more than ${k} times a number is ${tot}. What is the number?`, n, numWrongs(n, { extra: [(tot + m) / k, tot / k] }),
      steps(`Turn the words into an equation. Call the number n. "${k} times a number" is ${k}n, and "${m} more than" that means add ${m}. "Is" means equals: ${k}n + ${m} = ${tot}.`, `Subtract ${m} from both sides: ${k}n = ${tot - m}.`, `Divide both sides by ${k}: n = <b>${n}</b>. (Check: ${k} × ${n} + ${m} = ${tot}. ✓)`)); },
  () => { const age = R.int(8, 16), k = R.pick([2, 3, 4]), sum = age + k * age;
    return mc('linear_eq', `A mother is ${k} times as old as her child. The sum of their ages is ${sum}. How old is the child?`, age, numWrongs(age, { extra: [sum / k, k * age] }),
      steps(`Let the child's age be c. The mother is ${k} times as old, so her age is ${k}c.`, `Their ages add up to ${sum}: c + ${k}c = ${sum}, which simplifies to ${k + 1}c = ${sum}.`, `Divide by ${k + 1}: c = <b>${age}</b>. The mother is ${k * age}, and ${age} + ${k * age} = ${sum}. ✓`)); },
);

// ── INEQUALITIES
addGen('inequalities',
  () => { const a = R.int(2, 6), k = R.int(-6, 6), b = R.int(-9, 9), c = -a * k + b, gt = Math.random() < 0.5;
    const sym = gt ? '&gt;' : '&lt;', symT = gt ? '>' : '<', flipT = gt ? '<' : '>';
    return mc('inequalities', `Solve: <b>−${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} ${sym} ${neg(c)}</b>`, `x ${flipT} ${neg(k)}`, [`x ${symT} ${neg(k)}`, `x ${flipT} ${neg(-k)}`, `x ${symT} ${neg(-k)}`],
      steps(`Solve it like an equation, but watch the sign at the end. First ${b < 0 ? 'add' : 'subtract'} ${Math.abs(b)} on both sides: −${a}x ${sym} ${neg(c - b)}.`, `Now divide both sides by −${a}. Key rule: when you multiply or divide both sides of an inequality by a NEGATIVE number, you must flip the inequality sign.`, `So x ${flipT === '<' ? '&lt;' : '&gt;'} ${neg(c - b)} ÷ (−${a}), which gives <b>x ${flipT === '<' ? '&lt;' : '&gt;'} ${neg(k)}</b>.`) +
      '<p class="trap">Dividing by a negative flips the inequality.</p>'); },
  () => { const a = R.int(2, 7), k = R.int(-4, 8), b = R.int(1, 9), c = a * k + b;
    return mc('inequalities', `Solve: <b>${a}x + ${b} ≤ ${neg(c)}</b>`, `x ≤ ${neg(k)}`, [`x ≥ ${neg(k)}`, `x ≤ ${neg(k + 1)}`, `x ≥ ${neg(-k)}`],
      steps(`Treat ≤ like an equals sign while you solve. Subtract ${b} from both sides: ${a}x ≤ ${neg(c - b)}.`, `Divide both sides by ${a}. Because ${a} is positive, the sign stays the same: <b>x ≤ ${neg(k)}</b>.`, `This means x can be ${neg(k)} or any number smaller than it.`)); },
  () => { const lo = R.int(-5, 2), hi = lo + R.int(2, 6);
    const ints = []; for (let i = lo + 1; i < hi; i++) ints.push(i);
    return mc('inequalities', `How many integers satisfy <b>${neg(lo)} &lt; x &lt; ${neg(hi)}</b>?`, ints.length, [ints.length + 1, ints.length + 2, Math.max(0, ints.length - 1)].map(String),
      steps(`The signs are "&lt;" (strictly less than), not "≤", so ${neg(lo)} and ${neg(hi)} themselves are NOT included.`, `List the whole numbers strictly between them: ${ints.map(neg).join(', ')}.`, `Count them: <b>${ints.length}</b>.`)); },
);

// ── SLOPE
addGen('slope',
  () => { let x1 = R.int(-5, 5), y1 = R.int(-5, 5), x2 = R.int(-5, 5), y2 = R.int(-5, 5); if (x1 === x2) x2 = x1 + R.pick([2, 3]);
    const m = frac(y2 - y1, x2 - x1);
    return mc('slope', `Find the slope of the line through <b>(${neg(x1)}, ${neg(y1)})</b> and <b>(${neg(x2)}, ${neg(y2)})</b>.`, neg(m),
      [neg(frac(x2 - x1, y2 - y1 || 1)), neg(frac(-(y2 - y1), x2 - x1)), neg(frac(y2 + y1, x2 + x1 || 1)), neg(frac(y2 - y1 + 1, x2 - x1))],
      steps(`Slope tells how steep a line is: how much y changes (the rise) for each change in x (the run). Formula: m = (y₂ − y₁) ÷ (x₂ − x₁).`, `Rise: ${neg(y2)} − (${neg(y1)}) = ${neg(y2 - y1)}. Run: ${neg(x2)} − (${neg(x1)}) = ${neg(x2 - x1)}.`, `Slope = rise ÷ run = ${neg(y2 - y1)} ÷ ${neg(x2 - x1)} = <b>${neg(m)}</b>.`)); },
  () => { const n = R.nz(-5, 5), d = R.int(1, 4), b = R.int(-6, 6); const m = frac(n, d), perp = frac(-d, n);
    return mc('slope', `What is the slope of a line PERPENDICULAR to <b>y = ${m === '1' ? '' : m === '-1' ? '−' : neg(m)}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}</b>?`, neg(perp),
      [neg(m), neg(frac(d, n)), neg(frac(-n, d))],
      steps(`In y = mx + b, the number in front of x is the slope. Here the slope is ${neg(m)}.`, `Perpendicular lines meet at a right angle. Their slopes are "negative reciprocals": flip the fraction upside down and change its sign.`, `Flip ${neg(m)} and change the sign: <b>${neg(perp)}</b>. (Check: ${neg(m)} × ${neg(perp)} = −1, which is always true for perpendicular slopes.)`)); },
  () => { const m = R.nz(-4, 4), x = R.int(-3, 4), y = R.int(-5, 5), b = y - m * x;
    const eq = `y = ${m === 1 ? '' : m === -1 ? '−' : neg(m)}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
    return mc('slope', `Which is the equation of the line with slope ${neg(m)} passing through (${neg(x)}, ${neg(y)})?`, eq,
      [`y = ${neg(m)}x ${-b < 0 ? '−' : '+'} ${Math.abs(b)}`, `y = ${neg(m)}x ${y < 0 ? '−' : '+'} ${Math.abs(y)}`, `y = ${neg(-m)}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`].map(s => s.replace(/y = 1x/, 'y = x').replace(/y = −1x/, 'y = −x')),
      steps(`Use slope-intercept form, y = mx + b, where m is the slope and b is where the line crosses the y-axis. We know m = ${neg(m)}, so y = ${neg(m)}x + b.`, `The line passes through (${neg(x)}, ${neg(y)}), so put x = ${neg(x)} and y = ${neg(y)} into it: ${neg(y)} = ${neg(m)}(${neg(x)}) + b, that is, ${neg(y)} = ${neg(m * x)} + b.`, `Solve for b: b = ${neg(y)} − (${neg(m * x)}) = ${neg(b)}. So the equation is <b>${eq}</b>.`)); },
  () => { const a = R.nz(-6, 6), b = R.nz(-6, 6), c = a * R.int(-3, 3) ;
    const m = frac(-a, b), yi = frac(c, b);
    return mc('slope', `What is the slope of <b>${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}y = ${neg(c)}</b>?`, neg(m), [neg(frac(a, b)), neg(frac(b, a)), neg(frac(-b, a))],
      steps(`To read the slope, rewrite the equation as y = mx + b (get y alone). Move the x-term to the right side: ${neg(b)}y = ${neg(-a)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}.`, `Divide every term by ${neg(b)}: y = (${neg(m)})x + (${neg(yi)}).`, `The slope is the number multiplying x: <b>${neg(m)}</b>.`)); },
);

// ── SYSTEMS
addGen('systems',
  () => { const x = R.int(-3, 9), y = R.int(-3, 9);
    return mc('systems', `Solve: <b>x + y = ${neg(x + y)}</b> and <b>x − y = ${neg(x - y)}</b>`, `(${neg(x)}, ${neg(y)})`, [`(${neg(y)}, ${neg(x)})`, `(${neg(x + 1)}, ${neg(y - 1)})`, `(${neg(-x)}, ${neg(y)})`],
      steps(`Notice that one equation has +y and the other has −y. If you add the two equations, the y's cancel out: (x + y) + (x − y) = ${neg(x + y)} + (${neg(x - y)}), so 2x = ${neg(2 * x)}.`, `Divide by 2: x = ${neg(x)}.`, `Put x back into the first equation: ${neg(x)} + y = ${neg(x + y)}, so y = ${neg(y)}.`, `The solution is <b>(${neg(x)}, ${neg(y)})</b>. Check it in the second equation: ${neg(x)} − (${neg(y)}) = ${neg(x - y)}. ✓`)); },
  () => { const x = R.int(-4, 6), y = R.int(-4, 6), a = R.int(2, 4), b = R.int(1, 3), c = R.int(1, 3), d = R.int(2, 4);
    if (a * d - b * c === 0) return GEN.systems[0]();
    return mc('systems', `Solve the system:<br><b>${a}x + ${b}y = ${neg(a * x + b * y)}</b><br><b>${c}x + ${d}y = ${neg(c * x + d * y)}</b>`, `(${neg(x)}, ${neg(y)})`,
      [`(${neg(y)}, ${neg(x)})`, `(${neg(x + 1)}, ${neg(y)})`, `(${neg(x)}, ${neg(y - 2)})`],
      steps(`Use elimination: make the x-coefficients match so that x disappears. Multiply the first equation by ${c} and the second by ${a}. Both now start with ${a * c}x: ${a * c}x + ${b * c}y = ${neg(c * (a * x + b * y))} and ${a * c}x + ${a * d}y = ${neg(a * (c * x + d * y))}.`, `Subtract the first new equation from the second. The x-terms cancel: ${neg(a * d - b * c)}y = ${neg(a * (c * x + d * y) - c * (a * x + b * y))}, so y = ${neg(y)}.`, `Put y = ${neg(y)} into the first equation: ${a}x + ${b}(${neg(y)}) = ${neg(a * x + b * y)}, so ${a}x = ${neg(a * x)} and x = ${neg(x)}.`, `Solution: <b>x = ${neg(x)}, y = ${neg(y)}</b>. Check it in the second equation: ${c}(${neg(x)}) + ${d}(${neg(y)}) = ${neg(c * x + d * y)}. ✓`)); },
  () => { const ad = R.int(3, 8), ch = R.int(2, 6), pa = R.pick([50, 60, 80, 100]), pc = R.pick([20, 25, 30, 40]);
    const tix = ad + ch, tot = ad * pa + ch * pc;
    return mc('systems', `Adult tickets cost ₱${pa} and child tickets ₱${pc}. A family bought ${tix} tickets for ₱${tot}. How many child tickets were bought?`, ch, numWrongs(ch, { extra: [ad, tix - 1] }),
      steps(`Let a = number of adult tickets and c = number of child tickets. The two facts give two equations: a + c = ${tix} (number of tickets) and ${pa}a + ${pc}c = ${tot} (total cost).`, `From the first equation, a = ${tix} − c. Substitute this into the cost equation: ${pa}(${tix} − c) + ${pc}c = ${tot}.`, `Multiply out: ${pa * tix} − ${pa}c + ${pc}c = ${tot}, which simplifies to ${pa * tix} − ${pa - pc}c = ${tot}.`, `So ${pa - pc}c = ${pa * tix} − ${tot} = ${pa * tix - tot}, and c = <b>${ch}</b> child tickets (with ${ad} adult tickets).`)); },
  () => { const m = R.nz(-3, 3), b1 = R.int(-5, 5), b2 = b1 + R.nz(-4, 4);
    return mc('systems', `How many solutions does the system <b>y = ${neg(m)}x ${b1 < 0 ? '−' : '+'} ${Math.abs(b1)}</b> and <b>y = ${neg(m)}x ${b2 < 0 ? '−' : '+'} ${Math.abs(b2)}</b> have?`, 'no solution', ['exactly one', 'exactly two', 'infinitely many'],
      steps(`Each equation is a line written as y = mx + b. Both lines have the same slope (${neg(m)}), so they are equally steep.`, `But they cross the y-axis at different places (${neg(b1)} and ${neg(b2)}). Same steepness with different starting points means the lines are parallel.`, `Parallel lines never meet, and a solution is a point where the lines meet. So there is <b>no solution</b>.`)); },
);

// ── FACTORING
const poly = (b, c) => `x²${b ? (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x' : ''}${c ? (c < 0 ? ' − ' : ' + ') + Math.abs(c) : ''}`;
const fac = r => r === 0 ? 'x' : `(x ${r < 0 ? '+' : '−'} ${Math.abs(r)})`; // factor for root r
addGen('factoring',
  () => { const r1 = R.nz(-7, 7), r2 = R.nz(-7, 7); const b = -(r1 + r2), c = r1 * r2;
    const ans = fac(r1) + fac(r2);
    return mc('factoring', `Factor: <b>${poly(b, c)}</b>`, ans, [fac(-r1) + fac(-r2), fac(r1) + fac(-r2), fac(-r1) + fac(r2)],
      steps(`To factor x² + bx + c, look for two numbers that MULTIPLY to the last number (${neg(c)}) and ADD to the middle number (${neg(b)}).`, `${neg(-r1)} and ${neg(-r2)} work: ${neg(-r1)} × ${neg(-r2)} = ${neg(c)} and ${neg(-r1)} + ${neg(-r2)} = ${neg(b)}.`, `Put each number in a bracket with x: <b>${ans}</b>. Multiplying the brackets back out gives ${poly(b, c)}, so it checks.`)); },
  () => { const k = R.int(2, 12), a = R.pick([1, 1, 2, 3]);
    const q = a === 1 ? `x² − ${k * k}` : `${a * a}x² − ${k * k}`, ans = a === 1 ? `(x − ${k})(x + ${k})` : `(${a}x − ${k})(${a}x + ${k})`;
    return mc('factoring', `Factor: <b>${q}</b>`, ans, [a === 1 ? `(x − ${k})²` : `(${a}x − ${k})²`, a === 1 ? `(x + ${k})²` : `(${a}x + ${k})²`, a === 1 ? `(x − ${k * k})(x + 1)` : `${a}(x − ${k})(x + ${k})`],
      steps(`Both terms are perfect squares and one is subtracted from the other. That pattern is a "difference of squares": A² − B² = (A − B)(A + B).`, `Find what was squared: ${a === 1 ? 'x²' : a * a + 'x²'} = (${a === 1 ? 'x' : a + 'x'})², so A = ${a === 1 ? 'x' : a + 'x'}; and ${k * k} = ${k}², so B = ${k}.`, `Plug them into the pattern: <b>${ans}</b>.`)); },
  () => { const g = R.pick([2, 3, 4, 5, 6]), p = R.int(1, 5), q = R.int(1, 7); if (gcd(p, q) !== 1) return GEN.factoring[0]();
    const ans = `${g}x(${p === 1 ? '' : p}x + ${q})`;
    return mc('factoring', `Factor completely: <b>${g * p}x² + ${g * q}x</b>`, ans, [`${g}(${p}x² + ${q}x)`.replace('(1x', '(x'), `x(${g * p}x + ${g * q})`, `${g}x²(${p} + ${q}x)`],
      steps(`Look for what both terms share. The numbers ${g * p} and ${g * q} are both divisible by ${g}, and both terms have at least one x. So the greatest common factor is ${g}x.`, `Divide each term by ${g}x: ${g * p}x² ÷ ${g}x = ${p === 1 ? '' : p}x, and ${g * q}x ÷ ${g}x = ${q}.`, `Write the GCF outside the brackets and what is left inside: <b>${ans}</b>.`) + '<p class="trap">“Completely” means take out the greatest common factor.</p>'); },
);

// ── QUADRATICS
addGen('quadratics',
  () => { const r1 = R.int(-6, 6), r2 = R.int(-6, 6); const b = -(r1 + r2), c = r1 * r2;
    const ans = r1 === r2 ? `x = ${neg(r1)}` : `x = ${neg(Math.min(r1, r2))} or x = ${neg(Math.max(r1, r2))}`;
    const w = (a, b2) => a === b2 ? `x = ${neg(a)}` : `x = ${neg(Math.min(a, b2))} or x = ${neg(Math.max(a, b2))}`;
    return mc('quadratics', `Solve: <b>${poly(b, c)} = 0</b>`, ans, [w(-r1, -r2), w(r1, -r2), w(-r1, r2), w(r1 + 1, r2)],
      steps(`Factor the left side: find two numbers that multiply to ${neg(c)} and add to ${neg(b)}. That gives ${fac(r1)}${fac(r2)} = 0.`, `If two things multiply to 0, at least one of them must be 0. So set each bracket equal to 0 and solve each one.`, `${r1 === r2 ? `Both brackets give the same value, so <b>${ans}</b>.` : `${fac(r1)} = 0 gives x = ${neg(r1)}, and ${fac(r2)} = 0 gives x = ${neg(r2)}. So <b>${ans}</b>.`}`)); },
  () => { const a = R.int(1, 4), b = R.int(-8, 8), c = R.int(-6, 6); const D = b * b - 4 * a * c;
    const ans = D > 0 ? 'two distinct real roots' : D === 0 ? 'one repeated real root' : 'no real roots';
    return mc('quadratics', `How many real roots does <b>${a === 1 ? '' : a}x²${b ? (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x' : ''}${c ? (c < 0 ? ' − ' : ' + ') + Math.abs(c) : ''} = 0</b> have?`, ans,
      ['two distinct real roots', 'one repeated real root', 'no real roots', 'infinitely many roots'].filter(x => x !== ans),
      steps(`The discriminant tells you how many real solutions a quadratic has without solving it: D = b² − 4ac, using the numbers from ax² + bx + c = 0. Here a = ${a}, b = ${neg(b)}, c = ${neg(c)}.`, `D = (${neg(b)})² − 4(${a})(${neg(c)}) = ${b * b} − (${neg(4 * a * c)}) = ${neg(D)}.`, `A positive D means two real roots, D = 0 means one repeated root, and a negative D means no real roots. Since D = ${neg(D)}, the answer is <b>${ans}</b>.`)); },
  () => { const r1 = R.int(-6, 7), r2 = R.int(-6, 7); const b = -(r1 + r2), c = r1 * r2, ask = R.pick(['sum', 'product']);
    const ans = ask === 'sum' ? r1 + r2 : r1 * r2;
    return mc('quadratics', `What is the <b>${ask}</b> of the roots of <b>${poly(b, c)} = 0</b>?`, neg(ans), [neg(-ans), neg(ask === 'sum' ? c : -b), neg(ans + 1)],
      steps(`For x² + bx + c = 0 there is a shortcut: the two roots add up to −b and multiply to c. (This comes from (x − r₁)(x − r₂) = x² − (r₁ + r₂)x + r₁r₂.)`, `Here b = ${neg(b)} and c = ${neg(c)}.`, `${ask === 'sum' ? `Sum of roots = −b = −(${neg(b)})` : `Product of roots = c`} = <b>${neg(ans)}</b>.`)); },
);

// ── FUNCTIONS
addGen('functions',
  () => { const a = R.int(1, 4), b = R.int(-6, 6), c = R.int(-9, 9), x = R.int(-3, 4);
    const v = a * x * x + b * x + c;
    return mc('functions', `If <b>f(x) = ${a === 1 ? '' : a}x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}</b>, find <b>f(${neg(x)})</b>.`, neg(v),
      [neg(-a * x * x + b * x + c), neg(a * x * x - b * x + c), neg(v + a)],
      steps(`f(${neg(x)}) means "put ${neg(x)} in place of every x". Keep it in brackets: f(${neg(x)}) = ${a}(${neg(x)})² + (${neg(b)})(${neg(x)}) + (${neg(c)}).`, `Exponent first: (${neg(x)})² = ${x * x}, so the first term is ${a} × ${x * x} = ${a * x * x}. The second term is ${neg(b)} × ${neg(x)} = ${neg(b * x)}.`, `Add them up: ${a * x * x} + (${neg(b * x)}) + (${neg(c)}) = <b>${neg(v)}</b>.`)); },
  () => { const a = R.int(2, 5), b = R.int(-5, 5), c = R.int(2, 4), d = R.int(-4, 4), k = R.int(-2, 3);
    const g = c * k + d, f = a * g + b;
    return mc('functions', `If f(x) = ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} and g(x) = ${c}x ${d < 0 ? '−' : '+'} ${Math.abs(d)}, find <b>f(g(${neg(k)}))</b>.`, neg(f),
      [neg(c * (a * k + b) + d), neg(a * k + b + g), neg(f + a)],
      steps(`f(g(${neg(k)})) is a function inside a function. Always work from the inside out, so start with g(${neg(k)}).`, `g(${neg(k)}) = ${c}(${neg(k)}) ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${neg(g)}.`, `Now feed that result into f: f(${neg(g)}) = ${a}(${neg(g)}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = <b>${neg(f)}</b>.`)); },
  () => { const a = R.nz(-6, 6);
    return mc('functions', `What value must be EXCLUDED from the domain of <b>f(x) = 5/(x ${a < 0 ? '+' : '−'} ${Math.abs(a)})</b>?`, 'x = ' + neg(a), ['x = ' + neg(-a), 'x = 0', 'x = 5'],
      steps(`You can never divide by zero. So any x that makes the denominator, x ${a < 0 ? '+' : '−'} ${Math.abs(a)}, equal to 0 must be left out of the domain.`, `Set the denominator to 0 and solve: x ${a < 0 ? '+' : '−'} ${Math.abs(a)} = 0, so <b>x = ${neg(a)}</b>.`)); },
  () => { const a = R.int(2, 6), b = R.int(-9, 9), y = R.int(-10, 20); const x = (y - b) / a;
    if (!Number.isInteger(x)) return GEN.functions[0]();
    return mc('functions', `If f(x) = ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} and f(k) = ${neg(y)}, what is k?`, neg(x), [neg(a * y + b), neg(x + 1), neg(-x)],
      steps(`f(k) = ${neg(y)} means "when you put k into the rule, the output is ${neg(y)}". So write ${a}k ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${neg(y)}.`, `${b < 0 ? 'Add' : 'Subtract'} ${Math.abs(b)} on both sides: ${a}k = ${neg(y - b)}.`, `Divide by ${a}: k = <b>${neg(x)}</b>.`)); },
);

// ── ANGLES
addGen('angles',
  () => { const a = R.int(12, 78);
    return mc('angles', `What is the complement of a <b>${a}°</b> angle?`, (90 - a) + '°', [(180 - a) + '°', (360 - a) + '°', a + '°'],
      steps(`Two angles are complementary when they add up to 90° (together they make a right angle).`, `So the complement is 90° − ${a}° = <b>${90 - a}°</b>.`)); },
  () => { const a = R.int(20, 160);
    return mc('angles', `What is the supplement of a <b>${a}°</b> angle?`, (180 - a) + '°', [(90 - a > 0 ? 90 - a : 270 - a) + '°', (360 - a) + '°', a + '°'],
      steps(`Two angles are supplementary when they add up to 180° (together they make a straight line).`, `So the supplement is 180° − ${a}° = <b>${180 - a}°</b>.`)); },
  () => { const a = R.int(25, 90), b = R.int(20, 160 - a - 5);
    return mc('angles', `Two angles of a triangle measure <b>${a}°</b> and <b>${b}°</b>. Find the third angle.`, (180 - a - b) + '°', [(360 - a - b) + '°', (90 - Math.abs(a - b)) + '°', (180 - a) + '°', (a + b) + '°'],
      steps(`The three angles inside any triangle always add up to 180°.`, `The two known angles add to ${a}° + ${b}° = ${a + b}°.`, `The third angle is whatever is left: 180° − ${a + b}° = <b>${180 - a - b}°</b>.`)); },
  () => { const a = R.int(30, 150);
    return mc('angles', `Two lines intersect. One angle is <b>${a}°</b>. What is the angle vertically opposite it?`, a + '°', [(180 - a) + '°', (90 + a > 180 ? a - 90 : 90 + a) + '°', (360 - a) + '°'],
      steps(`When two lines cross, the angles directly across from each other are called vertical angles, and vertical angles are always equal.`, `So the angle opposite the ${a}° angle is also <b>${a}°</b>. (The angles beside it are ${180 - a}°, because neighbours on a straight line add to 180°.)`)); },
  () => { const a = R.int(35, 145), kind = R.pick(['alternate interior', 'corresponding', 'same-side (consecutive) interior']);
    const ans = kind.startsWith('same') ? 180 - a : a;
    return mc('angles', `Two parallel lines are cut by a transversal. One angle is ${a}°. What is its <b>${kind}</b> angle?`, ans + '°', [(180 - ans) + '°', (90 - a > 0 ? 90 - a : a - 90) + '°', (360 - a) + '°'],
      steps(kind.startsWith('same') ? `Same-side interior angles are both between the parallel lines and on the same side of the transversal. They are not equal; they add up to 180°.` : `${kind[0].toUpperCase() + kind.slice(1)} angles are formed when a transversal crosses two parallel lines, and they are always equal.`, kind.startsWith('same') ? `So the angle is 180° − ${a}° = <b>${ans}°</b>.` : `So the angle is also <b>${ans}°</b>.`)); },
);

// ── TRIANGLES
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [9, 40, 41]];
addGen('triangles',
  () => { const [a, b, c] = R.pick(TRIPLES), k = R.pick([1, 1, 2, 3]);
    return mc('triangles', `A right triangle has legs <b>${a * k}</b> and <b>${b * k}</b>. Find the hypotenuse.`, c * k, [a * k + b * k, c * k + 1, Math.round(Math.sqrt(Math.abs((b * k) ** 2 - (a * k) ** 2))) || c * k - 2].map(String),
      steps(`In a right triangle, the Pythagorean theorem says leg² + leg² = hypotenuse². (The hypotenuse is the longest side, opposite the right angle.)`, `Square the legs and add: ${a * k}² + ${b * k}² = ${(a * k) ** 2} + ${(b * k) ** 2} = ${(c * k) ** 2}.`, `Take the square root to get the hypotenuse: √${(c * k) ** 2} = <b>${c * k}</b>.`)); },
  () => { const [a, b, c] = R.pick(TRIPLES), k = R.pick([1, 2]);
    return mc('triangles', `A right triangle has hypotenuse <b>${c * k}</b> and one leg <b>${a * k}</b>. Find the other leg.`, b * k, [Math.round(Math.sqrt((c * k) ** 2 + (a * k) ** 2)), c * k - a * k, b * k + 1].map(String),
      steps(`Use the Pythagorean theorem, leg² + leg² = hypotenuse², and solve for the missing leg: missing leg² = hypotenuse² − known leg².`, `${c * k}² − ${a * k}² = ${(c * k) ** 2} − ${(a * k) ** 2} = ${(b * k) ** 2}.`, `Take the square root: √${(b * k) ** 2} = <b>${b * k}</b>.`)); },
  () => { const b = R.int(4, 20), h = R.int(3, 16);
    return mc('triangles', `Find the area of a triangle with base <b>${b} cm</b> and height <b>${h} cm</b>.`, fmt(b * h / 2) + ' cm²', [b * h + ' cm²', (b + h) + ' cm²', fmt(b * h / 4) + ' cm²'],
      steps(`The area of a triangle is half of base × height: A = ½ × b × h. (A triangle is exactly half of a rectangle with the same base and height.)`, `${b} × ${h} = ${b * h}, and half of that is <b>${fmt(b * h / 2)} cm²</b>.`)); },
  () => { const big = R.int(91, 140), a = R.int(10, 180 - big - 10);
    return mc('triangles', `A triangle has angles ${a}°, ${180 - big - a}° and ${big}°. Classify it by its angles.`, 'obtuse', ['acute', 'right', 'equiangular'],
      steps(`Triangles are named by their largest angle: all angles under 90° is acute, exactly 90° is right, and more than 90° is obtuse.`, `The largest angle here is ${big}°, which is more than 90°, so the triangle is <b>obtuse</b>.`)); },
);

// ── POLYGONS
const PNAMES = { 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
addGen('polygons',
  () => { const n = R.pick([5, 6, 7, 8, 9, 10, 12]);
    return mc('polygons', `What is the sum of the interior angles of a polygon with <b>${n}</b> sides?`, ((n - 2) * 180) + '°', [(n * 180) + '°', ((n - 1) * 180) + '°', ((n - 3) * 180) + '°', '360°'],
      steps(`Pick one corner and draw diagonals to all the other corners. A polygon with n sides splits into (n − 2) triangles, and each triangle holds 180°.`, `A ${n}-sided polygon splits into ${n} − 2 = ${n - 2} triangles.`, `${n - 2} × 180° = <b>${(n - 2) * 180}°</b>.`)); },
  () => { const n = R.pick([5, 6, 8, 9, 10, 12]);
    return mc('polygons', `What is the measure of each interior angle of a regular <b>${PNAMES[n]}</b>?`, ((n - 2) * 180 / n) + '°', [(360 / n) + '°', ((n - 2) * 180) + '°', (180 - (n - 2) * 180 / n + 90) + '°'],
      steps(`First find the total of all the interior angles: (n − 2) × 180°. A ${PNAMES[n]} has ${n} sides, so (${n} − 2) × 180° = ${(n - 2) * 180}°.`, `In a regular polygon all the angles are equal, so share the total equally among the ${n} angles: ${(n - 2) * 180}° ÷ ${n} = <b>${(n - 2) * 180 / n}°</b>.`)); },
  () => { const a = R.int(4, 14), b = R.int(a + 2, 22), h = R.int(3, 10);
    return mc('polygons', `A trapezoid has parallel sides <b>${a}</b> m and <b>${b}</b> m and height <b>${h}</b> m. Find its area.`, fmt((a + b) * h / 2) + ' m²', [(a + b) * h + ' m²', a * b * h / 2 + ' m²', (a * b) + ' m²'],
      steps(`The area of a trapezoid is the average of the two parallel sides times the height: A = ½(a + b) × h.`, `Add the parallel sides: ${a} + ${b} = ${a + b}. Half of that is ${fmt((a + b) / 2)}.`, `Multiply by the height: ${fmt((a + b) / 2)} × ${h} = <b>${fmt((a + b) * h / 2)} m²</b>.`)); },
  () => { const n = R.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]);
    return mc('polygons', `Each exterior angle of a regular polygon is <b>${360 / n}°</b>. How many sides does it have?`, n, [n + 1, n - 1, n * 2].map(String),
      steps(`If you walk all the way around any polygon, you turn one full circle. So the exterior angles of every polygon add up to 360°.`, `In a regular polygon all the exterior angles are equal, so count how many fit into 360°: 360° ÷ ${360 / n}° = <b>${n}</b> sides.`)); },
  () => { const b = R.int(5, 15), h = R.int(3, 12), s = h + R.int(1, 4);
    return mc('polygons', `A parallelogram has base ${b} cm, slanted side ${s} cm and perpendicular height ${h} cm. Find its area.`, (b * h) + ' cm²', [(b * s) + ' cm²', (2 * (b + s)) + ' cm²', fmt(b * h / 2) + ' cm²'],
      steps(`The area of a parallelogram is base × height, where the height is the straight up-and-down (perpendicular) distance, not the slanted side.`, `Base = ${b} cm and perpendicular height = ${h} cm, so the area is ${b} × ${h} = <b>${b * h} cm²</b>.`) + '<p class="trap">Trap: don’t use the slanted side.</p>'); },
);

// ── CIRCLES
addGen('circles',
  () => { const r = R.int(2, 12), useD = Math.random() < 0.5;
    return mc('circles', `Find the area of a circle with ${useD ? 'diameter' : 'radius'} <b>${useD ? 2 * r : r} cm</b>.`, `${r * r}π cm²`, [`${2 * r}π cm²`, `${4 * r * r}π cm²`, `${r}π cm²`],
      steps(useD ? `The formula uses the radius, which is half the diameter: ${2 * r} ÷ 2 = ${r} cm.` : `The radius is ${r} cm.`, `The area of a circle is A = πr². So A = π × ${r}² = π × ${r * r} = <b>${r * r}π cm²</b>. ("In terms of π" means you keep the π symbol instead of multiplying by 3.14.)`)); },
  () => { const r = R.int(2, 15), useD = Math.random() < 0.5;
    return mc('circles', `Find the circumference of a circle with ${useD ? 'diameter' : 'radius'} <b>${useD ? 2 * r : r} m</b>.`, `${2 * r}π m`, [`${r * r}π m`, `${r}π m`, `${4 * r}π m`],
      steps(`The circumference (the distance around a circle) is C = 2πr, or C = πd, since the diameter is twice the radius.`, useD ? `With a diameter of ${2 * r} m: C = π × ${2 * r} = <b>${2 * r}π m</b>.` : `With a radius of ${r} m: C = 2 × π × ${r} = <b>${2 * r}π m</b>.`)); },
  () => { const th = R.pick([30, 45, 60, 90, 120, 180, 270]), r = R.pick([6, 12, 18, 24]);
    const arc = frac(th * 2 * r, 360);
    return mc('circles', `Find the arc length of a <b>${th}°</b> central angle in a circle of radius <b>${r}</b>.`, `${arc === '1' ? '' : arc}π`, [`${frac(th * r * r, 360)}π`, `${frac(th * r, 360)}π`, `${2 * r}π`],
      steps(`An arc is a piece of the circle's edge. A ${th}° central angle takes ${th}/360 of the full circle.`, `The full circumference is 2πr = 2π(${r}) = ${2 * r}π.`, `Take that fraction of it: (${th}/360) × ${2 * r}π = <b>${arc === '1' ? '' : arc}π</b>.`)); },
  () => { const th = R.pick([60, 90, 120, 180]), r = R.pick([3, 6, 12]);
    const area = frac(th * r * r, 360);
    return mc('circles', `Find the area of a sector with central angle <b>${th}°</b> and radius <b>${r}</b>.`, `${area}π`, [`${frac(th * 2 * r, 360)}π`, `${r * r}π`, `${frac(th * r * r, 180)}π`],
      steps(`A sector is a "pizza slice" of the circle. A ${th}° angle takes ${th}/360 of the whole circle.`, `The whole circle's area is πr² = π(${r})² = ${r * r}π.`, `Take that fraction: (${th}/360) × ${r * r}π = <b>${area}π</b>.`)); },
);

// ── VOLUME
addGen('volume',
  () => { const l = R.int(2, 12), w = R.int(2, 10), h = R.int(2, 9);
    return mc('volume', `Find the volume of a rectangular box ${l} cm × ${w} cm × ${h} cm.`, (l * w * h) + ' cm³', [(2 * (l * w + l * h + w * h)) + ' cm³', (l + w + h) + ' cm³', (l * w * h) + ' cm²'],
      steps(`The volume of a rectangular box is length × width × height: the number of 1-cm cubes that fit inside.`, `${l} × ${w} = ${l * w}, and ${l * w} × ${h} = <b>${l * w * h} cm³</b>. Volume is measured in cubic units (cm³).`)); },
  () => { const r = R.int(2, 7), h = R.int(2, 12);
    return mc('volume', `Find the volume of a cylinder with radius ${r} and height ${h}.`, `${r * r * h}π`, [`${2 * r * h}π`, `${r * h}π`, `${frac(r * r * h, 3)}π`],
      steps(`A cylinder's volume is the area of its circular base times its height: V = πr²h.`, `Base area = π × ${r}² = ${r * r}π. Multiply by the height, ${h}: ${r * r}π × ${h} = <b>${r * r * h}π</b>.`)); },
  () => { const r = R.pick([3, 6, 9]), h = R.int(2, 10);
    return mc('volume', `Find the volume of a cone with radius ${r} and height ${h}.`, `${r * r * h / 3}π`, [`${r * r * h}π`, `${2 * r * h / 3}π`.replace(/\.\d+/, ''), `${r * h}π`],
      steps(`A cone holds exactly one-third of a cylinder with the same base and height, so V = ⅓πr²h.`, `Base area = π × ${r}² = ${r * r}π. Times the height: ${r * r}π × ${h} = ${r * r * h}π.`, `Take one-third: ${r * r * h}π ÷ 3 = <b>${r * r * h / 3}π</b>.`) + '<p class="trap">A cone is ⅓ of the cylinder with the same base and height.</p>'); },
  () => { const r = R.pick([3, 6]);
    return mc('volume', `Find the volume of a sphere with radius ${r}.`, `${4 * r ** 3 / 3}π`, [`${4 * r * r}π`, `${r ** 3}π`, `${4 * r ** 3}π`],
      steps(`The volume of a sphere is V = (4/3)πr³.`, `${r}³ = ${r} × ${r} × ${r} = ${r ** 3}.`, `(4/3) × ${r ** 3} = ${4 * r ** 3 / 3}, so V = <b>${4 * r ** 3 / 3}π</b>.`)); },
  () => { const s = R.int(2, 10);
    return mc('volume', `Find the total surface area of a cube with edge ${s} cm.`, (6 * s * s) + ' cm²', [(s ** 3) + ' cm²', (4 * s * s) + ' cm²', (12 * s) + ' cm²'],
      steps(`Surface area is the total area of all the outside faces. A cube has 6 faces, and each face is a square.`, `One face: ${s} × ${s} = ${s * s} cm². Six faces: 6 × ${s * s} = <b>${6 * s * s} cm²</b>.`)); },
);

// ── SIMILARITY
addGen('similarity',
  () => { const k = R.int(2, 5), a = R.int(2, 9), b = R.int(2, 9);
    return mc('similarity', `Two similar triangles have corresponding sides ${a} cm and ${a * k} cm. If another side of the small triangle is ${b} cm, find the corresponding side of the large one.`, (b * k) + ' cm',
      [(b + a * k - a) + ' cm', (b * k * k) + ' cm', fmt(b / k) + ' cm'],
      steps(`Similar triangles have the same shape, so every side of the big triangle is the same multiple of the matching side of the small one. That multiple is the scale factor.`, `Scale factor = big side ÷ small side = ${a * k} ÷ ${a} = ${k}.`, `Multiply the other side by the same factor: ${b} × ${k} = <b>${b * k} cm</b>.`)); },
  () => { const k = R.int(2, 4), what = R.pick(['area', 'volume']);
    const ans = what === 'area' ? k * k : k ** 3;
    return mc('similarity', `Two similar ${what === 'area' ? 'figures' : 'solids'} have a length ratio of 1 : ${k}. What is the ratio of their ${what}s?`, `1 : ${ans}`, [`1 : ${k}`, `1 : ${what === 'area' ? k ** 3 : k * k}`, `1 : ${2 * k}`],
      steps(`If lengths are multiplied by k, areas are multiplied by k² (they grow in two directions) and volumes by k³ (three directions).`, `Here k = ${k}, so the ${what} ratio is 1 : ${k}${what === 'area' ? '²' : '³'} = <b>1 : ${ans}</b>.`)); },
  () => { const h = R.int(2, 6), s = R.int(2, 5), S = s * R.int(3, 8);
    return mc('similarity', `A ${h} m pole casts a ${s} m shadow. At the same time, a tree casts a ${S} m shadow. How tall is the tree?`, fmt(h * S / s) + ' m', [fmt(S * s / h) + ' m', fmt(h + S - s) + ' m', fmt(h * S) + ' m'],
      steps(`At the same time of day the sun hits both objects at the same angle, so the pole with its shadow and the tree with its shadow form similar triangles. That means height ÷ shadow is the same for both.`, `Set up the proportion: ${h}/${s} = x/${S}.`, `Cross-multiply: ${s}x = ${h} × ${S} = ${h * S}, so x = ${h * S} ÷ ${s} = <b>${fmt(h * S / s)} m</b>.`)); },
);

// ── TRIG RATIOS
addGen('trig_ratios',
  () => { const [a, b, c] = R.pick(TRIPLES.slice(0, 5)), f = R.pick(['sin', 'cos', 'tan']);
    const ans = { sin: frac(a, c), cos: frac(b, c), tan: frac(a, b) }[f];
    return mc('trig_ratios', `In right triangle ABC (right angle at C), BC = ${a}, AC = ${b}, AB = ${c}. Find <b>${f} A</b>.`, ans,
      [frac(a, c), frac(b, c), frac(a, b), frac(b, a), frac(c, a)].filter(x => x !== ans),
      steps(`Name the sides from angle A's point of view. The side across from A is the "opposite" (BC = ${a}). The side touching A that is not the hypotenuse is the "adjacent" (AC = ${b}). The longest side is the "hypotenuse" (AB = ${c}).`, `Remember SOH-CAH-TOA: Sin = Opposite/Hypotenuse, Cos = Adjacent/Hypotenuse, Tan = Opposite/Adjacent. So ${f} A = ${{ sin: 'opposite ÷ hypotenuse', cos: 'adjacent ÷ hypotenuse', tan: 'opposite ÷ adjacent' }[f]}.`, `${f} A = ${{ sin: `${a}/${c}`, cos: `${b}/${c}`, tan: `${a}/${b}` }[f]} = <b>${ans}</b>.`)); },
  () => { const h = R.pick([4, 6, 8, 10, 12, 14, 20]);
    return mc('trig_ratios', `A ladder ${h} m long leans against a wall making a <b>30°</b> angle with the ground. How high up the wall does it reach?`, (h / 2) + ' m', [`${h / 2}√3 m`, `${h}√3 m`, (h * 2) + ' m'],
      steps(`Draw it: the wall, the ground and the ladder make a right triangle. The ladder (${h} m) is the hypotenuse, and the height on the wall is the side opposite the 30° angle.`, `Opposite and hypotenuse means sine: sin 30° = height ÷ ${h}, and sin 30° = ½.`, `So the height = ${h} × ½ = <b>${h / 2} m</b>.`)); },
  () => { const d = R.pick([5, 10, 12, 15, 20, 30]);
    return mc('trig_ratios', `From a point ${d} m from the base of a tower, the angle of elevation to its top is <b>45°</b>. How tall is the tower?`, d + ' m', [`${d}√2 m`, (d / 2) + ' m', `${d}√3 m`],
      steps(`The tower's height is opposite the 45° angle, and the ${d} m on the ground is adjacent to it. Opposite and adjacent means tangent: tan 45° = height ÷ ${d}.`, `tan 45° = 1, so height ÷ ${d} = 1, which means the height = <b>${d} m</b>. (A 45° angle makes an isosceles right triangle, so both legs are equal.)`)); },
);

// ── SPECIAL ANGLES
const TRIGV = { sin: { 30: '1/2', 45: '√2/2', 60: '√3/2' }, cos: { 30: '√3/2', 45: '√2/2', 60: '1/2' }, tan: { 30: '√3/3', 45: '1', 60: '√3' } };
addGen('special_angles',
  () => { const f = R.pick(['sin', 'cos', 'tan']), a = R.pick([30, 45, 60]); const ans = TRIGV[f][a];
    const all = ['1/2', '√2/2', '√3/2', '√3/3', '1', '√3', '2'];
    return mc('special_angles', `What is the exact value of <b>${f} ${a}°</b>?`, ans, R.shuffle(all.filter(x => x !== ans)),
      steps(`Memorize two special right triangles. The 30°-60°-90° triangle has sides 1, √3 and 2 (the short side is opposite 30°, and 2 is the hypotenuse). The 45°-45°-90° triangle has sides 1, 1 and √2.`, `Use SOH-CAH-TOA in the right triangle for ${a}°: ${f} ${a}° = ${{ sin: 'opposite ÷ hypotenuse', cos: 'adjacent ÷ hypotenuse', tan: 'opposite ÷ adjacent' }[f]}.`, `That gives ${f} ${a}° = <b>${ans}</b>.`)); },
  () => { const [a, b, c] = R.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
    return mc('special_angles', `If θ is acute and <b>sin θ = ${a}/${c}</b>, find cos θ.`, `${b}/${c}`, [`${a}/${b}`, `${c}/${b}`, `${c - a}/${c}`],
      steps(`sin θ = opposite ÷ hypotenuse, so picture a right triangle whose opposite side is ${a} and whose hypotenuse is ${c}.`, `Find the missing (adjacent) side with the Pythagorean theorem: √(${c}² − ${a}²) = √(${c * c} − ${a * a}) = √${c * c - a * a} = ${b}.`, `cos θ = adjacent ÷ hypotenuse = <b>${b}/${c}</b>. (θ is acute, so cos θ is positive.)`)); },
  () => { const a = R.pick([20, 35, 50, 73]);
    return mc('special_angles', `Simplify: <b>sin²${a}° + cos²${a}°</b>`, '1', ['0', '2', `sin ${2 * a}°`],
      steps(`This is the Pythagorean identity: sin²θ + cos²θ = 1 for every angle θ. It comes from the unit circle, where x = cos θ, y = sin θ and x² + y² = 1.`, `So sin²${a}° + cos²${a}° = <b>1</b>, with no calculator needed.`)); },
);

// ── RADIANS
const DEG2RAD = { 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 360: '2π' };
addGen('radians',
  () => { const d = +R.pick(Object.keys(DEG2RAD)); const ans = DEG2RAD[d];
    return mc('radians', `Convert <b>${d}°</b> to radians.`, ans, R.shuffle(Object.values(DEG2RAD).filter(x => x !== ans)),
      steps(`180° is the same as π radians. So to change degrees into radians, multiply by π/180.`, `${d} × π/180 = ${d}π/180. Simplify the fraction ${d}/180 to get <b>${ans}</b>.`)); },
  () => { const d = +R.pick(Object.keys(DEG2RAD)); const r = DEG2RAD[d];
    return mc('radians', `Convert <b>${r}</b> radians to degrees.`, d + '°', R.shuffle(Object.keys(DEG2RAD).filter(x => +x !== d)).map(x => x + '°'),
      steps(`π radians = 180°. So to change radians into degrees, replace π with 180°.`, `${r} becomes ${r === 'π' ? '180°' : r.replace('π', ' × 180°').replace(/^ × /, '')}, which works out to <b>${d}°</b>.`)); },
  () => { const [d, pt] = R.pick([[0, '(1, 0)'], [90, '(0, 1)'], [180, '(−1, 0)'], [270, '(0, −1)']]);
    return mc('radians', `On the unit circle, which point corresponds to an angle of <b>${d}°</b>?`, pt, ['(1, 0)', '(0, 1)', '(−1, 0)', '(0, −1)'].filter(x => x !== pt),
      steps(`On the unit circle (radius 1, centred at the origin), the point at angle θ is (cos θ, sin θ). Start at (1, 0) and turn counterclockwise.`, `Turning ${d}° puts you ${{ 0: 'right where you started, on the positive x-axis', 90: 'straight up, on the positive y-axis', 180: 'straight to the left, on the negative x-axis', 270: 'straight down, on the negative y-axis' }[d]}. So the point is <b>${pt}</b>.`)); },
);

// ── SEQUENCES
addGen('sequences',
  () => { const a = R.int(-5, 12), d = R.nz(-4, 7), n = R.int(10, 30);
    const an = a + (n - 1) * d;
    return mc('sequences', `Find the ${n}th term of the arithmetic sequence <b>${[0, 1, 2, 3].map(i => neg(a + i * d)).join(', ')}, …</b>`, neg(an), [neg(a + n * d), neg(a * n), neg(an - d + 1)],
      steps(`In an arithmetic sequence you add the same number each time. The first term is a₁ = ${neg(a)} and the common difference is d = ${neg(d)} (the second term minus the first: ${neg(a + d)} − (${neg(a)})).`, `To reach the ${n}th term you add d a total of ${n} − 1 = ${n - 1} times: aₙ = a₁ + (n − 1)d = ${neg(a)} + ${n - 1} × (${neg(d)}).`, `${n - 1} × (${neg(d)}) = ${neg((n - 1) * d)}, and ${neg(a)} + (${neg((n - 1) * d)}) = <b>${neg(an)}</b>.`)); },
  () => { const a = R.int(1, 9), d = R.int(1, 6), n = R.pick([10, 12, 15, 20]);
    const an = a + (n - 1) * d, S = n * (a + an) / 2;
    return mc('sequences', `Find the sum of the first <b>${n}</b> terms of ${a}, ${a + d}, ${a + 2 * d}, …`, S, numWrongs(S, { extra: [an, n * an, S + an] }),
      steps(`First find the last term you are adding. The ${n}th term is a₁ + (n − 1)d = ${a} + ${n - 1} × ${d} = ${an}.`, `For an arithmetic series, sum = number of terms × (first + last) ÷ 2. The idea: pair the first term with the last, the second with the second-to-last, and so on. Every pair adds to the same total.`, `Sum = ${n} × (${a} + ${an}) ÷ 2 = ${n} × ${a + an} ÷ 2 = <b>${S}</b>.`)); },
  () => { const a = R.int(1, 5), r = R.pick([2, 3, -2]), n = R.int(5, 7);
    const an = a * r ** (n - 1);
    return mc('sequences', `Find the ${n}th term of the geometric sequence <b>${[0, 1, 2].map(i => neg(a * r ** i)).join(', ')}, …</b>`, neg(an), [neg(a * r ** n), neg(a * r * (n - 1)), neg(-an)],
      steps(`In a geometric sequence you multiply by the same number each time. Here the first term is ${a} and the ratio is r = ${neg(r)} (any term divided by the one before it).`, `To reach the ${n}th term you multiply by r a total of ${n} − 1 = ${n - 1} times: aₙ = ${a} × (${neg(r)})${sup(n - 1)}.`, `(${neg(r)})${sup(n - 1)} = ${neg(r ** (n - 1))}, so aₙ = ${a} × ${neg(r ** (n - 1))} = <b>${neg(an)}</b>.`)); },
);

// ── EXP / LOG
addGen('exp_log',
  () => { const b = R.pick([2, 3, 5, 10]), k = R.int(2, b === 10 ? 5 : b === 2 ? 7 : 4);
    return mc('exp_log', `Evaluate: <b>log<sub>${b}</sub> ${b ** k}</b>`, k, [b ** k / b, k + 1, b * k].map(String),
      steps(`A logarithm asks a question. log base ${b} of ${b ** k} means: "${b} raised to what power gives ${b ** k}?"`, `Multiply ${b} by itself until you reach ${b ** k}: ${Array(k).fill(b).join(' × ')} = ${b ** k}. That is ${k} factors of ${b}.`, `So ${b}${sup(k)} = ${b ** k}, and the answer is <b>${k}</b>.`)); },
  () => { const b = R.pick([2, 3, 4, 5]), k = R.int(2, 5);
    return mc('exp_log', `Solve: <b>${b}${'<sup>x</sup>'} = ${b ** k}</b>`, 'x = ' + k, ['x = ' + (b ** k / b), 'x = ' + (k + 1), 'x = ' + (k * b)],
      steps(`Write the right side as a power of ${b}: ${b ** k} = ${b}${sup(k)}.`, `The equation is now ${b}<sup>x</sup> = ${b}${sup(k)}. When the bases are the same, the exponents must be equal, so <b>x = ${k}</b>.`)); },
  () => { const P = R.pick([1000, 2000, 5000, 10000]), r = R.pick([10, 20]), t = 2;
    const A = P * (1 + r / 100) ** t;
    return mc('exp_log', `₱${P.toLocaleString()} grows at <b>${r}% per year</b>, compounded yearly. How much after ${t} years?`, '₱' + fmt(A).replace(/\B(?=(\d{3})+(?!\d))/g, ','),
      ['₱' + (P + P * r / 100 * t).toLocaleString(), '₱' + (P * (1 + r / 100)).toLocaleString(), '₱' + (P * (1 + 2 * r / 100) ** 2).toLocaleString()],
      steps(`Compounding means each year's interest is added to the money, and the next year earns interest on the bigger amount. Each year the amount is multiplied by 1 + ${r / 100} = ${1 + r / 100}.`, `After year 1: ₱${P.toLocaleString()} × ${1 + r / 100} = ₱${(P * (1 + r / 100)).toLocaleString()}.`, `After year 2: ₱${(P * (1 + r / 100)).toLocaleString()} × ${1 + r / 100} = <b>₱${fmt(A).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</b>.`) + '<p class="trap">Simple interest would give less — compounding earns interest on interest.</p>'); },
  () => { const N = R.pick([800, 1600, 3200, 6400]), h = R.pick([2, 3, 4, 5]), n = R.int(2, 4);
    return mc('exp_log', `A substance has a half-life of ${h} hours. Starting with ${N} g, how much remains after ${h * n} hours?`, (N / 2 ** n) + ' g', [(N / (2 * n)) + ' g', (N / 2 ** (n + 1)) + ' g', (N - N / 2 * n > 0 ? N - N / 2 * n : N / 2 ** (n - 1)) + ' g'],
      steps(`A half-life is the time it takes for half of the substance to decay. Count the half-lives: ${h * n} hours ÷ ${h} hours = ${n} half-lives.`, `Halve the amount once for each half-life: ${[...Array(n + 1).keys()].map(i => (N / 2 ** i) + ' g').join(' → ')}.`, `So <b>${N / 2 ** n} g</b> remains.`)); },
);

// ── STATS & PROBABILITY
addGen('stats_prob',
  () => { const n = R.pick([5, 6, 7, 8]); const xs = Array.from({ length: n }, () => R.int(2, 30)); const s = [...xs].sort((a, b) => a - b);
    const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    const unsortedMid = n % 2 ? xs[(n - 1) / 2] : (xs[n / 2 - 1] + xs[n / 2]) / 2;
    return mc('stats_prob', `Find the <b>median</b> of: ${xs.join(', ')}`, fmt(med), [fmt(unsortedMid), fmt(xs.reduce((a, b) => a + b, 0) / n), fmt(s[n - 1] - s[0]), fmt(med + 1)],
      steps(`The median is the middle value, but only after the numbers are put in order. Sort them from smallest to largest: ${s.join(', ')}.`, n % 2 ? `There are ${n} numbers (an odd count), so one number sits exactly in the middle, in position ${(n + 1) / 2}. That is <b>${fmt(med)}</b>.` : `There are ${n} numbers (an even count), so there are two middle numbers: ${s[n / 2 - 1]} and ${s[n / 2]}. The median is their average: (${s[n / 2 - 1]} + ${s[n / 2]}) ÷ 2 = <b>${fmt(med)}</b>.`)); },
  () => { const base = R.int(2, 15); const mode = base + R.int(0, 5); const xs = R.shuffle([mode, mode, mode, base, base + 7, base + 9, mode + 2]);
    return mc('stats_prob', `Find the <b>mode</b> of: ${xs.join(', ')}`, mode, [base, base + 9, Math.max(...xs) - Math.min(...xs)].map(String),
      steps(`The mode is the value that appears most often.`, `Count each value: ${mode} appears 3 times, more than any other number. So the mode is <b>${mode}</b>.`)); },
  () => { const xs = Array.from({ length: 6 }, () => R.int(5, 60));
    const rg = Math.max(...xs) - Math.min(...xs);
    return mc('stats_prob', `Find the <b>range</b> of: ${xs.join(', ')}`, rg, numWrongs(rg, { extra: [Math.max(...xs), xs[xs.length - 1] - xs[0]] }),
      steps(`The range shows how spread out the data is: largest value − smallest value.`, `The largest is ${Math.max(...xs)} and the smallest is ${Math.min(...xs)}, so the range is ${Math.max(...xs)} − ${Math.min(...xs)} = <b>${rg}</b>.`)); },
  () => { const r = R.int(2, 8), b = R.int(2, 8), g = R.int(1, 6), t = r + b + g, col = R.pick(['red', 'blue']);
    const k = col === 'red' ? r : b;
    return mc('stats_prob', `A bag has ${r} red, ${b} blue and ${g} green marbles. One is drawn at random. What is P(${col})?`, frac(k, t), [frac(k, t - k), frac(t - k, t), frac(1, 3), frac(k + 1, t)],
      steps(`Probability = (number of outcomes you want) ÷ (total number of equally likely outcomes).`, `Total marbles: ${r} + ${b} + ${g} = ${t}. ${col[0].toUpperCase() + col.slice(1)} marbles: ${k}.`, `P(${col}) = ${k}/${t}${frac(k, t) !== k + '/' + t ? ', which reduces to' : ' ='} <b>${frac(k, t)}</b>.`)); },
  () => { const v = R.pick([[1, 6, 'a 6'], [3, 6, 'an even number'], [2, 6, 'a number greater than 4'], [4, 6, 'a number less than 5']]);
    const p = frac(v[0], v[1]), both = frac(v[0], 2 * v[1]);
    return mc('stats_prob', `A fair coin is tossed and a fair die is rolled. What is the probability of getting heads AND ${v[2]}?`, both, [frac(v[0] * 2 + v[1], 2 * v[1]), p, frac(1, 2)],
      steps(`The coin and the die do not affect each other (they are independent). For "this AND that" with independent events, multiply the probabilities.`, `P(heads) = 1/2. P(${v[2]}) = ${v[0]} of the 6 faces = ${p}.`, `Multiply: 1/2 × ${p} = <b>${both}</b>.`)); },
  () => { const p = R.pick([[1, 5], [2, 7], [3, 10], [1, 4], [5, 12]]);
    return mc('stats_prob', `The probability that it rains tomorrow is ${p[0]}/${p[1]}. What is the probability it does NOT rain?`, frac(p[1] - p[0], p[1]), [frac(p[0], p[1]), frac(1, p[1]), frac(p[1], p[1] + p[0])],
      steps(`It either rains or it does not, so the two probabilities add up to 1. That means P(not rain) = 1 − P(rain).`, `1 − ${p[0]}/${p[1]} = ${p[1]}/${p[1]} − ${p[0]}/${p[1]} = <b>${frac(p[1] - p[0], p[1])}</b>.`)); },
);

// ── TRANSFORMATIONS
addGen('transformations',
  () => { const h = R.nz(-6, 6), k = R.int(-6, 6);
    return mc('transformations', `What is the vertex of <b>y = (x ${h < 0 ? '+' : '−'} ${Math.abs(h)})² ${k < 0 ? '−' : '+'} ${Math.abs(k)}</b>?`, `(${neg(h)}, ${neg(k)})`, [`(${neg(-h)}, ${neg(k)})`, `(${neg(h)}, ${neg(-k)})`, `(${neg(k)}, ${neg(h)})`],
      steps(`In vertex form, y = (x − h)² + k, the vertex is the point (h, k). Watch the minus sign inside: the x-coordinate is the number that makes the bracket equal 0.`, `(x ${h < 0 ? '+' : '−'} ${Math.abs(h)}) equals 0 when x = ${neg(h)}, so h = ${neg(h)}. The number added at the end is k = ${neg(k)}.`, `The vertex is <b>(${neg(h)}, ${neg(k)})</b>.`)); },
  () => { const h = R.int(1, 7), dir = R.pick(['right', 'left']);
    const inside = dir === 'right' ? `x − ${h}` : `x + ${h}`;
    return mc('transformations', `The graph of y = f(${inside}) is the graph of y = f(x) shifted`, `${h} units ${dir}`, [`${h} units ${dir === 'right' ? 'left' : 'right'}`, `${h} units up`, `${h} units down`],
      steps(`A change inside the brackets, like f(x − h), moves the graph sideways, and it moves the OPPOSITE way from the sign: x − h moves it right and x + h moves it left.`, `Why? f(${inside}) gives the same output as f(x) only when the inside equals the old x, which happens ${h} units ${dir === 'right' ? 'later, to the right' : 'earlier, to the left'}. So the graph shifts <b>${h} units ${dir}</b>.`)); },
  () => { const a = R.nz(-3, 3), x0 = R.int(-4, 4), b = -2 * a * x0, c = R.int(-5, 5);
    return mc('transformations', `What is the x-coordinate of the vertex of <b>y = ${a === 1 ? '' : a === -1 ? '−' : neg(a)}x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}</b>?`, neg(x0), [neg(-x0), neg(b), neg(x0 + 1)],
      steps(`For y = ax² + bx + c, the x-coordinate of the vertex is x = −b ÷ (2a). The vertex sits exactly halfway between the two roots.`, `Here a = ${neg(a)} and b = ${neg(b)}. So x = −(${neg(b)}) ÷ (2 × ${neg(a)}) = ${neg(-b)} ÷ ${neg(2 * a)} = <b>${neg(x0)}</b>.`)); },
  () => { const t = R.pick([['−f(x)', 'a reflection across the x-axis'], ['f(−x)', 'a reflection across the y-axis'], ['f(x) + 3', 'a shift 3 units up'], ['f(x) − 3', 'a shift 3 units down'], ['2f(x)', 'a vertical stretch by a factor of 2']]);
    const all = ['a reflection across the x-axis', 'a reflection across the y-axis', 'a shift 3 units up', 'a shift 3 units down', 'a vertical stretch by a factor of 2', 'a shift 3 units left'];
    return mc('transformations', `Compared with y = f(x), the graph of <b>y = ${t[0]}</b> is`, t[1], R.shuffle(all.filter(x => x !== t[1])),
      steps(`Changes OUTSIDE f (like −f(x), f(x) + 3 or 2f(x)) change the y-values, so the graph moves up or down, stretches, or flips over the x-axis. Changes INSIDE f (like f(−x)) change the x-values, so the graph moves sideways or flips over the y-axis.`, `y = ${t[0]} means ${{ '−f(x)': 'every y-value changes sign, so points above the x-axis go below it', 'f(−x)': 'every x-value changes sign, so left and right swap', 'f(x) + 3': 'every y-value goes up by 3', 'f(x) − 3': 'every y-value goes down by 3', '2f(x)': 'every y-value doubles, so the graph gets taller' }[t[0]]}. That is <b>${t[1]}</b>.`)); },
);
