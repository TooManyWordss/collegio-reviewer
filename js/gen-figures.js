// Figure, graph and diagram questions in the style of Philippine entrance-exam reviewers:
// shaded-region geometry with exact answers in π and √, angle diagrams with algebra, coordinate graphs,
// number lines, pattern figures, charts, and science graphs.
// Figures are inline SVG styled by the .qfig rules in style.css, so they follow the light/dark theme.

// ── Drawing kit
const F = {
  _id: 0,
  n: v => Math.round(v * 10) / 10,
  svg(w, h, inner, label = 'Figure', mini = false) {
    return `<svg class="qfig${mini ? ' mini' : ''}" viewBox="0 0 ${F.n(w)} ${F.n(h)}" width="${F.n(w)}" height="${F.n(h)}" role="img" aria-label="${label}">${inner}</svg>`;
  },
  cls: c => c ? ` class="${c}"` : '',
  t: (x, y, s, c = '') => `<text x="${F.n(x)}" y="${F.n(y)}"${F.cls(c)}>${s}</text>`,
  l: (x1, y1, x2, y2, c = '') => `<path d="M${F.n(x1)} ${F.n(y1)}L${F.n(x2)} ${F.n(y2)}"${F.cls(c)}/>`,
  pl: (pts, c = '', close = true) => `<path d="M${pts.map(p => F.n(p[0]) + ' ' + F.n(p[1])).join('L')}${close ? 'Z' : ''}"${F.cls(c)}/>`,
  c: (cx, cy, r, c = '') => `<circle cx="${F.n(cx)}" cy="${F.n(cy)}" r="${F.n(r)}"${F.cls(c)}/>`,
  dot: (x, y, c = 'dt') => F.c(x, y, 3.4, c),
  ah(x, y, a, c = 'dt') { // arrowhead with its tip at (x, y), pointing in direction a (radians)
    const bx = x - 8 * Math.cos(a), by = y - 8 * Math.sin(a), px = -Math.sin(a) * 3.8, py = Math.cos(a) * 3.8;
    return F.pl([[x, y], [bx + px, by + py], [bx - px, by - py]], c);
  },
  angle(V, A, B, r = 16, label = '', lr = 13, c = 'thin') { // arc for angle AVB (the smaller one) with an optional label
    const a1 = Math.atan2(A[1] - V[1], A[0] - V[0]), a2 = Math.atan2(B[1] - V[1], B[0] - V[0]);
    let d = a2 - a1; while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
    const p = a => F.n(V[0] + r * Math.cos(a)) + ' ' + F.n(V[1] + r * Math.sin(a)), m = a1 + d / 2;
    return `<path d="M${p(a1)}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p(a2)}"${F.cls(c)}/>` +
      (label ? F.t(V[0] + (r + lr) * Math.cos(m), V[1] + (r + lr) * Math.sin(m), label, 'm') : '');
  },
  rt(V, A, B, s = 9) { // right-angle box at V
    const u = F.unit(V, A), v = F.unit(V, B);
    return F.pl([[V[0] + s * u[0], V[1] + s * u[1]], [V[0] + s * (u[0] + v[0]), V[1] + s * (u[1] + v[1])], [V[0] + s * v[0], V[1] + s * v[1]]], 'thin', false);
  },
  unit(P, Q) { const dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; },
  mid: (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2],
  side(P, Q, s, off = 12, c = 'm') { // label a segment PQ on the side away from (left-hand normal * off)
    const [mx, my] = F.mid(P, Q), [ux, uy] = F.unit(P, Q);
    return F.t(mx + uy * off, my - ux * off, s, c);
  },
  // Coordinate plane with grid, axes and numbers. Returns pixel mappers plus clip/svg helpers.
  plane({ x0 = -6, x1 = 6, y0 = -6, y1 = 6, u = 18, pad = 16, nums = true, step = 0, mini = false } = {}) {
    const W = (x1 - x0) * u + 2 * pad, H = (y1 - y0) * u + 2 * pad, X = x => pad + (x - x0) * u, Y = y => pad + (y1 - y) * u;
    let g = '';
    for (let x = x0; x <= x1; x++) g += `M${F.n(X(x))} ${F.n(Y(y1))}V${F.n(Y(y0))}`;
    for (let y = y0; y <= y1; y++) g += `M${F.n(X(x0))} ${F.n(Y(y))}H${F.n(X(x1))}`;
    let s = `<path class="g" d="${g}"/>`;
    if (y0 <= 0 && y1 >= 0) s += F.l(X(x0) - 4, Y(0), X(x1) + 6, Y(0), 'ax') + F.ah(X(x1) + 10, Y(0), 0) + (mini ? '' : F.t(X(x1) + 7, Y(0) - 10, 'x', 'it'));
    if (x0 <= 0 && x1 >= 0) s += F.l(X(0), Y(y0) + 4, X(0), Y(y1) - 6, 'ax') + F.ah(X(0), Y(y1) - 10, -Math.PI / 2) + (mini ? '' : F.t(X(0) + 10, Y(y1) - 8, 'y', 'it'));
    if (nums && !mini) {
      const st = step || (x1 - x0 > 10 ? 2 : 1); let t = '';
      for (let x = Math.ceil(x0 / st) * st; x <= x1; x += st) if (x) t += F.t(X(x), Y(0) + 9, neg(x));
      for (let y = Math.ceil(y0 / st) * st; y <= y1; y += st) if (y) t += F.t(X(0) - 4, Y(y), neg(y), 'en');
      s += `<g class="s">${t}</g>`;
    }
    const id = 'qc' + (++F._id) + '_' + Math.floor(Math.random() * 1e6);
    return {
      W, H, X, Y, x0, x1, y0, y1, u,
      clip: inner => `<clipPath id="${id}"><rect x="${F.n(X(x0))}" y="${F.n(Y(y1))}" width="${F.n((x1 - x0) * u)}" height="${F.n((y1 - y0) * u)}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`,
      svg: (inner, label, m = mini) => F.svg(W, H, s + inner, label, m),
    };
  },
  line(P, m, b, c = 'cv') { return P.clip(F.l(P.X(P.x0), P.Y(m * P.x0 + b), P.X(P.x1), P.Y(m * P.x1 + b), c)); },
  curve(P, f, c = 'cv', N = 64) {
    let d = '', pen = false;
    for (let i = 0; i <= N; i++) {
      const x = P.x0 + (P.x1 - P.x0) * i / N, y = f(x);
      if (!isFinite(y) || y > P.y1 + 4 || y < P.y0 - 4) { pen = false; continue; }
      d += (pen ? 'L' : 'M') + F.n(P.X(x)) + ' ' + F.n(P.Y(y)); pen = true;
    }
    return P.clip(`<path class="${c}" d="${d}"/>`);
  },
  // Number line from lo to hi with a solution set {a, ca, b, cb}; a or b = null means it runs to infinity.
  nline(lo, hi, sol, mini = false) {
    const u = mini ? 15 : 24, pad = 16, W = (hi - lo) * u + 2 * pad, H = mini ? 34 : 42, y = 12, X = x => pad + (x - lo) * u;
    let s = F.l(X(lo) - 6, y, X(hi) + 6, y, 'ax') + F.ah(X(hi) + 12, y, 0) + F.ah(X(lo) - 12, y, Math.PI);
    let tk = '', lb = '';
    for (let x = lo; x <= hi; x++) { tk += `M${F.n(X(x))} ${y - 4}V${y + 4}`; lb += F.t(X(x), y + (mini ? 12 : 15), neg(x)); }
    s += `<path class="thin" d="${tk}"/><g class="${mini ? 's' : 'm'}">${lb}</g>`;
    if (sol) {
      const L = sol.a == null ? X(lo) - 6 : X(sol.a), Rr = sol.b == null ? X(hi) + 6 : X(sol.b);
      s += F.l(L, y, Rr, y, 'sol');
      if (sol.a == null) s += F.ah(X(lo) - 12, y, Math.PI, 'dt ac');
      if (sol.b == null) s += F.ah(X(hi) + 12, y, 0, 'dt ac');
      if (sol.a != null) s += F.c(X(sol.a), y, 4.2, sol.ca ? 'dt ac' : 'od ac');
      if (sol.b != null) s += F.c(X(sol.b), y, 4.2, sol.cb ? 'dt ac' : 'od ac');
    }
    return F.svg(W, H, s, 'Number line', mini);
  },
  // Chart axes (first quadrant): returns mappers, gridlines and tick labels
  axes({ xmax, ymax, y0 = 0, xstep = 1, ystep, xl = '', yl = '', w = 300, h = 190, xticks = true, xlabStep = 0 }) {
    const L = 44, Bm = 34, T = 12, Rm = 14, X = x => L + x / xmax * (w - L - Rm), Y = y => T + (ymax - y) / (ymax - y0) * (h - T - Bm);
    let g = '', lab = '';
    for (let y = y0; y <= ymax + 1e-9; y += ystep) { g += `M${L} ${F.n(Y(y))}H${F.n(X(xmax))}`; lab += F.t(L - 5, Y(y), neg(fmt(y)), 'en'); }
    if (xticks) for (let x = 0; x <= xmax + 1e-9; x += xstep) { g += `M${F.n(X(x))} ${F.n(Y(ymax))}V${F.n(Y(y0))}`; if (!xlabStep || Math.round(x / xstep) % xlabStep === 0) lab += F.t(X(x), Y(y0) + 10, fmt(x)); }
    let s = `<path class="g" d="${g}"/>` + F.l(L, Y(y0), X(xmax) + 4, Y(y0), 'ax') + F.l(L, Y(y0), L, T - 4, 'ax') + `<g class="s">${lab}</g>`;
    if (y0 < 0) s += F.l(L, Y(0), X(xmax), Y(0), 'thin');
    if (xl) s += F.t((L + X(xmax)) / 2, h - 6, xl, 's');
    if (yl) s += `<text class="s" transform="translate(11 ${F.n((T + Y(y0)) / 2)}) rotate(-90)">${yl}</text>`;
    return { X, Y, W: w, H: h, s, L, T, B: Y(y0) };
  },
};

// ── Exact-value formatting
function surd(c, n) { // c√n in simplest radical form
  let k = 1, r = n;
  for (let i = 2; i * i <= r; i++) while (r % (i * i) === 0) { r /= i * i; k *= i; }
  k *= c;
  return r === 1 ? String(k) : (k === 1 ? '' : k) + '√' + r;
}
function piF(n, d = 1) { const g = gcd(n, d); n /= g; d /= g; return (n === 1 ? '' : n) + 'π' + (d === 1 ? '' : '/' + d); }
const VULG = { '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾' };
function coefX(n, d) {
  const s = frac(n, d), ng = s[0] === '-', a = ng ? s.slice(1) : s;
  return (ng ? '−' : '') + (a === '1' ? '' : VULG[a] || (a.includes('/') ? `(${a})` : a)) + 'x';
}
function lineEq(n, d, b) { return 'y = ' + (n === 0 ? neg(b) : coefX(n, d) + (b ? (b < 0 ? ' − ' : ' + ') + Math.abs(b) : '')); }
const lin = (a, b, v = 'x') => (a === 1 ? '' : a === -1 ? '−' : neg(a)) + v + (b ? (b < 0 ? ' − ' : ' + ') + Math.abs(b) : '');
const pt = (x, y) => `(${neg(x)}, ${neg(y)})`;
const deg = s => `(${s})°`;
const FIG = (topic, q, ans, wrongs, explain, lvl, extra = {}) => mc(topic, q, ans, wrongs, explain, Object.assign({ lvl }, extra));

