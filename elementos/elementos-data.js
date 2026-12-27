/* Datos de «Dónde se forjó cada elemento». Sin texto: todo lo que se lee está en elementos-textos.<idioma>.js.
   Las cuentas (el reparto de cada elemento, la composición de cada cosa, el mosaico) están en elementos-mat.js; aquí
   va lo que se toma de las fuentes y lo que la exposición elige enseñar. Las fuentes, en elementos-NOTAS.md. */

/* vistas: la sala 1 es «tabla» y la sala 2, «balanza». Son también el enlace (#balanza). */
const VISTAS = ['tabla', 'balanza'];

/* Las seis fraguas, en el orden en que se reparten una casilla, de izquierda a derecha. La última se nombra por el
   proceso y no por el lugar: `lugar: false` dice que dónde ocurre sigue en debate. Ninguna lleva el color del acento
   (--tint, en elementos-styles.css), que es el de lo elegido. */
const FRAGUAS = [
  { id: 'bb', color: '#b794f6' },                 /* el Big Bang */
  { id: 'rc', color: '#7ee8a2' },                 /* rayos cósmicos que parten núcleos */
  { id: 'peq', color: '#5fb3ff' },                /* estrellas pequeñas al apagarse (gigantes de la rama asintótica) */
  { id: 'gra', color: '#ff9a6a' },                /* estrellas grandes al estallar (supernovas de colapso) */
  { id: 'ena', color: '#5ee0ff' },                /* enanas blancas que estallan (supernovas de tipo Ia) */
  { id: 'rap', color: '#ffd166', lugar: false },  /* capturas rápidas de neutrones (proceso r) */
];

/* Los 118 elementos, por número atómico. */
const SIMBOLOS = ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr '
  + 'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg '
  + 'Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' ');

/* Masa atómica estándar (IUPAC, valores abreviados, con la revisión de 2024 del circonio) de los elementos que tienen
   origen que contar. */
const PESOS = {
  H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007, O: 15.999, F: 18.998, Ne: 20.180,
  Na: 22.990, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.95, K: 39.098, Ca: 40.078,
  Sc: 44.956, Ti: 47.867, V: 50.942, Cr: 51.996, Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38,
  Ga: 69.723, Ge: 72.630, As: 74.922, Se: 78.971, Br: 79.904, Kr: 83.798, Rb: 85.468, Sr: 87.62, Y: 88.906, Zr: 91.222,
  Nb: 92.906, Mo: 95.95, Ru: 101.07, Rh: 102.91, Pd: 106.42, Ag: 107.87, Cd: 112.41, In: 114.82, Sn: 118.71, Sb: 121.76,
  Te: 127.60, I: 126.90, Xe: 131.29, Cs: 132.91, Ba: 137.33, La: 138.91, Ce: 140.12, Pr: 140.91, Nd: 144.24, Sm: 150.36,
  Eu: 151.96, Gd: 157.25, Tb: 158.93, Dy: 162.50, Ho: 164.93, Er: 167.26, Tm: 168.93, Yb: 173.05, Lu: 174.97, Hf: 178.49,
  Ta: 180.95, W: 183.84, Re: 186.21, Os: 190.23, Ir: 192.22, Pt: 195.08, Au: 196.97, Hg: 200.59, Tl: 204.38, Pb: 207.2,
  Bi: 208.98, Th: 232.04, U: 238.03,
};

/* ---------- de dónde viene cada elemento ---------- */
/* Hasta el germanio, el reparto se escribe a mano, en tantos por ciento redondeados a 5, a partir de lo que dicen las
   fuentes (elementos-NOTAS.md lo cuenta elemento a elemento):
     H, He     el helio primordial frente al helio con el que se formó el Sol (HELIO, más abajo)
     Li, Be, B Prantzos 2012: una décima parte del litio es del Big Bang, una quinta parte de rayos cósmicos y más de la
               mitad de estrellas pequeñas; el berilio, todo de rayos cósmicos; el boro, tres cuartas partes
     C a Ge    Kobayashi, Karakas y Lugaro 2020: C 49 %, N 74 % y F 51 % de estrellas pequeñas; Si 22 %, S 29 %,
               Ar 34 % y Ca 39 % de enanas blancas; Fe 60 %. El modelo no da cifra para Cr, Mn y Ni, que el artículo
               atribuye «en gran parte» a las enanas blancas: aquí llevan el reparto del hierro, y es una suposición */
