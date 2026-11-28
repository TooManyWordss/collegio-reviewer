// Parametric generators — SCIENCE, LANGUAGE, APTITUDE
const SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
const sub = n => n === 1 ? '' : String(n).split('').map(c => SUB[c]).join('');

// ═════════════ SCIENCE ═════════════
addGen('microscope', () => { const e = R.pick([5, 10, 15, 20]), o = R.pick([4, 10, 40, 100]);
  return mc('microscope', `A microscope has a <b>${e}×</b> eyepiece and a <b>${o}×</b> objective lens. What is the total magnification?`, (e * o) + '×', [(e + o) + '×', (o / e > 1 ? o / e : e / o) + '×', (e * o * 10) + '×'],
    steps(`A compound microscope magnifies twice: first the objective lens (near the specimen) enlarges the image, then the eyepiece enlarges that image again. So the total magnification is eyepiece × objective.`, `${e}× eyepiece times ${o}× objective: ${e} × ${o} = <b>${e * o}×</b>. The specimen looks ${e * o} times larger than it really is.`) + '<p class="trap">Multiply, never add.</p>'); });

const ELEMENTS = [['hydrogen', 'H', 1, 1], ['helium', 'He', 2, 4], ['lithium', 'Li', 3, 7], ['carbon', 'C', 6, 12], ['nitrogen', 'N', 7, 14], ['oxygen', 'O', 8, 16], ['fluorine', 'F', 9, 19], ['neon', 'Ne', 10, 20], ['sodium', 'Na', 11, 23], ['magnesium', 'Mg', 12, 24], ['aluminum', 'Al', 13, 27], ['silicon', 'Si', 14, 28], ['phosphorus', 'P', 15, 31], ['sulfur', 'S', 16, 32], ['chlorine', 'Cl', 17, 35], ['argon', 'Ar', 18, 40], ['potassium', 'K', 19, 39], ['calcium', 'Ca', 20, 40], ['iron', 'Fe', 26, 56], ['zinc', 'Zn', 30, 65], ['silver', 'Ag', 47, 108], ['gold', 'Au', 79, 197]];
addGen('atomic',
  () => { const [nm, sy, Z, A] = R.pick(ELEMENTS);
    return mc('atomic', `An atom of ${nm} (${sy}) has atomic number <b>${Z}</b> and mass number <b>${A}</b>. How many neutrons does it have?`, A - Z, [Z, A, A + Z].map(String),
      steps(`The mass number counts everything in the nucleus: protons + neutrons. The atomic number counts only the protons.`, `So neutrons = mass number − atomic number = ${A} − ${Z} = <b>${A - Z}</b>.`)); },
  () => { const [sy, Z, ch] = R.pick([['Na', 11, 1], ['K', 19, 1], ['Mg', 12, 2], ['Ca', 20, 2], ['Al', 13, 3], ['Cl', 17, -1], ['O', 8, -2], ['F', 9, -1], ['S', 16, -2], ['N', 7, -3]]);
    const e = Z - ch, chs = (Math.abs(ch) === 1 ? '' : Math.abs(ch)) + (ch > 0 ? '⁺' : '⁻');
    return mc('atomic', `How many electrons are in the ion <b>${sy}${chs.replace('2', '²').replace('3', '³')}</b>? (atomic number ${Z})`, e, [Z, Z + ch, e + 1].map(String),
      steps(`A neutral atom has as many electrons as protons. The atomic number is ${Z}, so neutral ${sy} has ${Z} electrons.`, `An ion's charge tells you how many electrons it ${ch > 0 ? 'LOST' : 'GAINED'}. Electrons are negative, so ${ch > 0 ? 'losing them makes the ion positive' : 'gaining them makes the ion negative'}. This ion has a charge of ${ch > 0 ? '+' : '−'}${Math.abs(ch)}, so it ${ch > 0 ? 'lost' : 'gained'} ${Math.abs(ch)} electron${Math.abs(ch) > 1 ? 's' : ''}.`, `${Z} ${ch > 0 ? '−' : '+'} ${Math.abs(ch)} = <b>${e}</b> electrons.`)); },
  () => { const [nm, sy, Z] = R.pick(ELEMENTS);
    return mc('atomic', `How many protons are in a neutral atom of ${nm} (${sy}), atomic number ${Z}?`, Z, numWrongs(Z, { positive: true, extra: [Z * 2] }),
      steps(`The atomic number is the number of protons in the nucleus. Every atom of an element has the same number of protons, and that number is what makes it that element.`, `So ${nm} has <b>${Z}</b> protons. (A neutral atom also has ${Z} electrons, to balance the charge.)`)); },
);
const shells = Z => { const out = []; let left = Z; for (const cap of [2, 8, 8, 2]) { if (left <= 0) break; const t = Math.min(cap, left); out.push(t); left -= t; } return out; };
addGen('electron_config',
  () => { const [nm, sy, Z] = R.pick(ELEMENTS.filter(e => e[2] <= 20)); const sh = shells(Z), v = sh[sh.length - 1];
    return mc('electron_config', `How many valence electrons does ${nm} (Z = ${Z}) have?`, v, [sh[0], sh.length, Z % 8 === v ? v + 1 : Z % 8].map(String),
      steps(`Valence electrons are the electrons in the outermost shell. Fill the shells in order: up to 2 in the first, up to 8 in the second, then 8, then 2 (simple model for the first 20 elements).`, `${nm} has ${Z} electrons, arranged ${sh.join(', ')}.`, `The last (outermost) shell holds <b>${v}</b>, so ${nm} has ${v} valence electron${v > 1 ? 's' : ''}.`)); },
  () => { const [nm, sy, Z] = R.pick(ELEMENTS.filter(e => e[2] <= 20 && e[2] > 2)); const sh = shells(Z);
    const w1 = [...sh]; w1[w1.length - 1]++; const w2 = Z > 10 ? [2, Z - 2] : [Z]; const w3 = sh.length > 1 ? [8, ...sh.slice(1)].slice(0, sh.length) : [1, Z - 1];
    return mc('electron_config', `Which is the shell arrangement of electrons for ${nm} (Z = ${Z})?`, sh.join(', '), [w1.join(', '), w2.join(', '), w3.join(', '), [4, ...sh.slice(1)].join(', ')],
      steps(`Fill the shells from the inside out. The first shell (K) holds at most 2 electrons, the second (L) at most 8, and in this simple model the third (M) holds 8 before the fourth (N) starts.`, `${nm} has ${Z} electrons. Place them shell by shell until all ${Z} are used: <b>${sh.join(', ')}</b> (they add up to ${Z}).`)); },
  () => { const n = R.int(1, 4);
    return mc('electron_config', `Using 2n², what is the maximum number of electrons in shell <b>n = ${n}</b>?`, 2 * n * n, [2 * n, n * n, 8 * n].map(String),
      steps(`The maximum number of electrons a shell can hold is 2n², where n is the shell number (1 for the first shell, 2 for the second, and so on).`, `For n = ${n}: square it first, ${n}² = ${n * n}, then double it: 2 × ${n * n} = <b>${2 * n * n}</b>.`)); },
);
addGen('periodic',
  () => { const [nm, sy, Z] = R.pick(ELEMENTS.filter(e => e[2] <= 20)); const p = shells(Z).length;
    return mc('periodic', `In which period of the periodic table is ${nm} (Z = ${Z})?`, 'Period ' + p, ['Period ' + (p % 4 + 1), 'Period ' + ((p + 1) % 4 + 1), 'Period ' + ((p + 2) % 4 + 1)],
      steps(`The period (row) of an element equals the number of electron shells it uses.`, `${nm} has ${Z} electrons arranged ${shells(Z).join(', ')}, which fills ${p} shell${p > 1 ? 's' : ''}. So it is in <b>Period ${p}</b>.`)); },
  () => { const [nm, g] = R.pick([['sodium', 'Group 1 (alkali metals)'], ['potassium', 'Group 1 (alkali metals)'], ['magnesium', 'Group 2 (alkaline earth metals)'], ['calcium', 'Group 2 (alkaline earth metals)'], ['chlorine', 'Group 17 (halogens)'], ['fluorine', 'Group 17 (halogens)'], ['neon', 'Group 18 (noble gases)'], ['argon', 'Group 18 (noble gases)']]);
    const all = ['Group 1 (alkali metals)', 'Group 2 (alkaline earth metals)', 'Group 17 (halogens)', 'Group 18 (noble gases)'];
    return mc('periodic', `To which group/family does <b>${nm}</b> belong?`, g, all.filter(x => x !== g), steps(`Elements in the same group (column) have the same number of valence electrons, so they behave alike. Group 1 = alkali metals, Group 2 = alkaline earth metals, Group 17 = halogens, Group 18 = noble gases.`, `${nm[0].toUpperCase() + nm.slice(1)} belongs to <b>${g}</b>.`)); },
);
addGen('gas_laws',
  () => { const P1 = R.pick([1, 2, 3, 4]), V1 = R.pick([6, 8, 12, 24]), P2 = R.pick([1, 2, 3, 4, 6].filter(p => p !== P1 && (P1 * V1) % p === 0));
    if (!P2) return GEN.gas_laws[0]();
    const V2 = P1 * V1 / P2;
    return mc('gas_laws', `A gas occupies <b>${V1} L</b> at <b>${P1} atm</b>. At constant temperature, what is its volume at <b>${P2} atm</b>?`, V2 + ' L', [fmt(V1 * P2 / P1) + ' L', (V1 + P2 - P1) + ' L', fmt(V2 * 2) + ' L'],
      steps(`At constant temperature, squeezing a gas into a smaller space raises its pressure: pressure and volume are inversely related. This is Boyle's law: P₁V₁ = P₂V₂ (before = after).`, `Put in the numbers: ${P1} × ${V1} = ${P2} × V₂, so ${P1 * V1} = ${P2} × V₂.`, `Divide by ${P2}: V₂ = ${P1 * V1} ÷ ${P2} = <b>${V2} L</b>. ${P2 > P1 ? 'The pressure went up, so the volume went down. ✓' : 'The pressure went down, so the volume went up. ✓'}`) + `<p class="trap">Pressure ${P2 > P1 ? 'up → volume down' : 'down → volume up'}.</p>`); },
  () => { const temps = [[-73, 200], [27, 300], [127, 400], [227, 500], [327, 600]];
    const [a, b] = R.sample(temps, 2), V1 = R.pick([2, 3, 4, 6]) * (a[1] / 100);
    const V2 = V1 * b[1] / a[1];
    return mc('gas_laws', `A balloon holds <b>${V1} L</b> at <b>${a[0]}°C</b>. At constant pressure, what is its volume at <b>${b[0]}°C</b>?`, fmt(V2) + ' L', [...(V1 * b[0] / a[0] > 0 ? [fmt(Math.round(V1 * b[0] / a[0] * 10) / 10) + ' L'] : []), fmt(V1 * a[1] / b[1]) + ' L', fmt(V2 + 1) + ' L', fmt(V2 * 2) + ' L'],
      steps(`At constant pressure, a gas expands when heated: volume is proportional to temperature. This is Charles's law: V₁/T₁ = V₂/T₂. Gas-law temperatures MUST be in kelvin (K = °C + 273).`, `Convert: T₁ = ${a[0]} + 273 = ${a[1]} K and T₂ = ${b[0]} + 273 = ${b[1]} K.`, `The volume changes by the same factor as the kelvin temperature: V₂ = ${V1} × ${b[1]}/${a[1]} = <b>${fmt(V2)} L</b>.`) + '<p class="trap">Using °C directly gives a wrong answer.</p>'); },
  () => { const temps = [[27, 300], [127, 400], [327, 600]]; const [a, b] = R.sample(temps, 2), P1 = R.pick([3, 6, 9, 12]);
    const P2 = P1 * b[1] / a[1];
    return mc('gas_laws', `A sealed rigid tank is at <b>${P1} atm</b> and <b>${a[0]}°C</b>. What is the pressure at <b>${b[0]}°C</b>?`, fmt(P2) + ' atm', [fmt(Math.round(P1 * b[0] / a[0] * 10) / 10) + ' atm', fmt(P1 * a[1] / b[1]) + ' atm', fmt(P2 + 2) + ' atm'],
      steps(`In a sealed rigid tank the volume cannot change. Heating the gas makes the particles hit the walls harder and more often, so the pressure rises in proportion to the kelvin temperature: P₁/T₁ = P₂/T₂ (Gay-Lussac's law).`, `Convert to kelvin: ${a[0]}°C = ${a[1]} K and ${b[0]}°C = ${b[1]} K.`, `P₂ = ${P1} × ${b[1]}/${a[1]} = <b>${fmt(P2)} atm</b>.`)); },
  () => { const c = R.int(-50, 120);
    return mc('gas_laws', `Convert <b>${neg(c)}°C</b> to kelvin.`, (c + 273) + ' K', [(c - 273) + ' K', (273 - c) + ' K', (c + 237) + ' K'].map(neg),
      steps(`The kelvin scale starts at absolute zero, which is 273 degrees below 0°C. So to change Celsius to kelvin, add 273.`, `${neg(c)} + 273 = <b>${c + 273} K</b>.`)); },
);
addGen('thermo',
  () => { const [mat, cc] = R.pick([['water', 4.18], ['aluminum', 0.9], ['iron', 0.45], ['copper', 0.39]]), m = R.pick([10, 20, 50, 100, 200]), dT = R.pick([5, 10, 20, 25, 30]);
    const q = cc * m * dT;
    return mc('thermo', `How much heat raises <b>${m} g</b> of ${mat} (c = ${cc} J/g·°C) by <b>${dT}°C</b>?`, fmt(q) + ' J', [fmt(cc * m) + ' J', fmt(m * dT) + ' J', fmt(q * 10) + ' J', fmt(q / 2) + ' J'],
      steps(`The heat needed to warm something is q = m × c × ΔT: mass × specific heat × temperature change. The specific heat c is how many joules raise 1 g by 1°C.`, `Here m = ${m} g, c = ${cc} J/g·°C and ΔT = ${dT}°C, so q = ${m} × ${cc} × ${dT}.`, `q = <b>${fmt(q)} J</b>.`)); },
  () => { const dH = R.nz(-400, 400), k = R.pick([2, 3]), rev = Math.random() < 0.5;
    const ans = rev ? -dH * k : dH * k;
    return mc('thermo', `Given <b>A → B, ΔH = ${neg(dH)} kJ</b>. What is ΔH for <b>${rev ? `${k}B → ${k}A` : `${k}A → ${k}B`}</b>?`, neg(ans) + ' kJ', [neg(-ans) + ' kJ', neg(dH) + ' kJ', neg(rev ? -dH : dH * k * k) + ' kJ'],
      steps(`Two rules for ΔH: ${rev ? 'reversing a reaction flips the sign of ΔH (if the forward reaction releases heat, the reverse absorbs the same amount)' : 'keeping the same direction keeps the same sign'}, and multiplying the reaction by a number multiplies ΔH by that number.`, `${rev ? `The reaction is reversed, so the sign flips: ${neg(dH)} becomes ${neg(-dH)} kJ.` : `Same direction, so the sign stays: ${neg(dH)} kJ.`} It is also multiplied by ${k}.`, `ΔH = ${neg(rev ? -dH : dH)} × ${k} = <b>${neg(ans)} kJ</b>.`)); },
  () => { const s = R.sign() * R.int(20, 900);
    return mc('thermo', `A reaction has ΔH = ${neg(s)} kJ. It is`, s < 0 ? 'exothermic — it releases heat' : 'endothermic — it absorbs heat', [s < 0 ? 'endothermic — it absorbs heat' : 'exothermic — it releases heat', 'neither — ΔH has no meaning', 'always explosive'],
      steps(`ΔH is the change in heat energy: energy of the products minus energy of the reactants.`, s < 0 ? `ΔH is negative (${neg(s)} kJ), so the products have LESS energy than the reactants. The extra energy is released to the surroundings as heat, so the reaction is exothermic.` : `ΔH is positive (+${s} kJ), so the products have MORE energy than the reactants. That energy has to be absorbed from the surroundings, so the reaction is endothermic.`)); },
);
addGen('acids',
  () => { const n = R.int(1, 13);
    return mc('acids', `A solution has [H⁺] = 1 × 10${sup(-n)} M. What is its pH?`, String(n), [String(14 - n), String(-n), String(n + 1)].map(neg),
      steps(`pH measures how acidic a solution is: pH = −log[H⁺]. When [H⁺] is written as 1 × 10 to a power, the pH is just that power without the minus sign.`, `[H⁺] = 1 × 10${sup(-n)}, so pH = <b>${n}</b>.`, n < 7 ? `A pH below 7 means the solution is acidic.` : n === 7 ? `A pH of exactly 7 is neutral (like pure water).` : `A pH above 7 means the solution is basic (alkaline).`)); },
  () => { const a = R.int(1, 5), d = R.int(1, 3), b = a + d;
    return mc('acids', `How many times more acidic (higher [H⁺]) is a solution of pH ${a} than one of pH ${b}?`, (10 ** d).toLocaleString() + ' times', [d + ' times', (2 * d) + ' times', (10 * d) + ' times'].filter(x => x !== (10 ** d).toLocaleString() + ' times'),
      steps(`The pH scale is logarithmic: each step of 1 pH unit means the H⁺ concentration changes 10 times. A LOWER pH is MORE acidic.`, `pH ${a} and pH ${b} are ${d} step${d > 1 ? 's' : ''} apart, so multiply by 10 that many times: ${Array(d).fill(10).join(' × ')} = <b>${(10 ** d).toLocaleString()} times</b> more acidic.`)); },
);
const cross = (p1, p2) => { const out = []; for (const a of p1) for (const b of p2) out.push([a, b].sort().join('')); return out; };
addGen('genetics',
  () => { const G = ['AA', 'Aa', 'aa']; const p1 = R.pick(G.slice(0, 2)), p2 = R.pick(G); const kids = cross(p1, p2);
    const ask = R.pick(['recessive', 'heterozygous', 'dominant']);
    const cnt = kids.filter(k => ask === 'recessive' ? k === 'aa' : ask === 'heterozygous' ? k === 'Aa' : k !== 'aa').length;
    const ans = cnt + '/4', label = { recessive: 'show the recessive trait (aa)', heterozygous: 'be heterozygous (Aa)', dominant: 'show the dominant trait' }[ask];
    if (cnt === 0 || cnt === 4) return mc('genetics', `Cross <b>${p1} × ${p2}</b>. What fraction of offspring will ${label}?`, cnt === 0 ? '0' : '4/4 (all)', ['1/4', '2/4', '3/4'],
      steps(`Make a Punnett square: write one parent's two alleles across the top and the other parent's down the side, then fill each of the 4 boxes with one letter from its row and one from its column. The boxes are: ${kids.join(', ')}.`, `Count the boxes that match what is asked: ${cnt} of the 4 boxes. ${cnt === 0 ? 'None of the offspring will have it.' : 'Every offspring will have it.'}`));
    return mc('genetics', `In pea plants, A (tall) is dominant over a (short). Cross <b>${p1} × ${p2}</b>. What fraction of offspring will ${label}?`, ans, ['0', '1/4', '2/4', '3/4', '4/4 (all)'].filter(x => x !== ans),
      steps(`Each parent passes on ONE of its two alleles. ${p1} can give ${p1[0]} or ${p1[1]}; ${p2} can give ${p2[0]} or ${p2[1]}.`, `A Punnett square combines every pair. The 4 equally likely boxes are: ${kids.join(', ')}. (Capital A is dominant, so any box with at least one A shows the dominant trait; only aa shows the recessive trait.)`, `${cnt} of the 4 boxes match, so the fraction is <b>${ans}</b>.`)); },
  () => mc('genetics', 'Two heterozygous parents (Aa × Aa) are crossed. What is the expected PHENOTYPE ratio (dominant : recessive)?', '3 : 1', ['1 : 2 : 1', '1 : 1', '4 : 0'],
    steps(`Each Aa parent can pass on A or a. The Punnett square gives four equally likely offspring: AA, Aa, aA (same as Aa) and aa.`, `A is dominant, so AA, Aa and Aa all LOOK dominant: that is 3 boxes. Only aa looks recessive: 1 box.`, `Phenotype (appearance) ratio = <b>3 : 1</b>. Do not mix this up with the genotype ratio, which is 1 AA : 2 Aa : 1 aa.`)),
);
addGen('solubility',
  () => { const mol = R.pick([0.25, 0.5, 1, 1.5, 2, 3]), mL = R.pick([250, 500, 1000, 2000]);
    const M = mol / (mL / 1000);
    return mc('solubility', `What is the molarity of a solution with <b>${mol} mol</b> of solute in <b>${mL} mL</b> of solution?`, fmt(M) + ' M', [fmt(mol / mL) + ' M', fmt(mol * mL / 1000) + ' M', fmt(M * 2) + ' M'],
      steps(`Molarity (M) means moles of solute per LITRE of solution. The volume is given in millilitres, so convert first: 1,000 mL = 1 L, so ${mL} mL = ${mL / 1000} L.`, `M = moles ÷ litres = ${mol} ÷ ${mL / 1000} = <b>${fmt(M)} M</b>.`)); },
  () => { const M1 = R.pick([2, 3, 4, 6, 12]), V1 = R.pick([50, 100, 200, 250]), f = R.pick([2, 3, 4]); const V2 = V1 * f, M2 = M1 / f;
    return mc('solubility', `${V1} mL of a <b>${M1} M</b> solution is diluted to <b>${V2} mL</b>. What is the new concentration?`, fmt(M2) + ' M', [fmt(M1 * f) + ' M', fmt(M1 - f) + ' M', fmt(M2 / 2) + ' M'],
      steps(`Diluting adds water but not solute, so the amount of solute stays the same before and after: M₁V₁ = M₂V₂.`, `${M1} × ${V1} = M₂ × ${V2}, so ${M1 * V1} = M₂ × ${V2}.`, `M₂ = ${M1 * V1} ÷ ${V2} = <b>${fmt(M2)} M</b>. The volume became ${f} times bigger, so the concentration became ${f} times smaller.`)); },
);
const CATIONS = [['Na', 1, 'sodium'], ['K', 1, 'potassium'], ['Mg', 2, 'magnesium'], ['Ca', 2, 'calcium'], ['Al', 3, 'aluminum']];
const ANIONS = [['Cl', 1, 'chloride'], ['F', 1, 'fluoride'], ['O', 2, 'oxide'], ['S', 2, 'sulfide'], ['N', 3, 'nitride']];
addGen('bonding',
  () => { const [c, cq, cn] = R.pick(CATIONS), [a, aq, an] = R.pick(ANIONS); const L = lcm(cq, aq), nc = L / cq, na = L / aq;
    const f = (x, y) => `${c}${sub(x)}${a}${sub(y)}`;
    const ans = f(nc, na);
    return mc('bonding', `What is the formula of the ionic compound ${cn} ${an} (${c}${cq > 1 ? sup(cq) : ''}⁺ and ${a}${aq > 1 ? sup(aq) : ''}⁻)?`, ans, [f(na, nc), f(1, 1), f(cq, aq), f(nc * 2, na), f(nc, na + 1), f(nc + 1, na), f(nc + 1, na + 1)],
      steps(`An ionic compound has no overall charge, so the positive and negative charges must cancel. ${c} has a charge of +${cq} and ${a} has a charge of −${aq}.`, `Find the smallest number both charges divide into: ${L}. You need +${L} and −${L} to balance.`, `+${L} takes ${nc} ${c} ion${nc > 1 ? 's' : ''} (${nc} × ${cq}), and −${L} takes ${na} ${a} ion${na > 1 ? 's' : ''} (${na} × ${aq}). So the formula is <b>${ans}</b>.`) + '<p class="trap">Shortcut: criss-cross the charge numbers and reduce.</p>'); },
  () => { const pairs = [['NaCl', 'ionic'], ['MgO', 'ionic'], ['KBr', 'ionic'], ['CaF₂', 'ionic'], ['H₂O', 'covalent'], ['CO₂', 'covalent'], ['CH₄', 'covalent'], ['NH₃', 'covalent']];
    const [f, t] = R.pick(pairs);
    return mc('bonding', `The bonding in <b>${f}</b> is mainly`, t, [t === 'ionic' ? 'covalent' : 'ionic', 'metallic', 'no bonding at all'],
      steps(t === 'ionic' ? `${f} is made of a metal and a nonmetal. Metals easily give away electrons and nonmetals take them, so electrons are TRANSFERRED and the oppositely charged ions attract. That is an ionic bond.` : `${f} is made only of nonmetals. Neither atom gives up its electrons, so they SHARE pairs of electrons instead. That is a covalent bond.`, `So the bonding is <b>${t}</b>.`)); },
);
addGen('linear_motion',
  () => { const u = R.int(0, 10), a = R.int(1, 5), t = R.int(2, 8); const v = u + a * t;
    return mc('linear_motion', `A car starts at <b>${u} m/s</b> and accelerates at <b>${a} m/s²</b> for <b>${t} s</b>. What is its final velocity?`, v + ' m/s', [(u + a) * t + ' m/s', (a * t) + ' m/s', (u + a + t) + ' m/s'],
      steps(`Acceleration tells how much the velocity increases every second. Final velocity = starting velocity + (acceleration × time): v = u + at.`, `The car gains ${a} m/s every second for ${t} s, which adds ${a} × ${t} = ${a * t} m/s.`, `v = ${u} + ${a * t} = <b>${v} m/s</b>.`)); },
  () => { const a = R.int(1, 6), t = R.int(2, 10); const s = a * t * t / 2;
    return mc('linear_motion', `An object starts from rest and accelerates at <b>${a} m/s²</b>. How far does it travel in <b>${t} s</b>?`, fmt(s) + ' m', [fmt(a * t) + ' m', fmt(a * t * t) + ' m', fmt(a * t / 2) + ' m'],
      steps(`For an object that starts from rest (u = 0) and speeds up steadily, distance = ½ × acceleration × time²: s = ½at².`, `Square the time first: ${t}² = ${t * t}. Then s = ½ × ${a} × ${t * t}.`, `s = <b>${fmt(s)} m</b>.`)); },
  () => { const v0 = R.pick([10, 20, 30]), v = R.pick([0, 5]), t = R.pick([2, 4, 5]); const a = (v - v0) / t;
    return mc('linear_motion', `A motorcycle slows from ${v0} m/s to ${v} m/s in ${t} s. What is its acceleration?`, neg(fmt(a)) + ' m/s²', [fmt(-a) + ' m/s²', neg(fmt((v - v0) * t)) + ' m/s²', neg(fmt(a / 2)) + ' m/s²'],
      steps(`Acceleration = change in velocity ÷ time = (final − initial) ÷ time.`, `(${v} − ${v0}) ÷ ${t} = ${v - v0} ÷ ${t} = <b>${neg(fmt(a))} m/s²</b>.`, `The answer is negative because the motorcycle is slowing down (decelerating).`)); },
  () => { const d = R.pick([100, 200, 400, 1500]), t = R.pick([10, 20, 25, 50]);
    return mc('linear_motion', `A runner covers ${d} m in ${t} s. What is her average speed?`, fmt(d / t) + ' m/s', [fmt(t / d) + ' m/s', fmt(d * t) + ' m/s', fmt(d / t * 2) + ' m/s'],
      steps(`Average speed = total distance ÷ total time.`, `${d} m ÷ ${t} s = <b>${fmt(d / t)} m/s</b>, meaning she covers about ${fmt(d / t)} metres every second.`)); },
);
addGen('projectile',
  () => { const t = R.int(1, 6); const h = 5 * t * t;
    return mc('projectile', `A stone is dropped from a height of <b>${h} m</b>. How long does it take to hit the ground? (use g = 10 m/s²)`, t + ' s', [(t * 2) + ' s', fmt(h / 10) + ' s', (t + 1) + ' s'],
      steps(`A dropped object starts at rest and falls a distance h = ½gt². With g = 10 m/s², that is h = 5t².`, `Put in the height: ${h} = 5t², so t² = ${h} ÷ 5 = ${t * t}.`, `Take the square root: t = <b>${t} s</b>.`)); },
  () => { const t = R.int(1, 6);
    return mc('projectile', `An object falls freely from rest. What is its speed after <b>${t} s</b>? (g = 10 m/s²)`, (10 * t) + ' m/s', [(5 * t * t) + ' m/s', (10 + t) + ' m/s', (5 * t) + ' m/s'],
      steps(`In free fall (no air resistance), gravity adds 10 m/s to the speed every second. Starting from rest, speed = g × time.`, `10 × ${t} = <b>${10 * t} m/s</b>.`)); },
  () => { const t = R.int(1, 4), h = 5 * t * t, vx = R.pick([5, 8, 10, 12, 15, 20]);
    return mc('projectile', `A ball rolls off a ${h} m high table at <b>${vx} m/s</b> horizontally. How far from the table does it land? (g = 10 m/s²)`, (vx * t) + ' m', [(vx * h / 10) + ' m', (vx * t * 2) + ' m', (vx + h) + ' m'],
      steps(`Split the motion in two: falling (vertical) and moving forward (horizontal). They happen at the same time but do not affect each other.`, `Vertical: the ball falls ${h} m from rest, so h = 5t² gives ${h} = 5t², t² = ${t * t}, t = ${t} s. That is how long it is in the air.`, `Horizontal: it keeps moving forward at ${vx} m/s for those ${t} s, so distance = ${vx} × ${t} = <b>${vx * t} m</b>.`)); },
  () => { const u = R.pick([10, 20, 30, 40]);
    return mc('projectile', `A ball is thrown straight up at <b>${u} m/s</b>. How long until it reaches its highest point? (g = 10 m/s²)`, (u / 10) + ' s', [(u / 5) + ' s', (u * u / 20) + ' s', (u / 20) + ' s'],
      steps(`Going up, gravity slows the ball by 10 m/s every second. At the highest point the ball stops for an instant, so its speed is 0 there.`, `It starts at ${u} m/s and loses 10 m/s each second, so it takes ${u} ÷ 10 = <b>${u / 10} s</b> to reach 0.`, `(For reference, the maximum height is u² ÷ 2g = ${u * u} ÷ 20 = ${u * u / 20} m.)`)); },
);
addGen('circular', () => { const v = R.pick([2, 4, 6, 10, 12]), r = R.pick([1, 2, 4, 5]), m = R.pick([0, 2, 5]);
  const a = v * v / r;
  if (m) return mc('circular', `A ${m} kg object moves in a circle of radius ${r} m at ${v} m/s. What centripetal force is needed?`, fmt(m * a) + ' N', [fmt(m * v / r) + ' N', fmt(m * v * v * r) + ' N', fmt(a) + ' N'],
    steps(`To keep moving in a circle, an object needs a force pulling it toward the centre (centripetal force): F = m × v² ÷ r.`, `Square the speed: ${v}² = ${v * v}. Then F = ${m} × ${v * v} ÷ ${r}.`, `F = <b>${fmt(m * a)} N</b>.`));
  return mc('circular', `An object moves at ${v} m/s in a circle of radius ${r} m. What is its centripetal acceleration?`, fmt(a) + ' m/s²', [fmt(v / r) + ' m/s²', fmt(v * r) + ' m/s²', fmt(v * v * r) + ' m/s²'],
    steps(`An object moving in a circle is always changing direction, so it is accelerating toward the centre even at constant speed. Centripetal acceleration: a = v² ÷ r.`, `Square the speed: ${v}² = ${v * v}. Divide by the radius: ${v * v} ÷ ${r} = <b>${fmt(a)} m/s²</b>.`)); });
