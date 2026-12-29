/* Base compartida del laboratorio: el universo de referencia. Un modelo ΛCDM plano con los valores de Planck 2018
   (Planck Collaboration, A&A 641, A6, 2020: TT,TE,EE+lowE+lensing). Funciones puras, sin DOM: se cargan igual en el
   navegador y en Node. Lo usan la nota del universo observable (notas-data.js: la edad, el borde y el fondo cósmico) y
   «Qué verían hoy de nosotros» (mirada-*: por dónde va hoy la luz que salió hace un tiempo, de cuándo es la que llega
   hoy a un sitio y cuánto se ha estirado el universo mientras tanto).
     COSMOS.H0, Om, z, rh2    los parámetros: H0 en km/s/Mpc; Om, densidad de materia; z, desplazamiento al rojo de la última
                              dispersión; rh2, densidad de radiación (fotones a 2,7255 K y tres neutrinos sin masa,
                              N = 3,046) por h²
     COSMOS.MPC, ANO, C       un megapársec en metros, el año juliano en segundos y la velocidad de la luz en m/s
     COSMOS.Or, OL            la radiación y la energía oscura, que se deducen: el modelo es plano
     COSMOS.tH                1/H0 en años; en años luz, la distancia de Hubble, c/H0
     COSMOS.edad              la edad del universo, en años
     COSMOS.borde             de dónde nos llega hoy la luz más antigua (horizonte de partículas), en años luz de hoy
     COSMOS.sucesos           hasta dónde llegará, por mucho que se espere, la luz que sale hoy (horizonte de sucesos), en
                              años luz de hoy
     COSMOS.deZ(z)            { t, d } de lo que se ve con desplazamiento al rojo z: t, los años que ha viajado su luz; d, a
                              cuántos años luz está hoy
     COSMOS.dDeT(t)           la luz que salió hace t años, a cuántos años luz está hoy de donde salió
     COSMOS.tDeD(d)           la luz que llega hoy a d años luz de donde salió, hace cuántos años que salió
     COSMOS.zDeD(d)           el desplazamiento al rojo con que se ve lo que hoy está a d años luz: lo que el universo se ha
                              estirado, 1 + z veces, mientras su luz venía (y lo mismo, mientras iba la nuestra hacia allí)
     COSMOS.dist(a)           la distancia de hoy, en años luz, a lo que emitió cuando el universo medía a veces lo de hoy
                              (a = 0: el borde)
     COSMOS.con({ H0, Om })   el mismo modelo con otros parámetros (los que no se den, los de Planck)
   La distancia es la de hoy (comóvil): la que habría si se pudiera parar el universo y medirla. Va y vuelve igual: la luz
   que salió de aquí hace t años está hoy tan lejos como el sitio del que hoy nos llega luz de hace t años.
   Es un modelo: sus cifras cambian con H0, que dos maneras de medirlo dan distinto. Cerca no cambia nada: hasta unos
   millones de años luz, los años de viaje y los años luz son el mismo número. */
