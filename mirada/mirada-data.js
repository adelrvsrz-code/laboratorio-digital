/* Datos de «Qué verían hoy de nosotros». Sin texto: todo lo que se lee está en mirada-textos.<idioma>.js.
   Las cuentas (el espejo, los fotones, la distancia de cada lugar a partir de lo que da su fuente) están en mirada-mat.js;
   el universo, en base/base-cosmos.js; los sucesos son los de «Hace cuánto» y los tamaños, los de «Órdenes de magnitud», que
   el ensamblado lee de sus archivos (mirada-partes.js). Aquí va lo que la exposición elige enseñar y cada cifra tal como la
   da su fuente, que mirada-check.js vuelve a teclear. */

/* vistas: la sala 1 es «luz», la 2, «espejo», y la 3, «punto». Son también el enlace (#espejo). */
const VISTAS = ['luz', 'espejo', 'punto'];

/* La regla de distancias, en log₁₀ de años luz: de dónde a dónde llega y cuánto mide una casilla del mando. Empieza por
   debajo de un segundo luz (la Luna está a 1,28) y acaba pasado el borde de lo que vemos. La regla de espejos de la sala 2,
   en log₁₀ de metros: de un centímetro a mil años luz. */
const REGLA = { min: -7.7, max: 10.7, paso: .02 };
const ESPEJOS = { min: -2, max: 19, paso: .02 };

/* La luz con la que se hace la cuenta del espejo, en metros: verde, donde el ojo ve mejor y cerca del máximo de la luz del
   Sol. Con otro color, el espejo cambia en la misma proporción. detalle: lo que separa «el justo» cuando no se mira la Tierra
   entera, en metros; forma: el detalle con el que a algo de 12 m se le ve la forma. continentes: hasta hace cuántos años se
   dibuja la Tierra con los continentes de hoy; más atrás estaban en otro sitio, y el disco va sin ellos. */
const LUZ = { onda: 550e-9, detalle: 10, forma: .5, continentes: 1e6 };

/* Lo que se mira en la sala 2: la Tierra entera o algo del largo de un tiranosaurio. Los dos tamaños se leen de «Órdenes de
   magnitud» al ensamblar: son los ids de allí. */
const COSAS = [{ id: 'tierra', de: 'tierra' }, { id: 'cosa', de: 'trex' }];

/* Los espejos con nombre de la sala 2, en metros de diámetro: el del telescopio espacial Hubble (NASA: 2,4 m) y el del mayor
   telescopio óptico en construcción, el ELT (ESO: 39 m). separa: lo que la NASA dice que separa el Hubble en luz visible, en
   segundos de arco, para ponerlo al lado de lo que da la cuenta. */
const TELESCOPIOS = [{ id: 'hubble', d: 2.4, separa: .05 }, { id: 'elt', d: 39 }];
/* y los tamaños de «Órdenes de magnitud» que sirven de referencia en esa regla (sus ids de allí), con su preferencia al
   escribirlos: 1, los que se escriben antes */
const REFERENCIAS = [
  { de: 'humano', pr: 3 }, { de: 'campo', pr: 2 }, { de: 'everest', pr: 3 }, { de: 'iberia', pr: 3 }, { de: 'tierra', pr: 1 }, { de: 'sol', pr: 2 },
  { de: 'ua', pr: 1 }, { de: 'sistema-solar', pr: 2 }, { de: 'anio-luz', pr: 1 }, { de: 'proxima', pr: 2 }, { de: 'orion', pr: 3 },
];

/* La Tierra como punto de luz, para contar fotones (hoja de datos de la Tierra de la NASA, NSSDCA): la irradiancia solar, en
   W/m²; el radio medio, en metros; el albedo de Bond, que es la parte de esa luz que devuelve al espacio, y el albedo
   geométrico. tSol: la temperatura nominal de la superficie del Sol (resolución B3 de la UAI, 2015), en kelvin, con la que
   se pone un fotón medio a esa luz. */
const TIERRA_LUZ = { irradiancia: 1361.0, radio: 6371.0e3, bond: .294, geometrico: .434, tSol: 5772 };

/* Los lugares, de cerca a lejos. Cada uno, con la distancia como la da su fuente:
     km       [la más corta, la del semieje o null, la más larga], en km (hojas de datos de la NASA): cambia con el día
     dias     días luz en la fecha que se dice (fecha): la de una nave que se aleja
     plx      paralaje en milésimas de segundo de arco, con su margen (e). Con epoca y vr, la distancia es la de ese año y la
              página la trae a hoy con la velocidad con la que se acerca, en km/s (evr, su margen)
     pc       pársecs, con su margen: e, o mas y menos si no es simétrico; si la fuente da dos (el de la medida y el del
              método), [e1, e2], que la página suma en cuadratura
     z        desplazamiento al rojo: la distancia y el tiempo salen del modelo del universo (zmas, zmenos: su margen)
     borde    el borde de lo que vemos: sale entero del modelo
     otra     la de otro estudio que no coincide, en la misma forma
   en dice cómo la escribe su fuente, para enseñarla igual: [de cuánto en cuánto cuenta, con cuántos decimales] (los km, de
   uno en uno o por millones; los pársecs, de uno en uno, por miles o por millones); dec, los decimales de una paralaje o de
   un desplazamiento al rojo. c es su nivel de certeza (CERTEZAS) y cita, su fuente (T.citas). */