addGen('heat', () => { const m = R.pick([1, 2, 3, 5]), dT = R.pick([10, 20, 25, 50]);
  const q = m * 4200 * dT;
  return mc('heat', `How much energy is needed to heat <b>${m} kg</b> of water by <b>${dT}°C</b>? (c = 4,200 J/kg·°C)`, q.toLocaleString() + ' J', [(m * 4200).toLocaleString() + ' J', (4200 * dT).toLocaleString() + ' J', (q * 10).toLocaleString() + ' J'],
    steps(`Heat needed = mass × specific heat × temperature change (q = mcΔT). Water's specific heat, 4,200 J/kg·°C, means 4,200 J warms 1 kg of water by 1°C.`, `q = ${m} × 4,200 × ${dT}.`, `q = <b>${q.toLocaleString()} J</b>.`)); });
addGen('electricity',
  () => { const I = R.pick([0.5, 1, 2, 3, 4]), Rr = R.pick([2, 3, 5, 6, 10, 12]); const ask = R.pick(['V', 'I', 'R']); const V = I * Rr;
    if (ask === 'V') return mc('electricity', `A current of ${I} A flows through a ${Rr} Ω resistor. What is the voltage?`, fmt(V) + ' V', [fmt(Rr / I) + ' V', fmt(I / Rr) + ' V', fmt(I + Rr) + ' V'], steps(`Ohm's law links voltage (V), current (I) and resistance (R): V = I × R.`, `V = ${I} A × ${Rr} Ω = <b>${fmt(V)} V</b>.`));
    if (ask === 'I') return mc('electricity', `A ${fmt(V)} V battery is connected to a ${Rr} Ω resistor. What current flows?`, fmt(I) + ' A', [fmt(V * Rr) + ' A', fmt(Rr / V) + ' A', fmt(I * 2) + ' A'], steps(`Ohm's law is V = I × R. To find the current, divide the voltage by the resistance: I = V ÷ R.`, `I = ${fmt(V)} V ÷ ${Rr} Ω = <b>${fmt(I)} A</b>.`));
    return mc('electricity', `A ${fmt(V)} V source drives ${I} A through a device. What is its resistance?`, Rr + ' Ω', [fmt(V * I) + ' Ω', fmt(I / V) + ' Ω', (Rr + 1) + ' Ω'], steps(`Ohm's law is V = I × R. To find the resistance, divide the voltage by the current: R = V ÷ I.`, `R = ${fmt(V)} V ÷ ${I} A = <b>${Rr} Ω</b>.`)); },
  () => { const V = R.pick([12, 120, 220]), I = R.pick([0.5, 2, 5, 10]);
    return mc('electricity', `A device runs on ${V} V and draws ${I} A. What is its power?`, fmt(V * I) + ' W', [fmt(V / I) + ' W', fmt(V * I * I) + ' W', fmt(I / V) + ' W'], steps(`Electrical power (how fast energy is used) = voltage × current: P = V × I.`, `P = ${V} V × ${I} A = <b>${fmt(V * I)} W</b>.`)); },
  () => { const rs = Array.from({ length: R.int(2, 4) }, () => R.pick([2, 3, 4, 5, 6, 10])); const s = rs.reduce((a, b) => a + b, 0);
    return mc('electricity', `Resistors of ${rs.join(' Ω, ')} Ω are connected in <b>series</b>. What is the total resistance?`, s + ' Ω', [fmt(1 / rs.reduce((a, b) => a + 1 / b, 0)) + ' Ω', Math.max(...rs) + ' Ω', (s * 2) + ' Ω'],
      steps(`In a series circuit the current flows through one resistor after another, so the resistances simply add up: R = R₁ + R₂ + ….`, `${rs.join(' + ')} = <b>${s} Ω</b>.`)); },
  () => { const [a, b, p] = R.pick([[6, 3, 2], [4, 4, 2], [12, 6, 4], [10, 10, 5], [20, 5, 4], [12, 4, 3], [6, 6, 3]]);
    return mc('electricity', `A ${a} Ω and a ${b} Ω resistor are connected in <b>parallel</b>. What is the equivalent resistance?`, p + ' Ω', [(a + b) + ' Ω', fmt((a + b) / 2) + ' Ω', Math.min(a, b) + ' Ω'].filter(x => x !== p + ' Ω'),
      steps(`In parallel, the current can split and take either path. More paths make it easier for current to flow, so the total resistance goes DOWN. Formula: 1/R = 1/R₁ + 1/R₂.`, `1/R = 1/${a} + 1/${b} = ${frac(a + b, a * b)}.`, `Flip it over to get R: R = <b>${p} Ω</b>. (Check: it is smaller than the smallest resistor, ${Math.min(a, b)} Ω, as it must be.)`)); },
);
addGen('work_energy',
  () => { const F = R.pick([10, 20, 25, 40, 50]), d = R.pick([2, 3, 5, 8, 10]);
    return mc('work_energy', `A ${F} N force pushes a box <b>${d} m</b> in the direction of the force. How much work is done?`, (F * d) + ' J', [fmt(F / d) + ' J', (F + d) + ' J', (F * d * 10) + ' J'], steps(`Work is done when a force moves something. When the push is in the same direction as the motion, work = force × distance (W = Fd).`, `W = ${F} N × ${d} m = <b>${F * d} J</b>.`)); },
  () => { const m = R.pick([2, 4, 5, 10, 50, 60]), v = R.pick([2, 3, 4, 5, 6, 10]);
    return mc('work_energy', `What is the kinetic energy of a ${m} kg object moving at ${v} m/s?`, fmt(m * v * v / 2) + ' J', [fmt(m * v) + ' J', fmt(m * v * v) + ' J', fmt(m * v / 2) + ' J'], steps(`Kinetic energy is the energy of motion: KE = ½ × mass × speed².`, `Square the speed first: ${v}² = ${v * v}. Then KE = ½ × ${m} × ${v * v}.`, `KE = <b>${fmt(m * v * v / 2)} J</b>.`) + '<p class="trap">Square the velocity before multiplying.</p>'); },
  () => { const m = R.pick([1, 2, 5, 10, 50]), h = R.pick([2, 3, 5, 10, 20]);
    return mc('work_energy', `What is the gravitational potential energy of a ${m} kg mass ${h} m above the ground? (g = 10 m/s²)`, (m * 10 * h) + ' J', [(m * h) + ' J', (m * 10 + h) + ' J', fmt(m * 10 * h / 2) + ' J'], steps(`Gravitational potential energy is energy stored because of height: PE = mass × g × height.`, `PE = ${m} × 10 × ${h} = <b>${m * 10 * h} J</b>.`)); },
  () => { const W = R.pick([600, 1200, 1500, 3000, 4800]), t = R.pick([2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60].filter(x => W % x === 0));
    return mc('work_energy', `A motor does ${W} J of work in ${t} s. What is its power?`, (W / t) + ' W', [(W * t) + ' W', fmt(t / W) + ' W', (W / t * 2) + ' W'], steps(`Power is how fast work is done: power = work ÷ time.`, `P = ${W} J ÷ ${t} s = <b>${W / t} W</b>, meaning ${W / t} joules every second.`)); },
  () => { const h = R.pick([5, 20, 45, 80]); const v = Math.sqrt(20 * h);
    return mc('work_energy', `A ball is dropped from ${h} m. Using energy conservation, what is its speed just before hitting the ground? (g = 10 m/s², no air resistance)`, v + ' m/s', [(20 * h) + ' m/s', (10 * h) + ' m/s', fmt(v / 2) + ' m/s'],
      steps(`As the ball falls, its potential energy (mgh) turns into kinetic energy (½mv²). At the bottom they are equal: mgh = ½mv². The mass cancels, leaving v = √(2gh).`, `v = √(2 × 10 × ${h}) = √${20 * h}.`, `√${20 * h} = <b>${v} m/s</b>.`)); },
);
addGen('momentum',
  () => { const m = R.pick([2, 5, 10, 60, 1000]), v = R.pick([3, 4, 5, 10, 20]);
    return mc('momentum', `What is the momentum of a ${m} kg object moving at ${v} m/s?`, (m * v) + ' kg·m/s', [fmt(m * v * v / 2) + ' kg·m/s', fmt(m / v) + ' kg·m/s', (m + v) + ' kg·m/s'], steps(`Momentum is "mass in motion": momentum = mass × velocity (p = mv).`, `p = ${m} kg × ${v} m/s = <b>${m * v} kg·m/s</b>.`)); },
  () => { const m1 = R.pick([1, 2, 3, 4]), m2 = R.pick([1, 2, 3, 4, 6]), v1 = (m1 + m2) * R.int(1, 4);
    const v = m1 * v1 / (m1 + m2);
    return mc('momentum', `A ${m1} kg cart moving at ${v1} m/s hits a stationary ${m2} kg cart and they stick together. What is their common velocity?`, fmt(v) + ' m/s', [fmt(v1) + ' m/s', fmt(v1 / 2) + ' m/s', fmt(m2 * v1 / (m1 + m2)) + ' m/s'].filter(x => x !== fmt(v) + ' m/s').concat([fmt(v + 1) + ' m/s']),
      steps(`In a collision, total momentum is conserved: the momentum before equals the momentum after. Momentum = mass × velocity.`, `Before: only the first cart moves, so the momentum is ${m1} × ${v1} = ${m1 * v1} (the ${m2} kg cart has 0). After: the carts move together as one ${m1 + m2} kg object with velocity v.`, `${m1 * v1} = ${m1 + m2} × v, so v = ${m1 * v1} ÷ ${m1 + m2} = <b>${fmt(v)} m/s</b>.`)); },
  () => { const F = R.pick([10, 20, 50, 100]), t = R.pick([0.1, 0.2, 0.5, 2]);
    return mc('momentum', `A ${F} N force acts on a ball for ${t} s. What is the impulse (change in momentum)?`, fmt(F * t) + ' N·s', [fmt(F / t) + ' N·s', fmt(F + t) + ' N·s', fmt(F * t * 10) + ' N·s'], steps(`Impulse is a force acting over a time, and it equals the change in momentum: impulse = force × time.`, `${F} N × ${t} s = <b>${fmt(F * t)} N·s</b>.`)); },
);
addGen('newton',
  () => { const m = R.pick([2, 4, 5, 10, 20, 1000]), a = R.pick([2, 3, 4, 5]);
    return mc('newton', `What net force gives a ${m} kg object an acceleration of ${a} m/s²?`, (m * a) + ' N', [fmt(m / a) + ' N', (m + a) + ' N', fmt(a / m) + ' N'], steps(`Newton's second law: force = mass × acceleration (F = ma).`, `F = ${m} kg × ${a} m/s² = <b>${m * a} N</b>.`)); },
  () => { const m = R.pick([2, 4, 5, 10]), F1 = R.pick([30, 40, 50, 60]), F2 = R.pick([10, 20]); const a = (F1 - F2) / m;
    return mc('newton', `A ${m} kg box is pushed right with ${F1} N while friction pulls left with ${F2} N. What is its acceleration?`, fmt(a) + ' m/s²', [fmt((F1 + F2) / m) + ' m/s²', fmt(F1 / m) + ' m/s²', fmt(F1 - F2) + ' m/s²'],
      steps(`Forces in opposite directions partly cancel. The net (overall) force is the bigger force minus the smaller one: ${F1} − ${F2} = ${F1 - F2} N to the right.`, `Newton's second law: a = net force ÷ mass = ${F1 - F2} ÷ ${m} = <b>${fmt(a)} m/s²</b>.`)); },
  () => { const m = R.pick([2, 5, 10, 50, 60]);
    return mc('newton', `What is the weight of a ${m} kg object on Earth? (g = 9.8 m/s²)`, fmt(m * 9.8) + ' N', [m + ' N', fmt(m / 9.8) + ' N', fmt(m * 9.8) + ' kg'], steps(`Weight is the pull of gravity on a mass: weight = mass × g. Mass is in kg, but weight is a force, so it is in newtons (N).`, `W = ${m} × 9.8 = <b>${fmt(m * 9.8)} N</b>.`) + '<p class="trap">Weight is a force (N); mass is in kg.</p>'); },
);
addGen('gravitation',
  () => { const k = R.pick([2, 3, 4, 0.5]); const f = k === 0.5 ? '4 times as large' : `1/${k * k} as large`;
    return mc('gravitation', `If the distance between two masses is ${k === 0.5 ? 'halved' : `multiplied by ${k}`}, the gravitational force becomes`, f,
      [k === 0.5 ? '2 times as large' : `1/${k} as large`, k === 0.5 ? '1/4 as large' : `${k * k} times as large`, 'unchanged'],
      steps(`Gravity follows an inverse-square law: the force depends on 1 ÷ distance². If the distance gets bigger, the force gets weaker, and by the square of the change.`, k === 0.5 ? `Halving the distance: 1 ÷ (½)² = 1 ÷ ¼ = 4, so the force becomes 4 times as large.` : `Multiplying the distance by ${k}: 1 ÷ ${k}² = 1/${k * k}, so the force becomes 1/${k * k} as large.`, `Answer: <b>${f}</b>.`)); },
  () => { const k1 = R.pick([2, 3]), k2 = R.pick([1, 2]); const ans = k1 * k2;
    return mc('gravitation', `If one mass is multiplied by ${k1} and the other by ${k2} (distance unchanged), the gravitational force is multiplied by`, String(ans), [String(k1 + k2), String(ans * ans), '1/' + ans],
      steps(`Gravitational force is proportional to the product of the two masses (F ∝ m₁ × m₂), so each mass's change multiplies the force.`, `Multiply the two changes: ${k1} × ${k2} = <b>${ans}</b>.`)); },
  () => { const m = R.pick([30, 50, 60, 80]);
    return mc('gravitation', `A ${m} kg astronaut stands on the Moon (g = 1.6 m/s²). What is the astronaut’s weight there?`, fmt(m * 1.6) + ' N', [fmt(m * 9.8) + ' N', fmt(m / 6) + ' kg', m + ' N'],
      steps(`Mass (the amount of matter, ${m} kg) is the same everywhere. Weight is the pull of gravity, weight = mass × g, so it changes with g.`, `On the Moon g = 1.6 m/s², so the weight is ${m} × 1.6 = <b>${fmt(m * 1.6)} N</b>, much less than on Earth.`)); },
);
addGen('light',
  () => { const f = R.pick([170, 340, 680, 85]), v = 340;
    return mc('light', `A sound wave travels at 340 m/s with a frequency of ${f} Hz. What is its wavelength?`, fmt(v / f) + ' m', [fmt(f / v) + ' m', fmt(v * f) + ' m', fmt(v / f * 2) + ' m'], steps(`For any wave, speed = frequency × wavelength (v = fλ). To find the wavelength, divide: λ = v ÷ f.`, `λ = 340 ÷ ${f} = <b>${fmt(v / f)} m</b>.`)); },
  () => { const f = R.pick([2, 4, 5, 10]), l = R.pick([0.5, 2, 3, 6]);
    return mc('light', `A water wave has frequency ${f} Hz and wavelength ${l} m. What is its speed?`, fmt(f * l) + ' m/s', [fmt(f / l) + ' m/s', fmt(l / f) + ' m/s', fmt(f + l) + ' m/s'], steps(`For any wave, speed = frequency × wavelength (v = fλ): how many waves pass each second times the length of each wave.`, `v = ${f} × ${l} = <b>${fmt(f * l)} m/s</b>.`)); },
  () => { const order = ['radio waves', 'microwaves', 'infrared', 'visible light', 'ultraviolet', 'X-rays', 'gamma rays']; const pick = R.sample(order, 4); const hi = pick.reduce((a, b) => order.indexOf(a) > order.indexOf(b) ? a : b);
    const ask = R.pick(['highest energy', 'shortest wavelength']);
    return mc('light', `Which of these has the <b>${ask}</b>?`, hi, pick.filter(x => x !== hi), steps(`The electromagnetic spectrum from lowest to highest energy is: radio → microwave → infrared → visible → ultraviolet → X-ray → gamma.`, `Moving to the right, energy and frequency go UP and wavelength gets SHORTER. Of the choices, <b>${hi}</b> is furthest to the right, so it has the ${ask}.`)); },
);
addGen('units',
  () => { const [q, a, w, e] = R.pick([
    ['3.5 km = ___ m', '3,500', ['350', '35,000', '0.0035'], '1 km = 1,000 m → 3.5 × 1,000'],
    ['250 cm = ___ m', '2.5', ['25', '0.25', '2,500'], '100 cm = 1 m → 250 ÷ 100'],
    ['4,500 g = ___ kg', '4.5', ['45', '0.45', '4,500,000'], '1,000 g = 1 kg → 4,500 ÷ 1,000'],
    ['2.5 L = ___ mL', '2,500', ['250', '25', '0.0025'], '1 L = 1,000 mL'],
    ['72 km/h = ___ m/s', '20', ['72', '7.2', '259.2'], '× 1000/3600 (or × 5/18): 72 × 5/18 = 20'],
    ['1 m² = ___ cm²', '10,000', ['100', '1,000', '1,000,000'], 'Area factors are SQUARED: (100)² = 10,000'],
    ['1 m³ = ___ cm³', '1,000,000', ['1,000', '100', '10,000'], 'Volume factors are CUBED: (100)³ = 1,000,000'],
    ['2 hours = ___ seconds', '7,200', ['120', '720', '3,600'], '2 × 60 × 60'],
    ['0.6 m = ___ mm', '600', ['60', '6', '6,000'], '1 m = 1,000 mm'],
    ['5,000 mg = ___ g', '5', ['50', '0.5', '500'], '1,000 mg = 1 g'],
  ]);
    return mc('units', `Convert: <b>${q}</b>`, a, w, steps(`Use the conversion fact: ${e}.`, `So the answer is <b>${a}</b>. Quick check: converting to a smaller unit should give a bigger number, and converting to a bigger unit a smaller number.`)); },
  () => { const m = R.pick([20, 50, 100, 270]), V = R.pick([10, 20, 25, 50]);
    return mc('units', `An object has mass ${m} g and volume ${V} cm³. What is its density?`, fmt(m / V) + ' g/cm³', [fmt(V / m) + ' g/cm³', fmt(m * V) + ' g/cm³', fmt(m - V) + ' g/cm³'], steps(`Density tells how much mass is packed into each unit of volume: density = mass ÷ volume.`, `${m} g ÷ ${V} cm³ = <b>${fmt(m / V)} g/cm³</b>.`)); },
);
addGen('reactions', () => { const a = R.int(5, 40), b = R.int(3, 30), p1 = R.int(1, a + b - 1);
  return mc('reactions', `${a} g of A reacts completely with ${b} g of B to form ${p1} g of C and some D. How many grams of D form?`, (a + b - p1) + ' g', [(a + b) + ' g', Math.abs(a - b) + ' g', (a + b + p1) + ' g'],
    steps(`The law of conservation of mass: in a chemical reaction atoms are only rearranged, never created or destroyed. So the total mass before equals the total mass after.`, `Before: ${a} g + ${b} g = ${a + b} g. After: ${p1} g of C + D.`, `D = ${a + b} − ${p1} = <b>${a + b - p1} g</b>.`)); });

