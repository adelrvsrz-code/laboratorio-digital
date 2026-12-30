/* Datos de «Vacío para quién». Sin texto: todo lo que se lee está en atomo-textos.<idioma>.js.
   La física (cuánto cruza un muro sin tocar nada, el átomo de hidrógeno) está en atomo-fis.js; la tabla de las nubes de la
   sala 2, en atomo-nube.js, que se genera; y lo que viene de otras exposiciones (el diámetro de la Tierra, la distancia a
   Próxima y los nombres de los elementos) lo lee atomo-partes.js de sus archivos al ensamblar. Aquí va lo que la exposición
   elige enseñar, y cada dato con su fuente. Qué se leyó, dónde y cuándo, en atomo-NOTAS.md. */

/* vistas: la sala 1 es «muro» y la sala 2, «pisos». Son también el enlace (#pisos). */
const VISTAS = ['muro', 'pisos'];

/* ---------- sala 1: el muro ---------- */
/* De qué puede ser el muro. rho, la densidad, en g/cm3, y za, el cociente Z/A: los dos, de las tablas con que el NIST
   acompaña sus coeficientes de atenuación de rayos X (Hubbell y Seltzer; tabla 1, elementos, y tabla 2, compuestos: «Water,
   Liquid»), leídas el 30-12-2026. Ze, los electrones de su unidad, que es un átomo o, en el agua, una molécula. De za sale la
   masa de esa unidad (Ze/za: 18,015; 207,20 y 196,97 g/mol). nucleos, los de la molécula de agua: [Z, N, cuántos], con el
   isótopo más abundante de cada uno. tinte, su color en el dibujo. */
const MATERIALES = [
  { id: 'agua', rho: 1.000, za: .55508, Ze: 10, nucleos: [[1, 0, 2], [8, 8, 1]], tinte: '95,179,255' },
  { id: 'plomo', rho: 11.35, za: .39575, Ze: 82, tinte: '170,178,214' },
  { id: 'oro', rho: 19.32, za: .40108, Ze: 79, tinte: '255,209,102' },
];

/* Los neutrinos de la fusión de dos protones en el Sol. emax, hasta dónde llega su energía, en MeV (Vitagliano, Tamborra y
   Raffelt, 2020, arXiv:1910.11878). sin2, sen²θ_W a energía cero: 0,23868(5)(2) (Erler y Ferro-Hernández, 2018,
   arXiv:1712.09146). Con un electrón, lo medido por Borexino (2019, arXiv:1707.09279): porDia, choques al día en 100
   toneladas, 134 ± 10 (+6 −10); electrones, los que hay en esas 100 toneladas; flujo, el de neutrinos de esa clase que
   llega a la Tierra, por cm2 y segundo. Con un núcleo entero nadie lo ha medido a esta energía: COHERENT lo midió entre
   16 y 53 MeV (2017, arXiv:1708.01294); aquí es la fórmula, y por eso todo lo de los neutrinos es cálculo. */
/* Dónde se ha medido el choque de un neutrino con un núcleo entero, para las notas (leído en sus resúmenes el 30-12-2026):
     coherent  el primero: COHERENT (2017, arXiv:1708.01294), con neutrinos de entre `de` y `a` MeV
     conus     CONUS+ (2026, arXiv:2610.37318), con los antineutrinos de la central nuclear de Leibstadt sobre germanio:
               contados, [choques, margen], frente a los esperados con la fórmula, [choques, margen]
     sol       con neutrinos del Sol, los del boro 8, que llegan a energías mucho mayores que los de la fusión de dos
               protones: los primeros indicios, sin llegar a detección, de XENONnT (arXiv:2408.02877, 2,73 σ) y PandaX-4T
               (arXiv:2407.10892, 2,64 σ), los dos sobre xenón y de `ano`
     si        el tanto por ciento de cambio en el choque con el núcleo con que la nota dice cuánto cambiaría el camino */
const MEDIDO = { coherent: { ano: 2017, de: 16, a: 53 }, conus: { ano: 2026, contados: [1565, 155], esperados: [1701, 198] }, sol: { ano: 2024 }, si: 10 };
const NEUTRINO = { emax: .423, sin2: .23868, porDia: 134, electrones: 3.307e31, flujo: 5.98e10 };

