/* Datos de «El censo de tu cuerpo». Sin texto: todo lo que se lee está en cuerpo-textos.<idioma>.js. Las cuentas están en
   cuerpo-mat.js (CUE). El sitio de cada grano, el contorno del cuerpo y la curva del carbono 14 los pone el ensamblado
   (cuerpo-partes.js). De dónde sale cada cifra, con lo que se ha cotejado y cómo, está en cuerpo-NOTAS.md.

   El censo y el peso de cada parte son de Sender, Fuchs y Milo, «Revised Estimates for the Number of Human and Bacteria
   Cells in the Body», PLOS Biology 14(8): e1002533 (2016), doi 10.1371/journal.pbio.1002533, hoja de cálculo S1 Data, con
   licencia Creative Commons Atribución 4.0 (https://creativecommons.org/licenses/by/4.0/). Se han reunido varias de sus
   filas y se ha restado de «otras» lo que aquí va aparte. */

/* vistas: la sala 1 es «censo» (de qué estás hecho y cuántas bacterias llevas) y la sala 2, «queda» (cuánto de ti ya estaba
   hace un tiempo). Son también el enlace (#queda). modos: un solo interruptor para las dos */
const VISTAS = ['censo', 'queda'];
const MODOS = ['contar', 'pesar'];

/* Lo que vale un grano: 10 000 millones de células, o 25 gramos. n va siempre en billones (10¹²) y kg, en kilos */
const GRANO = { n: .01, kg: .025 };
/* El hombre de la tabla: 70 kg, 170 cm y entre 20 y 30 años. n: sus células, con el margen de esa cifra (err) y lo que cambia
   de una persona a otra (var); kg: lo que pesan. fuera: lo que pesa lo que no es célula, casi todo líquido; solido, los
   sólidos de ahí fuera (el mineral del hueso, el colágeno), que son el 7 % del cuerpo */
const HOMBRE = { peso: 70, alto: 170, n: 29.668, err: .02, var: .14, kg: 46, fuera: 24, solido: 4.9 };
/* sus bacterias, casi todas en el colon: err, el margen de la cuenta; var, lo que cambia de una persona a otra */
const BACTERIAS = { n: 38.235, err: .25, var: .52, kg: .2 };
/* Lo que da otra cuenta para otro hombre de 70 kg: Hatton y otros, «The human cell count and size distribution», PNAS 120(39):
   e2303077120 (2023), doi 10.1073/pnas.2303077120. n, todas las células; con, las que tienen núcleo; kg, lo que pesan todas. Va al
   lado de las del censo porque de ahí se ve cuánto pueden cambiar: al 2 % sus autores no se fían del todo, y a los kilos y a las que
   tienen núcleo no les ponen margen. La otra cuenta tampoco se lo pone a las suyas. */
const OTRA = { n: 36, con: 7, kg: 45 };