// ═════════ CIRCLES & SHADED REGIONS
addGen('circles',
  // discs punched from a square sheet
  () => {
    const n = R.pick([2, 3]), r = R.int(1, n === 2 ? 5 : 3), s = 2 * n * r, S = s * s, P = n * n * r * r;
    const z = 150 / n; let d = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d += F.c(14 + z * (i + .5), 10 + z * (j + .5), z / 2, 'od');
    const fig = F.svg(182, 184, F.pl([[14, 10], [164, 10], [164, 160], [14, 160]], 'sh') + d + F.l(14, 172, 164, 172, 'thin') + F.t(89, 178, `${s} cm`, 'm bg'), 'Square sheet with circles cut out');
    return FIG('circles', `${n * n} identical circular discs are punched out of a square metal sheet ${s} cm on a side. The discs touch one another and the edges, as shown. What is the area of the leftover (shaded) metal?${fig}`,
      `${S} − ${piF(P)} cm²`, [`${piF(P)} cm²`, `${S} − ${piF(4 * P)} cm²`, `${S} − ${piF(2 * P)} cm²`, `${S} − ${piF(n * r * r)} cm²`],
      steps(`Each row holds ${n} discs across ${s} cm, so each diameter is ${s} ÷ ${n} = ${2 * r} cm and r = ${r} cm`,
        `Area of the discs = ${n * n} × π(${r})² = ${piF(P)} cm²`, `Leftover = square − discs = <b>${S} − ${piF(P)} cm²</b> (≈ ${(S - P * Math.PI).toFixed(2)} cm²)`) +
      `<p class="trap">Shortcut: discs packed this way always cover π/4 of the square, so the waste is s² − (π/4)s² for any number of discs.</p>`, 2);
  },
  // ring (annulus)
  () => {
    const Rr = R.int(4, 11), r = R.int(2, Rr - 1), cx = 85, cy = 85, RP = 72, rp = Math.max(22, RP * r / Rr);
    const ring = `<path class="sh" fill-rule="evenodd" d="M${cx - RP} ${cy}a${RP} ${RP} 0 1 0 ${2 * RP} 0a${RP} ${RP} 0 1 0 ${-2 * RP} 0ZM${F.n(cx - rp)} ${cy}a${F.n(rp)} ${F.n(rp)} 0 1 0 ${F.n(2 * rp)} 0a${F.n(rp)} ${F.n(rp)} 0 1 0 ${F.n(-2 * rp)} 0Z"/>`;
    const fig = F.svg(170, 170, ring + F.c(cx, cy, RP) + F.c(cx, cy, rp) + F.dot(cx, cy) + F.l(cx, cy, cx + RP, cy, 'thin') + F.t(cx + RP / 2 + 8, cy - 9, `${Rr} m`, 'm bg') +
      F.l(cx, cy, cx - rp * .7071, cy + rp * .7071, 'thin') + F.t(cx - rp * .7071 - 14, cy + rp * .7071 + 8, `${r} m`, 'm bg') + F.t(cx + 4, cy - 9, 'O', 'm'), 'Two concentric circles');
    return FIG('circles', `A circular fountain of radius ${r} m is surrounded by a walkway, as shown. The outer edge of the walkway is a circle of radius ${Rr} m with the same center O. What is the area of the walkway (shaded)?${fig}`,
      `${piF(Rr * Rr - r * r)} m²`, [`${piF((Rr - r) ** 2)} m²`, `${piF(Rr * Rr + r * r)} m²`, `${piF(2 * (Rr - r))} m²`, `${piF(Rr * Rr)} m²`],
      steps(`Ring = big circle − small circle = πR² − πr²`, `= π(${Rr})² − π(${r})² = ${Rr * Rr}π − ${r * r}π`, `= <b>${piF(Rr * Rr - r * r)} m²</b>`) +
      `<p class="trap">Trap: π(R − r)² = ${piF((Rr - r) ** 2)} is not the same as π(R² − r²).</p>`, 1);
  },
  // lens between two quarter circles
  () => {
    const s = R.pick([2, 4, 6, 8, 10, 12]), A = [20, 150], B = [150, 150], C = [150, 20], D = [20, 20], L = 130;
    const lens = `<path class="sh" d="M20 20A${L} ${L} 0 0 1 150 150A${L} ${L} 0 0 1 20 20Z"/>`;
    const fig = F.svg(176, 178, lens + F.pl([A, B, C, D]) + `<path class="thin" d="M20 20A${L} ${L} 0 0 1 150 150M150 150A${L} ${L} 0 0 1 20 20"/>` +
      F.t(10, 160, 'A', 'm') + F.t(160, 160, 'B', 'm') + F.t(160, 12, 'C', 'm') + F.t(10, 12, 'D', 'm') + F.t(85, 168, `${s} cm`, 'm'), 'Square with two quarter circles');
    return FIG('circles', `ABCD is a square with side ${s} cm. Two quarter circles are drawn inside it, one centered at A and one centered at C, each with radius ${s} cm. Find the area of the shaded region where they overlap.${fig}`,
      `${piF(s * s, 2)} − ${s * s} cm²`, [`${piF(s * s, 4)} − ${s * s / 2} cm²`, `${s * s} − ${piF(s * s, 4)} cm²`, `${piF(s * s, 2)} cm²`, `${piF(s * s)} − ${s * s} cm²`],
      steps(`Draw diagonal BD: it splits the shaded leaf into two equal segments`, `One segment = quarter circle − right triangle = ${piF(s * s, 4)} − ½(${s})(${s}) = ${piF(s * s, 4)} − ${s * s / 2}`,
        `Leaf = 2 × segment = <b>${piF(s * s, 2)} − ${s * s} cm²</b> (≈ ${(s * s * Math.PI / 2 - s * s).toFixed(2)} cm²)`), 3);
  },
  // window: rectangle with a semicircle on top
  () => {
    const w = R.pick([2, 4, 6, 8, 10]), h = R.int(3, 12), askP = Math.random() < 0.5, x0 = 40, wp = 100, hp = 70 + h * 3, top = 14 + wp / 2;
    const fig = F.svg(180, top + hp + 24, `<path class="sh" d="M${x0} ${top}A${wp / 2} ${wp / 2} 0 0 1 ${x0 + wp} ${top}V${top + hp}H${x0}Z"/>` + F.l(x0, top, x0 + wp, top, 'thin dash') +
      F.t(x0 + wp / 2, top + hp + 13, `${w} m`, 'm') + F.t(x0 + wp + 16, top + hp / 2, `${h} m`, 'm'), 'Window shaped like a rectangle with a semicircle on top');
    const area = `${w * h} + ${piF(w * w, 8)} m²`, per = `${w + 2 * h} + ${piF(w, 2)} m`;
    if (!askP) return FIG('circles', `A window is shaped like a rectangle ${w} m wide and ${h} m tall, topped by a semicircle, as shown. What is the total area of the window?${fig}`,
      area, [`${w * h} + ${piF(w * w, 4)} m²`, `${w * h} + ${piF(w * w, 2)} m²`, `${w * h} + ${piF(w, 2)} m²`, `${2 * w * h} + ${piF(w * w, 8)} m²`],
      steps(`Rectangle: ${w} × ${h} = ${w * h} m²`, `The semicircle's diameter is ${w} m, so r = ${w / 2} m`, `Semicircle = ½πr² = ½π(${w / 2})² = ${piF(w * w, 8)} m²`, `Total = <b>${area}</b>`), 2);
    return FIG('circles', `A window is shaped like a rectangle ${w} m wide and ${h} m tall, topped by a semicircle, as shown. How much metal trim is needed to go around the outside edge of the window?${fig}`,
      per, [`${2 * w + 2 * h} + ${piF(w, 2)} m`, `${w + 2 * h} + ${piF(w)} m`, `${2 * h} + ${piF(w, 2)} m`, `${w + 2 * h} + ${piF(w, 4)} m`],
      steps(`The outside edge is: bottom (${w}) + two sides (${h} + ${h}) + the curved arc`, `The top side of the rectangle is inside the window, so it is NOT counted`, `Arc = ½ × πd = ½π(${w}) = ${piF(w, 2)} m`, `Trim = ${w} + ${2 * h} + ${piF(w, 2)} = <b>${per}</b>`), 3);
  },
  // inscribed vs central angle
  () => {
    const th = R.int(22, 70), O = [90, 88], r = 66, at = a => [O[0] + r * Math.cos(a * Math.PI / 180), O[1] + r * Math.sin(a * Math.PI / 180)];
    const A = at(90 + th), B = at(90 - th), C = at(R.pick([-120, -95, -70])), giveCentral = Math.random() < 0.5;
    const fig = F.svg(180, 176, F.c(O[0], O[1], r) + F.pl([A, O, B], '', false) + F.pl([A, C, B], '', false) + F.dot(O[0], O[1]) +
      F.angle(O, A, B, 16, giveCentral ? `${2 * th}°` : 'y', 11) + F.angle(C, A, B, 20, giveCentral ? 'x' : `${th}°`, 11) +
      F.t(A[0] - 9, A[1] + 7, 'A', 'm') + F.t(B[0] + 9, B[1] + 7, 'B', 'm') + F.t(C[0], C[1] - 10, 'C', 'm') + F.t(O[0] + 12, O[1] - 4, 'O', 'm'), 'Circle with central and inscribed angles');
    if (giveCentral) return FIG('circles', `In circle O, m∠AOB = ${2 * th}°. Find x = m∠ACB.${fig}`, `${th}°`, [`${2 * th}°`, `${4 * th}°`, `${180 - 2 * th}°`, `${90 - th}°`],
      steps(`∠AOB is a central angle; ∠ACB is an inscribed angle on the same arc AB`, `Inscribed angle = ½ × central angle`, `x = ½(${2 * th}°) = <b>${th}°</b>`), 2);
    return FIG('circles', `In circle O, the inscribed angle ∠ACB measures ${th}°. Find y = m∠AOB.${fig}`, `${2 * th}°`, [`${th}°`, `${180 - th}°`, `${180 - 2 * th}°`, `${4 * th}°`],
      steps(`∠ACB and ∠AOB intercept the same arc AB`, `Central angle = 2 × inscribed angle`, `y = 2(${th}°) = <b>${2 * th}°</b>`), 2);
  },
  // square inscribed in a circle / circle inscribed in a square
  () => {
    const r = R.int(2, 9), cx = 85, cy = 85, RP = 68;
    if (Math.random() < 0.5) {
      const sq = [[cx, cy - RP], [cx + RP, cy], [cx, cy + RP], [cx - RP, cy]];
      const fig = F.svg(170, 170, F.c(cx, cy, RP, 'sh') + F.pl(sq, 'od') + F.dot(cx, cy) + F.l(cx, cy, cx + RP, cy, 'thin') + F.t(cx + RP / 2, cy - 9, `${r}`, 'm'), 'Square inscribed in a circle');
      return FIG('circles', `A square is inscribed in a circle of radius ${r} cm. Find the area of the shaded region inside the circle but outside the square.${fig}`,
        `${piF(r * r)} − ${2 * r * r} cm²`, [`${piF(r * r)} − ${r * r} cm²`, `${piF(r * r)} − ${4 * r * r} cm²`, `${4 * r * r} − ${piF(r * r)} cm²`, `${piF(2 * r * r)} − ${2 * r * r} cm²`],
        steps(`Circle: π(${r})² = ${piF(r * r)}`, `The square's diagonals are diameters: d = ${2 * r}. Square area = d²/2 = ${4 * r * r}/2 = ${2 * r * r}`, `Shaded = <b>${piF(r * r)} − ${2 * r * r} cm²</b>`) +
        `<p class="trap">The square's side is not ${2 * r}; its diagonal is. Side = ${surd(r, 2)}.</p>`, 2);
    }
    const fig = F.svg(170, 170, F.pl([[cx - RP, cy - RP], [cx + RP, cy - RP], [cx + RP, cy + RP], [cx - RP, cy + RP]], 'sh') + F.c(cx, cy, RP, 'od') + F.t(cx, cy + RP + 10, `${2 * r} cm`, 's'), 'Circle inscribed in a square');
    return FIG('circles', `A circle is inscribed in a square with side ${2 * r} cm. What is the total area of the four shaded corners?${fig}`,
      `${4 * r * r} − ${piF(r * r)} cm²`, [`${4 * r * r} − ${piF(4 * r * r)} cm²`, `${2 * r * r} − ${piF(r * r)} cm²`, `${piF(r * r)} − ${2 * r * r} cm²`, `${4 * r * r} − ${piF(2 * r)} cm²`],
      steps(`Square: (${2 * r})² = ${4 * r * r}`, `The circle's diameter equals the side, so r = ${r}: area = ${piF(r * r)}`, `Corners = <b>${4 * r * r} − ${piF(r * r)} cm²</b>`), 2);
  },
);