// ═════════════ LANGUAGE ═════════════
const SV_SUBJ = [
  ['The list of names', 1, '“list” is singular; “of names” is a prepositional phrase'],
  ['The keys to the cabinet', 2, '“keys” is plural; “to the cabinet” is a prepositional phrase'],
  ['Everybody in the classrooms', 1, '“everybody” is a singular indefinite pronoun'],
  ['Several of the books', 2, '“several” is always plural'],
  ['The teacher, together with her students,', 1, '“together with …” does not change the subject “teacher”'],
  ['My friends and my cousin', 2, 'two subjects joined by “and” → plural'],
  ['Either Paolo or his sisters', 2, 'with either/or, agree with the nearer subject “sisters”'],
  ['Either his sisters or Paolo', 1, 'with either/or, agree with the nearer subject “Paolo”'],
  ['Physics', 1, 'subjects ending in -ics are singular'],
  ['Each of the participants', 1, '“each” is singular'],
  ['The quality of the mangoes', 1, '“quality” is the subject; “of the mangoes” is a phrase'],
  ['The news about the floods', 1, '“news” is singular even though it ends in -s'],
  ['Both of the answers', 2, '“both” is always plural'],
  ['A pair of scissors', 1, '“a pair” is the singular subject'],
  ['The children in the playground', 2, '“children” is plural'],
  ['One of my classmates', 1, '“one” is the subject, not “classmates”'],
  ['The flock of birds', 1, 'a collective noun acting as one unit takes a singular verb'],
  ['Many of the students', 2, '“many” is plural'],
];
const SV_VERBS = [['is', 'are', 'ready now.'], ['was', 'were', 'missing yesterday.'], ['has', 'have', 'already been checked.'], ['needs', 'need', 'more time.'], ['seems', 'seem', 'happy today.']];
addGen('sva', () => { const [s, n, why] = R.pick(SV_SUBJ), [sg, pl, rest] = R.pick(SV_VERBS);
  const ans = n === 1 ? sg : pl, wrong = n === 1 ? pl : sg;
  const extra = { is: ['be', 'being'], was: ['be', 'been'], has: ['having', 'had have'], needs: ['needing', 'to need'], seems: ['seeming', 'to seem'] }[sg];
  return mc('sva', `Choose the correct verb: <b>${s} ___ ${rest}</b>`, ans, [wrong, ...extra], steps(`A verb must agree with its true subject. Ignore extra phrases between the subject and the verb, and find who or what the sentence is really about: ${why}.`, `The subject is ${n === 1 ? 'singular (one)' : 'plural (more than one)'}, so it needs the ${n === 1 ? 'singular' : 'plural'} verb <b>${ans}</b>.`)); });