const LIGEROS = {
  H: { bb: 100 }, He: { bb: 90, peq: 5, gra: 5 }, Li: { bb: 10, rc: 20, peq: 70 }, Be: { rc: 100 }, B: { rc: 75, gra: 25 },
  C: { peq: 50, gra: 50 }, N: { peq: 75, gra: 25 }, O: { gra: 100 }, F: { peq: 50, gra: 50 }, Ne: { gra: 100 },
  Na: { gra: 100 }, Mg: { gra: 100 }, Al: { gra: 100 }, Si: { gra: 80, ena: 20 }, P: { gra: 100 }, S: { gra: 70, ena: 30 },
  Cl: { gra: 100 }, Ar: { gra: 65, ena: 35 }, K: { gra: 100 }, Ca: { gra: 60, ena: 40 }, Sc: { gra: 100 }, Ti: { gra: 100 },
  V: { gra: 100 }, Cr: { gra: 40, ena: 60 }, Mn: { gra: 40, ena: 60 }, Fe: { gra: 40, ena: 60 }, Co: { gra: 100 },
  Ni: { gra: 40, ena: 60 }, Cu: { gra: 100 }, Zn: { gra: 100 }, Ga: { gra: 100 }, Ge: { gra: 100 },
};
/* el helio: fracción de la masa que era helio al acabar el Big Bang (Yp, medida) y en la nube de la que salió el Sol
   (SOLAR.Y); de su cociente sale la parte del Big Bang, que la comprobación repite */
const HELIO = { primordial: 0.245 };

/* Del arsénico al uranio, el reparto se deduce de cuánto de cada elemento hicieron las capturas lentas de neutrones
   (s), las rápidas (r) y el proceso p, según la tabla 4 de Prantzos et al. 2020: [s, r, p], fracciones del total del
   sistema solar. */
const SRP = {
  As: [.581, .419, 0], Se: [.379, .612, .008], Br: [.265, .735, 0], Kr: [.387, .610, .003], Rb: [.510, .490, 0],
  Sr: [.912, .083, .005], Y: [.778, .222, 0], Zr: [.817, .183, 0], Nb: [.651, .349, 0], Mo: [.497, .275, .228],
  Ru: [.338, .591, .071], Rh: [.122, .878, 0], Pd: [.448, .542, .010], Ag: [.209, .791, 0], Cd: [.548, .432, .021],
  In: [.374, .582, .044], Sn: [.680, .301, .019], Sb: [.247, .753, 0], Te: [.192, .807, .001], I: [.032, .968, 0],
  Xe: [.182, .816, .002], Cs: [.157, .843, 0], Ba: [.888, .109, .002], La: [.799, .200, .001], Ce: [.848, .148, .004],
  Pr: [.535, .465, 0], Nd: [.615, .385, 0], Sm: [.325, .647, .029], Eu: [.049, .951, 0], Gd: [.163, .835, .002],
  Tb: [.072, .928, 0], Dy: [.151, .847, .001], Ho: [.074, .926, 0], Er: [.184, .799, .017], Tm: [.128, .872, 0],
  Yb: [.429, .570, .001], Lu: [.204, .796, 0], Hf: [.605, .393, .002], Ta: [.503, .497, 0], W: [.601, .397, .001],
  Re: [.154, .846, 0], Os: [.103, .897, 0], Ir: [.011, .989, 0], Pt: [.078, .922, 0], Au: [.058, .942, 0],
  Hg: [.548, .450, .002], Tl: [.760, .240, 0], Pb: [.831, .169, 0], Bi: [.216, .784, 0], Th: [0, 1, 0], U: [0, 1, 0],
};
/* Cómo se pasa de s, r y p a las fraguas. Las capturas rápidas son la fragua `rap`; el proceso p ocurre en las
   explosiones de estrellas grandes; las capturas lentas, en estrellas pequeñas al apagarse, salvo del arsénico al
   rubidio (números atómicos de `debil`), donde las hacen sobre todo las estrellas grandes en vida (proceso s débil).
   El corte entre unas y otras no es limpio en la realidad: es una regla. `paso`: a qué se redondea, en %. */