// ═════════ POLYGONS: shaded part of a square
addGen('polygons', () => {
  const A = [24, 18], B = [164, 18], C = [164, 158], D = [24, 158], M = F.mid;
  const cfgs = [
    { name: 'E is the midpoint of BC and F is the midpoint of CD. Triangle AEF is shaded.', sh: () => [A, M(B, C), M(C, D)], pts: { E: M(B, C), F: M(C, D) }, f: [3, 8],
      why: ['Cut off the three unshaded right triangles', 'ABE = ½ · s · ½s = ¼s²; ADF = ¼s²; ECF = ½ · ½s · ½s = ⅛s²', 'Shaded = s² − ¼s² − ¼s² − ⅛s² = ⅜s²'] },
    { name: 'E is the midpoint of BC. Triangle ABE is shaded.', sh: () => [A, B, M(B, C)], pts: { E: M(B, C) }, f: [1, 4],
      why: ['Triangle ABE is right-angled at B', 'Area = ½ · AB · BE = ½ · s · ½s = ¼s²'] },
    { name: 'E is a point on BC. Triangle AED is shaded.', sh: () => [A, [164, 70], D], pts: { E: [164, 70] }, f: [1, 2],
      why: ['Base AD = s; the height from E to AD is the full side s, wherever E is on BC', 'Area = ½ · s · s = ½s²'] },
    { name: 'E, F, G and H are the midpoints of the sides. Quadrilateral EFGH is shaded.', sh: () => [M(A, B), M(B, C), M(C, D), M(D, A)], pts: { E: M(A, B), F: M(B, C), G: M(C, D), H: M(D, A) }, f: [1, 2],
      why: ['Each corner triangle is ½ · ½s · ½s = ⅛s²', 'Four corners = ½s², so the inner square = s² − ½s² = ½s²'] },
    { name: 'E is the midpoint of AB and F is the midpoint of BC. Triangle EBF is shaded.', sh: () => [M(A, B), B, M(B, C)], pts: { E: M(A, B), F: M(B, C) }, f: [1, 8],
      why: ['EB = BF = ½s and the angle at B is 90°', 'Area = ½ · ½s · ½s = ⅛s²'] },
    { name: 'The diagonals AC and BD meet at O, and E is the midpoint of CD. Triangle OEC is shaded.', sh: () => [M(A, C), M(C, D), C], pts: { O: M(A, C), E: M(C, D) }, f: [1, 8],
      why: ['The diagonals cut the square into 4 equal triangles, each ¼s²', 'OE is a median of triangle OCD, so it halves that triangle: ½ · ¼s² = ⅛s²'], diag: true },
  ];
  const k = R.pick(cfgs), sh = k.sh(), pct = Math.random() < 0.4;
  let d = F.pl(sh, 'sh') + F.pl([A, B, C, D]);
  if (k.diag) d += F.l(...A, ...C, 'thin') + F.l(...B, ...D, 'thin');
  for (const [nm, P] of Object.entries(k.pts)) d += F.dot(P[0], P[1]) + F.t(P[0] + (P[0] >= 164 ? 10 : P[0] <= 24 ? -10 : nm === 'O' ? -12 : 0), P[1] + (P[1] <= 18 ? -9 : P[1] >= 158 ? 10 : 0), nm, 'm');
  d += F.t(14, 10, 'A', 'm') + F.t(174, 10, 'B', 'm') + F.t(174, 168, 'C', 'm') + F.t(14, 168, 'D', 'm');
  const fig = F.svg(188, 178, d, 'Square ABCD with a shaded region');
  const pool = [[1, 8], [1, 4], [3, 8], [1, 2], [1, 3], [5, 8], [3, 4], [2, 3]].filter(([a, b]) => a * k.f[1] !== b * k.f[0]);
  const show = ([a, b]) => pct ? fmt(a / b * 100) + '%' : frac(a, b);
  return FIG('polygons', `ABCD is a square. ${k.name} What ${pct ? 'percent' : 'fraction'} of the area of the square is shaded?${fig}`,
    show(k.f), R.shuffle(pool).map(show), steps('Let the side be s, so the square has area s²', ...k.why, `Answer: <b>${show(k.f)}</b>`), 2);
});

// ═════════ TRIANGLES
addGen('triangles',
  // hypotenuse in simplest radical form
  () => {
    let a, b; do { a = R.int(2, 12); b = R.int(2, 12); } while (a === b || Number.isInteger(Math.sqrt(a * a + b * b)) || surd(1, a * a + b * b).startsWith('√'));
    const C = [30, 140], Bp = [30 + 50 + b * 9, 140], Ap = [30, 140 - 30 - a * 7];
    const fig = F.svg(Bp[0] + 30, 160, F.pl([C, Bp, Ap]) + F.rt(C, Bp, Ap) + F.t(18, (Ap[1] + 140) / 2, a, 'm') + F.t((30 + Bp[0]) / 2, 152, b, 'm') + F.side(Ap, Bp, 'x', 12, 'm it'), 'Right triangle');
    const h = a * a + b * b;
    return FIG('triangles', `Find x in simplest radical form.${fig}`, surd(1, h), [String(a + b), surd(1, Math.abs(b * b - a * a)), surd(1, 2 * h), surd(2, h), String(h)],
      steps('x² = a² + b² (Pythagorean theorem)', `x² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${h}`, `x = √${h} = <b>${surd(1, h)}</b>`) +
      `<p class="trap">Simplify by pulling out the largest perfect-square factor of ${h}.</p>`, 2);
  },
  // exterior angle with algebra
  () => {
    const x = R.int(8, 24), a1 = R.pick([1, 2, 3]), a2 = R.pick([1, 2]), A0 = R.int(30, 70), B0 = R.int(30, 75), E = A0 + B0;
    let a3 = a1 + a2 + R.pick([1, 2, -1]); if (a3 === a1 + a2 || a3 < 1) a3 = a1 + a2 + 1;
    const b1 = A0 - a1 * x, b2 = B0 - a2 * x, b3 = E - a3 * x;
    const A = [20, 140], B = [96, 30], C = [150, 140], Dp = [214, 140];
    const fig = F.svg(226, 158, F.pl([A, B, C]) + F.l(...C, ...Dp) + F.angle(A, C, B, 18, '') + F.angle(B, A, C, 16, '') + F.angle(C, Dp, B, 16, '') +
      F.t(60, 124, deg(lin(a1, b1)), 's') + F.t(93, 76, deg(lin(a2, b2)), 's') + F.t(190, 112, deg(lin(a3, b3)), 's') +
      F.t(12, 148, 'A', 'm') + F.t(96, 20, 'B', 'm') + F.t(150, 152, 'C', 'm') + F.t(216, 152, 'D', 'm'), 'Triangle with an exterior angle');
    return FIG('triangles', `In the figure, A, C and D are collinear. Find the measure of the exterior angle ∠BCD.${fig}`, E + '°',
      [x + '°', (180 - E) + '°', A0 + '°', (E + a3) + '°'],
      steps('An exterior angle equals the sum of the two remote interior angles', `${lin(a3, b3)} = (${lin(a1, b1)}) + (${lin(a2, b2)})`,
        `${lin(a3, b3)} = ${lin(a1 + a2, b1 + b2)} → x = ${x}`, `m∠BCD = ${a3}(${x}) ${b3 < 0 ? '−' : '+'} ${Math.abs(b3)} = <b>${E}°</b>`) +
      `<p class="trap">Don't stop at x = ${x}; the question asks for the angle.</p>`, 3);
  },
);