const LUGARES = [
  { id: 'luna', km: [357000, 384400, 407000], en: [1, 0], c: 'var', cita: 'nasaLuna' },
  { id: 'sol', km: [147.095e6, 149.598e6, 152.100e6], en: [1e6, 3], c: 'var', cita: 'nasaTierra' },
  { id: 'marte', km: [54.6e6, null, 401.4e6], en: [1e6, 1], c: 'var', cita: 'nasaMarte' },
  { id: 'jupiter', km: [588.5e6, null, 968.5e6], en: [1e6, 1], c: 'var', cita: 'nasaJupiter' },
  { id: 'neptuno', km: [4319.0e6, null, 4711.0e6], en: [1e6, 1], c: 'var', cita: 'nasaNeptuno' },
  { id: 'voyager', dias: 1, fecha: [2026, 11, 18], c: 'var', cita: 'jpl' },
  { id: 'proxima', plx: 768.0665, e: .0499, dec: 4, epoca: 2016.0, vr: -22.204, evr: .032, c: 'med', cita: 'gaia' },
  { id: 'sirio', plx: 378.9, e: 1.4, dec: 1, c: 'med', cita: 'bond' },
  { id: 'trappist', plx: 80.45, e: .12, dec: 2, c: 'med', cita: 'gonzales' },
  { id: 'pleyades', pc: 136.2, e: 1.2, en: [1, 1], c: 'med', cita: 'melis' },
  { id: 'betelgeuse', pc: 168, mas: 27, menos: 15, en: [1, 0], otra: { pc: 222, mas: 48, menos: 34, en: [1, 0], cita: 'harper' }, c: 'deb', cita: 'joyce' },
  { id: 'orion', pc: 388, e: 5, en: [1, 0], c: 'med', cita: 'kounkel' },
  { id: 'centro', pc: 8178, e: [13, 22], en: [1, 0], c: 'med', cita: 'gravity' },
  { id: 'nube', pc: 49590, e: [90, 540], en: [1e3, 2], c: 'med', cita: 'pietrzynski' },
  { id: 'andromeda', pc: 761e3, e: 11e3, en: [1e3, 0], c: 'med', cita: 'li' },
  { id: 'virgo', pc: 16.5e6, e: [.1e6, 1.1e6], en: [1e6, 1], c: 'med', cita: 'mei' },
  { id: 'fornax', pc: 20.0e6, e: [.3e6, 1.4e6], en: [1e6, 1], c: 'med', cita: 'blakeslee' },
  { id: 'coma', pc: 98.5e6, e: 2.2e6, en: [1e6, 1], otra: { pc: 111.8e6, e: 1.8e6, en: [1e6, 1], cita: 'scolnic' }, c: 'deb', cita: 'scolnic' },
  { id: 'c273', z: .158, dec: 3, c: 'mod', cita: 'schmidt' },
  { id: 'a370', z: .375, dec: 3, c: 'mod', cita: 'strait' },
  { id: 'jades', z: 14.32, zmas: .08, zmenos: .20, dec: 2, c: 'mod', cita: 'carniani' },
  { id: 'borde', borde: true, c: 'mod', cita: 'planck' },
];

/* De «Hace cuánto»: el suceso desde el que hay sistema solar (más allá de donde va hoy su luz no hay Tierra que ver), el que
   pone oxígeno en el aire y los dos entre los que hubo dinosaurios. Son sus ids de allí. */
const SUCESOS_CLAVE = { sol: 'sol', oxigeno: 'oxigeno', dinosaurios: ['dinosaurios', 'kpg'] };

/* Las señales de la sala 3, de la que más lejos se notaría a la que menos.
     alcance  hasta dónde se notaría con instrumentos como los nuestros, en años luz: los de Sheikh y otros (2025), con el
              radiotelescopio SKA o un telescopio de 6 m como el que proyecta la NASA, en 300 horas
     pc       lo mismo, cuando la fuente lo da en pársecs
     desde    [año, mes, día] o [año, mes]: desde cuándo sale, como muy pronto: la fecha del primer emisor de esa clase que
              se ha podido leer. Sin fecha no se sabe por dónde va: solo que lleva saliendo más de lo que tarda en llegar a
              su alcance
     fin      cuándo dejó de salir (el radiotelescopio de Arecibo se derrumbó)
     suceso   el de «Hace cuánto» desde el que sale (el oxígeno); visible, desde hace cuántos años se notaría de lejos, según
              Reinhard y otros (2017): es un orden de magnitud
     ua       el alcance como lo da además su fuente, en veces la distancia de la Tierra al Sol
     haz      va en un haz estrecho: solo llega adonde apuntó
     antena, kw   de qué emisor es el alcance, como lo da su fuente: el diámetro de la antena, en metros, y su potencia
     clase    radio o luz: de qué color va su barra */
