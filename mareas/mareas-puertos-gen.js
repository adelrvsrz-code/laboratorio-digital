/* Herramienta de desarrollo de «Dos mareas al día»: escribe mareas-puertos.js. No entra en el HTML.

   La marea de un puerto se calcula sumando ondas, y lo que mide cada onda en ese puerto, y con cuánto retraso llega, solo lo
   sabe quien lo ha medido allí durante años: un mareógrafo. TICON-4 reúne las ondas de 4 838, sacadas de los registros que
   junta el proyecto GESLA-4:

     Hart-Davis, M. G., Dettmering, D. y Seitz, F. (2025): «TICON-4: TIdal CONstants based on GESLA-4 sea-level records».
     SEANOE, https://doi.org/10.17882/109129, con licencia CC BY 4.0. El archivo es TICON_4.csv, de 47 MB.

   De ahí entran los puertos de ELEGIDOS, y de cada uno las ondas de una al día o más deprisa que lleguen a 4 mm y que sepa
   mover mareas-mat.js. Las lentas (de medio mes, de un mes, de un año) y la S1 se quedan fuera: en el mar mandan en ellas el
   calor, el viento y la presión, no la Luna.

   Al elegir el registro de cada puerto se miró su reloj: se compararon sus ondas con las del atlas de satélites EOT20 (el de
   mareas-mar-gen.py). Hay registros que llegan con una hora de más o de menos, y se nota en que las cuatro ondas mayores se
   van el mismo rato. Por eso no se usan vigo-208a (62 minutos), hong_kong-329 (de 42 a 54), alicante_i (de 66 a 103),
   san_felipe-307a (de 38 a 59) ni ijmuiden_buitenhaven…-rws (de 28 a 38). Para Vigo e IJmuiden había otro registro bueno;
   Alicante, Hong Kong y San Felipe salen del atlas. Ese mismo aspecto tienen los puertos del fondo de una bahía o de un
   estuario, adonde el agua llega más tarde: con cada uno se buscó otra fuente que diera la hora (mareas-NOTAS.md).
   mareas-check.js vuelve a hacer la comparación con el atlas.

   Tampoco se usan los registros que GESLA-4 toma del servicio europeo CMEMS. TICON-4 se publica entero con CC BY 4.0, pero hay
   quien reparte esos con CC BY-NC (la base de datos de Neaps, https://github.com/openwatersio/tide-database): en la duda, no
   entran. Son los de Bilbao, Gijón, Huelva, Valencia y Barcelona, que también salen del atlas.

     node mareas-puertos-gen.js <TICON_4.csv>             calcula, compara con el mareas-puertos.js que haya y no escribe
     node mareas-puertos-gen.js <TICON_4.csv> --escribe   escribe mareas-puertos.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const ELEGIDOS = `
santander santander-sant-esp-ieo|coruna la_coruna-830-esp-uhslc_fd|vigo vigo-vigo-esp-ieo|cadiz cadiz-cadi-esp-ieo
tarifa tarifa-tari-esp-ieo|algeciras algeciras-alge-esp-ieo|ceuta ceuta-207-esp-uhslc_fd|malaga malaga-mala-esp-ieo
palma palma-palm-esp-ieo|las-palmas las_palmas-217-esp-uhslc_fd|tenerife tenerife-228a-esp-uhslc_rq|arrecife arrecife-205a-esp-uhslc_rq
cascais cascais-209-prt-uhslc_fd|ponta-delgada ponta_delgada-211-prt-uhslc_fd|brest brest-822-fra-uhslc_fd|saint-malo saint_malo-410-fra-refmar
marsella marseille-824-fra-uhslc_fd|napoles napoli-nap-ita-ispra|venecia venezia-ven-ita-ispra|ijmuiden ijmuiden_buitenhaven-ijmdbthvn-nld-rws_hist
cuxhaven cuxhaven-825-deu-uhslc_fd|bergen bergen-bgo-nor-nhs|estocolmo stockholm-826-swe-uhslc_fd|reikiavik reykjavik-reyk-isl-icg
newlyn newlyn-new-gbr-bodc|avonmouth avonmouth-avo-gbr-bodc|southampton southampton-sou-gbr-da_idh|dover dover-dov-gbr-bodc
liverpool liverpool_gladstone_dock-liv-gbr-bodc|leith leith-lei-gbr-bodc|dublin dublin_port-dub-irl-mi_c
tasiujaq tasiujaq-4315-can-meds|spencers-island spencers_island-242-can-meds|saint-john saint_john-65-can-meds|vancouver vancouver_bc-7735-can-meds
boston boston-8443970-usa-noaa|nueva-york the_battery-8518750-usa-noaa|miami miami_beach-8723170-usa-da_sat|pensacola pensacola-8729840-usa-noaa
los-angeles los_angeles-9410660-usa-noaa|san-francisco san_francisco-9414290-usa-noaa|seattle seattle-9447130-usa-noaa|honolulu honolulu-1612340-usa-noaa
mazatlan mazatlan-673a-mex-uhslc_rq|acapulco acapulco-316-mex-unam_hist|veracruz veracruz-250-mex-unam_hist
progreso progreso-402-mex-unam_hist|puerto-limon limon-268-cri-uhslc_fd|balboa balboa-302-pan-uhslc_fd|colon cristobal-266-pan-uhslc_fd
san-juan san_juan-9755371-usa-noaa|puerto-plata puerto_plata-777-dom-uhslc_fd|cartagena cartagena-265a-col-uhslc_rq|la-guaira la_guaira-247a-ven-uhslc_rq
buenaventura buenaventura-085a-col-uhslc_rq|la-libertad la_libertad-091-ecu-uhslc_fd|galapagos baltra-003-ecu-uhslc_fd|callao callao-093-per-uhslc_fd
antofagasta antofagasta-080-chl-uhslc_fd|valparaiso valparaiso-081-chl-uhslc_fd|puerto-montt puerto_montt-684-chl-uhslc_fd|pascua easter-022-chl-uhslc_fd
ushuaia ushuaia-600-arg-uhslc_fd|puerto-madryn puerto_madryn-731-arg-uhslc_fd|mar-del-plata mar_del_plata-729-arg-uhslc_fd|buenos-aires buenos_aires-285a-arg-uhslc_rq
rio ilha_fiscal_rj-280-bra-uhslc_fd|fortaleza fortaleza-283-bra-uhslc_fd
alejandria alexandria-807-egy-uhslc_fd|dakar dakar-223-sen-uhslc_fd|ciudad-del-cabo cape_town-704-zaf-uhslc_fd|durban durban-181-zaf-uhslc_fd|zanzibar zanzibar-151-tza-uhslc_fd
mascate muscat-110-omn-uhslc_fd|karachi karachi-147-pak-uhslc_fd|colombo colombo-115-lka-uhslc_fd|singapur tanjong_pagar-699-sgp-uhslc_fd
yakarta jakarta-161a-idn-uhslc_rq|manila manila-370-phl-uhslc_fd|hon-dau hon_dau-650a-vnm-uhslc_rq|tokio tokyo-ma15-jpn-jodc_jma
fremantle fremantle-175-aus-uhslc_fd|port-adelaide port_adelaide_inner_harbor-61610-aus-bom|melbourne melbourne_williamstown-60780-aus-bom|sidney sydney_fort_denison-60370-aus-bom
cairns cairns-59060-aus-bom|karumba karumba-63580-aus-bom|darwin darwin-168-aus-uhslc_fd|broome broome-166-aus-uhslc_fd
auckland auckland-070a-nzl-uhslc_rq|wellington wellington-071-nzl-uhslc_fd|papeete papeete-015-fra-uhslc_fd`.trim().split(/[|\n]/).map(s => s.split(' '));

/* Quién midió, con su nombre: es a quien hay que citar, además de a TICON-4 */
const QUIEN = {
  IEO: 'Instituto Español de Oceanografía', UHSLC_FD: 'University of Hawaii Sea Level Center', UHSLC_RQ: 'University of Hawaii Sea Level Center', REFMAR: 'Shom', ISPRA: 'ISPRA',
  RWS_HIST: 'Rijkswaterstaat', NHS: 'Kartverket', ICG: 'Icelandic Coast Guard', BODC: 'British Oceanographic Data Centre', DA_IDH: 'I. D. Haigh', MI_C: 'Marine Institute',
  MEDS: 'Fisheries and Oceans Canada', NOAA: 'NOAA', DA_SAT: 'S. A. Talke', UNAM_HIST: 'UNAM', JODC_JMA: 'Japan Meteorological Agency', BOM: 'Bureau of Meteorology',
};
/* Los nombres que TICON-4 escribe de otra manera */
const ALIAS = { SGM: 'SIGMA1' };