// ═════════ ANGLES
addGen('angles',
  // parallel lines and a transversal with algebra
  () => {
    const kind = R.pick(['alt', 'corr', 'same']), x = R.int(6, 22);
    let a1 = R.int(2, 5), a2 = R.int(1, 4); if (a1 === a2) a2 = a1 - 1 || a1 + 1;
    const V = R.int(48, 132), V2 = kind === 'same' ? 180 - V : V, b1 = V - a1 * x, b2 = V2 - a2 * x;
    const P = [104, 48], Q = [146, 128], t = F.unit(P, Q), Lf = [-1, 0], Rt = [1, 0], up = [-t[0], -t[1]];
    const sect = { UL: [Lf, up], UR: [up, Rt], LR: [Rt, t], LL: [t, Lf] };
    const pos = { alt: R.pick([['LL', 'UR'], ['LR', 'UL']]), corr: R.pick([['UL', 'UL'], ['UR', 'UR'], ['LL', 'LL'], ['LR', 'LR']]), same: R.pick([['LL', 'UL'], ['LR', 'UR']]) }[kind];
    const lab = (I, s, txt) => { const [u, v] = sect[s], bx = u[0] + v[0], by = u[1] + v[1], L = Math.hypot(bx, by); return F.t(I[0] + bx / L * 20, I[1] + by / L * 20, txt, 's ' + (s[1] === 'L' ? 'en' : 'st')); };
    const fig = F.svg(250, 172, F.l(10, 48, 240, 48) + F.l(10, 128, 240, 128) + F.l(P[0] - t[0] * 40, P[1] - t[1] * 40, Q[0] + t[0] * 40, Q[1] + t[1] * 40) +
      F.ah(228, 48, 0, 'dt') + F.ah(228, 128, 0, 'dt') + F.t(240, 38, 'ℓ₁', 'm') + F.t(240, 118, 'ℓ₂', 'm') + F.t(Q[0] + t[0] * 40 + 8, Q[1] + t[1] * 40, 't', 'm it') +
      lab(P, pos[0], deg(lin(a1, b1))) + lab(Q, pos[1], deg(lin(a2, b2))), 'Two parallel lines cut by a transversal');
    const askAngle = Math.random() < 0.5, name = { alt: 'alternate interior angles, so they are equal', corr: 'corresponding angles, so they are equal', same: 'same-side interior angles, so they add up to 180°' }[kind];
    const eq = kind === 'same' ? `(${lin(a1, b1)}) + (${lin(a2, b2)}) = 180` : `${lin(a1, b1)} = ${lin(a2, b2)}`;
    const ans = askAngle ? V + '°' : String(x);
    return FIG('angles', `In the figure, ℓ₁ ∥ ℓ₂. ${askAngle ? `Find the measure of the angle marked ${deg(lin(a1, b1))}.` : 'Find the value of x.'}${fig}`, ans,
      askAngle ? [(180 - V) + '°', x + '°', (V + a1) + '°', (V - a1) + '°'] : [String(x + 1), String(x - 1), String(x + 2), String(V)],
      steps(`The two marked angles are ${name}`, eq, `Solve: x = ${x}`, askAngle ? `Angle = ${a1}(${x}) ${b1 < 0 ? '−' : '+'} ${Math.abs(b1)} = <b>${V}°</b>` : `<b>x = ${x}</b>`), 3);
  },
  // supplement/complement word problem
  () => {
    let A, p, q, c;
    do { A = R.int(10, 80); p = R.pick([1, 2]); q = R.int(p + 1, 5); c = p * (180 - A) - q * (90 - A); } while (c === 0);
    const lead = p === 1 ? 'The supplement of an angle' : 'Twice the supplement of an angle';
    const rel = c > 0 ? `${c}° more than` : `${-c}° less than`;
    return FIG('angles', `${lead} is ${rel} ${['', '', 'twice', 'three times', 'four times', 'five times'][q]} its complement. Find the measure of the angle.`,
      A + '°', [(90 - A) + '°', (180 - A) + '°', (A + 10) + '°', Math.abs(A - 10) + '°'],
      steps('Let the angle be x. Supplement = 180 − x; complement = 90 − x', `${p === 1 ? '' : '2'}(180 − x) = ${q}(90 − x) ${c > 0 ? '+' : '−'} ${Math.abs(c)}`,
        `${180 * p} − ${p === 1 ? '' : p}x = ${90 * q + c} − ${q}x`, `${q - p === 1 ? '' : q - p}x = ${90 * q + c - 180 * p}`, `x = <b>${A}°</b>`, `Check: supplement ${180 - A}°, complement ${90 - A}°`), 3);
  },
);

// ═════════ SURFACE AREA & VOLUME
addGen('volume',
  // longest rod in a box
  () => {
    const cube = Math.random() < 0.3;
    let l, w, h; if (cube) { l = w = h = R.int(2, 12); } else { l = R.int(3, 12); w = R.int(2, 9); h = R.int(2, 9); }
    const Lp = 60 + l * 7, Hp = 40 + h * 6, Dp = 24 + w * 4, dx = Dp * .8, dy = -Dp * .55, x0 = 30, yb = 18 - dy + Hp;
    const FBL = [x0, yb], FBR = [x0 + Lp, yb], FTR = [x0 + Lp, yb - Hp], FTL = [x0, yb - Hp], o = P => [P[0] + dx, P[1] + dy];
    const fig = F.svg(x0 + Lp + dx + 34, yb + 24, F.pl([FBL, FBR, FTR, FTL]) + F.pl([FTL, o(FTL), o(FTR), FTR], '', false) + F.pl([FBR, o(FBR), o(FTR)], '', false) +
      F.pl([FBL, o(FBL), o(FTL)], 'thin dash', false) + F.l(...o(FBL), ...o(FBR), 'thin dash') + F.l(...FBL, ...o(FTR), 'cv') + F.dot(...FBL, 'dt ac') + F.dot(...o(FTR), 'dt ac') +
      F.t(x0 + Lp / 2, yb + 13, l + ' cm', 'm') + F.t(x0 - 16, yb - Hp / 2, h + ' cm', 'm') + F.t(x0 + Lp + dx / 2 + 18, yb + dy / 2 + 4, w + ' cm', 'm'), 'Rectangular box with a space diagonal');
    const s2 = l * l + w * w + h * h, ans = cube ? surd(l, 3) + ' cm' : surd(1, s2) + ' cm';
    return FIG('volume', `${cube ? `A cubic box has edges of ${l} cm` : `A box measures ${l} cm by ${w} cm by ${h} cm`}. What is the length of the longest straight stick that fits inside it, from one corner to the opposite corner (the thick segment)?${fig}`,
      ans, [surd(1, l * l + w * w) + ' cm', (l + w + h) + ' cm', surd(1, s2 + l * w) + ' cm', surd(2, l * l + w * w) + ' cm', surd(l, 2) + ' cm'],
      steps(`Floor diagonal: √(${l}² + ${w}²) = √${l * l + w * w}`, `Space diagonal: d² = (floor diagonal)² + ${h}² = ${l * l + w * w} + ${h * h} = ${s2}`, `d = √${s2} = <b>${ans}</b>`) +
      `<p class="trap">The space diagonal is √(l² + w² + h²)${cube ? ', which is s√3 for a cube' : ''}; the face diagonal is shorter.</p>`, 2);
  },
  // cone inside a cylinder
  () => {
    const r = R.int(2, 6), h = 3 * R.int(1, 4), rx = 46 + r * 4, ry = rx * .28, cx = 90, yT = 18 + ry, yB = yT + 80 + h * 4;
    const ell = (y, c = '') => `<ellipse cx="${cx}" cy="${F.n(y)}" rx="${F.n(rx)}" ry="${F.n(ry)}"${F.cls(c)}/>`;
    const fig = F.svg(184, yB + ry + 16, `<path class="sh" d="M${F.n(cx - rx)} ${F.n(yT)}V${F.n(yB)}A${F.n(rx)} ${F.n(ry)} 0 0 0 ${F.n(cx + rx)} ${F.n(yB)}V${F.n(yT)}Z"/>` + ell(yT, 'sh') +
      `<path class="od" d="M${cx} ${F.n(yT)}L${F.n(cx + rx)} ${F.n(yB)}A${F.n(rx)} ${F.n(ry)} 0 0 1 ${F.n(cx - rx)} ${F.n(yB)}Z"/>` +
      `<path class="thin dash" d="M${F.n(cx - rx)} ${F.n(yB)}A${F.n(rx)} ${F.n(ry)} 0 0 1 ${F.n(cx + rx)} ${F.n(yB)}"/>` + F.l(cx - rx, yT, cx - rx, yB) + F.l(cx + rx, yT, cx + rx, yB) + ell(yT) +
      F.l(cx, yB, cx + rx, yB, 'thin dash') + F.t(cx + rx / 2, yB - 8, r, 'm') + F.t(cx + rx + 12, (yT + yB) / 2, h, 'm') + F.dot(cx, yB), 'Cone inside a cylinder');
    const V = r * r * h;
    return FIG('volume', `A cone fits exactly inside a cylinder: same circular base (radius ${r} cm) and same height (${h} cm). Find the volume of the space inside the cylinder but outside the cone (shaded).${fig}`,
      `${piF(2 * V, 3)} cm³`, [`${piF(V, 3)} cm³`, `${piF(V)} cm³`, `${piF(2 * V)} cm³`, `${piF(4 * V, 3)} cm³`],
      steps(`Cylinder: πr²h = π(${r})²(${h}) = ${piF(V)}`, `Cone: ⅓πr²h = ${piF(V, 3)}`, `Space = ${piF(V)} − ${piF(V, 3)} = <b>${piF(2 * V, 3)} cm³</b>`) +
      '<p class="trap">The leftover space is always ⅔ of the cylinder.</p>', 3);
  },
);

// ═════════ SIMILARITY
addGen('similarity',
  // shadows
  () => {
    const h1 = R.pick([1.2, 1.5, 1.6, 1.8, 2]), s1 = R.pick([1, 2, 3]), k = R.int(3, 8), s2 = s1 * k, h2 = Math.round(h1 * k * 100) / 100;
    const g = 150, T = [40, g - 100], tb = [40, g], ts = [40 + 120, g], pP = [196, g - 26], pb = [196, g], ps = [196 + 32, g];
    const fig = F.svg(248, 172, F.l(8, g, 240, g, 'thin') + F.pl([T, tb, ts], 'sh') + F.l(...T, ...tb, 'b') + F.rt(tb, T, ts, 7) + F.pl([pP, pb, ps], 'sh') + F.l(...pP, ...pb, 'b') + F.rt(pb, pP, ps, 6) +
      F.t(28, g - 50, 'h', 'm it') + F.t(100, g + 12, `${s2} m`, 'm') + F.t(186, g - 13, `${h1}`, 's') + F.t(212, g + 12, `${s1} m`, 's'), 'A tree and a pole with their shadows');
    return FIG('similarity', `At the same time of day, a ${h1} m pole casts a ${s1} m shadow while a tree casts a ${s2} m shadow. How tall is the tree?${fig}`,
      fmt(h2) + ' m', [fmt(h1 + s2 - s1) + ' m', fmt(Math.round(s2 / h1 * 100) / 100) + ' m', fmt(h2 + h1) + ' m', fmt(Math.round(h1 * s2 * 10) / 10 / 2) + ' m'],
      steps('The sun\'s rays make similar right triangles, so height : shadow is the same for both', `h / ${s2} = ${h1} / ${s1}`, `h = ${h1} × ${k} = <b>${fmt(h2)} m</b>`), 1);
  },
  // DE ∥ BC
  () => {
    const a = R.int(2, 6), b = R.int(1, 8), j = R.int(1, 4), d = a * j, BC = j * (a + b);
    const A = [100, 14], B = [20, 150], C = [200, 150], t = a / (a + b), D = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], E = [A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t];
    const fig = F.svg(220, 170, F.pl([A, B, C]) + F.l(...D, ...E) + F.t(100, 6, 'A', 'm') + F.t(10, 156, 'B', 'm') + F.t(210, 156, 'C', 'm') + F.t(D[0] - 10, D[1], 'D', 'm') + F.t(E[0] + 10, E[1], 'E', 'm') +
      F.side(A, D, a, -10, 's') + F.side(D, B, b, -10, 's') + F.t((D[0] + E[0]) / 2, D[1] - 8, d, 's') + F.t(110, 162, 'x', 'm it'), 'Triangle ABC with DE parallel to BC');
    return FIG('similarity', `In △ABC, DE ∥ BC. If AD = ${a}, DB = ${b} and DE = ${d}, find x = BC.${fig}`, fmt(BC), [fmt(d * b / a), fmt(d + b), fmt(BC + j), fmt(d * (a + b) / b)],
      steps('DE ∥ BC, so △ADE ~ △ABC (AA similarity)', `AD/AB = DE/BC, where AB = ${a} + ${b} = ${a + b}`, `${a}/${a + b} = ${d}/x → x = ${d} × ${a + b} ÷ ${a} = <b>${fmt(BC)}</b>`) +
      `<p class="trap">Use the whole side AB = ${a + b}, not DB = ${b}.</p>`, 2);
  },
);

