/* Generadores de iconos SVG originales (viewBox 0 0 100 100). */
const ICON = (() => {
  let _u = 0;
  const uid = () => 'k' + (_u++).toString(36);
  const TAU = Math.PI * 2;
  const f1 = n => Math.round(n * 10) / 10;
  const f2 = n => Math.round(n * 100) / 100;
  const rnd = seed => { let t = (seed * 2654435761 + 1) >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
  const svg = (body, defs = '') => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs ? '<defs>' + defs + '</defs>' : ''}${body}</svg>`;
  const stops = s => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('');
  const rg = (id, s, extra = '') => `<radialGradient id="${id}" ${extra}>${stops(s)}</radialGradient>`;
  const lg = (id, s, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`;

  const sphere = (c1, c2, r = 46, cx = 50, cy = 50, fx = 36, fy = 32) => {
    const g = uid(), s = uid();
    return {
      defs: rg(g, [[0, c1], [1, c2]], `cx="50%" cy="50%" r="55%" fx="${fx}%" fy="${fy}%"`) + rg(s, [[.55, '#000', 0], [1, '#000', .62]], `cx="50%" cy="50%" r="50%" fx="${fx}%" fy="${fy}%"`),
      fill: `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${g})"/>`,
      shade: `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${s})"/>`,
    };
  };
  const dots = (R, n, shape, col, col2, rmin = .4, rmax = 1.4, o = {}) => {
    let s = '';
    const inner = o.inner || 0, rad = o.rad || 48;
    for (let i = 0; i < n; i++) {
      let x, y;
      if (shape === 'disc') { const a = R() * TAU, d = Math.sqrt(R()) * rad; x = 50 + d * Math.cos(a); y = 50 + d * Math.sin(a); }
      else if (shape === 'ring') { const a = R() * TAU, d = inner + (rad - inner) * R(); x = 50 + d * Math.cos(a); y = 50 + d * Math.sin(a); }
      else { x = R() * 100; y = R() * 100; }
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rmin + R() * (rmax - rmin))}" fill="${col2 && R() > .65 ? col2 : col}" opacity="${f1(.3 + R() * .7)}"/>`;
    }
    return s;
  };
  const smooth = pts => {
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m = mid(pts[0], pts[1]), d = `M${f1(m[0])} ${f1(m[1])}`;
    for (let i = 1; i <= n; i++) { const p = pts[i % n], q = pts[(i + 1) % n], mm = mid(p, q); d += `Q${f1(p[0])} ${f1(p[1])} ${f1(mm[0])} ${f1(mm[1])}`; }
    return d + 'Z';
  };
  const blobPath = (cx, cy, r, R, k = .12, n = 16) => { const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * (1 + (R() - .5) * 2 * k); pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } return smooth(pts); };
  const webLines = (seed, nodes, col, rad = 46, links = 2) => {
    const R = rnd(seed), P = [];
    for (let i = 0; i < nodes; i++) { const a = R() * TAU, d = Math.sqrt(R()) * rad; P.push([50 + d * Math.cos(a), 50 + d * Math.sin(a)]); }
    let s = '';
    for (let i = 0; i < nodes; i++) {
      const ds = P.map((p, j) => [Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), j]).sort((a, b) => a[0] - b[0]);
      for (let k = 1; k <= links; k++) { const j = ds[k][1]; if (j > i) s += `<line x1="${f1(P[i][0])}" y1="${f1(P[i][1])}" x2="${f1(P[j][0])}" y2="${f1(P[j][1])}" stroke="${col}" stroke-width=".7" opacity=".4"/>`; }
    }
    for (const p of P) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="1.5" fill="#fff" opacity=".8"/>`;
    return s;
  };
  const ring = (r, cp) => `<g transform="rotate(${r.tilt ?? -18} 50 50)"><ellipse cx="50" cy="50" rx="${r.rx}" ry="${r.ry}" fill="none" stroke="${r.col}" stroke-width="${r.w}" opacity=".9"${cp ? ` clip-path="url(#${cp})"` : ''}/></g>`;

  const I = {};

  /* ---- cuántico y partículas ---- */
  I.planck = () => {
    const g = uid(), R = rnd(7); let foam = '';
    for (let i = 0; i < 7; i++) {
      let d = ''; const y0 = 8 + i * 14;
      for (let x = 0; x <= 100; x += 5) d += (x ? 'L' : 'M') + x + ' ' + f1(y0 + Math.sin(x / 9 + i) * 3 + (R() - .5) * 2);
      foam += `<path d="${d}" fill="none" stroke="#c4b5fd" stroke-width=".6" opacity=".35"/>`;
      let e = ''; const x0 = 8 + i * 14;
      for (let y = 0; y <= 100; y += 5) e += (y ? 'L' : 'M') + f1(x0 + Math.sin(y / 9 + i) * 3 + (R() - .5) * 2) + ' ' + y;
      foam += `<path d="${e}" fill="none" stroke="#c4b5fd" stroke-width=".6" opacity=".35"/>`;
    }
    return svg(`${foam}<circle cx="50" cy="50" r="48" fill="url(#${g})"/><circle cx="50" cy="50" r="6" fill="#fff"/>`, rg(g, [[0, '#ede9fe', .95], [.3, '#a78bfa', .5], [1, '#a78bfa', 0]]));
  };
  I.string = ({ col = '#c084fc' } = {}) => {
    let d = '';
    for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU, r = 34 + 7 * Math.sin(a * 5) + 3 * Math.cos(a * 3 + 1); d += (i ? 'L' : 'M') + f1(50 + r * Math.cos(a)) + ' ' + f1(50 + r * Math.sin(a)); }
    d += 'Z';
    return svg(`<path d="${d}" fill="none" stroke="${col}" stroke-width="7" opacity=".3" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>`);
  };
  I.particle = ({ col = '#c4b5fd', label = 'e⁻' } = {}) => {
    const g = uid();
    return svg(`<circle cx="50" cy="50" r="50" fill="url(#${g})"/><circle cx="50" cy="50" r="17" fill="${col}"/><text x="50" y="55.5" text-anchor="middle" font-size="15" font-weight="700" font-family="system-ui,sans-serif" fill="#0b0f22">${label}</text>`, rg(g, [[0, col, .65], [.5, col, .18], [1, col, 0]]));
  };
  I.proton = () => {
    const g = uid();
    const q = (x, y, c, l) => `<circle cx="${x}" cy="${y}" r="10" fill="${c}"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="700" font-family="system-ui,sans-serif" fill="#1a0a05">${l}</text>`;
    return svg(`<circle cx="50" cy="50" r="46" fill="url(#${g})"/><path d="M38 40 Q50 48 62 40 M38 40 Q40 56 50 64 M62 40 Q60 56 50 64" fill="none" stroke="#fff" stroke-width="1.5" opacity=".5" stroke-dasharray="3 2"/>${q(38, 40, '#fdba74', 'u')}${q(62, 40, '#fdba74', 'u')}${q(50, 64, '#93c5fd', 'd')}`, rg(g, [[0, '#fb923c', .9], [.8, '#9a3412', .85], [1, '#9a3412', .4]]));
  };
  /* Núcleo: z protones (rojos) y n − z neutrones (azules), cada uno una esfera, apretados en una bola que ocupa el
     cuadro. Las posiciones salen de un empaquetamiento al azar con semilla fija: se reparten por la bola, se separan
     las esferas que se pisan y se recogen las que se salen, así que el dibujo es siempre el mismo. Se dibujan de
     atrás adelante y solo las que pueden verse. El radio de cada esfera se elige para que quepan sin pisarse: en
     una bola caben más apretadas cuantas más son. Es una maqueta: los nucleones no están quietos ni tienen borde.
     El resultado se guarda, porque repartir las 238 del uranio cuesta unas décimas de segundo. */
  const NUCLEOS = {};
  I.nucleus = ({ n = 12, z = 6, seed = 2 } = {}) => {
    const clave = n + ' ' + z + ' ' + seed; if (NUCLEOS[clave]) return NUCLEOS[clave];
    const R = rnd(seed), r = 50 * Math.cbrt(.64 * (1 - 1 / Math.cbrt(n)) / n), Rc = 50 - r, D = 2 * r, P = [];
    while (P.length < n) { const p = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1]; if (Math.hypot(p[0], p[1], p[2]) <= 1) P.push([p[0] * Rc, p[1] * Rc, p[2] * Rc, P.length < z]); }
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)), t = P[i][3]; P[i][3] = P[j][3]; P[j][3] = t; }
    for (let it = 0; it < 80; it++) {
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = P[i], b = P[j], dx = b[0] - a[0]; if (dx > D || dx < -D) continue;
        const dy = b[1] - a[1]; if (dy > D || dy < -D) continue;
        const dz = b[2] - a[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        if (d < D) { const k = (2 * r - d) / d / 2; a[0] -= dx * k; a[1] -= dy * k; a[2] -= dz * k; b[0] += dx * k; b[1] += dy * k; b[2] += dz * k; }
      }
      for (const p of P) { const d = Math.hypot(p[0], p[1], p[2]); if (d > Rc) { const k = Rc / d; p[0] *= k; p[1] *= k; p[2] *= k; } }
    }
    const gp = uid(), gn = uid(), luz = `cx="50%" cy="50%" r="56%" fx="34%" fy="30%"`; let c = '';
    for (const [x, y, zz, prot] of P.filter(p => p[2] > -r || Math.hypot(p[0], p[1]) > Rc - 2 * r).sort((a, b) => a[2] - b[2])) {
      const q = `cx="${f2(50 + x)}" cy="${f2(50 + y)}" r="${f2(r)}"`, som = f2(.5 * (1 - (zz + Rc) / (2 * Rc)));
      c += `<circle ${q} fill="url(#${prot ? gp : gn})"/>${som > .02 ? `<circle ${q} fill="#050816" opacity="${som}"/>` : ''}`;
    }
    return NUCLEOS[clave] = svg(c, rg(gp, [[0, '#ffe4e6'], [.35, '#fb7185'], [1, '#9f1239']], luz) + rg(gn, [[0, '#e0f2fe'], [.35, '#60a5fa'], [1, '#1e3a8a']], luz));
  };
  I.wave = ({ col = '#fff', amp = 20 } = {}) => {
    const mk = (x0, x1) => { let d = ''; for (let x = x0; x <= x1; x += 2.5) d += (d ? 'L' : 'M') + x + ' ' + f1(50 - amp * Math.sin(x / 100 * TAU)); return d; };
    const main = mk(0, 100);
    return svg(`<path d="${mk(-100, 0)}" fill="none" stroke="${col}" stroke-width="2.5" opacity=".2" stroke-linecap="round"/><path d="${mk(100, 200)}" fill="none" stroke="${col}" stroke-width="2.5" opacity=".2" stroke-linecap="round"/><path d="${main}" fill="none" stroke="${col}" stroke-width="9" opacity=".25" stroke-linecap="round"/><path d="${main}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/><path d="M0 84 L100 84 M0 80 L0 88 M100 80 L100 88" stroke="${col}" stroke-width="1.2" opacity=".6"/><text x="50" y="97" text-anchor="middle" font-size="12" font-style="italic" font-family="serif" fill="${col}" opacity=".85">λ</text>`);
  };

  /* ---- átomos y moléculas ---- */
  I.atom = ({ col = '#5ee0ff', shells = [1], nucR = 3 } = {}) => {
    const g = uid(), n = shells.length; let b = '';
    shells.forEach((cnt, s) => {
      const r = n === 1 ? 44 : 10 + s * (35 / (n - 1));
      b += `<circle cx="50" cy="50" r="${f1(r)}" fill="none" stroke="${col}" stroke-width=".9" opacity=".5"/>`;
      for (let i = 0; i < cnt; i++) { const a = i / cnt * TAU + s * .7; b += `<circle cx="${f1(50 + r * Math.cos(a))}" cy="${f1(50 + r * Math.sin(a))}" r="${n === 1 ? 3.2 : 1.5}" fill="${col}"/>`; }
    });
    return svg(`<circle cx="50" cy="50" r="48" fill="url(#${g})"/>${b}<circle cx="50" cy="50" r="${nucR + 3}" fill="${col}" opacity=".35"/><circle cx="50" cy="50" r="${nucR}" fill="#fff"/>`, rg(g, [[0, col, .45], [.6, col, .1], [1, col, 0]]));
  };
  /* Átomo de hidrógeno en su estado fundamental: la nube de probabilidad del electrón, vista desde fuera. El cuadro es
     el diámetro del catálogo, dos radios de Bohr (a₀), así que el círculo de trazos, de radio a₀, toca sus bordes: es
     la distancia al núcleo a la que es más probable encontrar el electrón. El brillo sigue la densidad de probabilidad,
     que va como e^(−2r/a₀), sumada a lo largo de la línea de visión, y cada punto es una posición sorteada con esa
     misma densidad (semilla fija). La nube no tiene borde: el dibujo se apaga entre 1,8 y 2,2 a₀, donde el brillo ya
     es menos del 8 % del del centro. El protón, unas 60 000 veces menor que el cuadro, no se puede dibujar a escala:
     el punto del centro solo dice dónde está. */
  I.cloud = ({ col = '#5ee0ff', seed = 7, n = 700 } = {}) => {
    const g = uid(), R = rnd(seed), FIN = 2.2, st = []; let p = '';
    const columna = q => { let t = 0; for (let z = .01; z < 14; z += .02) t += Math.exp(-2 * Math.hypot(q, z)); return t * .04; };   /* vale 1 en el centro */
    for (let k = 0; k <= 11; k++) { const q = k / 11 * FIN; st.push([f2(k / 11), col, f2(.62 * columna(q) * Math.min(1, (FIN - q) / .4))]); }
    for (let i = 0; i < n; i++) {
      const d = -.5 * Math.log((1 - R()) * (1 - R()) * (1 - R())), ct = 2 * R() - 1, fi = TAU * R(), h = d * Math.sqrt(1 - ct * ct);
      if (h < FIN - .05) p += `<circle cx="${f2(50 + 50 * h * Math.cos(fi))}" cy="${f2(50 + 50 * h * Math.sin(fi))}" r=".45"/>`;
    }
    return svg(`<circle cx="50" cy="50" r="${50 * FIN}" fill="url(#${g})"/><g fill="#e6fbff" opacity=".6">${p}</g><circle cx="50" cy="50" r="50" fill="none" stroke="${col}" stroke-width=".6" stroke-dasharray="1.6 2.4" opacity=".85"/><circle cx="50" cy="50" r=".9" fill="#fff"/>`, rg(g, st));
  };
  /* Molécula en bolas y varillas con su geometría de verdad. atomos: [elemento, x, y, z] en ángstroms; enlaces: pares
     de índices; lado: lo que mide el cuadro en ángstroms (el tamaño del catálogo); giro: [en x, en y], en grados, para
     elegir desde dónde se mira. Los núcleos están a escala del cuadro, a la distancia y con el ángulo que les toca.
     Las bolas no: miden una fracción fija (`bola`) del radio covalente de cada elemento (Cordero et al., 2008), un
     convenio para que se vean los enlaces. Se pinta de atrás adelante, cada varilla justo antes del más lejano de
     sus dos átomos, y lo de atrás, más oscuro. */
  const ELEM = { H: [.31, '#ffffff', '#e2e8f0', '#64748b'], C: [.76, '#f1f5f9', '#a8b3c4', '#334155'], O: [.66, '#fecaca', '#f87171', '#991b1b'] };
  I.balls = ({ atomos = [], enlaces = [], lado = 1, giro = [0, 0], bola = .6 } = {}) => {
    const k = 100 / lado, [ax, ay] = giro.map(g => g * Math.PI / 180), cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
    const P = atomos.map(([el, x, y, z]) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [el, x1 * k, -(y * cx - z1 * sx) * k, (y * sx + z1 * cx) * k]; });
    const lim = c => { const v = P.map(p => p[c]); return [Math.min(...v), Math.max(...v)]; }, [x0, x1] = lim(1), [y0, y1] = lim(2), [z0, z1] = lim(3);
    const dx = 50 - (x0 + x1) / 2, dy = 50 - (y0 + y1) / 2, hondo = z => z1 - z0 < 1e-6 ? 0 : .5 * (1 - (z - z0) / (z1 - z0)), id = {}, cosas = [];
    for (const [i, j] of enlaces) { const a = P[i], b = P[j], g = Math.round(223 - 150 * hondo((a[3] + b[3]) / 2)); cosas.push([Math.min(a[3], b[3]) - .01, `<line x1="${f2(a[1] + dx)}" y1="${f2(a[2] + dy)}" x2="${f2(b[1] + dx)}" y2="${f2(b[2] + dy)}" stroke="rgb(${g},${g + 7},${Math.min(255, g + 32)})" stroke-width="${f2(.16 * k)}" stroke-linecap="round"/>`]); }
    for (const [el, x, y, z] of P) { const q = `cx="${f2(x + dx)}" cy="${f2(y + dy)}" r="${f2(ELEM[el][0] * bola * k)}"`, h = f2(hondo(z)); id[el] = id[el] || uid(); cosas.push([z, `<circle ${q} fill="url(#${id[el]})"/>${h > .02 ? `<circle ${q} fill="#050816" opacity="${h}"/>` : ''}`]); }
    return svg(cosas.sort((a, b) => a[0] - b[0]).map(c => c[1]).join(''), Object.keys(id).map(el => rg(id[el], [[0, ELEM[el][1]], [.4, ELEM[el][2]], [1, ELEM[el][3]]], `cx="50%" cy="50%" r="56%" fx="34%" fy="30%"`)).join(''));
  };
  I.cage = ({ c1 = '#94a3b8', c2 = '#334155', n = 60, col = '#e2e8f0' } = {}) => {
    const sp = sphere(c1, c2, 46), P = [], ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i, x = Math.cos(th) * r, z = Math.sin(th) * r; if (z > -.05) P.push([50 + x * 44, 50 + y * 44, z]); }
    let s = '';
    for (let i = 0; i < P.length; i++) {
      const d = P.map((p, j) => [Math.hypot(p[0] - P[i][0], p[1] - P[i][1], (p[2] - P[i][2]) * 44), j]).sort((a, b) => a[0] - b[0]);
      for (let k = 1; k <= 3 && k < d.length; k++) { const j = d[k][1]; if (j > i) s += `<line x1="${f1(P[i][0])}" y1="${f1(P[i][1])}" x2="${f1(P[j][0])}" y2="${f1(P[j][1])}" stroke="${col}" stroke-width="1.2" opacity="${f1(.3 + .6 * (P[i][2] + 1) / 2)}"/>`; }
    }
    for (const p of P) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="2" fill="${col}" opacity="${f1(.4 + .6 * (p[2] + 1) / 2)}"/>`;
    return svg(sp.fill + s + sp.shade, sp.defs);
  };

  /* ---- biología ---- */
  I.dna = ({ c1 = '#60a5fa', c2 = '#f472b6' } = {}) => {
    let a = '', b = '', r = ''; const X = y => 46 * Math.sin(y / 100 * TAU * 1.4);
    for (let y = 0; y <= 100; y += 2) { a += (a ? 'L' : 'M') + f1(50 + X(y)) + ' ' + y; b += (b ? 'L' : 'M') + f1(50 - X(y)) + ' ' + y; }
    for (let y = 3; y <= 100; y += 7) r += `<line x1="${f1(50 + X(y))}" y1="${y}" x2="${f1(50 - X(y))}" y2="${y}" stroke="#e2e8f0" stroke-width="2" opacity=".65"/>`;
    return svg(`${r}<path d="${a}" fill="none" stroke="${c1}" stroke-width="5.5" stroke-linecap="round"/><path d="${b}" fill="none" stroke="${c2}" stroke-width="5.5" stroke-linecap="round"/>`);
  };
  I.hemo = () => {
    const R = rnd(21); let defs = '', body = '';
    for (const [x, y, c1, c2] of [[33, 33, '#f87171', '#7f1d1d'], [67, 33, '#fb923c', '#7c2d12'], [33, 67, '#fb923c', '#7c2d12'], [67, 67, '#f87171', '#7f1d1d']]) {
      const g = uid(); defs += rg(g, [[0, c1], [1, c2]], `cx="40%" cy="35%" r="70%"`);
      body += `<path d="${blobPath(x, y, 24, R, .14)}" fill="url(#${g})"/><rect x="${x - 5}" y="${y - 5}" width="10" height="10" rx="2" fill="#450a0a" transform="rotate(45 ${x} ${y})"/><circle cx="${x}" cy="${y}" r="2.2" fill="#fde68a"/>`;
    }
    return svg(body, defs);
  };
  I.antibody = ({ c1 = '#7ee8a2', c2 = '#2dd4bf' } = {}) => svg(`<path d="M50 94 L50 54 L16 10 M50 54 L84 10" fill="none" stroke="${c1}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 26 L44 50 M74 26 L56 50" fill="none" stroke="${c2}" stroke-width="7" stroke-linecap="round"/><path d="M42 60 L42 94 M58 60 L58 94" stroke="${c1}" stroke-width="5" stroke-linecap="round" opacity=".55"/>`);
  I.transistor = () => svg(`<path d="M8 78 L48 96 L92 76 L52 58 Z" fill="#1e293b" stroke="#475569" stroke-width="1.2"/><path d="M30 52 L30 70 L52 80 L52 62 Z" fill="#64748b"/><path d="M52 62 L52 80 L70 72 L70 54 Z" fill="#94a3b8"/><path d="M30 52 L52 62 L70 54 L48 44 Z" fill="#cbd5e1"/><path d="M40 34 L40 58 L58 66 L58 42 Z" fill="#f59e0b"/><path d="M58 42 L58 66 L66 62 L66 38 Z" fill="#b45309"/><path d="M40 34 L58 42 L66 38 L48 30 Z" fill="#fcd34d"/><path d="M20 20 L48 32 M20 20 L20 12 M70 14 L52 22" stroke="#e2e8f0" stroke-width="1.5" fill="none" opacity=".6"/>`);
  I.ribosome = () => {
    const R = rnd(31), g1 = uid(), g2 = uid();
    return svg(`<path d="M-10 62 Q30 70 50 58 T110 50" fill="none" stroke="#a5b4fc" stroke-width="2.5" opacity=".6"/><path d="${blobPath(50, 64, 34, R, .1, 14)}" fill="url(#${g1})"/><path d="${blobPath(48, 30, 26, R, .12, 12)}" fill="url(#${g2})"/>${dots(R, 40, 'disc', '#fff', null, .6, 1.4)}`, rg(g1, [[0, '#c084fc'], [1, '#581c87']], `cx="40%" cy="35%" r="70%"`) + rg(g2, [[0, '#f0abfc'], [1, '#86198f']], `cx="40%" cy="35%" r="70%"`));
  };
  I.corona = () => {
    const sp = sphere('#fca5a5', '#7f1d1d', 36); let s = '';
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, x1 = 50 + 36 * Math.cos(a), y1 = 50 + 36 * Math.sin(a), x2 = 50 + 44 * Math.cos(a), y2 = 50 + 44 * Math.sin(a); s += `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="#fecaca" stroke-width="2.4"/><circle cx="${f1(x2)}" cy="${f1(y2)}" r="4" fill="#fb7185"/>`; }
    return svg(s + sp.fill + `<path d="M34 40 Q50 30 66 44 Q58 60 40 58 Z" fill="#fff" opacity=".12"/>` + sp.shade, sp.defs);
  };
  I.phage = () => svg(`<path d="M50 6 L70 18 L70 42 L50 54 L30 42 L30 18 Z" fill="#a5b4fc" stroke="#e0e7ff" stroke-width="1.2"/><path d="M50 6 L50 54 M30 18 L70 42 M70 18 L30 42" stroke="#e0e7ff" stroke-width=".8" opacity=".6"/><rect x="45" y="54" width="10" height="26" fill="#818cf8"/><path d="M45 58 H55 M45 64 H55 M45 70 H55 M45 76 H55" stroke="#c7d2fe" stroke-width="1"/><path d="M50 80 L30 94 M50 80 L70 94 M50 80 L40 96 M50 80 L60 96 M50 80 L22 86 M50 80 L78 86" stroke="#c7d2fe" stroke-width="2" stroke-linecap="round"/><rect x="40" y="78" width="20" height="5" rx="2" fill="#6366f1"/>`);
  I.bacterium = ({ c1 = '#86efac', c2 = '#166534' } = {}) => {
    const g = uid();
    return svg(`<g transform="rotate(-18 50 50)"><path d="M14 50 Q0 30 -12 40 M14 52 Q2 62 -14 56 M86 48 Q100 30 112 36" fill="none" stroke="#bbf7d0" stroke-width="1.6" opacity=".8"/><rect x="12" y="34" width="76" height="32" rx="16" fill="url(#${g})"/><path d="M34 46 Q50 38 66 48 Q58 58 40 56 Z" fill="#064e3b" opacity=".45"/><rect x="12" y="34" width="76" height="32" rx="16" fill="none" stroke="#fff" stroke-width=".8" opacity=".3"/><path d="M20 38 Q40 36 50 38" stroke="#fff" stroke-width="3" opacity=".25" fill="none" stroke-linecap="round"/></g>`, lg(g, [[0, c1], [1, c2]], 0, 0, .3, 1));
  };
  I.mito = () => {
    const g = uid(); let cr = '';
    for (let i = 0; i < 7; i++) { const x = 20 + i * 10; cr += `<path d="M${x} ${i % 2 ? 36 : 64} Q${x + 5} 50 ${x} ${i % 2 ? 64 : 36}" fill="none" stroke="#fde68a" stroke-width="2.2" opacity=".85"/>`; }
    return svg(`<rect x="6" y="26" width="88" height="48" rx="24" fill="url(#${g})"/><rect x="12" y="32" width="76" height="36" rx="18" fill="none" stroke="#fde68a" stroke-width="1.5" opacity=".5"/>${cr}`, lg(g, [[0, '#fb923c'], [1, '#9a3412']], 0, 0, .4, 1));
  };
  I.redcell = () => {
    const g = uid(), d = uid();
    return svg(`<circle cx="50" cy="50" r="46" fill="url(#${g})"/><circle cx="50" cy="50" r="24" fill="url(#${d})"/><ellipse cx="34" cy="30" rx="12" ry="6" fill="#fff" opacity=".18" transform="rotate(-30 34 30)"/>`, rg(g, [[0, '#ef4444'], [.6, '#dc2626'], [1, '#7f1d1d']], `cx="50%" cy="50%" r="55%" fx="40%" fy="35%"`) + rg(d, [[0, '#991b1b', .9], [1, '#991b1b', 0]]));
  };
  I.pollen = () => {
    const sp = sphere('#fde047', '#a16207', 32); let s = '';
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, x2 = 50 + 46 * Math.cos(a), y2 = 50 + 46 * Math.sin(a), px = 50 + 30 * Math.cos(a + .14), py = 50 + 30 * Math.sin(a + .14), qx = 50 + 30 * Math.cos(a - .14), qy = 50 + 30 * Math.sin(a - .14); s += `<path d="M${f1(px)} ${f1(py)} L${f1(x2)} ${f1(y2)} L${f1(qx)} ${f1(qy)} Z" fill="#facc15"/>`; }
    return svg(s + sp.fill + dots(rnd(44), 30, 'disc', '#713f12', null, 1, 2.2, { rad: 28 }) + sp.shade, sp.defs);
  };
  I.pixel = () => svg(`<rect x="2" y="2" width="96" height="96" rx="6" fill="#0b0f1f"/><rect x="8" y="8" width="26" height="84" rx="3" fill="#ef4444"/><rect x="37" y="8" width="26" height="84" rx="3" fill="#22c55e"/><rect x="66" y="8" width="26" height="84" rx="3" fill="#3b82f6"/><rect x="8" y="8" width="84" height="40" fill="#fff" opacity=".12"/>`);
  I.hair = () => {
    const g = uid(); let sc = '';
    for (let i = 0; i < 12; i++) sc += `<path d="M50 50 L${f1(50 + 46 * Math.cos(i / 12 * TAU))} ${f1(50 + 46 * Math.sin(i / 12 * TAU))}" stroke="#78350f" stroke-width=".8" opacity=".35"/>`;
    return svg(`<circle cx="50" cy="50" r="46" fill="url(#${g})"/>${sc}<circle cx="50" cy="50" r="30" fill="none" stroke="#fcd34d" stroke-width="1" opacity=".5"/><circle cx="50" cy="50" r="12" fill="#451a03" opacity=".8"/><circle cx="50" cy="50" r="46" fill="none" stroke="#fde68a" stroke-width="2" opacity=".6"/>`, rg(g, [[0, '#b45309'], [.7, '#78350f'], [1, '#451a03']]));
  };
  I.ovum = () => {
    const sp = sphere('#fde68a', '#b45309', 34); let cor = '';
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; cor += `<circle cx="${f1(50 + 42 * Math.cos(a))}" cy="${f1(50 + 42 * Math.sin(a))}" r="5.5" fill="#fbcfe8" opacity=".85"/>`; }
    return svg(`${cor}<circle cx="50" cy="50" r="38" fill="#fff7ed" opacity=".35"/>${sp.fill}<circle cx="46" cy="47" r="10" fill="#9a3412" opacity=".7"/><circle cx="44" cy="45" r="3.5" fill="#fde68a"/>${sp.shade}`, sp.defs);
  };
  I.mite = () => {
    let legs = '';
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 40 + i * 9, x0 = 50 + s * 20, x1 = 50 + s * (34 + i * 2), x2 = 50 + s * (44 + i); legs += `<path d="M${x0} ${y} L${x1} ${y - 6} L${x2} ${y + 6}" fill="none" stroke="#d6d3d1" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`; }
    const sp = sphere('#f5f5f4', '#a8a29e', 26, 50, 58);
    return svg(`${legs}<g transform="translate(50 58) scale(.9 1.12) translate(-50 -58)">${sp.fill}<path d="M30 50 Q50 58 70 50 M30 62 Q50 70 70 62 M34 74 Q50 80 66 74" fill="none" stroke="#a8a29e" stroke-width="1" opacity=".6"/>${sp.shade}</g><circle cx="50" cy="28" r="9" fill="#e7e5e4"/><path d="M44 22 L38 14 M56 22 L62 14" stroke="#d6d3d1" stroke-width="2" stroke-linecap="round"/>`, sp.defs);
  };
  I.tardigrade = () => {
    const g = uid(); let legs = '';
    for (let i = 0; i < 4; i++) { const x = 26 + i * 14; legs += `<path d="M${x} 66 Q${x - 3} 80 ${x + 2} 86" fill="none" stroke="#c4b5fd" stroke-width="5" stroke-linecap="round"/><path d="M${x - 1} 86 L${x - 4} 90 M${x + 2} 86 L${x + 3} 91 M${x + 2} 86 L${x + 6} 89" stroke="#ede9fe" stroke-width="1.4" stroke-linecap="round"/>`; }
    return svg(`${legs}<path d="M10 54 Q10 30 34 30 L72 30 Q94 30 94 50 Q94 70 72 70 L34 70 Q10 70 10 54 Z" fill="url(#${g})"/><path d="M30 30 V70 M44 30 V70 M58 30 V70 M72 30 V70" stroke="#4c1d95" stroke-width="1.2" opacity=".5"/><ellipse cx="88" cy="50" rx="6" ry="4" fill="#7c3aed"/><circle cx="84" cy="44" r="1.8" fill="#1e1b4b"/>`, lg(g, [[0, '#c4b5fd'], [1, '#6d28d9']], 0, 0, 0, 1));
  };
  I.sand = () => { const R = rnd(5), g = uid(); return svg(`<path d="${blobPath(50, 50, 42, R, .16, 9)}" fill="url(#${g})"/>${dots(R, 25, 'disc', '#78350f', '#fff', .8, 2, { rad: 34 })}`, rg(g, [[0, '#fcd9a0'], [1, '#b7791f']], `cx="40%" cy="35%" r="70%"`)); };
  I.ant = () => svg(`<g fill="none" stroke="#3b2a1a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M44 46 L30 36 L20 44 M46 50 L32 60 L24 72 M52 50 L48 68 L40 78 M52 48 L64 58 L62 74 M54 46 L68 40 L80 44 M50 46 L58 62 L70 68"/><path d="M26 42 L14 30 M30 40 L22 26"/></g><ellipse cx="72" cy="52" rx="20" ry="13" fill="#5b3a21"/><ellipse cx="49" cy="48" rx="9" ry="7" fill="#4a2e1a"/><circle cx="28" cy="43" r="9" fill="#4a2e1a"/><circle cx="24" cy="41" r="2" fill="#000"/><ellipse cx="66" cy="46" rx="8" ry="3" fill="#fff" opacity=".15"/>`);
  I.rice = () => { const g = uid(); return svg(`<ellipse cx="50" cy="50" rx="46" ry="17" fill="url(#${g})" transform="rotate(-28 50 50)"/><ellipse cx="40" cy="44" rx="18" ry="4" fill="#fff" opacity=".5" transform="rotate(-28 40 44)"/>`, lg(g, [[0, '#fffbeb'], [1, '#d6c7a1']], 0, 0, 0, 1)); };
  I.coin = () => { const g = uid(), s = uid(); return svg(`<circle cx="50" cy="50" r="48" fill="url(#${g})"/><circle cx="50" cy="50" r="34" fill="url(#${s})"/><text x="46" y="62" text-anchor="middle" font-size="34" font-weight="800" font-family="system-ui,sans-serif" fill="#8a6a1a">1</text><text x="66" y="62" text-anchor="middle" font-size="18" font-weight="700" font-family="system-ui,sans-serif" fill="#8a6a1a">€</text><circle cx="50" cy="50" r="48" fill="none" stroke="#fff" stroke-width="1.5" opacity=".35"/><circle cx="50" cy="50" r="34" fill="none" stroke="#7a5a10" stroke-width=".8" opacity=".5"/>`, rg(g, [[0, '#fde68a'], [1, '#b7791f']], `cx="40%" cy="35%" r="70%"`) + rg(s, [[0, '#f8fafc'], [1, '#94a3b8']], `cx="40%" cy="35%" r="70%"`)); };
  I.tennis = () => { const sp = sphere('#f0f9a0', '#9aa31a', 46); return svg(sp.fill + `<path d="M12 30 Q50 54 88 30 M12 70 Q50 46 88 70" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".9"/>` + sp.shade, sp.defs); };
  I.phone = () => { const g = uid(); return svg(`<rect x="24" y="2" width="52" height="96" rx="9" fill="#0f172a" stroke="#475569" stroke-width="1.5"/><rect x="28" y="7" width="44" height="86" rx="6" fill="url(#${g})"/><rect x="42" y="9" width="16" height="4" rx="2" fill="#0f172a"/><circle cx="34" cy="16" r="4" fill="#1e293b" opacity=".9"/><path d="M28 7 L72 7 L72 30 Q50 44 28 36 Z" fill="#fff" opacity=".1"/>`, lg(g, [[0, '#38bdf8'], [1, '#6d28d9']], 0, 0, 1, 1)); };
  I.football = () => {
    const sp = sphere('#ffffff', '#9ca3af', 46), cp = uid();
    const pent = (cx, cy, r, rot) => { let d = ''; for (let i = 0; i < 5; i++) { const a = rot + i / 5 * TAU; d += (i ? 'L' : 'M') + f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a)); } return `<path d="${d}Z" fill="#1f2937"/>`; };
    let p = pent(50, 50, 12, -Math.PI / 2);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * TAU; p += pent(50 + 34 * Math.cos(a), 50 + 34 * Math.sin(a), 11, a + Math.PI); }
    return svg(`${sp.fill}<g clip-path="url(#${cp})">${p}</g>${sp.shade}`, sp.defs + `<clipPath id="${cp}"><circle cx="50" cy="50" r="46"/></clipPath>`);
  };
  I.car = () => { const g = uid(); return svg(`<path d="M6 62 L10 46 L28 40 L40 26 L70 26 L84 42 L94 46 L96 62 Q96 68 90 68 L10 68 Q4 68 6 62 Z" fill="url(#${g})"/><path d="M32 42 L41 30 L54 30 L54 42 Z M58 42 L58 30 L68 30 L78 42 Z" fill="#bae6fd" opacity=".85"/><circle cx="26" cy="68" r="9" fill="#111827"/><circle cx="26" cy="68" r="4" fill="#9ca3af"/><circle cx="76" cy="68" r="9" fill="#111827"/><circle cx="76" cy="68" r="4" fill="#9ca3af"/><rect x="6" y="52" width="6" height="5" rx="1" fill="#fde68a"/>`, lg(g, [[0, '#f87171'], [1, '#991b1b']], 0, 0, 0, 1)); };
  I.cat = () => svg(`<path d="M84 78 Q98 76 96 56 Q95 48 90 52" fill="none" stroke="#3f3f46" stroke-width="6" stroke-linecap="round"/><path d="M18 88 L18 58 Q18 42 32 40 L34 22 L46 32 L58 32 L70 22 L72 40 Q86 44 86 60 L86 88 Z" fill="#3f3f46"/><ellipse cx="41" cy="50" rx="3" ry="3.6" fill="#fde68a"/><ellipse cx="63" cy="50" rx="3" ry="3.6" fill="#fde68a"/><ellipse cx="41" cy="50" rx="1" ry="3" fill="#1c1917"/><ellipse cx="63" cy="50" rx="1" ry="3" fill="#1c1917"/><path d="M48 60 L52 56 L56 60" fill="none" stroke="#fda4af" stroke-width="2"/>`);
  I.human = ({ col = '#fcd34d' } = {}) => svg(`<circle cx="50" cy="11" r="8" fill="${col}"/><path d="M50 22 L50 56" stroke="${col}" stroke-width="15" stroke-linecap="round"/><path d="M43 28 L31 58 M57 28 L69 58" stroke="${col}" stroke-width="6.5" stroke-linecap="round"/><path d="M45 56 L41 95 M55 56 L59 95" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`);
  I.elephant = () => svg(`<path d="M14 50 Q6 62 12 80 Q14 86 20 84 Q18 72 20 60 Z" fill="#9ca3af"/><ellipse cx="56" cy="50" rx="32" ry="22" fill="#a1a1aa"/><circle cx="26" cy="42" r="15" fill="#a1a1aa"/><ellipse cx="33" cy="42" rx="9" ry="13" fill="#71717a"/><rect x="34" y="64" width="10" height="26" rx="3" fill="#a1a1aa"/><rect x="50" y="66" width="10" height="24" rx="3" fill="#a1a1aa"/><rect x="64" y="66" width="10" height="24" rx="3" fill="#8b8b92"/><rect x="78" y="64" width="9" height="24" rx="3" fill="#8b8b92"/><path d="M18 54 Q10 56 6 62" fill="none" stroke="#f1f5f9" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="38" r="1.8" fill="#111"/><path d="M86 48 Q96 56 90 70" fill="none" stroke="#9ca3af" stroke-width="3" stroke-linecap="round"/>`);
  I.trex = () => svg(`<path d="M30 46 L2 74 L34 62 Z" fill="#4d7c0f"/><ellipse cx="50" cy="50" rx="26" ry="15" fill="#65a30d" transform="rotate(-12 50 50)"/><path d="M68 42 Q72 30 80 26 L92 24 Q96 30 92 38 L80 44 Q74 48 70 46 Z" fill="#65a30d"/><path d="M82 36 L90 36 L86 40 Z M80 30 L90 30 L86 34 Z" fill="#fff"/><circle cx="84" cy="30" r="2" fill="#111"/><path d="M60 40 L66 36 L66 42" fill="none" stroke="#4d7c0f" stroke-width="3" stroke-linecap="round"/><path d="M40 62 L36 82 L46 82 M58 62 L60 82 L70 82" fill="none" stroke="#4d7c0f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`);
  I.whale = () => { const g = uid(); return svg(`<path d="M14 50 L2 36 L8 50 L2 64 Z" fill="#334155"/><path d="M12 50 Q28 30 66 34 Q94 38 96 50 Q94 62 66 66 Q28 70 12 50 Z" fill="url(#${g})"/><path d="M66 34 L70 24 L78 36 Z" fill="#334155"/><path d="M40 62 L34 76 L50 66 Z" fill="#334155"/><path d="M30 56 Q60 66 90 54 Q70 64 30 60 Z" fill="#cbd5e1" opacity=".5"/><circle cx="84" cy="46" r="1.8" fill="#0f172a"/>`, lg(g, [[0, '#64748b'], [1, '#1e293b']], 0, 0, 0, 1)); };
  I.plane = () => svg(`<path d="M40 52 L22 92 L34 92 L58 56 Z M40 48 L22 8 L34 8 L58 44 Z" fill="#cbd5e1"/><path d="M76 54 L84 74 L92 74 L86 54 Z M76 46 L84 26 L92 26 L86 46 Z" fill="#94a3b8"/><rect x="6" y="45" width="90" height="10" rx="5" fill="#f1f5f9"/><ellipse cx="34" cy="30" rx="4" ry="7" fill="#64748b"/><ellipse cx="34" cy="70" rx="4" ry="7" fill="#64748b"/><circle cx="12" cy="50" r="3" fill="#0ea5e9" opacity=".7"/>`);
  I.sequoia = () => { const g = uid(); return svg(`<rect x="45" y="60" width="10" height="40" rx="2" fill="#7c3f12"/><path d="M50 0 L68 32 L32 32 Z" fill="url(#${g})"/><path d="M50 14 L74 50 L26 50 Z" fill="url(#${g})"/><path d="M50 30 L80 70 L20 70 Z" fill="url(#${g})"/>`, lg(g, [[0, '#4ade80'], [1, '#14532d']], 0, 0, 0, 1)); };
  I.liberty = () => svg(`<rect x="34" y="72" width="32" height="28" fill="#94a3b8"/><rect x="30" y="68" width="40" height="6" fill="#cbd5e1"/><path d="M40 68 L60 68 L62 36 L38 36 Z" fill="#5eead4"/><circle cx="50" cy="29" r="6" fill="#5eead4"/><path d="M44 24 L42 14 M48 22 L48 12 M52 22 L52 12 M56 24 L58 14" stroke="#5eead4" stroke-width="2" stroke-linecap="round"/><path d="M60 42 L74 14" stroke="#5eead4" stroke-width="4" stroke-linecap="round"/><circle cx="75" cy="11" r="4" fill="#fbbf24"/><rect x="38" y="46" width="12" height="10" rx="2" fill="#2dd4bf" opacity=".9"/>`);
  I.iss = () => svg(`<g fill="#fbbf24" opacity=".9"><rect x="2" y="30" width="20" height="40"/><rect x="24" y="30" width="20" height="40"/><rect x="56" y="30" width="20" height="40"/><rect x="78" y="30" width="20" height="40"/></g><path d="M2 40 H44 M2 50 H44 M2 60 H44 M56 40 H98 M56 50 H98 M56 60 H98" stroke="#92400e" stroke-width=".7" opacity=".6"/><rect x="2" y="48" width="96" height="4" fill="#e5e7eb"/><rect x="44" y="24" width="12" height="52" rx="2" fill="#cbd5e1"/><rect x="40" y="38" width="20" height="8" rx="3" fill="#f8fafc"/><rect x="40" y="54" width="20" height="8" rx="3" fill="#f8fafc"/>`);
  /* Campo de fútbol visto desde arriba. El cuadro es el largo. El largo y el ancho, en metros, vienen del catálogo; lo
     demás lo fijan las Reglas de Juego (IFAB, regla 1): círculo central y arcos de 9,15 m de radio, área de penalti a
     16,5 m de cada poste y 16,5 m de fondo, área de meta a 5,5 m, punto de penalti a 11 m, portería de 7,32 m y un
     cuarto de círculo de 1 m en cada esquina. Las líneas van más gruesas que los 12 cm que admite el reglamento,
     para que se vean, y por dentro del borde, como en un campo de verdad. Las franjas del césped son un adorno. */
  I.field = ({ largo = 105, ancho = 68, franjas = 20 } = {}) => {
    const u = 100 / largo, H = ancho * u, y0 = 50 - H / 2, t = .5, R = 9.15, P = 7.32;
    const Y = m => f2(y0 + m * u), a = (ancho - P) / 2 - 16.5, b = (ancho - P) / 2 - 5.5, dy = Math.sqrt(R * R - 5.5 * 5.5);
    let c = '';
    for (let k = 0; k < franjas; k++) c += `<rect x="${f2(k * 100 / franjas)}" y="${f2(y0)}" width="${f2(100 / franjas + (k < franjas - 1 ? .05 : 0))}" height="${f2(H)}" fill="${k % 2 ? '#2a9140' : '#1f7a33'}"/>`;
    const lado = d => {
      const X = m => f2(d ? 100 - m * u : m * u), x0 = d ? 100 - t / 2 : t / 2;
      return `<path d="M${x0} ${Y(a)} H${X(16.5)} V${Y(ancho - a)} H${x0} M${x0} ${Y(b)} H${X(5.5)} V${Y(ancho - b)} H${x0} M${X(16.5)} ${Y(ancho / 2 - dy)} A${f2(R * u)} ${f2(R * u)} 0 0 ${d ? 0 : 1} ${X(16.5)} ${Y(ancho / 2 + dy)}"/><circle cx="${X(11)}" cy="50" r=".45" fill="#f8fafc" stroke="none"/>`
        + [0, 1].map(s => `<path d="M${X(1)} ${f2(s ? y0 + H - t / 2 : y0 + t / 2)} A${f2(u)} ${f2(u)} 0 0 ${d === s ? 0 : 1} ${x0} ${Y(s ? ancho - 1 : 1)}"/>`).join('');
    };
    return svg(`${c}<g fill="none" stroke="#f8fafc" stroke-width="${t}"><rect x="${t / 2}" y="${f2(y0 + t / 2)}" width="${100 - t}" height="${f2(H - t)}"/><path d="M50 ${f2(y0)} V${f2(y0 + H)}"/><circle cx="50" cy="50" r="${f2(R * u)}"/><circle cx="50" cy="50" r=".45" fill="#f8fafc" stroke="none"/>${lado(0)}${lado(1)}</g>`);
  };
  I.pyramid = () => svg(`<path d="M50 14 L6 82 L54 82 Z" fill="#e8c27a"/><path d="M50 14 L54 82 L94 82 Z" fill="#a8762b"/><path d="M6 82 L94 82 L92 88 L8 88 Z" fill="#7c5a1e" opacity=".6"/>`);
  I.eiffel = () => svg(`<path d="M50 2 L52 18 L55 18 L59 52 L64 52 L74 98 L62 98 L58 82 L42 82 L38 98 L26 98 L36 52 L41 52 L45 18 L48 18 Z" fill="#4b3a2f"/><rect x="36" y="50" width="28" height="4" fill="#6b5344"/><rect x="40" y="80" width="20" height="4" fill="#6b5344"/><path d="M44 30 L56 44 M56 30 L44 44 M40 58 L60 78 M60 58 L40 78" stroke="#8a6d5a" stroke-width="1" opacity=".7"/><path d="M42 82 Q50 72 58 82" fill="none" stroke="#2b2119" stroke-width="2"/>`);
  I.burj = () => { const g = uid(); return svg(`<path d="M50 0 L52 22 L55 46 L59 72 L62 100 L38 100 L41 72 L45 46 L48 22 Z" fill="url(#${g})"/><path d="M38 100 L32 78 L41 68 Z M62 100 L68 78 L59 68 Z" fill="#475569"/><path d="M50 10 V100" stroke="#e2e8f0" stroke-width=".6" opacity=".4"/><path d="M46 40 H54 M44 56 H56 M43 72 H57 M41 88 H59" stroke="#cbd5e1" stroke-width=".8" opacity=".5"/>`, lg(g, [[0, '#e2e8f0'], [1, '#64748b']], 0, 0, 0, 1)); };
  I.asteroid = ({ seed = 17, c1 = '#a8a29e', c2 = '#44403c', craters = 5 } = {}) => {
    const R = rnd(seed), g = uid(); let cr = '';
    for (let i = 0; i < craters; i++) { const a = R() * TAU, d = R() * 24, x = 50 + d * Math.cos(a), y = 50 + d * Math.sin(a), r = 3 + R() * 6; cr += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#000" opacity=".3"/><circle cx="${f1(x - r * .25)}" cy="${f1(y - r * .25)}" r="${f1(r * .6)}" fill="#fff" opacity=".07"/>`; }
    return svg(`<path d="${blobPath(50, 50, 40, R, .14, 11)}" fill="url(#${g})"/>${cr}`, rg(g, [[0, c1], [1, c2]], `cx="40%" cy="35%" r="70%"`));
  };
  I.everest = () => svg(`<path d="M0 96 L22 56 L36 74 L56 24 L76 58 L100 96 Z" fill="#475569"/><path d="M56 24 L46 44 L52 42 L58 48 L64 44 L70 48 Z" fill="#f8fafc"/><path d="M22 56 L16 66 L22 64 L28 68 L30 66 Z" fill="#e2e8f0"/><path d="M56 24 L76 58 L100 96 L60 96 Z" fill="#334155" opacity=".6"/><path d="M0 96 L100 96" stroke="#1e293b" stroke-width="3"/>`);
  /* Fosa de las Marianas: un corte del océano. El cuadro es la profundidad: la superficie del mar está en y = 0 y el
     punto más hondo, en y = 100. Las franjas son las zonas del océano, cada una a su profundidad (200, 1 000, 4 000 y
     6 000 m), y las marcas de la izquierda van cada 2 km. El perfil del fondo es un esquema comprimido a lo ancho: la
     fosa de verdad es mucho más ancha que honda. La roca sigue un poco por debajo del cuadro, para que la fosa no
     parta el dibujo en dos. m: la profundidad del catálogo, en metros. */
  I.mariana = ({ m = 10900 } = {}) => {
    const y = d => +(d / m * 100).toFixed(2), g = uid(), y0 = y(m - 600), yc = +((800 - 2 * y0) / 6).toFixed(2);
    const Z = [[0, '#6fd3f5'], [200, '#3d9ddd'], [1000, '#2168b3'], [4000, '#16448c'], [6000, '#0e2d69']];
    const bandas = Z.map(([d, col], k) => `<rect x="0" y="${y(d)}" width="100" height="${+(y(k + 1 < Z.length ? Z[k + 1][0] : m) - y(d) + .1).toFixed(2)}" fill="${col}"/>`).join('');
    const lineas = Z.slice(1).map(([d]) => `M0 ${y(d)} H100`).join(' ');
    const perfil = `M0 ${y(3300)} C14 ${y(3400)} 26 ${y(3800)} 34 ${y(5000)} C40 ${y(5900)} 44 ${y(9000)} 47 ${y0} C48.5 ${yc} 51.5 ${yc} 53 ${y0} C56 ${y(9000)} 60 ${y(6900)} 68 ${y(6100)} C76 ${y(5500)} 88 ${y(5600)} 100 ${y(5900)}`;
    const marcas = [2, 4, 6, 8, 10].map(k => `<path d="M0 ${y(k * 1000)} h3.2" stroke="#f1f5f9" stroke-width=".7"/><text x="4.4" y="${+(y(k * 1000) + 1.5).toFixed(2)}" font-size="4.2" font-weight="600" font-family="system-ui,sans-serif" fill="#f1f5f9">${k}${k === 2 ? ' km' : ''}</text>`).join('');
    return svg(`${bandas}<path d="${lineas}" fill="none" stroke="#e0f2fe" stroke-width=".45" stroke-dasharray="1.6 1.6" opacity=".55"/><path d="${perfil} V102.5 H0 Z" fill="url(#${g})"/><path d="${perfil}" fill="none" stroke="#e7c9a0" stroke-width=".8" opacity=".75"/><path d="M0 .5 H100" stroke="#e0f7ff" stroke-width="1" opacity=".9"/>${marcas}`, lg(g, [[0, '#a07a52'], [.45, '#6b4a31'], [1, '#33231a']], 0, 0, 0, 1));
  };
  I.manhattan = () => svg(`<rect x="0" y="0" width="100" height="100" fill="#0c4a6e" opacity=".55"/><g transform="rotate(-62 50 50)"><rect x="8" y="40" width="84" height="20" rx="9" fill="#a3a3a3"/><path d="M16 40 V60 M24 40 V60 M32 40 V60 M40 40 V60 M48 40 V60 M56 40 V60 M64 40 V60 M72 40 V60 M80 40 V60 M8 47 H92 M8 53 H92" stroke="#525252" stroke-width=".8"/><rect x="40" y="43" width="18" height="14" rx="1" fill="#4ade80" opacity=".9"/></g>`);
  I.olympus = () => { const g = uid(); return svg(`<circle cx="50" cy="50" r="48" fill="url(#${g})"/><circle cx="50" cy="50" r="48" fill="none" stroke="#fca5a5" stroke-width="1" opacity=".5"/><circle cx="50" cy="50" r="34" fill="none" stroke="#fecaca" stroke-width=".8" opacity=".3"/><circle cx="50" cy="50" r="20" fill="none" stroke="#fecaca" stroke-width=".8" opacity=".3"/><ellipse cx="50" cy="48" rx="9" ry="7" fill="#7f1d1d"/><ellipse cx="54" cy="52" rx="5" ry="4" fill="#450a0a"/>`, rg(g, [[0, '#f97316'], [.6, '#c2410c'], [1, '#7c2d12']])); };
  I.iberia = () => { const p = 'M8 18 L22 12 L40 10 L58 11 L72 12 L80 24 L76 40 L72 52 L74 60 L66 70 L58 76 L46 78 L36 80 L28 74 L18 70 L6 66 L4 50 L6 34 Z'; return svg(`<rect x="0" y="0" width="100" height="100" fill="#0c4a6e" opacity=".5"/><path d="${p}" fill="#84cc16"/><path d="${p}" fill="none" stroke="#ecfccb" stroke-width=".8" opacity=".7"/><path d="M30 30 L46 28 L62 32" fill="none" stroke="#a16207" stroke-width="1.5" opacity=".6"/><path d="M20 64 L36 60 L50 62" fill="none" stroke="#a16207" stroke-width="1.5" opacity=".5"/>`); };
  /* Gran Barrera de Coral: un mapa con el norte arriba, a la escala del cuadro (el lado son los 2 300 km del catálogo).
     tierra y arrecifes son caminos SVG ya proyectados, que vienen del catálogo (datos de Natural Earth). La tierra es
     Queensland, con el sur de Nueva Guinea arriba; los arrecifes van con un trazo más grueso que su anchura real, que
     a esta escala no se vería. */
  I.reef = ({ tierra = '', arrecifes = '' } = {}) => svg(`<rect x="0" y="0" width="100" height="100" fill="#075985"/><path d="${tierra}" fill="#7d9a4b"/><path d="${arrecifes}" fill="none" stroke="#5eead4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".28"/><path d="${arrecifes}" fill="none" stroke="#99f6e4" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round"/>`);

  /* ---- planetas, estrellas y distancias ---- */
  I.planet = ({ c1 = '#9ca3af', c2 = '#374151', bands = [], ring: rg_ = null, spots = [], craters = 0, cap = false, seed = 1, glow = null, extra = '' } = {}) => {
    const sp = sphere(c1, c2), cp = uid(); let inner = '';
    for (const [y, h, col, op] of bands) inner += `<rect x="0" y="${y}" width="100" height="${h}" fill="${col}" opacity="${op}"/>`;
    for (const [x, y, rx, ry, col, op, rot = 0] of spots) inner += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}" opacity="${op}" transform="rotate(${rot} ${x} ${y})"/>`;
    if (craters) { const R = rnd(seed); for (let i = 0; i < craters; i++) { const a = R() * TAU, d = R() * 36, x = 50 + d * Math.cos(a), y = 50 + d * Math.sin(a), r = 2 + R() * 6; inner += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#000" opacity=".22"/><circle cx="${f1(x - r * .25)}" cy="${f1(y - r * .25)}" r="${f1(r * .7)}" fill="#fff" opacity=".07"/>`; } }
    if (cap) inner += `<ellipse cx="50" cy="8" rx="16" ry="6" fill="#fff" opacity=".85"/>`;
    inner += extra;
    let back = '', front = '', defs = sp.defs + `<clipPath id="${cp}"><circle cx="50" cy="50" r="46"/></clipPath>`;
    if (rg_) { const rc = uid(); defs += `<clipPath id="${rc}"><rect x="-60" y="50" width="220" height="120"/></clipPath>`; back = ring(rg_); front = ring(rg_, rc); }
    const glowEl = glow ? `<circle cx="50" cy="50" r="48.5" fill="none" stroke="${glow}" stroke-width="3" opacity=".5"/>` : '';
    return svg(`${back}${glowEl}${sp.fill}<g clip-path="url(#${cp})">${inner}</g>${sp.shade}${front}`, defs);
  };
  /* El resplandor de una estrella, como degradado radial: [posición, color, opacidad]. Lo dibuja el icono y, si la
     estrella lleva imagen, va también debajo de ella (ICON.glow, que usa escalas-app.js). */
  const STAR = { c2: '#fbbf24', c3: '#f97316', disc: 46, glow: 72 };
  const starGlow = (c2, c3) => [[.6, c2, .55], [.75, c3, .25], [1, c3, 0]];
  I.star = ({ c1 = '#fff', c2 = STAR.c2, c3 = STAR.c3, rays = 8, seed = 3 } = {}) => {
    const g = uid(), h = uid(); let r = '';
    for (let i = 0; i < rays; i++) { const a = i * 360 / rays + (seed * 7) % 20; r += `<line x1="50" y1="50" x2="50" y2="-22" stroke="${c2}" stroke-width="${i % 2 ? 1 : 2}" opacity="${i % 2 ? .22 : .4}" transform="rotate(${a} 50 50)" stroke-linecap="round"/>`; }
    return svg(`<circle cx="50" cy="50" r="${STAR.glow}" fill="url(#${h})"/>${r}<circle cx="50" cy="50" r="${STAR.disc}" fill="url(#${g})"/>`, rg(g, [[0, c1], [.55, c2], [1, c3]], `fx="42%" fy="40%"`) + rg(h, starGlow(c2, c3)));
  };
  I.blackhole = ({ col = '#fb923c' } = {}) => {
    const g = uid(), rc = uid(), rr = { rx: 84, ry: 17, w: 12, tilt: -14, col: `url(#${g})` };
    return svg(`${ring(rr)}<circle cx="50" cy="50" r="48" fill="${col}" opacity=".45"/><circle cx="50" cy="50" r="45" fill="#000"/><circle cx="50" cy="50" r="46" fill="none" stroke="${col}" stroke-width="2.5"/><circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/>${ring(rr, rc)}`, lg(g, [[0, col, .1], [.45, '#fff'], [.6, col], [1, col, .1]], 0, 0, 1, 0) + `<clipPath id="${rc}"><rect x="-60" y="50" width="220" height="120"/></clipPath>`);
  };
  /* Distancia: la cota va de borde a borde del cuadro, que es la distancia del catálogo, y los dos cuerpos tienen el
     centro en x = 0 y en x = 100. a y b son [tipo, radio, giro]: el radio, en unidades del cuadro, sale del catálogo
     (escalas-data.js). Un cuerpo se dibuja a su tamaño si se llega a ver; si no, queda una mota de un tamaño fijo,
     menor que cualquier cuerpo dibujado a escala, que solo dice dónde está. Las marcas de los extremos dejan libre
     el centro para no tapar el cuerpo. */
  const MOTA = .3, CUERPO = {
    tierra: (x, r, m) => `<circle cx="${x}" cy="50" r="${r}" fill="#3b82f6"/>${m ? '' : `<circle cx="${f2(x - r * .25)}" cy="${f2(50 - r * .2)}" r="${f2(r * .42)}" fill="#4ade80"/><circle cx="${x}" cy="50" r="${r}" fill="none" stroke="#bfdbfe" stroke-width="${f2(r * .12)}" opacity=".7"/>`}`,
    luna: (x, r) => `<circle cx="${x}" cy="50" r="${r}" fill="#d4d4d8"/>`,
    sol: (x, r) => `<circle cx="${x}" cy="50" r="${f2(r * 2.4)}" fill="#fde047" opacity=".28"/><circle cx="${x}" cy="50" r="${r}" fill="#fde047"/>`,
    enana: (x, r) => `<circle cx="${x}" cy="50" r="${f2(r * 2.4)}" fill="#f87171" opacity=".28"/><circle cx="${x}" cy="50" r="${r}" fill="#f87171"/>`,
    galaxia: (x, r, m, giro) => `<g transform="translate(${x} 50) rotate(${giro})"><ellipse rx="${r}" ry="${f2(r * .36)}" fill="#c7d2fe" opacity=".9"/><ellipse rx="${f2(r * .33)}" ry="${f2(r * .22)}" fill="#fff"/></g>`,
  };
  I.distance = ({ a = ['luna'], b = ['luna'], col = '#e2e8f0' } = {}) => {
    const cuerpo = (x, [tipo, r, giro = 0]) => { const m = !(r >= MOTA), q = m ? MOTA : f2(r); return [CUERPO[tipo](x, q, m, giro), q]; };
    const [ca, ra] = cuerpo(0, a), [cb, rb] = cuerpo(100, b), marca = (x, r) => { const h = f2(Math.max(3, r + 2)); return `M${x} ${f2(50 - h - 6)} V${f2(50 - h)} M${x} ${f2(50 + h)} V${f2(50 + h + 6)}`; };
    return svg(`<line x1="${f2(ra + 1)}" y1="50" x2="${f2(100 - rb - 1)}" y2="50" stroke="${col}" stroke-width="1" stroke-dasharray="3 3" opacity=".7"/><path d="${marca(0, ra)} ${marca(100, rb)}" stroke="${col}" stroke-width="1.2" opacity=".8"/>${ca}${cb}`);
  };
  /* Sistema solar a escala: el cuadro es el diámetro de la órbita de Neptuno (`ua`, en unidades astronómicas). Cada
     órbita es su elipse, con el Sol en el foco y el perihelio donde toca, vista desde el norte de la eclíptica (las
     inclinaciones, de 7° como mucho, no se dibujan), y cada planeta está donde estaba en `fecha`: longitud media de
     J2000 más lo que avanza por siglo, y la ecuación de Kepler. Los planetas y el Sol son motas: a esta escala el Sol
     mediría 0,015 unidades y Júpiter, diez veces menos. */
  I.solarsystem = ({ el = [], fecha = '2000-01-01', ua = 60.14 } = {}) => {
    const D = Math.PI / 180, u = 100 / ua, T = (Date.parse(fecha + 'T00:00:00Z') / 864e5 + 2440587.5 - 2451545) / 36525;
    const cols = ['#9ca3af', '#fcd34d', '#60a5fa', '#f87171', '#fbbf24', '#fde68a', '#67e8f9', '#60a5fa'], rp = [.3, .34, .34, .32, 2.2, 1.9, 1.5, 1.5];
    let orb = '', pl = '';
    el.forEach(([a, e, L, w, dL], i) => {
      const b = a * Math.sqrt(1 - e * e), cw = Math.cos(w * D), sw = Math.sin(w * D), cx = 50 - a * e * cw * u, cy = 50 + a * e * sw * u;
      orb += `<ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(a * u)}" ry="${f2(b * u)}" transform="rotate(${f2(-w)} ${f2(cx)} ${f2(cy)})" fill="none" stroke="#94a3b8" stroke-width="${i < 4 ? .14 : .5}" opacity="${i < 4 ? .8 : .55}"/>`;
      const M = (((L + dL * T - w) % 360) + 360) % 360 * D; let E = M;
      for (let k = 0; k < 12; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      const x = a * (Math.cos(E) - e), y = b * Math.sin(E);
      pl += `<circle cx="${f2(50 + (x * cw - y * sw) * u)}" cy="${f2(50 - (x * sw + y * cw) * u)}" r="${rp[i]}" fill="${cols[i]}"/>`;
    });
    const g = uid();
    return svg(`${orb}<circle cx="50" cy="50" r="1.6" fill="url(#${g})"/>${pl}<circle cx="50" cy="50" r=".3" fill="#fff"/>`, rg(g, [[0, '#fde047', .7], [1, '#f97316', 0]]));
  };
  I.beam = ({ col = '#e0f2fe', label = '' } = {}) => {
    const g = uid(), h = uid();
    return svg(`<line x1="4" y1="50" x2="96" y2="50" stroke="url(#${g})" stroke-width="10" opacity=".25"/><line x1="4" y1="50" x2="96" y2="50" stroke="url(#${g})" stroke-width="3"/><circle cx="6" cy="50" r="6" fill="url(#${h})"/><path d="M89 43 L97 50 L89 57" fill="none" stroke="${col}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><text x="50" y="72" text-anchor="middle" font-size="11" font-family="system-ui,sans-serif" font-weight="600" fill="${col}" opacity=".9">${label}</text>`, lg(g, [[0, '#fff'], [1, col, .35]], 0, 0, 1, 0) + rg(h, [[0, '#fff'], [.6, '#fde047'], [1, '#f97316', 0]]));
  };
  /* Heliosfera, con lo único que se ha medido de ella: los dos sitios por los que la han atravesado las Voyager. El
     cuadro es el diámetro del catálogo (`ua`) con el Sol en el centro, y el gas interestelar llega desde la izquierda.
     Cada sonda está a su distancia del Sol y a su ángulo con la dirección de la que viene ese gas (`nariz`), la
     Voyager 1 hacia arriba y la 2 hacia abajo: no es un plano del espacio, porque las dos sondas no viajan en el mismo.
     Los dos arcos pasan por los cruces de cada frontera, el choque de terminación (dentro) y la heliopausa (fuera):
     entre las dos sondas la distancia al Sol pasa de la de un cruce a la del otro de manera uniforme, y más allá siguen a trazos, porque ahí nadie ha
     medido nada. Por detrás del Sol no hay borde dibujado: cómo se cierra la heliosfera, si se cierra, no se sabe.
     El círculo pequeño es la órbita de Neptuno (`nep`, en UA) y las marcas del final de cada trayectoria, las sondas
     en `hoy`, ya fuera del cuadro. */
  I.helio = ({ sondas = [], nariz = [0, 0], ua = 241, nep = 30 } = {}) => {
    const D = Math.PI / 180, u = 100 / ua, g = uid();
    const n = [Math.cos(nariz[1] * D) * Math.cos(nariz[0] * D), Math.cos(nariz[1] * D) * Math.sin(nariz[0] * D), Math.sin(nariz[1] * D)];
    const polar = (p, s) => { const r = Math.hypot(p[0], p[1], p[2]); return [r, s * Math.acos((p[0] * n[0] + p[1] * n[1] + p[2] * n[2]) / r)]; };   // distancia y ángulo con la nariz, con signo: +, arriba
    const xy = ([r, a]) => [50 - r * Math.cos(a) * u, 50 - r * Math.sin(a) * u], P = q => { const [x, y] = xy(q); return f1(x) + ' ' + f1(y); };
    const S = sondas.map((s, i) => ({ choque: polar(s.choque, i ? -1 : 1), pausa: polar(s.pausa, i ? -1 : 1), hoy: polar(s.hoy, i ? -1 : 1) }));
    let b = '';
    if (S.length === 2) for (const [k, col, w] of [['choque', '#fde68a', .7], ['pausa', '#fde68a', 1.2]]) {
      const A = S[0][k], B = S[1][k], ext = 42 * D;
      const arco = (r, a0, a1) => { let d = ''; for (let i = 0; i <= 12; i++) d += (i ? 'L' : 'M') + P([r, a0 + (a1 - a0) * i / 12]); return d; };
      let d = ''; for (let i = 0; i <= 24; i++) d += (i ? 'L' : 'M') + P([A[0] + (B[0] - A[0]) * i / 24, A[1] + (B[1] - A[1]) * i / 24]);
      b += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" opacity=".85" stroke-linecap="round"/>`;
      b += `<path d="${arco(A[0], A[1], A[1] + ext)}${arco(B[0], B[1], B[1] - ext)}" fill="none" stroke="${col}" stroke-width="${w * .8}" opacity=".4" stroke-dasharray="1.5 2"/>`;
    }
    for (const s of S) {
      const h = xy(s.hoy);
      b += `<path d="M50 50L${f1(h[0])} ${f1(h[1])}" fill="none" stroke="#e2e8f0" stroke-width=".4" opacity=".6"/><circle cx="${P(s.choque).replace(' ', '" cy="')}" r="1.3" fill="#fff"/><circle cx="${P(s.pausa).replace(' ', '" cy="')}" r="1.6" fill="#fff"/><path d="M${f1(h[0])} ${f1(h[1] - 1.8)}l1.8 1.8l-1.8 1.8l-1.8 -1.8Z" fill="#e2e8f0"/>`;
    }
    return svg(`<circle cx="50" cy="50" r="50" fill="url(#${g})"/><circle cx="50" cy="50" r="${f1(nep * u)}" fill="none" stroke="#94a3b8" stroke-width=".4" opacity=".7"/>${b}<path d="M-50 30h9M-50 50h9M-50 70h9" stroke="#60a5fa" stroke-width="1.6" opacity=".7" stroke-linecap="round"/><circle cx="50" cy="50" r="3.2" fill="#fde047" opacity=".4"/><circle cx="50" cy="50" r="1.3" fill="#fff"/>`, rg(g, [[0, '#fde68a', .3], [.7, '#f59e0b', .1], [1, '#f59e0b', 0]]));
  };
  /* Nube de Oort: una esfera de motas más poblada hacia el centro, sin hueco, que es lo que dicen los modelos (el reparto, uniforme en el radio, es un esquema) */
  I.oort = () => svg(`${dots(rnd(23), 420, 'ring', '#e2e8f0', '#93c5fd', .3, .9, { inner: 1.5, rad: 50 })}<circle cx="50" cy="50" r="1.3" fill="#fde047"/>`);
  I.nebula = ({ blobs = [], stars = 20, seed = 9, blur = 5, fil = [], extra = '' } = {}) => {
    const f = uid(), R = rnd(seed); let b = '', fl = '';
    for (const [x, y, rx, ry, col, op, rot = 0] of blobs) b += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}" opacity="${op}" transform="rotate(${rot} ${x} ${y})"/>`;
    for (const [d, col, w, op] of fil) fl += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${op}" stroke-linecap="round"/>`;
    return svg(`<g filter="url(#${f})">${b}</g>${fl}${dots(R, stars, 'sq', '#fff', null, .4, 1.3)}${extra}`, `<filter id="${f}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${blur}"/></filter>`);
  };
  /* Burbuja Local: corte de la cáscara de polvo por el plano de la Galaxia, con el Sol en el centro del cuadro y el
     centro galáctico hacia abajo (longitud 90° a la derecha). `pico`, `dentro` y `fuera` son distancias al Sol en
     pársecs cada 2° de longitud; `pc`, lo que mide el cuadro. La banda es la cáscara, de su borde interior al exterior,
     y la línea, donde el polvo es más denso. El corte no dice nada de lo que pasa por encima y por debajo del plano,
     donde la burbuja está abierta. */
  I.bubble = ({ pico = [], dentro = [], fuera = [], pc = 307 } = {}) => {
    const D = Math.PI / 180, u = 100 / pc, g = uid(), n = pico.length;
    const anillo = a => a.map((d, i) => { const l = (i + .5) * 360 / n * D; return (i ? 'L' : 'M') + f1(50 + d * Math.sin(l) * u) + ' ' + f1(50 + d * Math.cos(l) * u); }).join('') + 'Z';
    return svg(`<path d="${anillo(dentro)}" fill="url(#${g})"/><path d="${anillo(fuera)}${anillo(dentro)}" fill="#a5b4fc" fill-rule="evenodd" opacity=".3"/><path d="${anillo(pico)}" fill="none" stroke="#c7d2fe" stroke-width=".7" opacity=".85" stroke-linejoin="round"/><circle cx="50" cy="50" r="4" fill="#fde047" opacity=".3"/><circle cx="50" cy="50" r="1.6" fill="#fde047"/>`, rg(g, [[0, '#6366f1', .04], [1, '#6366f1', .12]], 'cx="50" cy="50" r="60" gradientUnits="userSpaceOnUse"'));
  };
  /* Brazo de Orión, visto desde el norte de la Galaxia: el centro galáctico queda hacia abajo y la Galaxia gira hacia
     la derecha. El cuadro (`kpc`) es la anchura del catálogo, centrado en el eje del brazo a la altura del Sol. La
     línea es la espiral ajustada al brazo y la banda difusa, su anchura medida (una desviación típica a cada lado).
     Cada punto es una región de formación estelar del brazo con la distancia medida por paralaje, en su sitio; el
     punto amarillo es el Sol, más cerca del borde interior que del eje. */
  I.arm = ({ fuentes = [], ajuste = { R0: 8.15, Rk: 8.26, bk: 9, psi: 11.4, ancho: .31 }, kpc = 1.07 } = {}) => {
    const D = Math.PI / 180, u = 100 / kpc, f = uid(), g = uid(), m = uid(), { R0, Rk, bk, psi, ancho } = ajuste;
    const R = b => Rk * Math.exp(-(b - bk) * D * Math.tan(psi * D)), Rc = R(0), X = x => f1(50 + x * u), Y = y => f1(50 - (y - Rc) * u);
    let eje = '', s = '';
    for (let b = -14; b <= 14; b += 1) eje += (eje ? 'L' : 'M') + X(R(b) * Math.sin(b * D)) + ' ' + Y(R(b) * Math.cos(b * D));
    for (const [l, lat, par] of fuentes) { const d = Math.cos(lat * D) / par; s += `<circle cx="${X(d * Math.sin(l * D))}" cy="${Y(R0 - d * Math.cos(l * D))}" r="1.5" fill="#e0e7ff"/>`; }
    return svg(`<g mask="url(#${m})"><path d="${eje}" fill="none" stroke="#818cf8" stroke-width="${f1(2 * ancho * u)}" opacity=".3" filter="url(#${f})"/><path d="${eje}" fill="none" stroke="#a5b4fc" stroke-width=".6" opacity=".7"/></g>${s}<circle cx="50" cy="${Y(R0)}" r="2.2" fill="#fde047"/><circle cx="50" cy="${Y(R0)}" r="5" fill="none" stroke="#fde047" stroke-width=".8" opacity=".7"/>`,
      `<filter id="${f}" x="-60" y="-60" width="220" height="220" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="${f1(ancho * u * .45)}"/></filter>` +
      rg(g, [[0, '#fff'], [.62, '#fff'], [1, '#000']], 'cx="50" cy="50" r="108" gradientUnits="userSpaceOnUse"') + `<mask id="${m}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="220" height="220"><rect x="-60" y="-60" width="220" height="220" fill="url(#${g})"/></mask>`);   // el brazo sigue más allá de lo que se dibuja: se desvanece en vez de cortarse
  };
  I.irregular = ({ c1 = '#dbeafe', c2 = '#60a5fa', seed = 91 } = {}) => { const R = rnd(seed), g = uid(); return svg(`<path d="${blobPath(50, 50, 40, R, .2, 10)}" fill="url(#${g})"/><ellipse cx="50" cy="50" rx="28" ry="7" fill="#fff" opacity=".35" transform="rotate(-20 50 50)"/>${dots(R, 160, 'disc', '#fff', c1, .4, 1.3, { rad: 40 })}`, rg(g, [[0, c2, .6], [1, c2, 0]])); };
  I.galaxy = ({ c2 = '#9ab4ff', c3 = '#ffd9a0', arms = 2, tilt = .55, rot = -25, bar = 0, seed = 5, dots: nd = 110 } = {}) => {
    const R = rnd(seed), core = uid(), halo = uid(); let paths = '', pts = '';
    for (let a = 0; a < arms; a++) {
      let d = '';
      for (let t = 1; t <= 5.6; t += .1) { const r = 3.2 * Math.exp(.5 * t); if (r > 48) break; const ang = t + a * TAU / arms; d += (d ? 'L' : 'M') + f1(50 + r * Math.cos(ang)) + ' ' + f1(50 + r * Math.sin(ang)); }
      paths += `<path d="${d}" fill="none" stroke="${c2}" stroke-width="9" stroke-linecap="round" opacity=".35"/><path d="${d}" fill="none" stroke="${c2}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`;
      for (let i = 0; i < nd / arms; i++) { const t = 1 + R() * 4.6, r = 3.2 * Math.exp(.5 * t) + (R() - .5) * 9; if (r > 49) continue; const ang = t + a * TAU / arms; pts += `<circle cx="${f1(50 + r * Math.cos(ang))}" cy="${f1(50 + r * Math.sin(ang))}" r="${f1(.5 + R() * 1.2)}" fill="${R() > .7 ? c3 : '#fff'}" opacity="${f1(.4 + R() * .6)}"/>`; }
    }
    const barEl = bar ? `<ellipse cx="50" cy="50" rx="${bar}" ry="${bar * .32}" fill="${c3}" opacity=".7" transform="rotate(57 50 50)"/>` : '';
    return svg(`<g transform="translate(50 50) rotate(${rot}) scale(1 ${tilt}) translate(-50 -50)"><circle cx="50" cy="50" r="49" fill="url(#${halo})"/>${paths}${barEl}${pts}<circle cx="50" cy="50" r="14" fill="url(#${core})"/></g>`, rg(core, [[0, '#fff'], [.4, c3], [1, c3, 0]]) + rg(halo, [[0, c2, .35], [1, c2, 0]]));
  };
  /* Grupo Local: cada galaxia conocida, en su sitio (escalas-grupo-local-gen.py). El cuadro es el diámetro del catálogo. Las tres espirales, discos de
     su diámetro; las enanas, que no llegarían a verse, motas todas iguales. */
  I.group = ({ mw, m31, m33, enanas = '', r = {} } = {}) => {
    const g = uid();
    const disco = (p, q) => p ? `<circle cx="${p[0]}" cy="${p[1]}" r="${f2(q * 2.6)}" fill="url(#${g})"/><circle cx="${p[0]}" cy="${p[1]}" r="${f2(q)}" fill="#fff"/>` : '';
    return svg(`<g fill="#a5b4fc">${enanas.split(' ').filter(Boolean).map(e => { const [x, y] = e.split(','); return `<circle cx="${x}" cy="${y}" r=".36"/>`; }).join('')}</g>${disco(mw, r.mw)}${disco(m31, r.m31)}${disco(m33, r.m33)}`,
      `<radialGradient id="${g}"><stop offset=".38" stop-color="#e0e7ff" stop-opacity=".5"/><stop offset="1" stop-color="#e0e7ff" stop-opacity="0"/></radialGradient>`);
  };
  I.cluster = () => {
    const R = rnd(111), h = uid(); let g = '';
    for (let i = 0; i < 18; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 42, x = f1(50 + d * Math.cos(a)), y = f1(50 + d * Math.sin(a)); g += `<ellipse cx="${x}" cy="${y}" rx="${f1(2 + R() * 4)}" ry="${f1(1 + R() * 2)}" fill="#e0e7ff" opacity="${f1(.5 + R() * .5)}" transform="rotate(${f1(R() * 180)} ${x} ${y})"/>`; }
    return svg(`<circle cx="50" cy="50" r="48" fill="url(#${h})"/>${dots(R, 180, 'disc', '#fff', '#c7d2fe', .4, 1.3)}${g}<ellipse cx="46" cy="48" rx="7" ry="5" fill="#fff" opacity=".9"/>`, rg(h, [[0, '#818cf8', .35], [1, '#818cf8', 0]]));
  };
  /* Pares de caracteres en base 36 → coordenada en medias unidades (los mapas que escriben las herramientas *-gen.js) */
  const b36 = (s, i, d) => parseInt(s.substr(i, 2), 36) / 2 - d;
  /* Vacío de Bootes: cada punto es una galaxia de SDSS de una rebanada fina centrada en el vacío (escalas-bootes-gen.js),
     en su sitio en el cielo, con el norte arriba. El cuadro es el diámetro del catálogo. Solo hay galaxias dentro de un
     círculo algo mayor que el cuadro, hasta donde el catálogo cubre el cielo entero: fuera de él no hay nada dibujado
     porque no hay datos, no porque no haya galaxias, y por eso los puntos se apagan al acercarse a ese límite (`campo`).
     No se dibuja ningún borde: el vacío no lo tiene. */
  I.voidf = ({ gal = '', campo = 61.5 } = {}) => {
    let s = '';
    for (let i = 0; i + 4 <= gal.length; i += 4) { const x = b36(gal, i, 16), y = b36(gal, i + 2, 16), d = Math.hypot(x - 50, y - 50); s += `<circle cx="${x}" cy="${y}" r=".62"${d > campo - 7 ? ` opacity="${f2(Math.max(.15, (campo - d) / 7))}"` : ''}/>`; }
    return svg(`<g fill="#e0e7ff" opacity=".9">${s}</g>`);
  };
  /* Laniakea: líneas de corriente del campo de velocidades de las galaxias (escalas-laniakea-gen.js), proyectadas sobre
     el plano supergaláctico. Cada línea sale de un punto de la cuenca y sigue el flujo hasta donde acaba, y todas acaban
     en el mismo sitio: eso es el supercúmulo. El punto amarillo es la Vía Láctea. */
  I.laniakea = ({ lineas = '', mw = [50, 50], atractor = [50, 50] } = {}) => {
    let f = '';
    for (const l of lineas.split(' ')) { if (!l) continue; let d = ''; for (let i = 0; i + 4 <= l.length; i += 4) d += (i ? 'L' : 'M') + b36(l, i, 60) + ' ' + b36(l, i + 2, 60); f += d; }
    return svg(`<path d="${f}" fill="none" stroke="#818cf8" stroke-width=".55" opacity=".55" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${atractor[0]}" cy="${atractor[1]}" r="5" fill="#c7d2fe" opacity=".25"/><circle cx="${atractor[0]}" cy="${atractor[1]}" r="1.8" fill="#fff" opacity=".9"/><circle cx="${mw[0]}" cy="${mw[1]}" r="1.7" fill="#fde047"/><circle cx="${mw[0]}" cy="${mw[1]}" r="4" fill="none" stroke="#fde047" stroke-width=".7" opacity=".7"/>`);
  };
  /* Gran Muralla de Hércules-Corona Boreal: no hay mapa de ella. Lo que hay son estallidos de rayos gamma, y cada punto
     es uno, puesto donde está (`pts`, ya en unidades del cuadro: ver escalas-data.js). El cuadro es la longitud del
     catálogo. */
  I.bursts = ({ pts = [] } = {}) => {
    const g = uid();
    return svg(pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="url(#${g})"/><circle cx="${x}" cy="${y}" r="1.3" fill="#fff"/>`).join(''), rg(g, [[0, '#c7d2fe', .6], [1, '#818cf8', 0]]));
  };
  I.universe = () => { const g = uid(); return svg(`<circle cx="50" cy="50" r="48" fill="url(#${g})"/>${webLines(151, 44, '#a5b4fc', 44)}<circle cx="50" cy="50" r="48" fill="none" stroke="#c7d2fe" stroke-width="1.2" opacity=".7"/><circle cx="50" cy="50" r="2.2" fill="#fde047"/>`, rg(g, [[0, '#1e1b4b', .9], [.85, '#312e81', .6], [1, '#6366f1', .1]])); };

  /* imagen propia (PNG/WebP/JPG/SVG) incrustada como data URI; el objeto ocupa todo el cuadro */
  I.image = ({ src = '', fit = 'meet', round = false } = {}) => {
    const cp = uid();
    return svg(`<image href="${src}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid ${fit}"${round ? ` clip-path="url(#${cp})"` : ''}/>`, round ? `<clipPath id="${cp}"><circle cx="50" cy="50" r="50"/></clipPath>` : '');
  };

  /* glow(spec): el resplandor que lleva debajo la imagen de un objeto cuyo icono es una estrella, o null. k es el radio
     del resplandor en radios del disco; stops, el degradado de 0 (el centro) a 1 (ese radio). */
  const glow = spec => { if (spec[0] !== 'star') return null; const o = spec[1] || {}; return { k: STAR.glow / STAR.disc, stops: starGlow(o.c2 || STAR.c2, o.c3 || STAR.c3) }; };
  return { make: spec => { const [name, opts] = spec; return (I[name] || I.particle)(opts || {}); }, names: Object.keys(I), glow };
})();