const R = path.join(__dirname, '..'), { MAREA } = vm.runInThisContext('(() => {' + ['luna/luna-astro.js', 'mareas/mareas-mat.js'].map(f => fs.readFileSync(path.join(R, f), 'utf8')).join('\n') + '\nreturn { ASTRO, MAREA }; })()');

const archivo = process.argv.slice(2).find(a => !a.startsWith('--')); if (!archivo) { console.error('Falta el TICON_4.csv: mira cómo se usa en la cabecera de este archivo.'); process.exit(2); }
const filas = fs.readFileSync(archivo, 'utf8').split('\n'), cab = filas[0].trim().split(','), col = n => { const i = cab.indexOf(n); if (i < 0) throw new Error('el archivo no tiene la columna ' + n); return i; };
const [LAT, LON, CON, AMP, PHA, DESDE, HASTA, DE, QUE] = ['lat', 'lon', 'con', 'amp', 'pha', 'start_date', 'end_date', 'gesla_source', 'tide_gauge_name'].map(col);
const busca = new Map(ELEGIDOS.map(([id, g]) => [g, { id, g, ondas: {} }]));
for (const f of filas) { const v = f.split(','), p = busca.get(v[QUE]); if (!p) continue; p.fila = v; p.ondas[ALIAS[v[CON]] || v[CON]] = [+v[AMP], +v[PHA]]; }