const VERBS = [['write', 'wrote', 'written', 'writing', 'writes'], ['eat', 'ate', 'eaten', 'eating', 'eats'], ['take', 'took', 'taken', 'taking', 'takes'], ['go', 'went', 'gone', 'going', 'goes'], ['see', 'saw', 'seen', 'seeing', 'sees'], ['sing', 'sang', 'sung', 'singing', 'sings'], ['finish', 'finished', 'finished', 'finishing', 'finishes'], ['read', 'read', 'read', 'reading', 'reads'], ['drive', 'drove', 'driven', 'driving', 'drives'], ['speak', 'spoke', 'spoken', 'speaking', 'speaks']];
const OBJ = { write: 'a letter', eat: 'lunch', take: 'the bus', go: 'to school', see: 'the doctor', sing: 'a song', finish: 'the project', read: 'the novel', drive: 'to Tagaytay', speak: 'to the principal' };
addGen('tense_voice', () => { const v = R.pick(VERBS), o = OBJ[v[0]], nm = R.pick(['Liza', 'Marco', 'Bea', 'Jun', 'Kim']);
  const forms = [
    ['Yesterday,', v[1], 'simple past — “yesterday” marks a finished past time'],
    ['Every morning,', v[4], 'simple present — habitual action'],
    ['Right now,', 'is ' + v[3], 'present progressive — action happening now'],
    ['By next Friday,', 'will have ' + v[2], 'future perfect — completed before a future time'],
    ['Since last year,', 'has ' + v[2], 'present perfect — “since” + starting point'],
    ['Tomorrow,', 'will ' + v[0], 'simple future'],
  ];
  const [clue, ans, why] = R.pick(forms);
  const wrongs = R.shuffle(forms.map(f => f[1]).filter(x => x !== ans));
  return mc('tense_voice', `<b>${clue} ${nm} ___ ${o}.</b>`, ans, wrongs, steps(`Look for the time clue, because it tells you which tense to use. Here the clue is “${clue.replace(',', '')}”.`, `That clue calls for the ${why}. So the verb is <b>${ans}</b>.`)); });