const COSMOS = (() => {
const MPC = 3.0856775814913673e22, ANO = 31557600, C = 299792458;
const PLANCK = { H0: 67.4, Om: 0.315, z: 1090, rh2: 2.473e-5 * (1 + 0.2271 * 3.046) };
/* integral de f entre a y b por la regla de Simpson con n tramos (n par) */
function simpson(f, a, b, n) { let s = f(a) + f(b); const d = (b - a) / n; for (let i = 1; i < n; i++) s += f(a + i * d) * (i % 2 ? 4 : 2); return s * d / 3; }
/* y entre dos puntos de una tabla creciente, en línea recta */
function entre(X, Y, x) {
  let a = 0, b = X.length - 1; if (x <= X[0]) return Y[0]; if (x >= X[b]) return Y[b];
  while (b - a > 1) { const m = (a + b) >> 1; if (X[m] <= x) a = m; else b = m; }
  return Y[a] + (Y[b] - Y[a]) * (x - X[a]) / (X[b] - X[a]);
}
function modelo(p) {
  const H0 = p.H0, Om = p.Om, h = H0 / 100, Or = p.rh2 / (h * h), OL = 1 - Om - Or;
  const tH = MPC / (H0 * 1e3) / ANO;
  const E = a => Math.sqrt(Or / a ** 4 + Om / a ** 3 + OL);            /* H/H0 cuando el universo medía a veces lo de hoy */
  /* con a = x², las integrales de dt = da/(a·H) y de c·dt/a quedan sin singularidad en el origen */
  const E2 = a => Or + Om * a + OL * a ** 4;                           /* a⁴·H²/H0² */
  const edadHasta = a => tH * simpson(x => 2 * x ** 3 / Math.sqrt(E2(x * x)), 0, Math.sqrt(a), 20000);
  const dist = desde => tH * simpson(x => 2 * x / Math.sqrt(E2(x * x)), Math.sqrt(desde), 1, 20000);
  const edad = edadHasta(1), borde = dist(0);
  const sucesos = tH * simpson(y => 1 / Math.sqrt(Or * y ** 4 + Om * y ** 3 + OL), 0, 1, 20000);      /* y = 1/a, de hoy en adelante */
  /* La tabla: de hoy hacia atrás, a pasos iguales de u = ln a, lo que ha viajado la luz (T) y lo lejos que está hoy (D).
     Llega hasta a = A0; lo de antes, que es menos de un año de la vida del universo, se cierra con la edad y el borde.
     De la tabla no se leen T y D sino lo que se apartan una de otra (EX = D/T − 1 y FA = 1 − T/D), que cerca de hoy crecen
     en línea recta desde cero: así, a un año luz, la distancia sale igual al tiempo con todas sus cifras, y no de una resta. */
  const A0 = 1e-6, N = 6000, paso = Math.log(A0) / N, T = [0], D = [0], EX = [0], FA = [0];
  const ft = u => 1 / E(Math.exp(u)), fd = u => 1 / (Math.exp(u) * E(Math.exp(u)));
  for (let i = 0; i < N; i++) {
    const u0 = i * paso, u1 = u0 + paso, um = (u0 + u1) / 2, k = -paso / 6 * tH;
    T.push(T[i] + k * (ft(u0) + 4 * ft(um) + ft(u1))); D.push(D[i] + k * (fd(u0) + 4 * fd(um) + fd(u1)));
    EX.push(D[i + 1] / T[i + 1] - 1); FA.push(1 - T[i + 1] / D[i + 1]);
  }
  T.push(edad); D.push(borde); EX.push(borde / edad - 1); FA.push(1 - edad / borde);
  /* lo que se ve con un desplazamiento al rojo dado se integra entero, sin tabla: son unas pocas llamadas */
  function deZ(z) {
    if (!(z > 0)) return { t: 0, d: 0 };
    const u = -Math.log1p(z);
    return { t: tH * simpson(ft, u, 0, 2000), d: tH * simpson(fd, u, 0, 2000) };
  }
  /* Y al revés, de la distancia de hoy al desplazamiento al rojo: la tabla dice por dónde cae y dos pasos de Newton con la
     integral entera lo afinan (la distancia crece con z a razón de tH/E). Más allá del borde no se ve nada: infinito. */
  function zDeD(d) {
    if (!(d > 0)) return 0;
    if (d >= D[N]) return d >= borde ? Infinity : 1 / A0 - 1;
    let i = 0, j = N; while (j - i > 1) { const m = (i + j) >> 1; if (D[m] <= d) i = m; else j = m; }
    let z = Math.expm1(-(i + (d - D[i]) / (D[j] - D[i])) * paso);
    for (let k = 0; k < 2; k++) z -= (deZ(z).d - d) * E(1 / (1 + z)) / tH;
    return z;
  }
  const dDeT = t => t <= 0 ? 0 : t >= edad ? borde : t * (1 + entre(T, EX, t));
  const tDeD = d => d <= 0 ? 0 : d >= borde ? edad : d * (1 - entre(D, FA, d));
  return { H0, Om, z: p.z, rh2: p.rh2, MPC, ANO, C, Or, OL, tH, E, edad, borde, sucesos, dist, deZ, dDeT, tDeD, zDeD };
}
const base = modelo(PLANCK);
base.con = otros => modelo(Object.assign({}, PLANCK, otros));
return base;
})();