// ═════════ TRIG RATIOS
addGen('trig_ratios',
  // SOH-CAH-TOA from a labeled triangle
  () => {
    const [p, q, h] = R.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = R.pick([1, 1, 2]), sw = Math.random() < 0.5;
    const opp = (sw ? q : p) * k, adj = (sw ? p : q) * k, hyp = h * k;
    const C = [26, 140], Bp = [196, 140], Ap = [26, 140 - 170 * opp / adj > 20 ? 140 - 170 * opp / adj : 24];
    const fig = F.svg(224, 160, F.pl([C, Bp, Ap]) + F.rt(C, Bp, Ap) + F.angle(Bp, C, Ap, 26, 'θ', 10) + F.t(14, (Ap[1] + 140) / 2, opp, 'm') + F.t(111, 152, adj, 'm') + F.side(Ap, Bp, hyp, 12, 'm'), 'Right triangle with angle θ');
    const fn = R.pick(['sin', 'cos', 'tan']), val = { sin: frac(opp, hyp), cos: frac(adj, hyp), tan: frac(opp, adj) };
    return FIG('trig_ratios', `Using the right triangle shown, find <b>${fn} θ</b>.${fig}`, val[fn],
      [...Object.values(val).filter(v => v !== val[fn]), frac(hyp, opp), frac(adj, opp), frac(hyp, adj)],
      steps('SOH-CAH-TOA: sin = opposite/hypotenuse, cos = adjacent/hypotenuse, tan = opposite/adjacent', `Opposite θ = ${opp}, adjacent = ${adj}, hypotenuse = ${hyp}`, `${fn} θ = <b>${val[fn]}</b>`), 1);
  },
  // special right triangles
  () => {
    const t = R.pick(['30a', '30b', '30c', '45a', '45b']), k = R.int(2, 9), C = [26, 140];
    let fig, q, ans, ex;
    if (t[0] === '3') {
      const Bp = [196, 140], Ap = [26, 140 - 170 / Math.sqrt(3)];
      const base = F.pl([C, Bp, Ap]) + F.rt(C, Bp, Ap) + F.angle(Bp, C, Ap, 30, '30°', 12) + F.angle(Ap, Bp, C, 16, '60°', 12);
      if (t === '30a') { fig = base + F.side(Ap, Bp, 2 * k, 12, 'm') + F.t(111, 152, 'x', 'm it'); q = `the hypotenuse is ${2 * k}`; ans = surd(k, 3); ex = [`Short leg (opposite 30°) = ½ × hypotenuse = ${k}`, `Long leg = short leg × √3 = <b>${ans}</b>`]; }
      else if (t === '30b') { fig = base + F.t(14, (Ap[1] + 140) / 2, k, 'm') + F.t(111, 152, 'x', 'm it'); q = `the side opposite 30° is ${k}`; ans = surd(k, 3); ex = ['In a 30°-60°-90° triangle, sides are in the ratio 1 : √3 : 2', `Long leg = ${k} × √3 = <b>${ans}</b>`]; }
      else { const m = 3 * k; fig = base + F.t(111, 152, m, 'm') + F.t(14, (Ap[1] + 140) / 2, 'x', 'm it'); q = `the side opposite 60° is ${m}`; ans = surd(k, 3); ex = [`Short leg = long leg ÷ √3 = ${m}/√3`, `Rationalize: ${m}√3/3 = <b>${ans}</b>`]; }
    } else {
      const Bp = [156, 140], Ap = [26, 10], base = F.pl([C, Bp, Ap]) + F.rt(C, Bp, Ap) + F.angle(Bp, C, Ap, 24, '45°', 12);
      if (t === '45a') { fig = base + F.t(14, 75, k, 'm') + F.t(91, 152, k, 'm') + F.side(Ap, Bp, 'x', 12, 'm it'); q = `both legs are ${k}`; ans = surd(k, 2); ex = ['In a 45°-45°-90° triangle, sides are in the ratio 1 : 1 : √2', `Hypotenuse = ${k}√2 = <b>${ans}</b>`]; }
      else { fig = base + F.side(Ap, Bp, 2 * k, 12, 'm') + F.t(14, 75, 'x', 'm it'); q = `the hypotenuse is ${2 * k}`; ans = surd(k, 2); ex = [`Leg = hypotenuse ÷ √2 = ${2 * k}/√2`, `Rationalize: ${2 * k}√2/2 = <b>${ans}</b>`]; }
    }
    const c = parseInt(ans) || 1, rad = ans.slice(-1);
    return FIG('trig_ratios', `In the right triangle shown, ${q}. Find x.${F.svg(224, 160, fig, 'Special right triangle')}`, ans,
      [surd(c, rad === '3' ? 2 : 3), String(2 * c), surd(2 * c, +rad), surd(c, 5), String(c)], steps(...ex), 2);
  },
);

// ═════════ RADIANS & UNIT CIRCLE
addGen('radians', () => {
  const [k, dn] = R.pick([[1, 6], [1, 4], [1, 3], [2, 3], [3, 4], [5, 6], [7, 6], [5, 4], [4, 3], [5, 3], [7, 4], [11, 6]]);
  const dg = 180 * k / dn, ref = [30, 45, 60].find(r => [r, 180 - r, 180 + r, 360 - r].includes(dg));
  const V = { 30: ['√3/2', '1/2'], 45: ['√2/2', '√2/2'], 60: ['1/2', '√3/2'] }[ref], sx = Math.cos(dg * Math.PI / 180) < 0 ? '−' : '', sy = Math.sin(dg * Math.PI / 180) < 0 ? '−' : '';
  const O = [100, 96], r = 72, a = -dg * Math.PI / 180, P = [O[0] + r * Math.cos(a), O[1] + r * Math.sin(a)], lbl = `${k === 1 ? '' : k}π/${dn}`;
  const arc = `<path class="thin ac" d="M${O[0] + 22} ${O[1]}A22 22 0 ${dg > 180 ? 1 : 0} 0 ${F.n(O[0] + 22 * Math.cos(a))} ${F.n(O[1] + 22 * Math.sin(a))}"/>`;
  const ma = a / 2, fig = F.svg(200, 192, F.l(16, O[1], 190, O[1], 'ax') + F.ah(194, O[1], 0) + F.l(O[0], 182, O[0], 14, 'ax') + F.ah(O[0], 10, -Math.PI / 2) + F.c(O[0], O[1], r) +
    F.l(...O, ...P, 'cv') + arc + F.dot(...P, 'dt ac') + F.t(P[0] + (P[0] > O[0] ? 10 : -10), P[1] + (P[1] > O[1] ? 10 : -10), 'P', 'm') +
    F.t(O[0] + 38 * Math.cos(ma) + (dg > 180 ? 0 : 4), O[1] + 38 * Math.sin(ma) + (dg > 300 ? 10 : 0), lbl, 's') + F.t(O[0] + r + 8, O[1] + 10, '1', 's') + F.t(O[0] - 8, O[1] + 10, 'O', 's'), 'Unit circle');
  const ans = `(${sx}${V[0]}, ${sy}${V[1]})`, flip = s => s ? '' : '−';
  return FIG('radians', `Point P is on the unit circle at an angle of θ = ${lbl} from the positive x-axis. What are the coordinates of P?${fig}`, ans,
    [`(${sx}${V[1]}, ${sy}${V[0]})`, `(${flip(sx)}${V[0]}, ${sy}${V[1]})`, `(${sx}${V[0]}, ${flip(sy)}${V[1]})`, `(${flip(sx)}${V[0]}, ${flip(sy)}${V[1]})`, `(${sx}${V[1]}, ${flip(sy)}${V[0]})`],
    steps(`Convert: ${lbl} = ${lbl.replace('π', ' × 180°')} = ${dg}°`, `Reference angle = ${ref}° in Quadrant ${dg < 90 ? 'I' : dg < 180 ? 'II' : dg < 270 ? 'III' : 'IV'}`,
      `On the unit circle P = (cos θ, sin θ); cos ${ref}° = ${V[0]}, sin ${ref}° = ${V[1]}`, `Apply the quadrant signs: <b>${ans}</b>`) +
    '<p class="trap">x goes with cosine, y goes with sine. Swapping them is the most common mistake.</p>', 2);
});

// ═════════ SLOPE: equation of a graphed line
addGen('slope', () => {
  const [n, d] = R.pick([[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2], [2, 3], [-2, 3], [3, 2], [-3, 2]]), b = R.int(-3, 3);
  let x2 = d, y2 = b + n; if (Math.abs(y2) > 5) { x2 = -d; y2 = b - n; }
  const P = F.plane({ u: 16 }), fig = P.svg(F.line(P, n / d, b) + F.dot(P.X(0), P.Y(b), 'dt ac') + F.dot(P.X(x2), P.Y(y2), 'dt ac'), 'Line on a coordinate plane');
  const ans = lineEq(n, d, b);
  return FIG('slope', `Which equation describes the line in the graph?${fig}`, ans,
    [lineEq(d * Math.sign(n), Math.abs(n), b), lineEq(-n, d, b), lineEq(n, d, -b), lineEq(-n, d, -b), lineEq(n, d, b + 1), lineEq(n, d, b - 1)],
    steps(`Read two lattice points on the line: ${pt(0, b)} and ${pt(x2, y2)}`, `Slope m = rise/run = (${neg(y2)} − ${neg(b)}) / (${neg(x2)} − 0) = ${neg(frac(n, d))}`,
      `The line crosses the y-axis at ${neg(b)}, so b = ${neg(b)}`, `y = mx + b → <b>${ans}</b>`), 2);
});

// ═════════ QUADRATICS: reading a parabola
const sqTerm = h => h === 0 ? 'x²' : `(x ${h > 0 ? '−' : '+'} ${Math.abs(h)})²`;
const vtx = (a, h, k) => `y = ${a < 0 ? '−' : ''}${sqTerm(h)}${k ? (k < 0 ? ' − ' : ' + ') + Math.abs(k) : ''}`;
addGen('quadratics',
  () => {
    const a = R.pick([1, -1]), h = R.int(-3, 3), k = a > 0 ? R.int(-5, 1) : R.int(-1, 5);
    const P = F.plane({ u: 16 }), fig = P.svg(F.curve(P, x => a * (x - h) ** 2 + k) + F.dot(P.X(h), P.Y(k), 'dt ac'), 'Parabola');
    const ans = vtx(a, h, k);
    return FIG('quadratics', `The graph of a parabola is shown. Which equation matches it?${fig}`, ans,
      [vtx(a, -h, k), vtx(a, h, -k), vtx(-a, h, k), vtx(a, -h, -k), vtx(-a, -h, k), vtx(a, h + 1, k), vtx(a, h, k - 1), vtx(-a, h - 1, k)],
      steps(`The parabola opens ${a > 0 ? 'upward, so the leading coefficient is positive' : 'downward, so the leading coefficient is negative'}`, `The vertex is ${pt(h, k)}`,
        'Vertex form: y = a(x − h)² + k', `<b>${ans}</b>`) + `<p class="trap">The sign inside the bracket is opposite to the vertex's x-coordinate: (x ${h > 0 ? '−' : '+'} ${Math.abs(h) || 0}) puts the vertex at x = ${neg(h)}.</p>`, 2);
  },
  () => {
    const a = R.pick([1, -1]), r1 = R.int(-5, 2), r2 = r1 + R.pick([2, 3, 4]);
    const P = F.plane({ u: 16 }), fig = P.svg(F.curve(P, x => a * (x - r1) * (x - r2)) + F.dot(P.X(r1), P.Y(0), 'dt ac') + F.dot(P.X(r2), P.Y(0), 'dt ac'), 'Parabola crossing the x-axis');
    const s = (p, q) => `x = ${neg(p)} or x = ${neg(q)}`, ans = s(r1, r2), yI = a * r1 * r2;
    const askEq = Math.random() < 0.5, fct = v => v === 0 ? 'x' : `(x ${v > 0 ? '−' : '+'} ${Math.abs(v)})`;
    if (askEq) {
      const pr = (p, q) => p === 0 ? 'x' + fct(q) : q === 0 ? 'x' + fct(p) : fct(p) + fct(q), sg = a < 0 ? '−' : '', eq = `y = ${sg}${pr(r1, r2)}`;
      return FIG('quadratics', `The parabola shown has leading coefficient ${a}. Which equation describes it?${fig}`, eq,
        [`y = ${sg}${pr(-r1, -r2)}`, `y = ${a > 0 ? '−' : ''}${pr(r1, r2)}`, `y = ${sg}${pr(-r1, r2)}`, `y = ${sg}${pr(r1, -r2)}`, `y = ${sg}${pr(r1 + 1, r2 + 1)}`],
        steps(`The graph crosses the x-axis at x = ${neg(r1)} and x = ${neg(r2)}`, `Each x-intercept r gives a factor (x − r)`, `<b>${eq}</b>`), 2);
    }
    return FIG('quadratics', `The graph of y = f(x) is shown. What are the solutions of f(x) = 0?${fig}`, ans,
      [s(-r2, -r1), `x = ${neg(yI)}`, s(r1 + 1, r2 + 1), s(r1 - 1, r2 - 1), s(0, yI)],
      steps('The solutions of f(x) = 0 are the x-intercepts (where the graph meets the x-axis)', `Read them from the graph: <b>${ans}</b>`), 1);
  },
);