const CLAUSES = [['The rain stopped', 'we went outside'], ['She studied all night', 'she passed the exam'], ['The store was closed', 'we bought snacks elsewhere'], ['My phone died', 'I could not call you'], ['The bridge was damaged', 'traffic was rerouted'], ['He practiced daily', 'his playing improved'], ['The lecture ended early', 'students went to the library']];
addGen('sentence_errors', () => { const [a, b] = R.pick(CLAUSES); const conj = R.pick(['so', 'and']);
  const correct = R.pick([`${a}; ${b}.`, `${a}, ${conj} ${b}.`, `${a}. ${b[0].toUpperCase() + b.slice(1)}.`]);
  return mc('sentence_errors', 'Which sentence is punctuated correctly?', correct, [`${a}, ${b}.`, `${a} ${b}.`, `${a}, ${conj}, ${b}.`],
    steps(`Each part (“${a}” and “${b}”) could stand alone as a sentence. Two complete sentences can be joined in only three correct ways: a period, a semicolon (;), or a comma plus a joining word like “and”, “but” or “so”.`, `“${a}, ${b}.” joins them with only a comma, which is a comma splice. “${a} ${b}.” has no punctuation at all, which is a run-on.`, `The correct one is <b>${correct}</b>`)); });

const HOMO = [
  ['The dog chased ___ own tail.', 'its', ['it’s', 'its’', 'it is'], '“its” = possessive; “it’s” = it is'],
  ['___ going to rain later.', 'It’s', ['Its', 'Its’', 'It'], '“It’s” = it is'],
  ['The students left ___ bags in the room.', 'their', ['there', 'they’re', 'thier'], '“their” = possessive'],
  ['___ arriving on the noon ferry.', 'They’re', ['Their', 'There', 'Thier'], '“they’re” = they are'],
  ['Please put the chairs over ___.', 'there', ['their', 'they’re', 'thier'], '“there” = place'],
  ['Is this ___ notebook?', 'your', ['you’re', 'yore', 'your’s'], '“your” = possessive'],
  ['___ the best player on the team.', 'You’re', ['Your', 'Yore', 'Youre'], '“you’re” = you are'],
  ['Mangoes are sweeter ___ guavas.', 'than', ['then', 'that', 'thin'], '“than” is for comparisons'],
  ['We ate first, and ___ we watched a movie.', 'then', ['than', 'there', 'thus’'], '“then” refers to time/sequence'],
  ['Lack of sleep can ___ your grades.', 'affect', ['effect', 'affects’', 'effects'], '“affect” is usually the verb'],
  ['The new law had a positive ___ on traffic.', 'effect', ['affect', 'affects', 'effective'], '“effect” is usually the noun'],
  ['I would ___ the gift if I were you.', 'accept', ['except', 'expect', 'excerpt'], '“accept” = receive'],
  ['Everyone came ___ Jose.', 'except', ['accept', 'expect', 'excess'], '“except” = excluding'],
  ['The ___ of the school spoke at the assembly.', 'principal', ['principle', 'principel', 'principality'], '“principal” = head of school; “principle” = rule'],
  ['Honesty is an important ___.', 'principle', ['principal', 'principel', 'principly'], '“principle” = rule/belief'],
];
addGen('punctuation', () => { const [s, a, w, e] = R.pick(HOMO); return mc('punctuation', `Choose the correct word: <b>${s}</b>`, a, w, steps(`These words sound alike but mean different things. Here is the difference: ${e}.`, `Reread the sentence with each choice. Only <b>${a}</b> makes sense.`)); });

// word, synonym, antonym, sample sentence
const WORDS = [
  ['abundant', 'plentiful', 'scarce'], ['benevolent', 'kind', 'cruel'], ['candid', 'frank', 'deceptive'], ['diligent', 'hardworking', 'lazy'], ['eminent', 'distinguished', 'unknown'],
  ['frugal', 'thrifty', 'wasteful'], ['gregarious', 'sociable', 'reserved'], ['hostile', 'unfriendly', 'friendly'], ['immense', 'huge', 'tiny'], ['jubilant', 'joyful', 'sorrowful'],
  ['lethargic', 'sluggish', 'energetic'], ['meticulous', 'careful', 'careless'], ['novice', 'beginner', 'expert'], ['obsolete', 'outdated', 'modern'], ['placid', 'calm', 'agitated'],
  ['reluctant', 'unwilling', 'eager'], ['scrutinize', 'examine', 'ignore'], ['tranquil', 'peaceful', 'chaotic'], ['vivid', 'bright', 'dull'], ['wary', 'cautious', 'reckless'],
  ['ambiguous', 'unclear', 'explicit'], ['brevity', 'shortness', 'lengthiness'], ['concur', 'agree', 'disagree'], ['deter', 'discourage', 'encourage'], ['feeble', 'weak', 'strong'],
  ['hasten', 'hurry', 'delay'], ['impartial', 'fair', 'biased'], ['lucid', 'clear', 'confusing'], ['mundane', 'ordinary', 'extraordinary'], ['opulent', 'luxurious', 'poor'],
  ['prudent', 'wise', 'foolish'], ['resilient', 'tough', 'fragile'], ['tedious', 'boring', 'exciting'], ['vacant', 'empty', 'occupied'], ['zealous', 'enthusiastic', 'apathetic'],
  ['adversary', 'opponent', 'ally'], ['augment', 'increase', 'decrease'], ['conceal', 'hide', 'reveal'], ['elated', 'thrilled', 'dejected'], ['hinder', 'obstruct', 'help'],
];
const CONTEXT = [
  ['Despite the <u>arduous</u> climb, the hikers reached the summit smiling.', 'difficult', ['easy', 'short', 'boring'], '“Despite” signals contrast with smiling — the climb was hard.'],
  ['Unlike his <u>loquacious</u> sister, Ben rarely spoke at parties.', 'talkative', ['quiet', 'rude', 'tall'], '“Unlike … rarely spoke” → the sister talks a lot.'],
  ['The medicine <u>alleviated</u> her pain, so she slept soundly.', 'eased', ['worsened', 'caused', 'ignored'], 'Cause–effect: she slept soundly, so the pain was reduced.'],
  ['The town was <u>inundated</u> with floodwater after the typhoon; houses were submerged.', 'flooded', ['dried', 'heated', 'abandoned'], 'Restatement: houses submerged → flooded.'],
  ['The professor’s explanation was so <u>lucid</u> that even beginners understood it.', 'clear', ['confusing', 'long', 'loud'], 'Result clue: beginners understood → clear.'],
  ['He was <u>frugal</u>, always saving coins and never buying anything he didn’t need.', 'thrifty', ['generous', 'wasteful', 'wealthy'], 'Example clue: saving and avoiding purchases.'],
  ['The once-<u>vibrant</u> market became dull and empty after the mall opened.', 'lively', ['quiet', 'dirty', 'small'], 'Contrast with “dull and empty”.'],
  ['Her <u>candid</u> review pointed out every flaw honestly.', 'frank', ['secretive', 'kind', 'short'], 'Restatement: honest, pointing out flaws.'],
];
addGen('vocabulary',
  () => { const w = R.pick(WORDS); const others = R.sample(WORDS.filter(x => x !== w), 3).map(x => x[1]);
    return mc('vocabulary', `Choose the <b>SYNONYM</b> of <b>${w[0].toUpperCase()}</b>.`, w[1], [w[2], ...others], steps(`A synonym is a word with the SAME meaning. “${w[0]}” means “${w[1]}”.`, `So the synonym is <b>${w[1]}</b>. Watch out: “${w[2]}” is a trap, because it means the opposite (an antonym).`)); },
  () => { const w = R.pick(WORDS); const others = R.sample(WORDS.filter(x => x !== w), 3).map(x => x[2]);
    return mc('vocabulary', `Choose the <b>ANTONYM</b> of <b>${w[0].toUpperCase()}</b>.`, w[2], [w[1], ...others], steps(`An antonym is a word with the OPPOSITE meaning. First recall what “${w[0]}” means: “${w[1]}”.`, `The word that means the opposite is <b>${w[2]}</b>. (“${w[1]}” is a synonym, so it is the trap.)`) + '<p class="trap">Read carefully: antonym = opposite.</p>'); },
  () => { const [s, a, w, e] = R.pick(CONTEXT); return mc('vocabulary', `Using context clues, what does the underlined word mean?<br><i>${s}</i>`, a, w, steps(`Use the other words in the sentence as clues to the meaning: ${e}.`, `So the underlined word means <b>${a}</b>. Try putting it in place of the word; the sentence should still make sense.`)); },
);
const SPELL = [['accommodate', 'accomodate', 'acommodate', 'accommadate'], ['necessary', 'neccessary', 'necesary', 'neccesary'], ['occurrence', 'occurence', 'ocurrence', 'occurrance'], ['embarrass', 'embarass', 'embbarass', 'embarras'],
  ['separate', 'seperate', 'separete', 'seperete'], ['receive', 'recieve', 'receeve', 'recive'], ['definitely', 'definately', 'definitly', 'defenitely'], ['government', 'goverment', 'governmant', 'govermant'],
  ['privilege', 'priviledge', 'privelege', 'privilige'], ['conscience', 'concience', 'consience', 'conscence'], ['restaurant', 'restaraunt', 'resturant', 'restaurent'], ['rhythm', 'rythm', 'rhythem', 'rythem'],
  ['maintenance', 'maintainance', 'maintenence', 'maintanance'], ['occasion', 'occassion', 'ocasion', 'ocassion'], ['beginning', 'begining', 'beggining', 'beginnig'], ['believe', 'beleive', 'belive', 'beleave'],
  ['committee', 'commitee', 'comittee', 'committe'], ['environment', 'enviroment', 'environmant', 'envirnoment'], ['independent', 'independant', 'indipendent', 'independint'], ['knowledge', 'knowlege', 'knowledg', 'knolwedge'],
  ['library', 'libary', 'liberry', 'librery'], ['schedule', 'schedual', 'shedule', 'scedule'], ['tomorrow', 'tommorow', 'tomorow', 'tommorrow'], ['until', 'untill', 'untile', 'unntil'], ['achievement', 'acheivement', 'achievment', 'acheivment']];