const REGLA = { s: 'peq', r: 'rap', p: 'gra', debil: [33, 37], sDebil: 'gra', paso: 5 };

/* ---------- lo que da otro estudio ---------- */
/* La cifra de la certeza: al lado de un reparto que no está establecido se dice lo que da otro estudio para la fragua que
   más pone en él. No es un margen de error, porque ninguna fuente lo da, sino cuánto cambia la respuesta al preguntar a
   otro. De qué mide cada uno y de dónde sale cada cifra, elementos-NOTAS.md.
   OTRO, hasta el zinc: [fragua, %, fuente], sin redondear; o [del, al] donde lo que hay son varios modelos. El cloro y el
   argón no están: no se ha encontrado otro estudio que dé una cifra. */
const OTRO = {
  He: ['bb', 90.7, 'pitrou'], Li: ['peq', [50, 70], 'prantzos12'], B: ['rc', 70, 'antes'],
  C: ['peq', 33, 'prantzos18'], N: ['peq', 45, 'prantzos18'], F: ['peq', 33, 'prantzos18'],
  Na: ['gra', 53, 'galah'], Al: ['gra', 91, 'galah'], Si: ['gra', 73, 'galah'], P: ['gra', 38, 'apogee19'], S: ['gra', 92, 'apogee22'],
  K: ['gra', 66, 'galah'], Ca: ['gra', 60, 'galah'], Sc: ['gra', 63, 'galah'], Ti: ['gra', 78, 'galah'], V: ['gra', 74, 'apogee22'],
  Cr: ['ena', 50, 'galah'], Mn: ['ena', 63, 'galah'], Fe: ['ena', [33, 70], 'hierro'], Co: ['gra', 67, 'apogee22'], Ni: ['ena', 47, 'galah'],
  Cu: ['gra', 60, 'galah'], Zn: ['gra', 73, 'galah'],
};
/* SEGUNDA, del galio al bismuto: la fracción que hicieron las capturas rápidas según la tabla 10 de Simmerer et al. 2004;
   el resto lo hicieron las lentas (esa tabla no separa el proceso p). Pasa a las fraguas con la misma REGLA. */
const SEGUNDA = {
  Ga: .431, Ge: .516, As: .785, Se: .655, Br: .833, Kr: .437, Rb: .499, Sr: .110, Y: .281, Zr: .191, Nb: .324, Mo: .323, Ru: .610, Rh: .839,
  Pd: .555, Ag: .788, Cd: .499, In: .678, Sn: .225, Sb: .839, Te: .803, I: .944, Xe: .796, Cs: .850, Ba: .147, La: .246, Ce: .186, Pr: .508,
  Nd: .421, Sm: .669, Eu: .973, Gd: .819, Tb: .933, Dy: .879, Ho: .936, Er: .832, Tm: .829, Yb: .682, Lu: .796, Hf: .510, Ta: .588, W: .462,
  Re: .911, Os: .916, Ir: .988, Pt: .949, Au: .944, Hg: .420, Tl: .341, Pb: .214, Bi: .647,
};
/* quién dice cada cosa: los ids de `fuentes`, en los textos. La última es la de SEGUNDA. */
const FUENTES = ['pitrou', 'prantzos12', 'antes', 'prantzos18', 'galah', 'apogee19', 'apogee22', 'hierro', 'simmerer'];

/* Los que no tienen ningún isótopo estable ni lo bastante duradero: no queda nada del que hubiera cuando se formó el
   sistema solar. `cadena`: existen en la naturaleza solo de paso, mientras el uranio y el torio se desintegran;
   `lab`: lo que hay de ellos se ha fabricado, salvo trazas. Números atómicos. */
const SIN = {
  cadena: [84, 85, 86, 87, 88, 89, 91],
  lab: [43, 61, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118],
};