// ═════════ INEQUALITIES on a number line
const ineqStr = s => s.a != null && s.b != null ? `${neg(s.a)} ${s.ca ? '≤' : '<'} x ${s.cb ? '≤' : '<'} ${neg(s.b)}` : s.a != null ? `x ${s.ca ? '≥' : '>'} ${neg(s.a)}` : `x ${s.cb ? '≤' : '<'} ${neg(s.b)}`;
addGen('inequalities',
  () => {
    let sol, wr;
    if (Math.random() < 0.5) {
      const k = R.int(-4, 4), c = R.pick([true, false]); sol = Math.random() < 0.5 ? { a: k, ca: c, b: null } : { a: null, b: k, cb: c };
      const tog = s => s.a != null ? { ...s, ca: !s.ca } : { ...s, cb: !s.cb }, dir = s => s.a != null ? { a: null, b: s.a, cb: s.ca } : { a: s.b, ca: s.cb, b: null };
      wr = [tog(sol), dir(sol), dir(tog(sol))];
    } else {
      const a = R.int(-5, 1), b = a + R.int(2, 5); sol = { a, b, ca: R.pick([true, false]), cb: R.pick([true, false]) };
      wr = [{ ...sol, ca: !sol.ca }, { ...sol, cb: !sol.cb }, { ...sol, ca: !sol.ca, cb: !sol.cb }];
      wr.push({ str: `x ${sol.ca ? '<' : '≤'} ${neg(a)} or x ${sol.cb ? '>' : '≥'} ${neg(b)}` });
    }
    const ans = ineqStr(sol);
    return FIG('inequalities', `Which inequality is shown on the number line?${F.nline(-6, 6, sol)}`, ans, wr.map(w => w.str || ineqStr(w)),
      steps('A filled (closed) dot means the endpoint is included: use ≤ or ≥', 'An open (hollow) dot means it is not included: use < or >',
        sol.a != null && sol.b != null ? 'Shading between two points means x is between them' : `The shading points ${sol.a != null ? 'right (greater values)' : 'left (smaller values)'}`, `Answer: <b>${esc(ans)}</b>`), 1);
  },
  () => {
    const c = R.pick([-4, -3, -2, 2, 3, 4]), k = R.nz(-4, 4), b = R.int(-9, 9), op = R.pick(['<', '≤', '>', '≥']), v = c * k + b;
    const flip = c < 0, closed = op === '≤' || op === '≥', gt = (op === '>' || op === '≥') !== flip;
    const S = (g, cl, kk) => g ? { a: kk, ca: cl, b: null } : { a: null, b: kk, cb: cl }, sol = S(gt, closed, k);
    const opH = { '<': '&lt;', '>': '&gt;', '≤': '≤', '≥': '≥' }, newOp = gt ? (closed ? '≥' : '>') : (closed ? '≤' : '<');
    const mini = s => F.nline(-6, 6, s, true);
    return FIG('inequalities', `Which graph shows the solution of <b>${lin(c, b)} ${opH[op]} ${neg(v)}</b>?`, mini(sol),
      [mini(S(gt, !closed, k)), mini(S(!gt, closed, k)), mini(S(gt, closed, -k)), mini(S(!gt, !closed, k))],
      steps(`${b < 0 ? 'Add' : 'Subtract'} ${Math.abs(b)} on both sides: ${neg(c)}x ${opH[op]} ${neg(v - b)}`,
        `Divide by ${neg(c)}${flip ? ' — a negative number, so <b>reverse</b> the inequality sign' : ''}: x ${opH[newOp]} ${neg(k)}`,
        `${closed ? 'Closed' : 'Open'} dot at ${neg(k)}, shaded to the ${gt ? 'right' : 'left'}:`) + F.nline(-6, 6, sol), 3, { html: true });
  },
);

// ═════════ FUNCTIONS: graphs
addGen('functions',
  // which graph is y = mx + b
  () => {
    const [n, d] = R.pick([[1, 1], [2, 1], [-1, 1], [-2, 1], [1, 2], [-1, 2]]), b = R.nz(-3, 3);
    const g = (nn, bb) => { const P = F.plane({ x0: -4, x1: 4, y0: -4, y1: 4, u: 12, pad: 12, mini: true }); return P.svg(F.line(P, nn / d, bb), 'Line graph'); };
    return FIG('functions', `Which graph shows <b>${lineEq(n, d, b)}</b>? (Each grid square is 1 unit.)`, g(n, b), [g(-n, b), g(n, -b), g(-n, -b)],
      steps(`y-intercept: the line must cross the y-axis at ${neg(b)} (${b > 0 ? 'above' : 'below'} the origin)`,
        `Slope ${neg(frac(n, d))}: the line ${n > 0 ? 'rises' : 'falls'} from left to right, ${Math.abs(n)} unit${Math.abs(n) > 1 ? 's' : ''} for every ${d} unit${d > 1 ? 's' : ''} across`,
        'Only one graph has both features'), 2, { html: true });
  },
  // reading values from a graph
  () => {
    const ys = []; let y = R.int(-2, 2);
    for (let x = -4; x <= 4; x++) { ys.push(y); y = Math.max(-4, Math.min(4, y + R.pick([-2, -1, -1, 0, 1, 1, 2]))); }
    const f = x => ys[x + 4], P = F.plane({ x0: -5, x1: 5, y0: -5, y1: 5, u: 16 });
    const fig = P.svg(`<path class="cv" d="M${ys.map((v, i) => F.n(P.X(i - 4)) + ' ' + F.n(P.Y(v))).join('L')}"/>` + F.dot(P.X(-4), P.Y(f(-4)), 'dt ac') + F.dot(P.X(4), P.Y(f(4)), 'dt ac'), 'Graph of y = f(x)');
    if (Math.random() < 0.5) {
      const [p, q] = R.sample([-4, -3, -2, -1, 0, 1, 2, 3, 4], 2), v = f(p) + f(q);
      return FIG('functions', `The graph of y = f(x) is shown for −4 ≤ x ≤ 4. Find <b>f(${neg(p)}) + f(${neg(q)})</b>.${fig}`, neg(v), numWrongs(v, { extra: [p + q, f(-p) + f(-q), f(p) - f(q)] }).map(neg),
        steps(`Go to x = ${neg(p)} and read the height of the graph: f(${neg(p)}) = ${neg(f(p))}`, `At x = ${neg(q)}: f(${neg(q)}) = ${neg(f(q))}`, `Sum = <b>${neg(v)}</b>`), 2);
    }
    const c = R.int(-4, 4), v = f(f(c));
    return FIG('functions', `The graph of y = f(x) is shown for −4 ≤ x ≤ 4. Find <b>f(f(${neg(c)}))</b>.${fig}`, neg(v), numWrongs(v, { extra: [f(c), c, f(-c)] }).map(neg),
      steps(`Inside first: f(${neg(c)}) = ${neg(f(c))}`, `Then f(${neg(f(c))}) = <b>${neg(v)}</b>`) + `<p class="trap">Don't stop at f(${neg(c)}) = ${neg(f(c))}; apply f a second time.</p>`, 3);
  },
);

// ═════════ LINEAR EQUATIONS: two scales on one line
addGen('linear_eq', () => {
  const a0 = R.int(-3, 1), b0 = R.int(-12, 12), s = R.pick([-3, -2, -1, 2, 3]), N = a0 + R.int(40, 140), ans = b0 + s * (N - a0);
  let tk = '', top = '', bot = '';
  for (let i = 0; i < 5; i++) { const x = 70 + i * 34; tk += `M${x} 40V56`; top += F.t(x, 30, neg(a0 + i)); bot += F.t(x, 68, neg(b0 + s * i)); }
  const fig = F.svg(330, 84, F.l(60, 48, 318, 48, 'ax') + F.ah(324, 48, 0) + `<path class="thin" d="${tk}M290 40V56"/>` + `<g class="m">${top}${bot}</g>` +
    F.t(250, 48, '· · ·', 'm bg') + F.t(290, 30, `${N}`, 'm b') + F.t(290, 68, '?', 'm b') + F.t(30, 30, 'Scale A', 's') + F.t(30, 68, 'Scale B', 's'), 'A line with two scales');
  return FIG('linear_eq', `The same evenly-spaced tick marks on a line are labeled with two different scales, A and B. A point has coordinate ${N} on scale A. What is its coordinate on scale B?${fig}`,
    neg(ans), [neg(b0 - s * (N - a0)), neg(ans + s), neg(b0 + s * N), neg(ans - s)],
    steps(`Each step of +1 on scale A is a step of ${s > 0 ? '+' : ''}${neg(s)} on scale B`, `So B = ${neg(b0)} + (${neg(s)})(A − ${a0 < 0 ? '(' + neg(a0) + ')' : a0})`,
      `A = ${N} is ${N - a0} steps from ${neg(a0)}`, `B = ${neg(b0)} + (${neg(s)})(${N - a0}) = <b>${neg(ans)}</b>`), 3);
});