addGen('spelling',
  () => { const w = R.pick(SPELL); return mc('spelling', 'Which word is spelled <b>correctly</b>?', w[0], w.slice(1), steps(`The correct spelling is <b>${w[0]}</b>.`, `To remember it, say it slowly in syllables and watch the usual trouble spots: double letters, “ie” vs “ei”, and silent letters. The other choices each have one of these mistakes.`)); },
  () => { const bad = R.pick(SPELL), goods = R.sample(SPELL.filter(x => x !== bad), 3).map(x => x[0]); const mis = R.pick(bad.slice(1));
    return mc('spelling', 'Which word is <b>MISSPELLED</b>?', mis, goods, steps(`“${mis}” is spelled wrong. The correct spelling is <b>${bad[0]}</b>.`, `The other three words are spelled correctly. Compare the two spellings letter by letter to see exactly where the mistake is.`)); },
);
const POS_SENT = [['The <u>tall</u> building swayed.', 'adjective'], ['She speaks <u>softly</u>.', 'adverb'], ['The <u>children</u> laughed.', 'noun'], ['We <u>planted</u> trees.', 'verb'], ['He sat <u>beside</u> me.', 'preposition'], ['<u>Ouch</u>! That hurts.', 'interjection'],
  ['I was tired, <u>yet</u> I finished.', 'conjunction'], ['<u>They</u> arrived late.', 'pronoun'], ['The <u>run</u> was exhausting.', 'noun'], ['I <u>run</u> every morning.', 'verb'], ['She is <u>very</u> kind.', 'adverb'], ['The book is <u>on</u> the shelf.', 'preposition'],
  ['A <u>clever</u> fox escaped.', 'adjective'], ['<u>Hooray</u>, we won!', 'interjection'], ['Take tea <u>or</u> coffee.', 'conjunction'], ['Give <u>it</u> to Ana.', 'pronoun'], ['The car moved <u>quickly</u>.', 'adverb'], ['A <u>school</u> bus passed.', 'adjective']];
addGen('parts_speech', () => { const [s, a] = R.pick(POS_SENT); const all = ['noun', 'pronoun', 'verb', 'adjective', 'adverb', 'preposition', 'conjunction', 'interjection'];
  const why = { noun: 'it names a person, place, thing or idea', pronoun: 'it takes the place of a noun', verb: 'it shows action or state', adjective: 'it describes/modifies a noun', adverb: 'it modifies a verb, adjective or another adverb', preposition: 'it shows the relationship of a noun to another word', conjunction: 'it connects words or clauses', interjection: 'it expresses sudden emotion' }[a];
  return mc('parts_speech', `What part of speech is the underlined word?<br><i>${s}</i>`, a, R.shuffle(all.filter(x => x !== a)), steps(`Decide what job the underlined word does in this sentence: ${why}.`, `A word doing that job is called a(n) <b>${a}</b>. (The same word can be a different part of speech in another sentence, so always check how it is used.)`)); });

// ── FILIPINO
const FVERBS = [['kain', 'kumain', 'kumakain', 'kakain', 'ng tanghalian'], ['luto', 'nagluto', 'nagluluto', 'magluluto', 'ng adobo'], ['sulat', 'sumulat', 'sumusulat', 'susulat', 'ng tula'], ['laro', 'naglaro', 'naglalaro', 'maglalaro', 'ng basketbol'],
  ['basa', 'bumasa', 'bumabasa', 'babasa', 'ng aklat'], ['takbo', 'tumakbo', 'tumatakbo', 'tatakbo', 'sa parke'], ['linis', 'naglinis', 'naglilinis', 'maglilinis', 'ng bahay'], ['inom', 'uminom', 'umiinom', 'iinom', 'ng gatas'],
  ['aral', 'nag-aral', 'nag-aaral', 'mag-aaral', 'ng aralin'], ['sayaw', 'sumayaw', 'sumasayaw', 'sasayaw', 'sa entablado'], ['bili', 'bumili', 'bumibili', 'bibili', 'ng prutas'], ['lakad', 'naglakad', 'naglalakad', 'maglalakad', 'papunta sa paaralan']];
const ASP = ['perpektibo (naganap)', 'imperpektibo (nagaganap)', 'kontemplatibo (magaganap)'];
addGen('fil_aspekto',
  () => { const v = R.pick(FVERBS), i = R.int(0, 2);
    return mc('fil_aspekto', `Anong aspekto ng pandiwa ang <b>“${v[i + 1]}”</b>?`, ASP[i], [...ASP.filter((_, j) => j !== i), 'pawatas (neutral)'],
      steps(`Hanapin muna ang salitang-ugat: <b>${v[0]}</b>. Pagkatapos, tingnan ang panlapi at kung may inuulit na pantig.`, ['Tapos na ang kilos (halimbawa: may “-um-” o “nag-” at walang pag-uulit), kaya ito ay perpektibo.', 'May pag-uulit ng unang pantig at ginagawa pa ang kilos, kaya ito ay imperpektibo.', 'Inuulit ang unang pantig pero wala pang “-um-” o “nag-”, ibig sabihin hindi pa ito nagaganap, kaya ito ay kontemplatibo.'][i], `Sagot: <b>${ASP[i]}</b>.`)); },
  () => { const v = R.pick(FVERBS), i = R.int(0, 2), nm = R.pick(['si Ana', 'si Jose', 'ang bata', 'si Lola', 'ang mga mag-aaral']);
    const clue = [R.pick(['Kahapon', 'Kanina', 'Noong isang linggo']), R.pick(['Araw-araw', 'Ngayon', 'Tuwing umaga']), R.pick(['Bukas', 'Mamaya', 'Sa susunod na linggo'])][i];
    return mc('fil_aspekto', `Piliin ang angkop na pandiwa: <b>${clue} ay ___ ${nm} ${v[4]}.</b>`, v[i + 1], [...[1, 2, 3].filter(j => j !== i + 1).map(j => v[j]), v[0]],
      steps(`Tingnan ang pananda ng panahon sa pangungusap: “${clue}”. Ito ang nagsasabi kung kailan nangyari ang kilos.`, ['Ang “' + clue + '” ay tumutukoy sa nakaraan, kaya ang kilos ay tapos na: aspektong perpektibo.', 'Ang “' + clue + '” ay tumutukoy sa ngayon o sa paulit-ulit na gawain, kaya ginagawa pa: aspektong imperpektibo.', 'Ang “' + clue + '” ay tumutukoy sa hinaharap, kaya hindi pa nagaganap: aspektong kontemplatibo.'][i], `Kaya ang tamang pandiwa ay <b>${v[i + 1]}</b>.`)); },
);
const FIL_WORDS = [['marikit', 'maganda', 'pangit'], ['maligaya', 'masaya', 'malungkot'], ['magiting', 'matapang', 'duwag'], ['matulin', 'mabilis', 'mabagal'], ['dukha', 'maralita', 'mayaman'], ['marunong', 'matalino', 'mangmang'],
  ['matayog', 'mataas', 'mababa'], ['masikap', 'masipag', 'tamad'], ['mapanglaw', 'malungkot', 'masaya'], ['payapa', 'tahimik', 'magulo'], ['mahalimuyak', 'mabango', 'mabaho'], ['tanyag', 'bantog', 'di-kilala'],
  ['hapis', 'lungkot', 'galak'], ['payak', 'simple', 'masalimuot'], ['maramot', 'madamot', 'mapagbigay'], ['mapagkumbaba', 'mababang-loob', 'mayabang'], ['salat', 'kapos', 'sagana'], ['poot', 'galit', 'pagmamahal'], ['marahan', 'dahan-dahan', 'mabilis']];
addGen('fil_talasalitaan',
  () => { const w = R.pick(FIL_WORDS); const others = R.sample(FIL_WORDS.filter(x => x !== w && x[1] !== w[1]), 3).map(x => x[1]);
    return mc('fil_talasalitaan', `Ano ang <b>KASINGKAHULUGAN</b> ng salitang <b>${w[0]}</b>?`, w[1], [w[2], ...others], steps(`Ang kasingkahulugan ay salitang PAREHO ang ibig sabihin. Ang “${w[0]}” ay nangangahulugang “${w[1]}”.`, `Kaya ang sagot ay <b>${w[1]}</b>. Mag-ingat: ang “${w[2]}” ay KASALUNGAT, hindi kasingkahulugan.`)); },
  () => { const w = R.pick(FIL_WORDS); const others = R.sample(FIL_WORDS.filter(x => x !== w && x[2] !== w[2]), 3).map(x => x[2]);
    return mc('fil_talasalitaan', `Ano ang <b>KASALUNGAT</b> ng salitang <b>${w[0]}</b>?`, w[2], [w[1], ...others], steps(`Ang kasalungat ay salitang KABALIGTARAN ang ibig sabihin. Alamin muna ang kahulugan: ang “${w[0]}” ay “${w[1]}”.`, `Ang kabaligtaran nito ay <b>${w[2]}</b>.`)); },
);
const PANLAPI = [['kumain', 'kain', 'gitlapi'], ['sumulat', 'sulat', 'gitlapi'], ['tumakbo', 'takbo', 'gitlapi'], ['lumangoy', 'langoy', 'gitlapi'], ['binasa', 'basa', 'gitlapi'], ['sinulat', 'sulat', 'gitlapi'],
  ['maganda', 'ganda', 'unlapi'], ['magluto', 'luto', 'unlapi'], ['masaya', 'saya', 'unlapi'], ['makatao', 'tao', 'unlapi'], ['pagkain', 'kain', 'unlapi'], ['mag-aral', 'aral', 'unlapi'],
  ['sulatan', 'sulat', 'hulapi'], ['basahin', 'basa', 'hulapi'], ['lutuin', 'luto', 'hulapi'], ['tawanan', 'tawa', 'hulapi'], ['batuhin', 'bato', 'hulapi'], ['kainan', 'kain', 'hulapi'],
  ['kaibigan', 'ibig', 'kabilaan'], ['kalayaan', 'laya', 'kabilaan'], ['pagsikapan', 'sikap', 'kabilaan'], ['kasabihan', 'sabi', 'kabilaan'], ['pagtulungan', 'tulong', 'kabilaan'], ['pagsumikapan', 'sikap', 'laguhan']];
const PL_TYPES = ['unlapi', 'gitlapi', 'hulapi', 'kabilaan', 'laguhan'];
addGen('fil_panlapi',
  () => { const [w, r, t] = R.pick(PANLAPI);
    const where = { unlapi: 'nasa unahan', gitlapi: 'nasa gitna', hulapi: 'nasa hulihan', kabilaan: 'nasa unahan at hulihan', laguhan: 'nasa unahan, gitna at hulihan' }[t];
    return mc('fil_panlapi', `Anong uri ng panlapi ang ginamit sa salitang <b>“${w}”</b>?`, t, R.shuffle(PL_TYPES.filter(x => x !== t)), steps(`Hanapin ang salitang-ugat sa “${w}”: ito ay <b>${r}</b>. Ang natitira ay ang panlapi.`, `Tingnan kung saan nakalagay ang panlapi: ${where} ng salitang-ugat. Kaya ito ay <b>${t}</b>.`)); },
  () => { const [w, r] = R.pick(PANLAPI); const others = R.sample([...new Set(PANLAPI.map(x => x[1]))].filter(x => x !== r), 2);
    return mc('fil_panlapi', `Ano ang salitang-ugat ng <b>“${w}”</b>?`, r, [w.slice(0, -1), ...others], steps(`Ang salitang-ugat ay ang pinakapayak na anyo ng salita. Alisin ang lahat ng panlapi: unlapi (sa unahan), gitlapi (sa gitna, gaya ng -um- at -in-) at hulapi (sa hulihan, gaya ng -an at -in).`, `Matapos alisin ang mga panlapi sa “${w}”, ang matitira ay <b>${r}</b>.`)); },
);
const POKUS_VERBS = [
  { a: 'Nagluto', l: 'Niluto', g: 'Pinaglutuan', t: 'Ipinagluto', k: 'Ipinanluto', obj: 'ang adobo', objNg: 'ng adobo', place: 'ang kusina', ben: 'ang kanyang ina', inst: 'ang bagong kawali' },
  { a: 'Bumili', l: 'Binili', g: 'Pinagbilhan', t: 'Ibinili', k: 'Ipinambili', obj: 'ang prutas', objNg: 'ng prutas', place: 'ang palengke', ben: 'ang kanyang kapatid', inst: 'ang kanyang ipon' },
  { a: 'Nagbasa', l: 'Binasa', g: 'Pinagbasahan', t: 'Ipinagbasa', k: 'Ipinambasa', obj: 'ang nobela', objNg: 'ng nobela', place: 'ang silid-aklatan', ben: 'ang kanyang lolo', inst: 'ang salamin sa mata' },
];
const POKUS = { a: 'pokus sa tagaganap (aktor)', l: 'pokus sa layon (gol)', g: 'pokus sa ganapan (lokatib)', t: 'pokus sa tagatanggap (benepaktibo)', k: 'pokus sa kagamitan (instrumental)' };
addGen('fil_pokus', () => { const v = R.pick(POKUS_VERBS), nm = R.pick(['Rosa', 'Andres', 'Lito', 'Maria']), f = R.pick(['a', 'l', 'g', 't', 'k']);
  const s = {
    a: `${v.a} ${v.objNg} <u>si ${nm}</u>.`, l: `${v.l} ni ${nm} <u>${v.obj}</u>.`, g: `${v.g} ni ${nm} ${v.objNg} <u>${v.place}</u>.`,
    t: `${v.t} ni ${nm} ${v.objNg} <u>${v.ben}</u>.`, k: `${v.k} ni ${nm} ${v.objNg} <u>${v.inst}</u>.`,
  }[f];
  const q = { a: 'Sino ang gumawa ng kilos?', l: 'Ano ang tinutukoy ng kilos?', g: 'Saan ginawa ang kilos?', t: 'Para kanino ang kilos?', k: 'Ano ang ginamit sa kilos?' }[f];
  return mc('fil_pokus', `Anong pokus ng pandiwa ang ginamit? <i>${s}</i> (Ang paksa ay may salungguhit.)`, POKUS[f], R.shuffle(Object.values(POKUS).filter(x => x !== POKUS[f])),
    steps(`Ang pokus ay nakikita sa relasyon ng pandiwa at ng paksa (ang may salungguhit).`, `Itanong sa pandiwa: “${q}” Kung ang paksa ang sagot sa tanong na iyon, iyon ang pokus.`, `Dito, ang paksa ang sumasagot, kaya ang pokus ay <b>${POKUS[f]}</b>.`)); });