/* Lo que se lanza contra el muro, de arriba abajo en el dibujo. tipo: 'libre', sin carga, cruza sin enterarse hasta que
   toca algo; 'frena', con carga, pierde energía por el camino hasta pararse; 'mano', la de quien mira. z, el nivel de
   certeza de su cifra en cada material (CERTEZAS). tinte, su color.
     neutrino  con: 'nu', la cuenta de NEUTRINO
     neutron   de `v` metros por segundo, que son `ev` electronvoltios. sigma, en barns: en plomo y en oro, lo que dispersa (dis) y lo que
               absorbe (abs) cada átomo, de la tabla de Sears (1992) que mantiene el NIST, leída el 30-12-2026; en agua, por
               molécula, la medida de Neill, Russell y Brown (1968), leída en EXFOR (14218): dos puntos [eV, barns] entre los
               que cae esa energía
     rayosx    de `kev` kiloelectronvoltios. mu, el coeficiente de atenuación μ/ρ, en cm2/g, de las tablas del NIST (Hubbell y Seltzer),
               leídas el 30-12-2026
     electron  de `e` MeV. alcance, en g/cm2: el camino que recorre hasta pararse («CSDA range») de las tablas ESTAR del NIST,
               leídas el 30-12-2026. Es camino y no hondura: un electrón va dando tumbos y se queda antes
     alfa      de `e` MeV y carga Z. alcance, en g/cm2: la hondura media a la que se para («projected range») de las tablas
               ASTAR del NIST, leídas el 30-12-2026; csda, su camino, de la misma tabla, para la comprobación
     de        qué es su alcance: 'camino', lo que recorre, o 'hondura', hasta dónde llega
     reparto   de las dos: entre qué partes del alcance se van parando, por igual. Es un SUPUESTO de la exposición, no un
               dato: de los electrones no he leído ninguna curva de transmisión, y por eso su cifra es de modelo ('mod'); de
               las alfas solo cuenta en una franja del 3 % a cada lado del alcance
     cero      desde cuántas veces el alcance se dice «0» y no «menos de 1» (ATOMO.dice). Véase atomo-NOTAS.md
     mano      su 0 no sale de una tabla ni de una cuenta: es un SUPUESTO de la exposición ('mod'), que la mano y el muro
               siguen enteros. La nota «mano» dice cuál es y qué deja fuera */
const COSAS = [
  { id: 'neutrino', tipo: 'libre', con: 'nu', tinte: '#b794f6', z: { agua: 'calc', plomo: 'calc', oro: 'calc' } },
  { id: 'neutron', tipo: 'libre', con: 'sigma', v: 2200, ev: .0253, tinte: '#7ee8a2', z: { agua: 'med', plomo: 'ref', oro: 'ref' },
    sigma: { agua: { medida: [[.02512, 107.902], [.0263, 106.216]] }, plomo: { dis: 11.118, abs: .171 }, oro: { dis: 7.75, abs: 98.65 } } },
  { id: 'rayosx', tipo: 'libre', con: 'mu', kev: 60, tinte: '#5fb3ff', z: { agua: 'ref', plomo: 'ref', oro: 'ref' }, mu: { agua: .2059, plomo: 5.021, oro: 4.528 } },
  { id: 'electron', tipo: 'frena', de: 'camino', e: 1, tinte: '#5ee0ff', z: { agua: 'mod', plomo: 'mod', oro: 'mod' }, alcance: { agua: .4367, plomo: .7843, oro: .7762 }, reparto: [0, 1], cero: 2 },
  { id: 'alfa', tipo: 'frena', de: 'hondura', e: 5.5, Z: 2, tinte: '#ffd166', z: { agua: 'ref', plomo: 'ref', oro: 'ref' }, alcance: { agua: 4.318e-3, plomo: 1.791e-2, oro: 1.812e-2 },
    csda: { agua: 4.344e-3, plomo: 1.921e-2, oro: 1.971e-2 }, reparto: [.97, 1.03], cero: 2 },
  { id: 'mano', tipo: 'mano', tinte: '#ff9a6a', z: { agua: 'mod', plomo: 'mod', oro: 'mod' } },
];