/* Cuánto se sabe del origen de cada elemento. `ref`: establecido; `deb`: en debate; el resto de los que tienen
   reparto, `est`: sale de modelos, y de uno a otro cambia. Símbolos. */
const NIVELES = ['ref', 'est', 'deb'];
const NIVEL = {
  ref: ['H', 'Be', 'O', 'Ne', 'Mg', 'Th', 'U'],
  deb: ['Li', 'F', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb', 'Sr', 'Y', 'Zr'],
};

/* Elementos con un apunte propio en su ficha: símbolo → id del apunte (varios pueden compartir uno). */
const APUNTES = {
  H: 'h', He: 'he', Li: 'li', Be: 'be', B: 'b', C: 'c', N: 'n', O: 'o', F: 'f', P: 'p', Ar: 'ar', Fe: 'fe',
  Ga: 'zona', Ge: 'zona', As: 'zona', Se: 'zona', Br: 'zona', Kr: 'zona', Rb: 'zona', Sr: 'zona', Y: 'zona', Zr: 'zona',
  Tc: 'tc', Eu: 'eu', Au: 'au', Pb: 'pb', Th: 'th', U: 'u', Og: 'og',
};
/* vidas medias que citan los apuntes, en millones de años, y la edad del sistema solar: de ellas sale cuánto uranio
   y cuánto torio quedan (la comprobación lo calcula) */
const VIDAS = { sistema: 4567, U238: 4468, Th232: 14050 };

/* ---------- la balanza: de qué está hecha cada cosa ---------- */
/* El sistema solar: abundancias de Asplund, Amarsi y Grevesse 2021. X, Y, Z: fracción de la masa en hidrógeno, helio
   y todo lo demás en la nube de la que se formó (tabla 4). logeps: abundancia de cada elemento en la escala
   log ε(H) = 12, [en la fotosfera del Sol, en los meteoritos más primitivos]; null donde no hay medida (tabla 2).
   Se toma la de la fotosfera si la hay, salvo en los de `meteoritos`, que el Sol ha ido gastando. */
const SOLAR = {
  X: 0.7121, Y: 0.2725, Z: 0.0154,
  meteoritos: ['Li'],
  logeps: {
    H: [12.00, 8.22], He: [10.914, 1.29], Li: [0.96, 3.25], Be: [1.38, 1.32], B: [2.70, 2.79], C: [8.46, 7.39], N: [7.83, 6.26],
    O: [8.69, 8.39], F: [4.40, 4.42], Ne: [8.06, -1.12], Na: [6.22, 6.27], Mg: [7.55, 7.53], Al: [6.43, 6.43], Si: [7.51, 7.51],
    P: [5.41, 5.43], S: [7.12, 7.15], Cl: [5.31, 5.23], Ar: [6.38, -0.50], K: [5.07, 5.08], Ca: [6.30, 6.29], Sc: [3.14, 3.04],
    Ti: [4.97, 4.90], V: [3.90, 3.96], Cr: [5.62, 5.63], Mn: [5.42, 5.47], Fe: [7.46, 7.46], Co: [4.94, 4.87], Ni: [6.20, 6.20],
    Cu: [4.18, 4.25], Zn: [4.56, 4.61], Ga: [3.02, 3.07], Ge: [3.62, 3.58], As: [null, 2.30], Se: [null, 3.34], Br: [null, 2.54],
    Kr: [3.12, -2.27], Rb: [2.32, 2.37], Sr: [2.83, 2.88], Y: [2.21, 2.15], Zr: [2.59, 2.53], Nb: [1.47, 1.42], Mo: [1.88, 1.93],
    Ru: [1.75, 1.77], Rh: [0.78, 1.04], Pd: [1.57, 1.65], Ag: [0.96, 1.20], Cd: [null, 1.71], In: [0.80, 0.76], Sn: [2.02, 2.07],
    Sb: [null, 1.01], Te: [null, 2.18], I: [null, 1.55], Xe: [2.22, -1.95], Cs: [null, 1.08], Ba: [2.27, 2.18], La: [1.11, 1.17],
    Ce: [1.58, 1.58], Pr: [0.75, 0.76], Nd: [1.42, 1.45], Sm: [0.95, 0.94], Eu: [0.52, 0.52], Gd: [1.08, 1.05], Tb: [0.31, 0.31],
    Dy: [1.10, 1.13], Ho: [0.48, 0.47], Er: [0.93, 0.93], Tm: [0.11, 0.12], Yb: [0.85, 0.92], Lu: [0.10, 0.09], Hf: [0.85, 0.71],
    Ta: [null, -0.15], W: [0.79, 0.65], Re: [null, 0.26], Os: [1.35, 1.35], Ir: [null, 1.32], Pt: [null, 1.61], Au: [0.91, 0.81],
    Hg: [null, 1.17], Tl: [0.92, 0.77], Pb: [1.95, 2.03], Bi: [null, 0.65], Th: [0.03, 0.04], U: [null, -0.54],
  },
};

/* Las cosas que se pesan, de la mayor a la menor. `receta`: de qué está hecha, [fórmula, cantidad]; la fórmula es
   un elemento o un compuesto escrito con símbolos y números («H2O»). `unidad`: en qué va la cantidad: `masa` (partes
   en peso: da igual gramos que tantos por ciento) o `moles` (partes en número de moléculas, que en un gas es lo mismo
   que en volumen). `origen`: los elementos que en esa cosa no llevan su reparto sino el de otro.
     tierra   el planeta entero, núcleo incluido: McDonough, % en peso
     mar      agua de mar de salinidad de referencia, 35,165 04 g/kg: gramos por kilogramo de agua y de cada ion
              (composición de referencia de Millero et al. 2008)
     aire     aire seco, % en volumen. El argón del aire no es el que hicieron las estrellas: casi todo es argón-40,
              que nace en las rocas al desintegrarse el potasio-40, y lleva el origen del potasio
     cuerpo   el hombre de referencia de 70 kg de la ICRP (Publicación 23, de 1975), gramos
     anillo   oro de 18 quilates: 18 partes de 24 son oro; el resto, a medias plata y cobre, que es una aleación
              corriente y no la única */
const COSAS = [
  { id: 'solar', solar: true },
  { id: 'tierra', unidad: 'masa', receta: [['Fe', 32.0], ['O', 29.7], ['Si', 16.1], ['Mg', 15.4], ['Ni', 1.82], ['Ca', 1.71], ['Al', 1.59], ['S', 0.635], ['Cr', 0.47], ['Na', 0.18], ['Co', 0.088], ['Ti', 0.081], ['Mn', 0.08], ['C', 0.073], ['P', 0.0715], ['H', 0.026], ['K', 0.016], ['V', 0.0105]] },
  { id: 'mar', unidad: 'masa', receta: [['H2O', 964.83496], ['Cl', 19.35271], ['Na', 10.78145], ['SO4', 2.71235], ['Mg', 1.28372], ['Ca', 0.41208], ['K', 0.39910], ['HCO3', 0.10481], ['Br', 0.06728], ['BO3H3', 0.01944], ['CO3', 0.01434], ['BO4H4', 0.00795], ['Sr', 0.00795], ['F', 0.00130], ['OH', 0.00014], ['CO2', 0.00042]] },
  { id: 'aire', unidad: 'moles', receta: [['N2', 78.084], ['O2', 20.946], ['Ar', 0.934], ['CO2', 0.042]], origen: { Ar: 'K' } },
  { id: 'cuerpo', unidad: 'masa', receta: [['O', 43000], ['C', 16000], ['H', 7000], ['N', 1800], ['Ca', 1000], ['P', 780], ['S', 140], ['K', 140], ['Na', 100], ['Cl', 95], ['Mg', 19], ['Fe', 4.2]] },
  { id: 'anillo', unidad: 'masa', receta: [['Au', 75], ['Ag', 12.5], ['Cu', 12.5]] },
];
const MODOS = ['masa', 'atomos'];                 /* la balanza pesa o cuenta */
const CAPAS = ['origen', 'certeza'];              /* lo que enseña la tabla */
const INICIO = { cosa: 'cuerpo', modo: 'masa', capa: 'origen' };
/* el mosaico: lo que tarda en recomponerse, en milisegundos, y el lado mínimo, en píxeles, para que una tesela se
   pueda elegir con las flechas */
const MOSAICO = { ms: 800, min: 5 };

/* Niveles de certeza de las notas: calc, cálculo a partir de datos de referencia, que la comprobación repite;
   ref, dato de referencia; med, medida u observación; est, estimación; deb, asunto en debate. */
const CERTEZAS = ['calc', 'ref', 'med', 'est', 'deb'];

/* Notas «fuera de la pantalla». cifras: las que el texto de la nota debe decir, en cualquier idioma
   (elementos-check.js lo exige y recalcula las que salen de los datos); las fuentes están en elementos-NOTAS.md. */
const NOTAS = [
  { id: 'reparto', z: 'est', cifras: [2020, 5] },                    /* las fuentes del reparto y a cuánto se redondea */
  { id: 'otros', z: 'calc', cifras: [76, 74, 2004, 11, 21, 5, 8, 76, 79, 57, 34] },   /* elementos sin origen establecido y, de ellos, con otro estudio; el año de Simmerer; puntos de diferencia: de media, hasta el zinc y desde el niobio; en cuántos la fragua principal baja de la mitad; y lo que cambia la cuenta en el cuerpo y en el aire */
  { id: 'helio', z: 'calc', cifras: [24.5, 27.25, 90] },             /* helio primordial, helio protosolar y su cociente */
  { id: 'litio', z: 'deb', cifras: [3] },                            /* las veces que sobra litio en la predicción */
  { id: 'tecnecio', z: 'med', cifras: [1952, 4e6] },                 /* el año de Merrill y los años que dura */
  { id: 'kilonova', z: 'med', cifras: [2017, 17, 130e6, 2019, 2025, 2004, 1, 10] },   /* GW170817: la fecha, la distancia en años luz y el estroncio; y el magnetar: cuándo se publicó, cuándo fue y el % que pondrían */
  { id: 'cuerpo', z: 'calc', cifras: [1975, 70, 7, 10, 62] },        /* el año del hombre de referencia, sus kilos, los de hidrógeno, % de la masa y % de los átomos */
  { id: 'argon', z: 'ref', cifras: [40, 1] },                        /* argón-40 y potasio-40; lo que ocupa en el aire */
  { id: 'anillo', z: 'calc', cifras: [18, 24, 75, 55] },             /* quilates, % de la masa y % de los átomos */
  { id: 'nombres', z: 'ref', cifras: [118, 83, 35] },                /* elementos, con origen y sin él */
];

/* Recorrido guiado. Cada parada fija la vista y todo lo demás: en «tabla», f (fragua), e (elemento) y capa; en
   «balanza», c (cosa), m (modo) y, si acaso, e. Lo que no se dice queda sin elegir. */
const RECORRIDO = [
  { id: 'mapa', vista: 'tabla' },
  { id: 'bigbang', vista: 'tabla', f: 'bb', e: 'H' },
  { id: 'grandes', vista: 'tabla', f: 'gra', e: 'O' },
  { id: 'pequenas', vista: 'tabla', f: 'peq', e: 'C' },
  { id: 'enanas', vista: 'tabla', f: 'ena', e: 'Fe' },
  { id: 'rapidas', vista: 'tabla', f: 'rap', e: 'Au' },
  { id: 'rayos', vista: 'tabla', f: 'rc', e: 'Be' },
  { id: 'sin', vista: 'tabla', e: 'Tc' },
  { id: 'certeza', vista: 'tabla', capa: 'certeza' },
  { id: 'solar', vista: 'balanza', c: 'solar', m: 'masa' },
  { id: 'cuerpo', vista: 'balanza', c: 'cuerpo', m: 'masa' },
  { id: 'atomos', vista: 'balanza', c: 'cuerpo', m: 'atomos' },
  { id: 'anillo', vista: 'balanza', c: 'anillo', m: 'masa' },
];