const FIL_SENT = [['Ang dagat ay malawak at malalim.', 'pasalaysay'], ['Kailan ang inyong pagsusulit?', 'patanong'], ['Pakiabot naman ang asin.', 'pakiusap'], ['Kunin mo ang walis sa kusina.', 'pautos'],
  ['Naku! Nahulog ang cellphone ko!', 'padamdam'], ['Sino ang sumulat ng Noli Me Tangere?', 'patanong'], ['Maaari mo bang buksan ang pinto?', 'pakiusap'], ['Tumayo ang lahat para sa pambansang awit.', 'pasalaysay'],
  ['Hugasan mo ang mga pinggan.', 'pautos'], ['Ang saya-saya ng pista!', 'padamdam'], ['Pakihintay mo ako sa labas.', 'pakiusap'], ['Si Rizal ay isinilang sa Calamba.', 'pasalaysay']];
addGen('fil_pangungusap', () => { const [s, t] = R.pick(FIL_SENT);
  const why = { pasalaysay: 'Nagsasalaysay o nagbibigay ng impormasyon', patanong: 'Nagtatanong', pakiusap: 'Nakikiusap nang magalang (paki-, maaari ba)', pautos: 'Tuwirang nag-uutos', padamdam: 'Nagpapahayag ng matinding damdamin' }[t];
  return mc('fil_pangungusap', `Anong uri ng pangungusap ayon sa gamit: <i>“${s}”</i>`, t, ['pasalaysay', 'patanong', 'pakiusap', 'pautos', 'padamdam'].filter(x => x !== t), steps(`Tingnan ang layunin ng pangungusap at ang bantas nito. ${why}.`, `Kaya ang uri nito ay <b>${t}</b>.`)); });

// ═════════════ APTITUDE ═════════════
addGen('number_series', () => {
  const type = R.int(0, 8); let seq, next, rule;
  if (type === 0) { const a = R.int(1, 20), d = R.nz(-9, 12); seq = [0, 1, 2, 3, 4].map(i => a + i * d); next = a + 5 * d; rule = `Add ${neg(d)} each time`; }
  else if (type === 1) { const a = R.int(1, 5), r = R.pick([2, 3]); seq = [0, 1, 2, 3, 4].map(i => a * r ** i); next = a * r ** 5; rule = `Multiply by ${r} each time`; }
  else if (type === 2) { const s = R.int(1, 5), k = R.pick([0, 1, -1]); seq = [0, 1, 2, 3, 4].map(i => (s + i) ** 2 + k); next = (s + 5) ** 2 + k; rule = `Squares${k ? ` ${k > 0 ? '+' : '−'} 1` : ''}: ${s}², ${s + 1}², ${s + 2}², …`; }
  else if (type === 3) { const a = R.int(1, 10), d0 = R.int(1, 4); seq = [a]; for (let i = 0; i < 4; i++) seq.push(seq[i] + d0 + i); next = seq[4] + d0 + 4; rule = `Differences increase by 1: +${d0}, +${d0 + 1}, +${d0 + 2}, …`; }
  else if (type === 4) { const a = R.int(1, 5), b = R.int(1, 5); seq = [a, b]; for (let i = 2; i < 6; i++) seq.push(seq[i - 1] + seq[i - 2]); next = seq[5]; seq = seq.slice(0, 5); rule = 'Each term = sum of the two before it'; }
  else if (type === 5) { const a = R.int(1, 10), b = R.int(20, 40), d1 = R.int(2, 5), d2 = R.int(1, 4); seq = [a, b, a + d1, b - d2, a + 2 * d1]; next = b - 2 * d2; rule = `Two alternating series: odd positions +${d1}; even positions −${d2}`; }
  else if (type === 6) { const a = R.int(1, 4); seq = [a]; for (let i = 0; i < 4; i++) seq.push(seq[i] * 2 + 1); next = seq[4] * 2 + 1; rule = '×2 then +1'; }
  else if (type === 7) { const p = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37], s = R.int(0, 5); seq = p.slice(s, s + 5); next = p[s + 5]; rule = 'Consecutive prime numbers'; }
  else { const s = R.int(1, 3); seq = [0, 1, 2, 3, 4].map(i => (s + i) ** 3); next = (s + 5) ** 3; rule = 'Cubes'; }
  const diffs = seq.slice(1).map((x, i) => x - seq[i]);
  return mc('number_series', `What comes next? <b>${seq.map(neg).join(', ')}, ___</b>`, neg(next), numWrongs(next, { extra: [next + 1, next - 1, seq[4] + diffs[3]] }).map(neg),
    steps(`Start by subtracting each term from the next to see how the numbers change: ${diffs.map(neg).join(', ')}.`, `Look for a pattern in those changes. The rule is: ${rule}.`, `Apply the same rule once more to get the next term: <b>${neg(next)}</b>.`), { key: 'ns' + seq.join(','), lvl: [1, 1, 2, 2, 2, 3, 3, 2, 2][type] });
});
const L = i => String.fromCharCode(65 + ((i % 26) + 26) % 26);
addGen('letter_series', () => {
  const t = R.int(0, 3); let pos, next, rule;
  if (t === 0) { const s = R.int(0, 25), k = R.pick([2, 3, 4, 5, -2, -3]); pos = [0, 1, 2, 3].map(i => s + i * k); next = s + 4 * k; rule = `${k > 0 ? 'Skip forward' : 'Go back'} ${Math.abs(k)} letters each time${pos.some(p => p > 25 || p < 0) ? ' (wrap around after Z)' : ''}`; }
  else if (t === 1) { const s = R.int(0, 12), a = R.int(1, 3), b = R.int(2, 4); pos = [s, s + a, s + a + b, s + 2 * a + b, s + 2 * a + 2 * b]; next = s + 3 * a + 2 * b; rule = `Alternating jumps +${a}, +${b}`; }
  else if (t === 2) { const s = R.int(0, 5); pos = [s, s + 1, s + 3, s + 6, s + 10]; next = s + 15; rule = 'Jumps grow: +1, +2, +3, +4, +5'; }
  else { const a = R.int(0, 8), b = R.int(15, 25); pos = [a, b, a + 1, b - 1, a + 2]; next = b - 2; rule = 'Two interleaved series: one goes forward, the other backward'; }
  const seq = pos.map(L), ans = L(next);
  const posStr = pos.map(p => `${L(p)}=${((p % 26) + 26) % 26 + 1}`).join(', ');
  return mc('letter_series', `What comes next? <b>${seq.join(', ')}, ___</b>`, ans, [L(next + 1), L(next - 1), L(next + 2), L(pos[pos.length - 1] + 1)],
    steps(`Turn each letter into its position in the alphabet (A = 1, B = 2, …): ${posStr}. Numbers are easier to compare than letters.`, `Look at how the positions change. The rule is: ${rule}.`, `Continue the rule one more step and change the number back into a letter: <b>${ans}</b>.`), { key: 'ls' + seq.join(''), lvl: t === 0 ? (pos[1] < pos[0] ? 2 : 1) : [0, 3, 2, 3][t] });
});

// Figure helpers
const figRow = figs => '<div class="figrow">' + figs.map(f => `<div class="figcell">${f}</div>`).join('') + '<div class="figcell q">?</div></div>';
addGen('figure_series',
  () => { const s = R.pick([0, 45, 90, 180, 270]), st = R.pick([45, 90, -90, 135]); const angs = [0, 1, 2, 3].map(i => s + i * st); const n = s + 4 * st;
    const figs = angs.map(a => SVG.wrap(SVG.arrow(a))); const ans = SVG.wrap(SVG.arrow(n));
    const wr = [n + 45, n + 90, n + 180].map(a => SVG.wrap(SVG.arrow(a)));
    return mc('figure_series', 'Which figure comes next in the series?' + figRow(figs), ans, wr,
      steps(`Ignore everything except the direction the arrow points.`, `Compare each figure with the one before it: the arrow turns ${Math.abs(st)}° ${st > 0 ? 'clockwise' : 'counter-clockwise'} every step.`, `Turn it ${Math.abs(st)}° once more for the next figure. The matching choice is the answer.`), { html: true, key: 'fa' + s + st }); },
  () => { const s = R.int(3, 4); const figs = [0, 1, 2, 3].map(i => SVG.wrap(SVG.poly(s + i)));
    return mc('figure_series', 'Which figure comes next?' + figRow(figs), SVG.wrap(SVG.poly(s + 4)), [SVG.wrap(SVG.poly(s + 3)), SVG.wrap(SVG.poly(s + 5)), SVG.wrap(SVG.poly(s + 4, 32, 32, 24, 'currentColor'))],
      steps(`Count the sides of each shape: ${s}, ${s + 1}, ${s + 2}, ${s + 3}.`, `Each figure has one more side than the one before, and all of them are unshaded. So the next figure has <b>${s + 4} sides</b> and is unshaded.`), { html: true, key: 'fp' + s }); },
  () => { const s = R.int(1, 2), d = R.pick([1, 2]); const ns = [0, 1, 2, 3].map(i => s + i * d); const n = s + 4 * d; if (n > 9) return GEN.figure_series[0]();
    return mc('figure_series', 'Which figure comes next?' + figRow(ns.map(k => SVG.wrap(SVG.dots(k)))), SVG.wrap(SVG.dots(n)), [SVG.wrap(SVG.dots(n - 1)), SVG.wrap(SVG.dots(n + 1)), SVG.wrap(SVG.dots(n, false))],
      steps(`Count the dots in each figure: ${ns.join(', ')}.`, `The number grows by ${d} each time, so the next figure has <b>${n} dots</b>. All the dots are filled in, so the answer is filled in too.`), { html: true, key: 'fd' + s + d }); },
  () => { const s = R.int(0, 3), cw = R.pick([1, 3]); const qs = [0, 1, 2, 3].map(i => (s + i * cw) % 4); const n = (s + 4 * cw) % 4;
    return mc('figure_series', 'Which figure comes next?' + figRow(qs.map(q => SVG.wrap(SVG.quadrant(q)))), SVG.wrap(SVG.quadrant(n)), [1, 2, 3].map(k => SVG.wrap(SVG.quadrant((n + k) % 4))),
      steps(`Watch where the shaded quarter of the circle is in each figure.`, `It moves one quarter ${cw === 1 ? 'clockwise' : 'counter-clockwise'} each step.`, `Move it one more quarter in the same direction to get the next figure.`), { html: true, key: 'fq' + s + cw }); },
  () => { const s = R.int(0, 2); const ns = [0, 1, 2, 3].map(i => s + i);
    return mc('figure_series', 'Which figure comes next?' + figRow(ns.map(k => SVG.wrap(SVG.lines(k)))), SVG.wrap(SVG.lines(s + 4)), [SVG.wrap(SVG.lines(s + 3)), SVG.wrap(SVG.lines(s + 5)), SVG.wrap(SVG.lines(s + 6))],
      steps(`Count the lines inside each square: ${ns.join(', ')}.`, `One line is added each time, so the next figure has <b>${s + 4} lines</b>.`), { html: true, key: 'fl' + s }); },
);
addGen('matrices', () => {
  const shapes = R.sample(['circle', 'square', 'triangle', 'diamond'], 3), byRow = Math.random() < 0.5, fills = ['none', 'currentColor'];
  const fill = R.pick(fills);
  const cell = (r, c) => byRow ? SVG.wrap(SVG.shapeCopies(shapes[r], c + 1, fill)) : SVG.wrap(SVG.shapeCopies(shapes[c], r + 1, fill));
  let g = '<div class="matrix">';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g += `<div class="figcell${r === 2 && c === 2 ? ' q' : ''}">${r === 2 && c === 2 ? '?' : cell(r, c)}</div>`;
  g += '</div>';
  const ans = cell(2, 2), other = fill === 'none' ? 'currentColor' : 'none';
  const wr = [SVG.wrap(SVG.shapeCopies(shapes[byRow ? 2 : 2], 2, fill)), SVG.wrap(SVG.shapeCopies(shapes[0], 3, fill)), SVG.wrap(SVG.shapeCopies(shapes[2], 3, other))];
  return mc('matrices', 'Which figure completes the grid?' + g, ans, wr,
    steps(byRow ? `Look across each ROW: every row uses a single shape. Then look down each COLUMN: the column tells you how many copies there are (1, then 2, then 3).` : `Look down each COLUMN: every column uses a single shape. Then look across each ROW: the row tells you how many copies there are (1, then 2, then 3).`, `The missing box is in the last row and the last column, so it needs 3 ${shapes[2]}s with the same shading as the rest.`, `Check that your choice fits both its row AND its column.`), { html: true, key: 'mx' + shapes.join() + byRow + fill });
});
const CATS = { fruits: ['mango', 'banana', 'papaya', 'guava', 'pineapple', 'grapes'], vegetables: ['cabbage', 'carrot', 'eggplant', 'okra', 'squash', 'spinach'], mammals: ['dog', 'whale', 'bat', 'carabao', 'tiger', 'monkey'],
  birds: ['eagle', 'maya', 'penguin', 'parrot', 'owl', 'ostrich'], instruments: ['guitar', 'violin', 'piano', 'drum', 'flute', 'trumpet'], planets: ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Neptune'],
  colors: ['red', 'blue', 'green', 'yellow', 'violet', 'orange'], tools: ['hammer', 'saw', 'wrench', 'pliers', 'chisel', 'screwdriver'] };