/* El mando del grosor: los de una serie redonda en cada potencia de diez, en metros, de 10^desde a 10^hasta, y después en
   años luz hasta `al`. La casilla más cercana a cada hito da su grosor justo; los hitos son de otras exposiciones (VECINAS,
   de atomo-partes.js): el diámetro de la Tierra y la distancia a Próxima. Los grosores los hace ATOMO.casillas. */
const MURO = { serie: [1, 1.25, 1.6, 2, 2.5, 3.2, 4, 5, 6.3, 8], desde: -7, hasta: 15, al: 100, hitos: ['tierra', 'proxima'] };

/* cuántos granos lleva cada calle: lo que se dice «de cada 100» son ellos */
const GRANOS = 100;

/* La lámina de Geiger y Marsden, como la cuenta Rutherford en 1911 (Phil. Mag. 21, 669): «about 1 in 20,000» partículas
   alfa desviadas 90° de media por una lámina de oro de «about 0.00004 cm». Es una medida, y solo se dice en esa escena. */
/* ano: el del artículo de Geiger y Marsden que Rutherford cita (Proc. Roy. Soc. 82, 495); grados: el ángulo medio que dice */
const LAMINA = { m: 'oro', g: 4e-7, c: 'alfa', de: 20000, Z: 79, ano: 1909, grados: 90 };

/* Los ejemplos de la sala 1: de qué es el muro, su grosor (g, en metros, o el hito que lo da) y qué se mira. Son situaciones
   elegidas; lo que sale de ellas es lo que dice cada calle. El pulsado no se guarda: es el que coincide con los tres mandos. */
const CASOS = [
  { id: 'muro', m: 'plomo', g: .1, c: 'neutron' },
  { id: 'delantal', m: 'plomo', g: 5e-4, c: 'rayosx' },
  { id: 'tu', m: 'agua', g: .2, c: 'rayosx' },
  { id: 'lamina', m: 'oro', g: 4e-7, c: 'alfa' },
  { id: 'tierra', m: 'plomo', hito: 'tierra', c: 'neutrino' },
  { id: 'proxima', m: 'plomo', hito: 'proxima', c: 'neutrino' },
];

/* ---------- sala 2: los pisos ---------- */
/* El borde de la nube es un convenio: el radio en que la densidad baja a 0,001 electrones por radio de Bohr al cubo (Rahm,
   Hoffmann y Ashcroft, Chem. Eur. J. 22, 14625, 2016, que siguen a Boyd). Es el `corte` de la tabla (atomo-nube.js). De ese
   artículo se toma el convenio, no sus radios: los de aquí salen de la cuenta de atomo-scf.js.
   puntos, los que se dibujan en una pantalla estrecha y en una ancha; semilla, la del azar que los reparte; tintes, el color
   de cada piso; marcasZ, los átomos con cifra en el eje de la gráfica, y marcaR, el radio que la lleva en el otro eje, en
   picómetros; regla, lo que mide la regla del dibujo, en picómetros; con y sin, el color de cada curva. */
const PISOS = { puntos: [1100, 1700], semilla: 1000, tintes: ['#b794f6', '#5ee0ff', '#7ee8a2', '#ffd166'], marcasZ: [1, 10, 18, 26], marcaR: 200, regla: 100, con: '#5ee0ff', sin: '#ff9a6a' };

/* El tamaño del electrón, para una nota: cota, por debajo de qué longitud no se le ha visto estructura, en metros (Bourilkov,
   2001, Phys. Rev. D 64, 071701, arXiv:hep-ph/0002172: 2,8·10^-19 m, con un 95 % de confianza). */
const ELECTRON = { cota: 2.8e-19 };

/* ---------- la escena de partida ---------- */
/* Sala 1: m, de qué es el muro; g, su grosor, en metros (una casilla del mando); c, qué se mira. Sala 2: z, cuántos
   electrones tiene el átomo; sin, si se ha quitado el principio de exclusión. */