/* Las diecisiete partes del censo. g: su color. n: billones de células; kg: lo que pesan (de una célula, con su grasa dentro).
   nucleo: false, si no tienen. v: cuánto duran (cuerpo-mat.js dice cómo se escribe), siempre lo de un estudio concreto; vkg,
   si por peso no es lo mismo. nino: qué parte se sabe que sigue ahí desde la infancia (0, nada o casi nada); null, si no se ha
   medido; ninokg, si por peso no es lo mismo. prueba: si su ficha enseña una fecha sacada del carbono 14 (PRUEBAS).

     rojos       Khera y otros (2015): nueve adultos, 106 ± 21 días (dos desviaciones). Dentro de una persona no duran todas lo
                 mismo: en una, de 70 a 140 días (Franco, 2012, con el trabajo de Cohen y otros, 2008); de ahí cv
     plaquetas   Wessels y otros (1985): 28 voluntarios, 224 ± 23 horas, y se van casi en línea recta
     medula      Dancey y otros (1976): 6,60 días desde la última división hasta que salen a la sangre
     vasos       Bergmann y otros (2015), en el corazón: se cambian todas en unos seis años. En el resto del cuerpo no se ha
                 medido: la larga supone que siguen todas
     linfocitos  cinco de cada ocho son T (Sender y otros, 2023): los T CD4 de cinco hombres, Vrisekoop y otros (2008),
                 recalculado por De Boer y Perelson (2013): 484 días de media, de 311 a 1 245 según la persona. Los B, Macallan y
                 otros (2005): un 1,9 ± 1 % al día
     higado      Heinke y otros (2022), 34 personas: menos de 3 años de media; las corrientes se cambian un 77 % al año y las
                 de más juegos de cromosomas, un 11 %
     epidermis   Weinstein y otros (1984): 39 días en renovarse entera, con la capa de fuera, que ya está muerta
     neuronas    Bhardwaj y otros (2006): las de la corteza, tan viejas como su dueño: −0,3 ± 0,2 años, cinco medidas en las dos
                 personas nacidas después de las pruebas nucleares; en las cinco nacidas antes, sin rastro de ellas. Spalding y
                 otros (2005): las del cerebelo, de los primeros años
     glia        Yeung y otros (2014), lo que fecharon son los oligodendrocitos: un 2,5 % al año en la corteza y un 0,32 % (uno
                 de cada 300) en la sustancia blanca
     grasa       Spalding y otros (2008): un 8,35 ± 6,6 % al año
     musculo     Spalding y otros (2005): 15,1 años de media en dos personas de 37 y 38 años; el margen, de dos años, es el que
                 le pone esta exposición. No se separaron los núcleos de la fibra de los de las células de alrededor
     corazon     Bergmann y otros (2009 y 2015), como los resume hoy el mismo grupo (Derks y otros, 2024): alrededor de un 0,5 % al
                 año en toda la vida adulta; en una vida entera se cambia casi un 40 %, y lo demás es de nacer
     intestino   el forro, Darwich y otros (2014): 1,93, 3,48 y 5,03 días, con 265 personas. La pared, Spalding y otros (2005):
                 15,9 años de media en tres personas de unos 34,8 años; el 42 % de las células son del forro
     pulmon, dermis, rinon, otras   nadie los ha medido en personas
   Las edades medias se convierten en recambio suponiendo que se crece hasta los 20 años (C). */
const PARTES = [
  { id: 'rojos', g: 'rojos', n: 24.877, kg: 2.4877, nucleo: false, v: { k: 'fija', d: [85, 106, 127], cv: .15 }, nino: 0 },
  { id: 'plaquetas', g: 'sangre', n: 1.45, kg: .0609, nucleo: false, v: { k: 'fija', d: [8.375, 9.333, 10.292] }, nino: 0 },
  { id: 'medula', g: 'sangre', n: .753, kg: 1.6566, v: { k: 'fija', d: [6.6, 6.6, 6.6] }, nino: 0 },
  { id: 'vasos', g: 'organos', n: .76455, kg: .2045, v: { k: 'azar', r: [1 / 6, 1 / 6, 0] }, nino: null },
  { id: 'linfocitos', g: 'sangre', n: .46, kg: .1014, v: { k: 'mezcla', de: [[5 / 8, { k: 'azar', r: [365.25 / 311, 365.25 / 484, 365.25 / 1245] }], [3 / 8, { k: 'azar', r: [.029 * 365.25, .019 * 365.25, .009 * 365.25] }]] }, nino: 0 },
  { id: 'otras', g: 'otras', n: .43005, kg: 4.6869, v: null, nino: null },
  { id: 'pulmon', g: 'organos', n: .2745, kg: .3022, v: null, nino: null },
  { id: 'higado', g: 'organos', n: .241, kg: 1.299, v: { k: 'azar', r: [.77, 1 / 3, .11] }, nino: 0 },
  { id: 'epidermis', g: 'organos', n: .137, kg: .2939, v: { k: 'fija', d: [39, 39, 39] }, nino: 0 },
  { id: 'neuronas', g: 'cerebro', n: .086, kg: .5, v: { k: 'siempre' }, nino: 1, prueba: true },
  { id: 'glia', g: 'cerebro', n: .085, kg: .5, v: { k: 'entre', de: [{ k: 'azar', r: [.025, .025, .025] }, { k: 'azar', r: [.0032, .0032, .0032] }] }, nino: null },
  { id: 'grasa', g: 'grasa', n: .05, kg: 13.1316, v: { k: 'azar', r: [.1495, .0835, .0175] }, nino: null },
  { id: 'dermis', g: 'organos', n: .02665, kg: .0674, v: null, nino: null },
  { id: 'intestino', g: 'organos', n: .0167, kg: .64, v: { k: 'fija', d: [1.93, 3.48, 5.03] }, vkg: { k: 'mezcla', de: [[.42, { k: 'fija', d: [1.93, 3.48, 5.03] }], [.58, { k: 'edad', m: [13.9, 15.9, 17.9], T: 34.8, C: 20 }]] }, nino: 0, ninokg: null },
  { id: 'rinon', g: 'organos', n: .0103, kg: .14, v: null, nino: null },
  { id: 'corazon', g: 'corazon', n: .006, kg: .17, v: { k: 'azar', r: [.005, .005, .005] }, nino: .6 },
  { id: 'musculo', g: 'musculo', n: .00025, kg: 19.7579, v: { k: 'edad', m: [13.1, 15.1, 17.1], T: 37.5, C: 20 }, nino: null, prueba: true },
];
/* Lo que ya no son células y también tiene edad, para la sala 2. prueba, como arriba */
const MATERIA = [{ id: 'cristalino' }, { id: 'esmalte' }, { id: 'tendon', prueba: true }, { id: 'huesos' }, { id: 'cartilago' }];