// ═════════ EXPONENTIAL GRAPHS
addGen('exp_log', () => {
  const a = R.pick([1, 2]), b = R.pick([2, 3]), decay = Math.random() < 0.5;
  const f = x => a * (decay ? b ** -x : b ** x), P = F.plane({ x0: -4, x1: 4, y0: -1, y1: 9, u: 15 });
  const p2 = decay ? [-1, a * b] : [1, a * b], fig = P.svg(F.curve(P, f) + F.dot(P.X(0), P.Y(a), 'dt ac') + F.dot(P.X(p2[0]), P.Y(p2[1]), 'dt ac') +
    F.t(P.X(0) + 18, P.Y(a) + 2, pt(0, a), 's bg') + F.t(P.X(p2[0]) + (decay ? -22 : 22), P.Y(p2[1]), pt(...p2), 's bg'), 'Exponential curve');
  const base = decay ? `(1/${b})` : String(b), A = a === 1 ? '' : a + ' · ', ans = `y = ${A}${base}ˣ`;
  return FIG('exp_log', `The graph of an exponential function y = a · bˣ passes through the marked points. Which is its equation?${fig}`, ans,
    [`y = ${A}${decay ? b : `(1/${b})`}ˣ`, `y = ${a * b} · ${base}ˣ`, `y = ${A}${decay ? `(1/${b + 1})` : b + 1}ˣ`, `y = ${b}x + ${a}`],
    steps(`At x = 0, y = a · b⁰ = a, so a = ${a}`, decay ? `At x = −1, y = ${a}b⁻¹ = ${a * b} → 1/b = ${b} → b = 1/${b}` : `At x = 1, y = ${a}b = ${a * b} → b = ${b}`,
      `The curve ${decay ? 'falls (decay, 0 < b < 1)' : 'rises (growth, b > 1)'} from left to right`, `<b>${ans}</b>`), 2);
});

// ═════════ SEQUENCES: picture patterns
addGen('sequences', () => {
  const type = R.pick(['sq', 'tri', 'dots']), N = R.int(9, 24);
  const T = {
    sq: { f: n => 3 * n + 1, rule: '3n + 1', what: 'matchsticks', w: [n => 4 * n, n => 3 * n, n => 3 * n + 3, n => 4 * n - 1], expl: ['The first square uses 4 sticks', 'Each new square shares a side, so it adds 3 sticks', 'Sticks = 4 + 3(n − 1) = 3n + 1'] },
    tri: { f: n => 2 * n + 1, rule: '2n + 1', what: 'matchsticks', w: [n => 3 * n, n => 2 * n, n => 2 * n + 2, n => 3 * n - 1], expl: ['The first triangle uses 3 sticks', 'Each new triangle shares a side, so it adds 2 sticks', 'Sticks = 3 + 2(n − 1) = 2n + 1'] },
    dots: { f: n => n * (n + 1) / 2, rule: 'n(n + 1)/2', what: 'dots', w: [n => n * n, n => n * (n - 1) / 2, n => n * (n + 1), n => 2 * n + 1], expl: ['Figure n has rows of 1, 2, 3, …, n dots', 'That sum is the triangular number n(n + 1)/2'] },
  }[type];
  let d = '', x = 10;
  for (let n = 1; n <= 3; n++) {
    let w = 0;
    if (type === 'sq') { for (let i = 0; i < n; i++) d += `<rect class="b" x="${x + i * 22}" y="40" width="22" height="22"/>`; w = n * 22; }
    else if (type === 'tri') { // n triangles in a row, alternately pointing up and down
      const zz = []; for (let i = 0; i <= n + 1; i++) zz.push([x + i * 13, i % 2 ? 40 : 62]);
      const lastEven = (n + 1) % 2 ? n : n + 1, lastOdd = (n + 1) % 2 ? n + 1 : n;
      d += F.pl(zz, 'b', false) + F.l(x, 62, x + lastEven * 13, 62, 'b') + (lastOdd > 1 ? F.l(x + 13, 40, x + lastOdd * 13, 40, 'b') : ''); w = 13 * (n + 1); }
    else { for (let r = 0; r < n; r++) for (let c = 0; c <= r; c++) d += F.c(x + (n - 1 - r) * 6 + c * 12 + 6, 30 + r * 11, 3.6, 'dt'); w = n * 12; }
    d += F.t(x + w / 2, 84, `Figure ${n}`, 's'); x += Math.max(w, 44) + 30;
  }
  const fig = F.svg(x, 92, d, 'Pattern of figures'), ans = T.f(N);
  return FIG('sequences', `The figures below continue in the same pattern. How many ${T.what} are in Figure ${N}?${fig}`, String(ans), T.w.map(g => String(g(N))),
    steps(`Count: Figure 1 → ${T.f(1)}, Figure 2 → ${T.f(2)}, Figure 3 → ${T.f(3)}`, ...T.expl, `Figure ${N}: ${T.rule.replace(/n/g, N)} = <b>${ans}</b>`), 2);
});

// ═════════ TRANSFORMATIONS on a grid
addGen('transformations', () => {
  let A, B, C;
  do { A = [R.int(1, 5) * R.sign(), R.int(1, 5) * R.sign()]; B = [A[0] + R.pick([2, 3]) * (A[0] > 0 ? -1 : 1), A[1]]; C = [A[0], A[1] + R.pick([2, 3]) * (A[1] > 0 ? -1 : 1)]; }
  while (Math.abs(A[0]) === Math.abs(A[1]));
  const T = [
    ['a reflection across the x-axis', ([x, y]) => [x, -y], '(x, y) → (x, −y)'], ['a reflection across the y-axis', ([x, y]) => [-x, y], '(x, y) → (−x, y)'],
    ['a reflection across the line y = x', ([x, y]) => [y, x], '(x, y) → (y, x)'], ['a rotation of 90° counterclockwise about the origin', ([x, y]) => [-y, x], '(x, y) → (−y, x)'],
    ['a rotation of 180° about the origin', ([x, y]) => [-x, -y], '(x, y) → (−x, −y)'], ['a rotation of 90° clockwise about the origin', ([x, y]) => [y, -x], '(x, y) → (y, −x)'],
  ];
  const [name, fn, rule] = R.pick(T), img = fn(A), P = F.plane({ u: 15 }), G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const lbl = (s, V) => { const [ux, uy] = F.unit(G, V); return F.dot(P.X(V[0]), P.Y(V[1])) + F.t(P.X(V[0]) + ux * 11, P.Y(V[1]) - uy * 11, s, 'm b halo'); };
  const fig = P.svg((name.includes('y = x') ? P.clip(F.l(P.X(-6), P.Y(-6), P.X(6), P.Y(6), 'thin dash ac')) : '') +
    F.pl([A, B, C].map(([x, y]) => [P.X(x), P.Y(y)]), 'sh ac') + lbl('A', A) + lbl('B', B) + lbl('C', C), 'Triangle ABC on a coordinate plane');
  const ans = pt(...img);
  return FIG('transformations', `Triangle ABC is mapped to triangle A′B′C′ by ${name}. What are the coordinates of A′?${fig}`, ans,
    T.map(t => pt(...t[1](A))).concat([pt(...A), pt(-img[0], img[1])]),
    steps(`Read A from the grid: A = ${pt(...A)}`, `Rule for ${name.slice(2)}: ${rule}`, `A′ = <b>${ans}</b>`), 2);
});