const SENALES = [
  { id: 'radar', alcance: 12000, desde: [1974, 11, 16], fin: [2020, 12, 1], haz: true, clase: 'radio', cita: 'sheikh' },
  { id: 'dsn', alcance: 65, desde: [1963, 12], haz: true, antena: 70, kw: 400, clase: 'radio', cita: 'sheikh' },
  { id: 'oxigeno', pc: 20, suceso: 'oxigeno', visible: 500e6, clase: 'luz', cita: 'mamajek' },
  { id: 'no2', alcance: 5.71, clase: 'luz', cita: 'sheikh' },
  { id: 'lte', alcance: 4.0, desde: [2009, 12], clase: 'radio', cita: 'sheikh' },
  { id: 'luces', alcance: .036, ua: 2275, clase: 'luz', cita: 'sheikh' },
];
/* la primera transmisión de radio (Marconi, 1895, según Sheikh y otros): más lejos no puede haber llegado ninguna */
const RADIO = { desde: [1895] };
/* la lista de estrellas del telescopio proyectado (Mamajek y Stapelfeldt, 2023): cuántas son, hasta dónde las de tipo Sol y a
   cuánto está la más lejana, en pársecs; el tamaño del telescopio, en metros, y las horas de los cálculos de Sheikh y otros */
const HWO = { estrellas: 164, sol: 20, lejos: 23.26, espejo: 6, horas: 300 };
/* Dos cifras que solo se dicen en las notas. La lente del Sol: desde cuántas veces la distancia de la Tierra al Sol junta
   la luz su gravedad (Turyshev y otros, 2018). Y quién nos ve pasar por delante del Sol (Kaltenegger y Faherty, 2021):
   cuántas estrellas, a menos de cuántos pársecs, a cuántas han llegado ya nuestras ondas de radio y dentro de cuántos años
   entrará TRAPPIST-1 en esa zona. */
const LENTE_SOL = { ua: 547.8 };
const TRANSITO = { estrellas: 1715, pc: 100, radio: 75, trappist: 1642 };

/* La escena de partida, la misma en las tres salas: el cúmulo de Fornax, adonde llega hoy la luz del final de los
   dinosaurios. lugar: el id del lugar (o x, la casilla, si no se está en ninguno). Sala 2: cosa, lo que se mira; justo, si el
   espejo es el justo para verlo; d, si no, el espejo, en log₁₀ de metros. */
const INICIAL = { lugar: 'fornax', cosa: 'cosa', justo: true, d: Math.log10(39) };

/* Niveles de certeza (los nombres, en los textos):
     med   medida, con el margen de su fuente      var   cambia con el día: se dan sus extremos, o la de una fecha
     deb   dos estudios que no coinciden           mod   sale del modelo del universo
     calc  sale de una fórmula                     est   estimación: orden de magnitud
     ref   dato publicado                          eje   elegido para la exposición */
const CERTEZAS = ['med', 'var', 'deb', 'mod', 'calc', 'est', 'ref', 'eje'];

/* «Fuera de la pantalla». Detrás van, hechas con los datos de arriba, una nota por lugar y otra por señal. */
const NOTAS = [
  { id: 'hoy', z: 'eje' },
  { id: 'viaje', z: 'eje' },
  { id: 'modelo', z: 'mod' },
  { id: 'final', z: 'mod' },
  { id: 'tension', z: 'deb' },
  { id: 'rayleigh', z: 'calc' },
  { id: 'estiron', z: 'mod' },
  { id: 'entero', z: 'eje' },
  { id: 'fotones', z: 'est' },
  { id: 'brillo', z: 'calc' },
  { id: 'instrumentos', z: 'ref' },
  { id: 'fechas', z: 'ref' },
  { id: 'transito', z: 'ref' },
  { id: 'fuera', z: 'eje' },
];

/* Recorrido guiado. Cada parada fija una vista, el lugar (o la casilla x) y, en la sala 2, lo que se mira y el espejo: así
   da lo mismo llegar hacia delante que hacia atrás. */
const RECORRIDO = [
  { id: 'luna', vista: 'luz', lugar: 'luna' },
  { id: 'proxima', vista: 'luz', lugar: 'proxima' },
  { id: 'pleyades', vista: 'luz', lugar: 'pleyades' },
  { id: 'betelgeuse', vista: 'luz', lugar: 'betelgeuse' },
  { id: 'fornax', vista: 'luz', lugar: 'fornax' },
  { id: 'a370', vista: 'luz', lugar: 'a370' },
  { id: 'borde', vista: 'luz', lugar: 'borde' },
  { id: 'hubble', vista: 'espejo', lugar: 'proxima', cosa: 'tierra', justo: false, d: Math.log10(2.4) },
  { id: 'redonda', vista: 'espejo', lugar: 'proxima', cosa: 'tierra', justo: true },
  { id: 'dinosaurio', vista: 'espejo', lugar: 'fornax', cosa: 'cosa', justo: true },
  { id: 'trappist', vista: 'punto', lugar: 'trappist' },
  { id: 'nada', vista: 'punto', lugar: 'fornax' },
];