/* El carbono 14 del aire dice la fecha: lo que se midió en una muestra (c14, en milésimas por encima de lo normal), el año que
   le toca según el estudio (ano) y, si la curva pasa dos veces por ese valor, el otro (o). nace: cuándo nació la persona.
     neuronas   Bhardwaj y otros (2006), material complementario: el ADN de las neuronas de la corteza de una persona
     tendon     Heinemeier y otros (2013), tabla 1, muestras 26 (tendón de Aquiles y músculo de la misma mujer, de marzo de 2000):
                148,48 y 109,79 % del carbono moderno, pasados a milésimas con la fecha de la muestra
   El músculo enseña la misma prueba que el tendón: es la misma mujer. */
const PRUEBAS = {
  neuronas: { nace: 1973.3, lee: [{ id: 'neuronas', c14: 420, ano: 1973.2 }] },
  tendon: { nace: 1958, toma: 2000, lee: [{ id: 'tendon', c14: 475.8, ano: 1972, o: 1962 }, { id: 'musculo', c14: 91.3, ano: 1998 }] },
};
const PRUEBA_DE = { neuronas: 'neuronas', tendon: 'tendon', musculo: 'tendon' };

/* Hall, Forbes y Szpak (2026), CC BY 4.0: qué parte del colágeno de cada hueso, en un hombre que murió a los 72 años, era de
   antes de los 30, en % */
const HUESOS = [{ id: 'cubito', v: 68.6 }, { id: 'femur', v: 42 }, { id: 'humero', v: 35.3 }, { id: 'costilla', v: 27.2 }, { id: 'cadera', v: 12 }, { id: 'vertebra', v: .2 }];

/* Otros cuerpos de la misma tabla (Sender 2016, tabla 3), con las cifras redondeadas como las publica: kg, billones de
   células (n) y de bacterias (b) y cuántas bacterias tocan a cada célula (r) */
const CUERPOS = [
  { id: 'hombre', kg: 70, n: 30, b: 38, r: 1.3 }, { id: 'mujer', kg: 63, n: 21, b: 44, r: 2.2 }, { id: 'mes', kg: 4.4, n: 1.9, b: 4.4, r: 2.3 },
  { id: 'ano', kg: 9.6, n: 4, b: 7, r: 1.7 }, { id: 'mayor', kg: 70, n: 22, b: 38, r: 1.8 }, { id: 'obesidad', kg: 140, n: 40, b: 56, r: 1.4 },
];

/* La edad de quien mira, en años. crece: hasta cuándo se crece; antes, la cuenta no vale, así que el tiempo no va más atrás
   que eso (y siempre deja mirar un año) */
const EDAD = { min: 20, max: 90, def: 40, crece: 20, mucho: 10 };
/* Los momentos del mando de la sala 2, del más lejano a hoy: la infancia, los años y los días. d: días que hace. El id va en
   el enlace (hace=10a) */