// ═════════ STATISTICS & PROBABILITY: charts and spinners
addGen('stats_prob',
  // bar graph
  () => {
    const ctx = R.pick([
      { t: 'Books borrowed from the school library', cats: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], u: 'books' },
      { t: 'Kilograms of mangoes sold at a fruit stand', cats: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], u: 'kg' },
      { t: 'Grade 10 students who joined each club', cats: ['Art', 'Math', 'Music', 'Science', 'Sports'], u: 'students' },
    ]);
    const st = R.pick([5, 10]); let v; do { v = ctx.cats.map(() => st * R.int(1, 8)); } while (new Set(v).size < 4);
    const ch = F.axes({ xmax: 5, ymax: st * 9, ystep: st, w: 300, h: 196, xticks: false, yl: ctx.u });
    let bars = '';
    v.forEach((val, i) => { const x = ch.L + 10 + i * 48; bars += `<rect class="bar" x="${x}" y="${F.n(ch.Y(val))}" width="30" height="${F.n(ch.B - ch.Y(val))}"/>` + F.t(x + 15, ch.B + 11, ctx.cats[i], 's'); });
    const fig = F.svg(ch.W, ch.H, ch.s + bars + F.t(ch.W / 2 + 18, 6, ctx.t, 's b'), 'Bar graph');
    const ask = R.pick(['mean', 'range', 'more']), sum = v.reduce((a, b) => a + b, 0);
    if (ask === 'mean') return FIG('stats_prob', `Use the bar graph. What is the mean (average) number of ${ctx.u} per ${ctx.cats[0] === 'Mon' ? 'day' : 'club'}?${fig}`, fmt(sum / 5),
      [fmt(sum), fmt(sum / 4), fmt([...v].sort((a, b) => a - b)[2]), fmt((Math.max(...v) + Math.min(...v)) / 2)].filter(x => x !== fmt(sum / 5)),
      steps(`Read the bars: ${v.join(', ')}`, `Sum = ${sum}`, `Mean = ${sum} ÷ 5 = <b>${fmt(sum / 5)}</b>`), 1);
    if (ask === 'range') return FIG('stats_prob', `Use the bar graph. What is the range of the data?${fig}`, String(Math.max(...v) - Math.min(...v)),
      [String(Math.max(...v)), String(Math.max(...v) + Math.min(...v)), String(Math.max(...v) - Math.min(...v) + st)],
      steps('Range = highest value − lowest value', `${Math.max(...v)} − ${Math.min(...v)} = <b>${Math.max(...v) - Math.min(...v)}</b>`), 1);
    let i, j; do { [i, j] = R.sample([0, 1, 2, 3, 4], 2); } while (v[i] <= v[j]);
    const pc = (v[i] - v[j]) / v[j] * 100;
    if (Number.isInteger(pc) && Math.random() < 0.6) return FIG('stats_prob', `Use the bar graph. The value for ${ctx.cats[i]} is what percent greater than the value for ${ctx.cats[j]}?${fig}`, pc + '%',
      [fmt((v[i] - v[j]) / v[i] * 100) + '%', (v[i] - v[j]) + '%', fmt(v[i] / v[j] * 100) + '%', (pc + 10) + '%'],
      steps(`${ctx.cats[i]} = ${v[i]}, ${ctx.cats[j]} = ${v[j]}`, `Difference = ${v[i] - v[j]}`, `Percent greater = difference ÷ the value being compared to = ${v[i] - v[j]} ÷ ${v[j]} = <b>${pc}%</b>`), 2);
    return FIG('stats_prob', `Use the bar graph. How many more ${ctx.u} were recorded for ${ctx.cats[i]} than for ${ctx.cats[j]}?${fig}`, String(v[i] - v[j]),
      numWrongs(v[i] - v[j], { extra: [v[i] + v[j], v[i] - v[j] + st, v[i] - v[j] - st], positive: true }),
      steps(`${ctx.cats[i]}: ${v[i]}`, `${ctx.cats[j]}: ${v[j]}`, `${v[i]} − ${v[j]} = <b>${v[i] - v[j]}</b>`), 1);
  },
  // pie chart
  () => {
    const ps = R.shuffle(R.pick([[40, 25, 20, 15], [35, 30, 20, 15], [30, 25, 25, 20], [45, 25, 20, 10], [50, 20, 15, 15], [35, 25, 25, 15]]));
    const cats = R.pick([['Math', 'Science', 'English', 'Filipino'], ['Walk', 'Jeepney', 'Tricycle', 'Car'], ['Rice', 'Noodles', 'Bread', 'Others']]);
    const N = R.pick([200, 240, 360, 400, 480, 600, 800]), hide = R.int(0, 3), cx = 92, cy = 92, r = 80;
    let a = -Math.PI / 2, d = '';
    ps.forEach((p, i) => {
      const b = a + p / 100 * 2 * Math.PI, m = (a + b) / 2;
      d += `<path class="pie o${i}" d="M${cx} ${cy}L${F.n(cx + r * Math.cos(a))} ${F.n(cy + r * Math.sin(a))}A${r} ${r} 0 ${p > 50 ? 1 : 0} 1 ${F.n(cx + r * Math.cos(b))} ${F.n(cy + r * Math.sin(b))}Z"/>` +
        F.t(cx + r * .6 * Math.cos(m), cy + r * .6 * Math.sin(m) - 6, cats[i], 's b halo') + F.t(cx + r * .6 * Math.cos(m), cy + r * .6 * Math.sin(m) + 7, i === hide ? '?' : p + '%', 's halo');
      a = b;
    });
    const fig = F.svg(184, 184, d, 'Pie chart'), p = ps[hide], cnt = N * p / 100, ask = R.pick(['count', 'angle']);
    const intro = `The pie chart shows how ${N} students answered a survey. The percent for ${cats[hide]} is not shown.`;
    const s1 = `${cats[hide]} = 100% − (${ps.filter((_, i) => i !== hide).join('% + ')}%) = ${p}%`;
    if (ask === 'count') return FIG('stats_prob', `${intro} How many students chose ${cats[hide]}?${fig}`, String(cnt),
      [String(N * (100 - p) / 100), String(cnt + N / 20), String(cnt - N / 20 > 0 ? cnt - N / 20 : cnt + N / 10), String(p)],
      steps('All the sectors add up to 100%', s1, `${p}% of ${N} = ${p / 100} × ${N} = <b>${cnt}</b>`), 2);
    return FIG('stats_prob', `${intro} What is the central angle of the ${cats[hide]} sector?${fig}`, (3.6 * p) + '°',
      [p + '°', (180 * p / 100) + '°', (3.6 * (100 - p)) + '°', (3.6 * p + 18) + '°'], steps(s1, 'A full circle is 360°', `${p}% of 360° = <b>${fmt(3.6 * p)}°</b>`), 2);
  },
  // line graph
  () => {
    const inc = R.shuffle([1, 2, 3, 4, 6]).slice(0, 5), h0 = R.int(2, 6), hs = [h0]; inc.forEach(d => hs.push(hs[hs.length - 1] + d));
    const ch = F.axes({ xmax: 5, ymax: Math.ceil((hs[5] + 1) / 4) * 4, ystep: 2, xstep: 1, w: 290, h: 190, xl: 'Week', yl: 'Height (cm)' });
    const fig = F.svg(ch.W, ch.H, ch.s + `<path class="cv" d="M${hs.map((h, i) => F.n(ch.X(i)) + ' ' + F.n(ch.Y(h))).join('L')}"/>` + hs.map((h, i) => F.dot(ch.X(i), ch.Y(h), 'dt ac')).join(''), 'Line graph of plant height');
    const big = inc.indexOf(Math.max(...inc)), lbl = i => `Week ${i} to Week ${i + 1}`;
    if (Math.random() < 0.5) return FIG('stats_prob', `The line graph shows the height of a seedling over 5 weeks. Between which two weeks did it grow the most?${fig}`, lbl(big),
      [0, 1, 2, 3, 4].filter(i => i !== big).map(lbl), steps('The steepest segment shows the biggest increase', `Week-to-week growth: ${inc.join(', ')} cm`, `Largest: ${inc[big]} cm → <b>${lbl(big)}</b>`), 2);
    const tot = hs[5] - hs[0];
    return FIG('stats_prob', `The line graph shows the height of a seedling over 5 weeks. What was its average growth per week from Week 0 to Week 5?${fig}`, fmt(tot / 5) + ' cm',
      [fmt(hs[5] / 5) + ' cm', fmt(tot) + ' cm', fmt(tot / 6) + ' cm', fmt(tot / 4) + ' cm'],
      steps(`Week 0: ${hs[0]} cm; Week 5: ${hs[5]} cm`, `Total growth = ${hs[5]} − ${hs[0]} = ${tot} cm`, `Per week = ${tot} ÷ 5 = <b>${fmt(tot / 5)} cm</b>`), 2);
  },
  // spinner
  () => {
    const n = R.pick([6, 8, 10, 12]), nums = R.shuffle(Array.from({ length: n }, (_, i) => i + 1)), cx = 84, cy = 84, r = 72;
    const k = R.int(2, n - 2), ev = R.pick([
      ['a prime number', x => [2, 3, 5, 7, 11].includes(x), 'Primes: 2, 3, 5, 7, 11 (1 is not prime)'], ['an even number', x => x % 2 === 0, 'Even numbers'],
      ['a multiple of 3', x => x % 3 === 0, 'Multiples of 3'], [`a number greater than ${k}`, x => x > k, `Numbers greater than ${k}`], ['a factor of 12', x => 12 % x === 0, 'Factors of 12'],
    ]);
    let d = '';
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n, m = a + Math.PI / n; d += F.l(cx, cy, cx + r * Math.cos(a), cy + r * Math.sin(a), 'thin') + F.t(cx + r * .7 * Math.cos(m), cy + r * .7 * Math.sin(m), nums[i], 'm'); }
    const fig = F.svg(168, 176, F.c(cx, cy, r) + d + F.dot(cx, cy) + F.l(cx, cy, cx + 24, cy - 30, 'b') + F.ah(cx + 27, cy - 34, Math.atan2(-34, 27)), 'Spinner with equal sections');
    const good = nums.filter(ev[1]).sort((a, b) => a - b), c = good.length;
    return FIG('stats_prob', `The spinner has ${n} equal sections. What is the probability of landing on ${ev[0]}?${fig}`, frac(c, n),
      [frac(n - c, n), frac(c, 10), frac(Math.min(c + 1, n - 1), n), frac(1, c || 2)],
      steps(`${ev[2]} on the spinner: ${good.join(', ')} → ${c} outcome${c === 1 ? '' : 's'}`, `P = favorable ÷ total = ${c}/${n} = <b>${frac(c, n)}</b>`), 1);
  },
);

// ═════════ SCIENCE GRAPHS
addGen('linear_motion', () => {
  const V = R.pick([10, 12, 20]), t1 = R.pick({ 10: [2, 5], 12: [2, 3, 4], 20: [2, 4, 5] }[V]), t2 = R.int(3, 6);
  const t3 = R.pick({ 10: [2, 5], 12: [2, 3, 4, 6], 20: [2, 4, 5] }[V]);
  const T = t1 + t2 + t3, ys = { 10: 2, 12: 4, 20: 5 }[V];
  const ch = F.axes({ xmax: T, ymax: V + ys, ystep: ys, xstep: 1, w: 310, h: 196, xl: 'Time (s)', yl: 'Velocity (m/s)', xlabStep: T > 12 ? 2 : 1 });
  const pts = [[0, 0], [t1, V], [t1 + t2, V], [T, 0]];
  const fig = F.svg(ch.W, ch.H, ch.s + `<path class="cv" d="M${pts.map(([x, y]) => F.n(ch.X(x)) + ' ' + F.n(ch.Y(y))).join('L')}"/>`, 'Velocity–time graph');
  const ask = R.pick(['acc', 'dist', 'dec']), dist = V * (t1 / 2 + t2 + t3 / 2);
  if (ask === 'acc') return mc('linear_motion', `The velocity–time graph of a jeepney leaving a stop is shown. What is its acceleration during the first ${t1} s?${fig}`, fmt(V / t1) + ' m/s²',
    [fmt(V * t1) + ' m/s²', fmt(V) + ' m/s²', fmt(V / T) + ' m/s²', fmt(V / t1 / 2) + ' m/s²'], steps('Acceleration = slope of a v–t graph = Δv ÷ Δt', `(${V} − 0) m/s ÷ ${t1} s = <b>${fmt(V / t1)} m/s²</b>`));
  if (ask === 'dec') return mc('linear_motion', `The velocity–time graph of a jeepney is shown. What is the magnitude of its deceleration as it comes to a stop?${fig}`, fmt(V / t3) + ' m/s²',
    [fmt(V / t1) + ' m/s²', fmt(V * t3) + ' m/s²', fmt(V / T) + ' m/s²', fmt(V / t3 + 1) + ' m/s²'], steps(`The last segment drops from ${V} m/s to 0 in ${t3} s`, `|a| = ${V} ÷ ${t3} = <b>${fmt(V / t3)} m/s²</b>`));
  return mc('linear_motion', `The velocity–time graph of a jeepney is shown. How far does it travel in the ${T} s?${fig}`, fmt(dist) + ' m',
    [fmt(V * T) + ' m', fmt(V * t2) + ' m', fmt(dist / 2) + ' m', fmt(V * (t1 + t2 + t3) / 2) + ' m'],
    steps('Distance = area under a v–t graph', `Speeding up: ½ × ${t1} × ${V} = ${fmt(V * t1 / 2)} m`, `Steady: ${t2} × ${V} = ${V * t2} m`, `Slowing: ½ × ${t3} × ${V} = ${fmt(V * t3 / 2)} m`, `Total = <b>${fmt(dist)} m</b>`));
});
addGen('heat', () => {
  const ch = F.axes({ xmax: 22, ymax: 120, y0: -20, ystep: 20, xstep: 2, w: 300, h: 200, xl: 'Time (min)', yl: 'Temperature (°C)' });
  const P = [[0, -20], [2, 0], [6, 0], [11, 100], [19, 100], [21, 120]], L = ['P', 'Q', 'R', 'S', 'T'];
  const off = [[10, 4], [0, -10], [-10, -4], [0, -10], [-10, 2]];
  let lab = ''; for (let i = 0; i < 5; i++) { const [x, y] = F.mid(P[i], P[i + 1]); lab += F.t(ch.X(x) + off[i][0], ch.Y(y) + off[i][1], L[i], 'm b halo'); }
  const fig = F.svg(ch.W, ch.H, ch.s + `<path class="cv" d="M${P.map(([x, y]) => F.n(ch.X(x)) + ' ' + F.n(ch.Y(y))).join('L')}"/>` + lab, 'Heating curve of water');
  const qs = [
    ['During which segment is ice melting?', 'Q', ['P', 'S', 'R'], ['Melting happens at 0 °C', 'The temperature stays flat while heat breaks the solid apart → <b>Q</b>']],
    ['During which segment is the water boiling?', 'S', ['Q', 'R', 'T'], ['Boiling happens at 100 °C', 'The flat part at 100 °C is <b>S</b>']],
    ['During which segment is only liquid water being heated?', 'R', ['P', 'T', 'Q'], ['Liquid water exists between 0 °C and 100 °C', 'The rising part between them is <b>R</b>']],
    ['In which segments does the temperature stay constant even though heat is still being added?', 'Q and S', ['P and R', 'R and T', 'P and T'], ['Flat segments = phase changes (melting and boiling)', 'The added energy (latent heat) changes the state, not the temperature → <b>Q and S</b>']],
  ];
  const [q, a, w, e] = R.pick(qs);
  return mc('heat', `The graph shows the temperature of ice as it is heated steadily from −20 °C. ${q}${fig}`, a, w, steps(...e));
});