addGen('odd_one_out',
  () => { const keys = R.sample(Object.keys(CATS), 2); const three = R.sample(CATS[keys[0]], 3), odd = R.pick(CATS[keys[1]]);
    return mc('odd_one_out', 'Which word does <b>NOT</b> belong with the others?', odd, three, steps(`Find what most of the words have in common: ${three.join(', ')} are all ${keys[0]}.`, `<b>${odd}</b> does not fit that group; it belongs to ${keys[1]}.`)); },
  () => { const t = R.int(0, 3); let three, odd, rule;
    if (t === 0) { const pool = [4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144]; three = R.sample(pool, 3); odd = R.pick([12, 18, 27, 32, 45, 50, 72, 80, 99]); rule = 'perfect squares'; }
    else if (t === 1) { const pool = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]; three = R.sample(pool, 3); odd = R.pick([9, 15, 21, 25, 27, 33, 35, 39, 49, 51]); rule = 'prime numbers'; }
    else if (t === 2) { const k = R.pick([3, 7, 8, 9]); three = R.sample([2, 3, 4, 5, 6, 7, 8, 9, 11, 12].map(x => x * k), 3); do odd = R.int(20, 99); while (odd % k === 0); rule = `multiples of ${k}`; }
    else { three = R.sample([8, 27, 64, 125, 216], 3); odd = R.pick([36, 49, 100, 81, 144]); rule = 'perfect cubes'; }
    return mc('odd_one_out', 'Which number is the odd one out?', odd, three, steps(`Find a property that three of the numbers share: ${three.join(', ')} are all ${rule}.`, `<b>${odd}</b> is not one of the ${rule}, so it is the odd one out.`)); },
);
const ANALOG = [
  ['part–whole', [['petal', 'flower'], ['page', 'book'], ['wheel', 'car'], ['key', 'keyboard'], ['finger', 'hand'], ['branch', 'tree']]],
  ['worker–tool', [['carpenter', 'hammer'], ['painter', 'brush'], ['doctor', 'stethoscope'], ['farmer', 'plow'], ['writer', 'pen'], ['chef', 'knife']]],
  ['young–adult', [['puppy', 'dog'], ['kitten', 'cat'], ['calf', 'cow'], ['chick', 'hen'], ['tadpole', 'frog'], ['foal', 'horse']]],
  ['antonyms', [['hot', 'cold'], ['early', 'late'], ['victory', 'defeat'], ['generous', 'stingy'], ['ancient', 'modern'], ['expand', 'shrink']]],
  ['worker–workplace', [['teacher', 'school'], ['nurse', 'hospital'], ['chef', 'kitchen'], ['pilot', 'cockpit'], ['judge', 'court'], ['farmer', 'field']]],
  ['cause–effect', [['fire', 'smoke'], ['rain', 'flood'], ['virus', 'illness'], ['study', 'learning'], ['exercise', 'fitness'], ['drought', 'famine']]],
  ['tool–function', [['knife', 'cut'], ['pen', 'write'], ['broom', 'sweep'], ['needle', 'sew'], ['shovel', 'dig'], ['scissors', 'trim']]],
  ['item–category', [['rose', 'flower'], ['tuna', 'fish'], ['oak', 'tree'], ['diamond', 'gem'], ['cobra', 'snake'], ['sedan', 'car']]],
];
addGen('analogies',
  () => { const [rel, pairs] = R.pick(ANALOG); const [p1, p2] = R.sample(pairs, 2);
    const wrongs = R.sample(ANALOG.filter(a => a[0] !== rel).flatMap(a => a[1].map(x => x[1])), 3);
    return mc('analogies', `<b>${p1[0]} : ${p1[1]} :: ${p2[0]} : ___</b>`, p2[1], wrongs, steps(`First say how the first pair is related, in a sentence: "${p1[0]} → ${p1[1]}" is a ${rel} relationship.`, `Apply the same relationship to ${p2[0]}: <b>${p2[1]}</b>.`)); },
  () => { const t = R.int(0, 2); let a, b, c, d, rule;
    if (t === 0) { a = R.int(2, 6); c = R.int(7, 12); b = a * a; d = c * c; rule = 'square the number'; }
    else if (t === 1) { a = R.int(2, 4); c = R.int(5, 6); b = a ** 3; d = c ** 3; rule = 'cube the number'; }
    else { const k = R.int(3, 9); a = R.int(2, 9); c = R.int(10, 20); b = a * k; d = c * k; rule = `multiply by ${k}`; }
    return mc('analogies', `<b>${a} : ${b} :: ${c} : ___</b>`, d, numWrongs(d, { extra: [c + (b - a), c * c, c * 2] }), steps(`Find the rule that turns ${a} into ${b}: ${rule}.`, `Apply the same rule to ${c}: <b>${d}</b>.`)); },
);
// spatial: mirror image & rotation
const POLYOS = [[[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [2, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [0, 1], [0, 2]], [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [3, 2]]];
const norm = cells => { const mx = Math.min(...cells.map(c => c[0])), my = Math.min(...cells.map(c => c[1])); return cells.map(([x, y]) => [x - mx, y - my]); };
const rot90 = cells => norm(cells.map(([x, y]) => [3 - y, x]));
const mirror = cells => norm(cells.map(([x, y]) => [3 - x, y]));
const flipV = cells => norm(cells.map(([x, y]) => [x, 3 - y]));
const cellKey = c => JSON.stringify([...c].map(p => p.join(',')).sort());
addGen('spatial',
  () => { const p = norm(R.pick(POLYOS)); const ans = mirror(p);
    const cands = [rot90(p), rot90(rot90(p)), flipV(p), rot90(rot90(rot90(p))), p].filter(c => cellKey(c) !== cellKey(ans));
    const uniq = []; const seen = new Set([cellKey(ans)]); for (const c of cands) { const k = cellKey(c); if (!seen.has(k)) { seen.add(k); uniq.push(c); } }
    return mc('spatial', 'Which option is the <b>mirror image</b> (reflected left–right across a vertical mirror) of this figure?' + `<div class="figrow"><div class="figcell">${SVG.wrap(SVG.grid(p))}</div><div class="figcell mirror">│ mirror</div></div>`,
      SVG.wrap(SVG.grid(ans)), uniq.map(c => SVG.wrap(SVG.grid(c))),
      steps(`Picture a mirror standing upright beside the figure. The top stays on top and the bottom stays at the bottom; only left and right swap.`, `Pick one easy-to-spot square (like the end of an arm) and see where it lands on the other side. The choice with every square flipped left-to-right is the answer.`, `Careful: a rotated figure is NOT a mirror image, even if it looks similar.`), { html: true }); },
  () => { const p = norm(R.pick(POLYOS)); const ans = rot90(p);
    const cands = [mirror(p), rot90(rot90(rot90(p))), flipV(p), rot90(rot90(p)), mirror(ans)];
    const uniq = []; const seen = new Set([cellKey(ans)]); for (const c of cands) { const k = cellKey(c); if (!seen.has(k)) { seen.add(k); uniq.push(c); } }
    return mc('spatial', 'Which option shows this figure rotated <b>90° clockwise</b>?' + `<div class="figrow"><div class="figcell">${SVG.wrap(SVG.grid(p))}</div></div>`,
      SVG.wrap(SVG.grid(ans)), uniq.map(c => SVG.wrap(SVG.grid(c))),
      steps(`Pick one easy-to-spot square, like the end of the longest arm, and follow it.`, `Turning 90° clockwise moves what was on top to the right side, what was on the right to the bottom, and what was on the left to the top.`, `Find the choice where every square has moved that way. A mirror image can never be made just by turning, so you can rule those out.`), { html: true }); },
  () => { const labels = R.sample(['A', 'B', 'C', 'D', 'E', 'F', '★', '●'], 6); // net: top, (left, center, right, far), bottom
    const [T, Lf, C, Rt, Fr, B] = labels; const opp = { [T]: B, [B]: T, [Lf]: Rt, [Rt]: Lf, [C]: Fr, [Fr]: C };
    const ask = R.pick(labels), ans = opp[ask];
    const net = `<svg class="fig" viewBox="0 0 200 150" width="200" height="150">${[[50, 0, T], [0, 50, Lf], [50, 50, C], [100, 50, Rt], [150, 50, Fr], [50, 100, B]].map(([x, y, t]) => `<rect x="${x + 1}" y="${y + 1}" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2"/><text x="${x + 25}" y="${y + 33}" text-anchor="middle" font-size="22" fill="currentColor">${t}</text>`).join('')}</svg>`;
    return mc('spatial', `This net is folded into a cube. Which face is <b>opposite</b> the face marked <b>${ask}</b>?<div class="figrow">${net}</div>`, ans, labels.filter(x => x !== ans && x !== ask),
      steps(`Imagine folding the net into a box. In the straight row of four squares, squares that are two apart end up opposite each other (1st with 3rd, 2nd with 4th).`, `The square above the row and the square below the row also end up opposite each other (top and bottom of the box).`, `So the face opposite ${ask} is <b>${ans}</b>.`), { key: 'cube' + labels.join('') + ask }); },
);
const NAMES = ['Ana', 'Ben', 'Cris', 'Dina', 'Ely', 'Fe', 'Gino', 'Hana'];
addGen('logic',
  () => { const ppl = R.sample(NAMES, 4); const attr = R.pick([['taller', 'tallest', 'shortest'], ['older', 'oldest', 'youngest'], ['faster', 'fastest', 'slowest']]);
    // ppl[0] > ppl[1] > ppl[2] > ppl[3]
    const facts = R.shuffle([`${ppl[0]} is ${attr[0]} than ${ppl[1]}.`, `${ppl[2]} is ${attr[0]} than ${ppl[3]}.`, `${ppl[1]} is ${attr[0]} than ${ppl[2]}.`]);
    const askTop = Math.random() < 0.5;
    return mc('logic', `${facts.join(' ')} Who is the <b>${askTop ? attr[1] : attr[2]}</b>?`, askTop ? ppl[0] : ppl[3], askTop ? ppl.slice(1) : ppl.slice(0, 3),
      steps(`Draw a line and place each person on it as you read each statement, with the ${attr[1]} at one end.`, `Putting all the clues together, the order from most to least is: ${ppl.join(' &gt; ')}.`, `So the ${askTop ? attr[1] : attr[2]} is <b>${askTop ? ppl[0] : ppl[3]}</b>.`)); },
  () => { const [A, B, C] = R.pick([['roses', 'flowers', 'plants'], ['dogs', 'mammals', 'animals'], ['squares', 'rectangles', 'quadrilaterals'], ['mangoes', 'fruits', 'foods'], ['doctors', 'professionals', 'workers']]);
    return mc('logic', `All ${A} are ${B}. All ${B} are ${C}. Which conclusion MUST be true?`, `All ${A} are ${C}.`, [`All ${C} are ${A}.`, `Some ${C} are not ${B}.`, `No ${A} are ${C}.`],
      steps(`Draw circles: a circle for ${A} inside a bigger circle for ${B}, which is inside an even bigger circle for ${C}.`, `Anything inside the ${A} circle is automatically inside the ${C} circle, so <b>All ${A} are ${C}</b> must be true.`, `The reverse, “All ${C} are ${A}”, is not guaranteed: there can be ${C} that are not ${A}.`)); },
  () => { const word = R.pick(['CAT', 'DOG', 'SUN', 'BOOK', 'FISH', 'MOON']), k = R.int(1, 3); const enc = w => w.split('').map(ch => L(ch.charCodeAt(0) - 65 + k)).join('');
    const w2 = R.pick(['BAT', 'RED', 'MAP', 'TOP', 'CUP', 'PEN'].filter(x => x.length));
    return mc('logic', `In a code, <b>${word}</b> is written as <b>${enc(word)}</b>. How is <b>${w2}</b> written?`, enc(w2), [w2.split('').map(ch => L(ch.charCodeAt(0) - 65 - k)).join(''), w2.split('').map(ch => L(ch.charCodeAt(0) - 65 + k + 1)).join(''), enc(w2).split('').reverse().join('')],
      steps(`Compare the original word with its code, letter by letter: ${word[0]} became ${enc(word)[0]}, which moves ${k} letter${k > 1 ? 's' : ''} forward in the alphabet. The other letters move the same way.`, `Apply the same shift to every letter of ${w2}: move each one ${k} letter${k > 1 ? 's' : ''} forward.`, `${w2} becomes <b>${enc(w2)}</b>.`)); },
);