const DIAS = [330, 300, 270, 240, 220, 200, 180, 165, 150, 140, 130, 120, 115, 110, 105, 100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30, 25, 21, 18, 16, 14, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
const ANOS = [70, 65, 60, 55, 50, 45, 40, 35, 30, 28, 26, 24, 22, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
const TIEMPOS = [{ id: 'infancia', d: Infinity }].concat(ANOS.map(a => ({ id: a + 'a', d: a * CUE.ANO })), DIAS.map(d => ({ id: d + 'd', d })), [{ id: 'hoy', d: 0 }]);
/* los que se ofrecen con ficha */
const FECHAS = ['infancia', '20a', '10a', '7a', '1a', '120d', '80d', '30d', 'hoy'];
/* El eje del tiempo de la sala 2 va del pasado a hoy y es logarítmico entre los 70 años y el día. nino: dónde cae la
   infancia; desde y hasta: dónde caen los 70 años y el día; hoy está al final. RITMO: lo que tarda el tiempo en pasar solo, en
   ms por década de ese eje; al salir de la infancia espera un poco (primero) y con movimiento reducido va de ficha en ficha y
   se queda `parada` ms en cada una */
const EJE = { max: 70 * CUE.ANO, nino: .035, desde: .11, hasta: .95 };
const RITMO = { decada: 2600, primero: 1600, parada: 1700 };

/* Con qué se empieza. Siete años, por la frase de que el cuerpo se renueva entero cada siete */
const INICIAL = { modo: 'contar', nucleo: false, hace: '7a', edad: EDAD.def };
/* La semilla del sitio de cada grano y del orden en que se renuevan */
const SEMILLAS = { contar: 7, pesar: 11, bacterias: 5, partes: 3 };

/* Niveles de certeza: med, medido en personas; est, estimación con margen; mod, sale de la cuenta de esta página; ref, el
   valor que da su fuente; deb, en debate; nada, sin medir en personas; convenio, una elección declarada */
const CERTEZAS = ['med', 'est', 'mod', 'ref', 'deb', 'nada', 'convenio'];
/* el de cada ficha: el de lo que dice que dura, o el de su edad */
const CERTEZA = {
  rojos: 'est', plaquetas: 'med', medula: 'med', vasos: 'est', linfocitos: 'est', otras: 'nada', pulmon: 'nada', higado: 'est', epidermis: 'est', neuronas: 'med', glia: 'est', grasa: 'est', dermis: 'nada',
  intestino: 'med', rinon: 'nada', corazon: 'est', musculo: 'est', fuera: 'est', bacterias: 'est', cuerpos: 'est', cristalino: 'med', esmalte: 'med', tendon: 'med', huesos: 'med', cartilago: 'deb',
};

/* Las notas de «Fuera de la pantalla» (cuerpo-textos.*, notas), en su orden, con su nivel de certeza */
const NOTAS = [
  { id: 'censo', z: 'est' }, { id: 'diez', z: 'ref' }, { id: 'margen', z: 'est' }, { id: 'materia', z: 'convenio' }, { id: 'bombas', z: 'med' },
  { id: 'modelo', z: 'mod' }, { id: 'rango', z: 'mod' }, { id: 'musculo', z: 'est' }, { id: 'nadie', z: 'nada' }, { id: 'siete', z: 'ref' },
  { id: 'ochenta', z: 'mod' }, { id: 'hipocampo', z: 'deb' }, { id: 'ovulos', z: 'nada' }, { id: 'granos', z: 'convenio' }, { id: 'fuera', z: 'convenio' },
];

/* El recorrido guiado (cuerpo-textos.*, pasos). Cada parada pone su sala, si se cuenta o se pesa, si se dejan fuera las que no
   tienen núcleo, el momento (el id de TIEMPOS), la parte que se enseña y, si toca, la prueba del carbono 14 */
const RECORRIDO = [
  { id: 'censo', vista: 'censo', modo: 'contar' },
  { id: 'sangre', vista: 'censo', modo: 'contar', foco: 'rojos' },
  { id: 'margen', vista: 'censo', modo: 'contar', foco: 'bacterias' },
  { id: 'diez', vista: 'censo', modo: 'contar', nucleo: true },
  { id: 'pesar', vista: 'censo', modo: 'pesar' },
  { id: 'infancia', vista: 'queda', modo: 'contar', hace: 'infancia' },
  { id: 'prueba', vista: 'queda', modo: 'contar', hace: 'infancia', prueba: 'neuronas' },
  { id: 'siete', vista: 'queda', modo: 'pesar', hace: '7a' },
  { id: 'musculo', vista: 'queda', modo: 'pesar', hace: '7a', foco: 'musculo' },
  { id: 'meses', vista: 'queda', modo: 'contar', hace: '120d' },
  { id: 'ochenta', vista: 'queda', modo: 'contar', hace: '80d' },
  { id: 'hoy', vista: 'queda', modo: 'contar', hace: 'hoy' },
];