const INICIAL = { m: 'plomo', g: .1, c: 'neutron', z: 11, sin: false };

/* Niveles de certeza (los nombres, en los textos):
     mat   resultado exacto                        med   medida
     ref   dato o resultado de referencia          calc  cálculo: sale de una fórmula
     mod   modelo: un supuesto, o algo que no se puede medir
     conv  convenio: se acuerda, no se mide        eje   ejemplo elegido para la exposición */
const CERTEZAS = ['mat', 'med', 'ref', 'calc', 'mod', 'conv', 'eje'];

/* «Fuera de la pantalla». cifras: las que dice el texto de cada nota, en cualquier idioma; atomo-check.js recalcula las
   que salen de la cuenta y exige que el texto diga estas y solo estas. */
const NOTAS = [
  { id: 'pasar', z: 'conv', cifras: [100, 99, 0, 1, 1, 30] },
  { id: 'materiales', z: 'ref', cifras: [1, 11.35, 19.32, 0.31, 0.26] },
  { id: 'neutrinos', z: 'calc', cifras: [2, 0.42, 2, 6.4, 2] },
  { id: 'medido', z: 'med', cifras: [2019, 500, 2017, 16, 53, 2026, 1565, 155, 1701, 198, 2024] },
  { id: 'falta', z: 'calc', cifras: [2, 10] },
  { id: 'neutrones', z: 'ref', cifras: [2200, 1992, 1968, 107.6, 2.7, 1.6, 2.8] },
  { id: 'rayosx', z: 'ref', cifras: [60, 4.9, 0.18, 0.11] },
  { id: 'cargadas', z: 'ref', cifras: [1, 4.4, 0.69, 0.4, 5.5, 43, 16, 9.4, 3, 0, 1] },
  { id: 'mano', z: 'mod', cifras: [0, 2] },
  { id: 'lamina', z: 'med', cifras: [1909, 0.4, 1, 20000, 90, 1911, 1, 31000, 90] },
  { id: 'ejemplos', z: 'eje', cifras: [6, 1, 2, 2] },
  { id: 'famosa', z: 'calc', cifras: [4, 1e15, 100, 152, 1, 6e15] },
  { id: 'borde', z: 'conv', cifras: [0.001, 2016, 7] },
  { id: 'cuenta', z: 'calc', cifras: [5, 26] },
  { id: 'sin', z: 'mod', cifras: [236, 37] },
  { id: 'solidez', z: 'ref', cifras: [1967] },
  { id: 'electron', z: 'med', cifras: [0.00028, 3000, 0.84, 1836] },
];

/* Recorrido guiado. Cada parada fija una vista y todo lo de ella, para que dé lo mismo llegar hacia delante que hacia
   atrás: en «muro», m, g (o el hito que lo da) y c; en «pisos», z y sin. */
const RECORRIDO = [
  { id: 'muro', vista: 'muro', m: 'plomo', g: .1, c: 'neutron' },
  { id: 'delantal', vista: 'muro', m: 'plomo', g: 5e-4, c: 'rayosx' },
  { id: 'tu', vista: 'muro', m: 'agua', g: .2, c: 'rayosx' },
  { id: 'lamina', vista: 'muro', m: 'oro', g: 4e-7, c: 'alfa' },
  { id: 'neutrino', vista: 'muro', m: 'plomo', g: .1, c: 'neutrino' },
  { id: 'tierra', vista: 'muro', m: 'plomo', hito: 'tierra', c: 'neutrino' },
  { id: 'proxima', vista: 'muro', m: 'plomo', hito: 'proxima', c: 'neutrino' },
  { id: 'mano', vista: 'muro', m: 'plomo', g: .1, c: 'mano' },
  { id: 'hidrogeno', vista: 'pisos', z: 1, sin: false },
  { id: 'pisos', vista: 'pisos', z: 11, sin: false },
  { id: 'sin', vista: 'pisos', z: 26, sin: true },
  { id: 'helio', vista: 'pisos', z: 2, sin: true },
  { id: 'mesa', vista: 'pisos', z: 26, sin: false },
];