/* Un registro que empieza el 31 de diciembre, o acaba el 1 de enero, lo hace por la hora del puerto: ese año no cuenta */
const desde = f => { const [d, m, a] = f.split('/').map(Number); return d === 31 && m === 12 ? a + 1 : a; }, hasta = f => { const [d, m, a] = f.split('/').map(Number); return d === 1 && m === 1 ? a - 1 : a; };
const nota = id => (/-/.test(id) ? `'${id}'` : id), n3 = x => +(+x).toFixed(3);
const texto = `/* Los puertos de «Dos mareas al día» que tienen mareógrafo. No se edita a mano: lo escribe mareas-puertos-gen.js, donde se cuenta
   de dónde sale cada uno. Son datos, no código:

     Hart-Davis, M. G., Dettmering, D. y Seitz, F. (2025): «TICON-4: TIdal CONstants based on GESLA-4 sea-level records».
     SEANOE, https://doi.org/10.17882/109129, con licencia CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
     Cambios respecto al original: solo estos puertos, y de cada uno las ondas que llegan a 4 mm, sin las lentas ni la S1.

   De cada puerto: dónde está; quién lo midió (\`de\`, en QUIEN), desde qué año y hasta cuál; el nombre del registro, y sus ondas:
   nombre, milímetros y décimas de grado de retraso respecto a Greenwich. */
const QUIEN = ${JSON.stringify(Object.fromEntries([...new Set(ELEGIDOS.map(([, g]) => busca.get(g).fila[DE].replace('gesla4.', '')))].map(k => [k, QUIEN[k] || (() => { throw new Error('sin nombre: ' + k); })()])))};
const MEDIDOS = {
${ELEGIDOS.map(([id, g]) => {
    const p = busca.get(g), v = p.fila; if (!v) throw new Error('no está en el archivo: ' + g);
    const o = MAREA.ONDAS.filter(k => p.ondas[k] && p.ondas[k][0] >= .4).map(k => [k, Math.round(p.ondas[k][0] * 10), Math.round(((p.ondas[k][1] % 360) + 360) % 360 * 10)].join(','));
    return `  ${nota(id)}: { lat: ${n3(v[LAT])}, lon: ${n3(v[LON])}, de: '${v[DE].replace('gesla4.', '')}', a: [${desde(v[DESDE])}, ${hasta(v[HASTA])}], g: '${g}',\n    o: '${o.join(' ')}' }`;
  }).join(',\n')}
};
`;
const sale = path.join(__dirname, 'mareas-puertos.js');
console.log(`${ELEGIDOS.length} puertos; ${(texto.length / 1000).toFixed(0)} kB`);
if (process.argv.includes('--escribe')) { fs.writeFileSync(sale, texto); console.log('escrito ' + sale); }
else console.log(fs.existsSync(sale) && fs.readFileSync(sale, 'utf8') === texto ? 'igual que el que hay' : 'DISTINTO del que hay (con --escribe se cambia)');
