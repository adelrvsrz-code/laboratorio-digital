/* voto-data.js
   Escenario «Chile, 5 de octubre de 1988»: datos, textos y fuentes. Ninguna lógica.
   Los textos con cifras son funciones (f, e): f formatea y e es este mismo objeto,
   de modo que cada cifra se escribe una sola vez. */
'use strict';

const ESCENARIO = {
  id: 'chile-1988',
  titulo: 'Chile, 5 de octubre de 1988',
  corto: 'Chile, 1988',

  /* Tribunal Calificador de Elecciones, acta de 8 de noviembre de 1988 [tricel] */
  oficial: { si: 3119110, no: 3967579, nulos: 94594, blancos: 70660, total: 7251943 },

  /* CEP, Documento de Trabajo 111 (enero de 1989): encuesta del 12 al 27 de septiembre de 1988.
     Razones de voto: pregunta abierta, respuesta múltiple; cifras del resumen (p. 62) [cep] */
  encuesta: {
    n: 2038,
    margen: 4,
    intencion: { si: 27, no: 45, indecisos: 28 },
    razonesSi: { orden: 47, obra: 19, beneficios: 16, comunismo: 15, paisBien: 11, economia: 11 },
    razonesNo: { pobreza: 37, empleo: 28, ddhh: 28, libertad: 21, cambio: 18 },
    mejor: {
      orden: { pinochet: 56, oposicion: 30 },
      ddhh: { pinochet: 20, oposicion: 61 }
    },
    problemas: { seguridad: 43, economia: 36 },
    politicaEconomica: { acuerdo: 32, desacuerdo: 57 },
    contraMarxismo: 69,
    creeLimpio: 48
  },

  /* Banco Central de Chile, vía Labán y Larraín (1995), cuadro 4.1 [bcentral]; pobreza: [meller] */
  economia: {
    pib: { 1982: -14.1, 1984: 6.3, 1985: 2.4, 1986: 5.7, 1987: 5.7, 1988: 7.4 },
    inflacion: { 1985: 26.4, 1986: 17.4, 1987: 21.5, 1988: 12.7 },
    gobierno: { crecimientoMedio: 5, desempleo: 9 },
    pobreza1987: { pct: 45.1, personas: 5501153 }
  },

  /* Relator especial de la ONU, A/43/624: denuncias del primer semestre de 1988 [onu] */
  denuncias1988: { muertes: 21, atribuidasAgentes: 8, torturas: 42, detenciones: 1780 },

  /* Nóminas oficiales de víctimas, según el Observatorio de Justicia Transicional [victimas] */
  victimas: { comision1991: 2298, muertosYDesaparecidos: 3216, supervivientes: 38254 },

  /* Elección presidencial del 14 de diciembre de 1989 [aylwin] */
  eleccion1989: { pctGanador: 55.17 },

  dilemas: [
    {
      id: 'economia',
      tema: 'La economía',
      contexto: (f, e) => `En 1982 la economía se hundió un ${f.pct(-e.economia.pib[1982])}. Desde 1984 vuelve a crecer: casi un ${f.pct(6)} en 1986 y otro tanto en 1987. El Gobierno sitúa el desempleo en torno al ${f.pct(e.economia.gobierno.desempleo)}; la oposición habla de cinco millones de pobres.`,
      voces: [
        { lado: 'si', texto: 'El país por fin va para arriba. Hay más trabajo que hace cinco años, se ven obras y viviendas nuevas, y los precios ya no se disparan. No es momento de arriesgar lo que tanto ha costado.' },
        { lado: 'no', texto: 'Las cifras mejorarán, pero en mi casa no se nota. Falta trabajo, la plata no alcanza para el mes y hay demasiada gente pasándolo mal. Así no se puede seguir.' }
      ],
      ficha: {
        si: { fuentes: ['cep'], texto: (f, e) => `El ${f.pct(e.encuesta.razonesSi.paisBien)} decía que el país estaba bien o mejor, y otro ${f.pct(e.encuesta.razonesSi.economia)} aprobaba el manejo de la economía. Un ${f.pct(e.encuesta.razonesSi.beneficios)} citaba ayudas concretas: vivienda, salud, educación.` },
        no: { fuentes: ['cep'], texto: (f, e) => `Era su primera razón. El ${f.pct(e.encuesta.razonesNo.pobreza)} hablaba de pobreza y falta de ingresos; el ${f.pct(e.encuesta.razonesNo.empleo)}, de falta de empleo.` },
        entonces: [
          { certeza: 'referencia', fuentes: ['bcentral'], texto: (f, e) => `La economía cayó un ${f.pct(-e.economia.pib[1982], 1)} en 1982 y creció un ${f.pct(e.economia.pib[1986], 1)} en 1986 y otro ${f.pct(e.economia.pib[1987], 1)} en 1987. La inflación de 1987 fue del ${f.pct(e.economia.inflacion[1987], 1)}.` },
          { certeza: 'gobierno', fuentes: ['mensaje'], texto: (f, e) => `El Gobierno hablaba de un crecimiento medio cercano al ${f.pct(e.economia.gobierno.crecimientoMedio)} anual desde 1984 y de un desempleo en torno al ${f.pct(e.economia.gobierno.desempleo)}, que prometía seguir bajando.` },
          { certeza: 'campana', fuentes: ['meller'], texto: () => 'La oposición repetía una cifra: cinco millones de pobres.' },
          { certeza: 'encuesta', fuentes: ['cep'], texto: (f, e) => `El ${f.pct(e.encuesta.politicaEconomica.desacuerdo)} de los encuestados decía estar en desacuerdo con la política económica; el ${f.pct(e.encuesta.politicaEconomica.acuerdo)}, de acuerdo.` }
        ],
        despues: { fuentes: ['meller', 'casen', 'bcentral'], texto: (f, e) => `La encuesta oficial de hogares de noviembre de 1987 midió un ${f.pct(e.economia.pobreza1987.pct, 1)} de población bajo la línea de pobreza, ${f.millones(e.economia.pobreza1987.personas)} de personas; sus resultados se publicaron después del plebiscito. Y 1988 cerró con un crecimiento del ${f.pct(e.economia.pib[1988], 1)}. Las dos voces tenían cifras de su parte.` }
      }
    },

    {
      id: 'orden',
      tema: 'El orden',
      contexto: () => 'Desde 1983 ha habido protestas masivas contra el Gobierno, y en 1986 un atentado contra Pinochet en el que murieron cinco escoltas. Hace unas semanas se levantó el estado de emergencia, vigente desde 1973.',
      voces: [
        { lado: 'no', texto: 'Quince años con el mismo gobernante son demasiados. El país puede cambiar de manos con calma, y ya va siendo hora.' },
        { lado: 'si', texto: 'Lo primero es la tranquilidad. Con este Gobierno sé a qué atenerme; un cambio ahora es un salto al vacío y nadie me asegura que no vuelva el desorden.' }
      ],
      ficha: {
        si: { fuentes: ['cep'], texto: (f, e) => `Era, con diferencia, su primera razón: el ${f.pct(e.encuesta.razonesSi.orden)} hablaba de orden, tranquilidad, estabilidad o temor a los cambios.` },
        no: { fuentes: ['cep'], texto: (f, e) => `El ${f.pct(e.encuesta.razonesNo.cambio)} decía que hacía falta un cambio o que el Gobierno llevaba demasiado tiempo.` },
        entonces: [
          { certeza: 'encuesta', fuentes: ['cep'], texto: (f, e) => `Al preguntar por los problemas más importantes del país, el ${f.pct(e.encuesta.problemas.seguridad)} citaba alguno de paz y seguridad (delincuencia, violencia, terrorismo), por delante de los económicos (${f.pct(e.encuesta.problemas.economia)}).` },
          { certeza: 'encuesta', fuentes: ['cep'], texto: (f, e) => `Al comparar a Pinochet con la oposición en orden público, el ${f.pct(e.encuesta.mejor.orden.pinochet)} se quedaba con Pinochet y el ${f.pct(e.encuesta.mejor.orden.oposicion)} con la oposición.` },
          { certeza: 'referencia', fuentes: ['pbs', 'mensaje'], texto: () => 'El estado de emergencia se levantó poco antes del plebiscito; regía desde 1973.' },
          { certeza: 'referencia', fuentes: ['protestas', 'bcnPinochet'], texto: () => 'Las protestas masivas habían empezado en 1983, con la crisis económica. En el atentado del 7 de septiembre de 1986 murieron cinco escoltas de Pinochet.' }
        ],
        despues: { fuentes: ['aylwin', 'bcn1990'], texto: () => 'Hubo elecciones el 14 de diciembre de 1989 y el presidente elegido asumió el 11 de marzo de 1990, dentro de los plazos que fijaba la Constitución. En septiembre de 1988 nadie podía darlo por hecho.' }
      }
    },

    {
      id: 'violencia',
      tema: 'La violencia',
      contexto: () => 'Organismos de derechos humanos denuncian muertes, torturas, detenciones y destierros, y la mayoría de los casos sigue sin aclararse en los tribunales. El Gobierno responde que combate un terrorismo real: en 1986 se descubrió un desembarco clandestino de armas y hubo un atentado contra Pinochet.',
      voces: [
        { lado: 'no', texto: 'Hay muertos, torturados y desterrados, y casi nadie ha respondido por ello. Un gobierno que hace eso no puede seguir, por bien que haga otras cosas.' },
        { lado: 'si', texto: 'Aquí ha habido bombas, atentados y arsenales escondidos. El Gobierno ha sido duro porque tenía que serlo; si afloja, la violencia vuelve.' }
      ],
      ficha: {
        si: { fuentes: ['cep', 'mensaje'], texto: () => 'No aparecía como razón propia: quedaba dentro del orden y la tranquilidad, la primera razón del Sí. En su mensaje del 11 de septiembre, el Gobierno presentaba el terrorismo como una amenaza constante a la que había hecho frente.' },
        no: { fuentes: ['cep'], texto: (f, e) => `El ${f.pct(e.encuesta.razonesNo.ddhh)} citaba las violaciones de derechos humanos: tortura, exilio, desaparecidos, muertos. Pesaba tanto como la falta de empleo.` },
        entonces: [
          { certeza: 'denuncia', fuentes: ['onu'], texto: (f, e) => `El relator especial de la ONU recogió, para el primer semestre de 1988, denuncias de ${f.entero(e.denuncias1988.muertes)} muertes violentas (${f.entero(e.denuncias1988.atribuidasAgentes)} atribuidas a militares o carabineros), ${f.entero(e.denuncias1988.torturas)} casos de tortura y ${f.entero(e.denuncias1988.detenciones)} detenciones. El propio informe advierte de que no estaban comprobadas por tribunales.` },
          { certeza: 'referencia', fuentes: ['cronologia'], texto: () => 'El 6 de agosto de 1986 se descubrió en Carrizal Bajo un cargamento de armas desembarcado por el Frente Patriótico Manuel Rodríguez. El 7 de septiembre, un comando del mismo grupo atentó contra Pinochet.' },
          { certeza: 'encuesta', fuentes: ['cep'], texto: (f, e) => `Al comparar a Pinochet con la oposición en derechos humanos, el ${f.pct(e.encuesta.mejor.ddhh.oposicion)} se quedaba con la oposición y el ${f.pct(e.encuesta.mejor.ddhh.pinochet)} con Pinochet.` }
        ],
        despues: { fuentes: ['victimas'], texto: (f, e) => `La primera comisión oficial, en 1991, reconoció unas ${f.entero(Math.round(e.victimas.comision1991 / 100) * 100)} personas muertas o desaparecidas. Las nóminas oficiales posteriores suman ${f.entero(e.victimas.muertosYDesaparecidos)} muertos y desaparecidos y ${f.entero(e.victimas.supervivientes)} supervivientes de prisión política y tortura. En 1988 esas cifras no existían: había denuncias caso a caso, casi todas sin resolver.` }
      }
    },

    {
      id: 'pasado',
      tema: 'El pasado',
      contexto: () => 'El Gobierno recuerda los años de la Unidad Popular, de 1970 a 1973, como años de caos y escasez, y advierte de que el No pone en riesgo lo construido desde entonces. La campaña del No la llevan diecisiete partidos, de la Democracia Cristiana a varios socialismos; el Partido Comunista la apoya desde fuera.',
      voces: [
        { lado: 'si', texto: 'No quiero que vuelva lo de antes de 1973. Detrás del No están también los que nos llevaron a aquello, y con ellos no hay garantía de nada.' },
        { lado: 'no', texto: 'Aquello fue hace quince años. La oposición de ahora la encabeza gente moderada que pide elecciones libres, no revancha. El miedo a 1973 no puede decidir 1988.' }
      ],
      ficha: {
        si: { fuentes: ['cep'], texto: (f, e) => `El ${f.pct(e.encuesta.razonesSi.comunismo)} daba como razón estar contra el comunismo o contra la Unidad Popular.` },
        no: { fuentes: ['declaracion', 'concertacion'], texto: () => 'No era una razón de voto, sino un miedo que desactivar. La coalición nació en febrero de 1988 pidiendo elecciones libres y el fin del exilio.' },
        entonces: [
          { certeza: 'encuesta', fuentes: ['cep'], texto: (f, e) => `El ${f.pct(e.encuesta.contraMarxismo)} de los encuestados estaba en contra de un gobierno marxista. Pensaba votar Sí el ${f.pct(e.encuesta.intencion.si)}: rechazar el marxismo no bastaba para decidir el voto.` },
          { certeza: 'discurso', fuentes: ['mensaje'], texto: () => 'En su mensaje del 11 de septiembre, el Gobierno atribuía a la Unidad Popular el caos y la escasez, y acusaba a los partidos del No de ofrecer solo incertidumbre.' },
          { certeza: 'referencia', fuentes: ['constitucion'], texto: () => 'El artículo 8.º de la Constitución declaraba inconstitucionales los partidos de doctrinas basadas en la lucha de clases.' },
          { certeza: 'referencia', fuentes: ['concertacion', 'emol'], texto: () => 'En el primer consejo de la coalición del No había 17 partidos. El Partido Comunista no formaba parte, aunque hizo campaña por el No.' }
        ],
        despues: { fuentes: ['aylwin'], texto: (f, e) => `El presidente elegido en diciembre de 1989 fue un democristiano, Patricio Aylwin, con el ${f.pct(e.eleccion1989.pctGanador, 2)} de los votos.` }
      }
    },

    {
      id: 'reglas',
      tema: 'El hombre y las reglas',
      contexto: () => 'La papeleta trae un solo nombre, propuesto por los jefes de las Fuerzas Armadas y de Carabineros. El Gobierno promete que tras el Sí vendrá una democracia plena, con Congreso elegido en 1990. La oposición sostiene que solo unas elecciones libres devolverán la democracia.',
      voces: [
        { lado: 'no', texto: 'Quiero elegir presidente entre varios candidatos y decir lo que pienso sin miedo. Contestar sí o no a un solo nombre, puesto por los jefes militares, no es elegir.' },
        { lado: 'si', texto: 'Pinochet ha hecho mucho por el país y sabe mandar. Prefiero que termine su obra con las reglas que ya están escritas a entregarle el país a alguien por conocer.' }
      ],
      ficha: {
        si: { fuentes: ['cep'], texto: (f, e) => `El ${f.pct(e.encuesta.razonesSi.obra)} decía que Pinochet había hecho mucho por el país.` },
        no: { fuentes: ['cep'], texto: (f, e) => `El ${f.pct(e.encuesta.razonesNo.libertad)} hablaba de recuperar la libertad y la democracia.` },
        entonces: [
          { certeza: 'referencia', fuentes: ['decreto'], texto: () => 'El 30 de agosto de 1988, los comandantes en jefe y el general director de Carabineros propusieron por unanimidad a Augusto Pinochet, que era uno de ellos, y el plebiscito se convocó para el 5 de octubre.' },
          { certeza: 'discurso', fuentes: ['mensaje'], texto: () => 'El Gobierno anunciaba que, tras el Sí, el país entraría en una democracia plena, con un Congreso elegido en 1990.' },
          { certeza: 'referencia', fuentes: ['plebiscitoMC', 'franja'], texto: (f) => `Se inscribieron más de siete millones de personas, el ${f.pct(92)} de quienes podían votar. Del 5 de septiembre al 1 de octubre, cada opción tuvo quince minutos diarios de televisión.` },
          { certeza: 'encuesta', fuentes: ['cep'], texto: (f, e) => `El ${f.pct(e.encuesta.creeLimpio)} de los encuestados creía que el plebiscito sería limpio.` }
        ],
        despues: { fuentes: ['bcn1990', 'icarito'], texto: () => 'Pinochet entregó la presidencia el 11 de marzo de 1990 y siguió al mando del Ejército hasta 1998.' }
      }
    }
  ],

  despues: {
    fuentes: ['recuento', 'aylwin', 'bcn1990', 'icarito'],
    texto: (f, e) => `En la madrugada del 6 de octubre, el Gobierno difundió el cómputo que daba ganador al No. El 14 de diciembre de 1989 hubo elecciones de presidente y de Congreso; ganó Patricio Aylwin, el candidato de la coalición que había pedido el No, con el ${f.pct(e.eleccion1989.pctGanador, 2)} de los votos, y asumió el 11 de marzo de 1990. Pinochet siguió como comandante en jefe del Ejército hasta 1998.`
  },

  fuentesVotacion: ['tricel'],

  fuentes: {
    tricel: { corto: 'Tribunal Calificador, 1988', titulo: 'Tribunal Calificador de Elecciones: actas del escrutinio general del plebiscito, 7 y 8 de noviembre de 1988', url: 'https://tribunalcalificador.cl/wp-content/uploads/2020/11/SENTENCIA-PLEBISCITO-1988.pdf' },
    cep: { corto: 'CEP, 1989', titulo: 'Centro de Estudios Públicos: Documento de Trabajo n.º 111, encuesta nacional del 12 al 27 de septiembre de 1988 (2038 entrevistas)', url: 'https://static.cepchile.cl/uploads/cepchile/2022/09/documento_encsep1988.pdf' },
    constitucion: { corto: 'Constitución de 1980', titulo: 'Constitución Política de la República de Chile, texto original de 1980: artículo 8.º y disposiciones transitorias 8.ª y 27.ª a 29.ª', url: 'https://foroconstituyente.udec.cl/storage/2021/01/132632.pdf' },
    decreto: { corto: 'Decreto 1.224', titulo: 'Decreto 1.224 del Ministerio del Interior, 30 de agosto de 1988: convocatoria del plebiscito (Biblioteca del Congreso Nacional)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=17283' },
    mensaje: { corto: 'Mensaje presidencial, 1988', titulo: 'Mensaje presidencial del 11 de septiembre de 1988 (Memoria Chilena, Biblioteca Nacional de Chile)', url: 'https://www.bibliotecanacionaldigital.gob.cl/pywb/all/20210528125630mp_/http://www.memoriachilena.cl/archivos2/pdfs/MC0042501.pdf' },
    declaracion: { corto: 'Declaración del 2 de febrero de 1988', titulo: 'Declaración «Concertación de los partidos por el No», 2 de febrero de 1988 (Archivo Ricardo Lagos, Universidad Diego Portales)', url: 'https://arle.udp.cl/uploads/r/null/5/8/c/58c34caaab9920d057ac0fe8ac89b7f3b7564738d8f7746618d2c4fbf3d08a0f/267281.pdf' },
    concertacion: { corto: 'Memoria Chilena: la coalición', titulo: 'Memoria Chilena: «Concertación de Partidos por el No»', url: 'https://www.memoriachilena.gob.cl/602/w3-article-92967.html' },
    plebiscitoMC: { corto: 'Memoria Chilena: el plebiscito', titulo: 'Memoria Chilena: «Plebiscito del 5 de octubre de 1988»', url: 'https://www.memoriachilena.gob.cl/602/w3-article-96594.html' },
    onu: { corto: 'ONU, 1988', titulo: 'Naciones Unidas: informe del relator especial sobre la situación de los derechos humanos en Chile, A/43/624, 14 de octubre de 1988', url: 'https://digitallibrary.un.org/record/50484/files/A_43_624-ES.pdf' },
    bcentral: { corto: 'Banco Central', titulo: 'Banco Central de Chile, en R. Labán y F. Larraín, «Continuity, Change, and the Political Economy of Transition in Chile» (NBER, 1995), cuadro 4.1', url: 'https://www.nber.org/chapters/c7653.pdf' },
    meller: { corto: 'Meller, 1999', titulo: 'P. Meller, «Pobreza y distribución del ingreso en Chile (década de los noventa)», en «El modelo chileno» (Memoria Chilena)', url: 'https://www.bibliotecanacionaldigital.gob.cl/pywb/dibam/20190102013406mp_/http://www.memoriachilena.cl/archivos2/pdfs/MC0032334.pdf' },
    casen: { corto: 'CEPAL, 1993', titulo: 'CEPAL: manual de la encuesta CASEN 1990, con los antecedentes de la encuesta de noviembre de 1987', url: 'https://repositorio.cepal.org/bitstreams/164d8622-2dd1-4b5b-9666-3ac1315f8148/download' },
    victimas: { corto: 'Observatorio de Justicia Transicional', titulo: 'Observatorio de Justicia Transicional, Universidad Diego Portales: cifras oficiales de víctimas reconocidas, 1991-2011', url: 'https://derechoshumanos.udp.cl/cms/wp-content/uploads/2023/09/Cifras-DD-EP-exPP-reconocidos-a-Ago2013.pdf' },
    cronologia: { corto: 'Memoria Chilena: cronología', titulo: 'Memoria Chilena: cronología de Augusto Pinochet Ugarte (Carrizal Bajo y atentado de 1986)', url: 'https://www.memoriachilena.gob.cl/602/w3-article-31395.html' },
    bcnPinochet: { corto: 'Biblioteca del Congreso', titulo: 'Biblioteca del Congreso Nacional: reseña de Augusto Pinochet Ugarte', url: 'https://www.bcn.cl/historiapolitica/resenas_parlamentarias/wiki/Augusto_Pinochet_Ugarte' },
    pbs: { corto: 'PBS, 1988', titulo: 'PBS NewsHour, 3 de octubre de 1988: crónica previa al plebiscito', url: 'https://www.pbs.org/newshour/spc/bb/latin_america/chile/chile_10_3_88.html' },
    protestas: { corto: 'Excélsior, 2013', titulo: 'Excélsior, 5 de octubre de 2013: «El inicio de la debacle de Pinochet»', url: 'https://www.excelsior.com.mx/global/2013/10/05/921938' },
    aylwin: { corto: 'Memoria Chilena: 1989', titulo: 'Memoria Chilena: «Concertación de Partidos por la Democracia (1988-2009)»', url: 'https://www.memoriachilena.gob.cl/602/w3-article-31414.html' },
    bcn1990: { corto: 'Biblioteca del Congreso: 1990', titulo: 'Biblioteca del Congreso Nacional: «Período 1990-»', url: 'https://www.bcn.cl/historiapolitica/hitos_periodo/detalle_periodo.html?per=1990-2022' },
    icarito: { corto: 'Icarito', titulo: 'Icarito: el plebiscito de 1988 y la permanencia de Pinochet al frente del Ejército', url: 'https://www.icarito.cl/?p=9206' },
    emol: { corto: 'Emol, 2018', titulo: 'Emol, 31 de agosto de 2018: el papel de los partidos en el plebiscito de 1988', url: 'https://www.emol.com/noticias/Nacional/2018/08/31/918961/Triunfo-del-NO-El-rol-que-jugaron-los-actuales-partidos-en-el-trascendental-plebiscito-de-1988.html' },
    franja: { corto: 'Chilevisión, 2018', titulo: 'Chilevisión, 6 de septiembre de 2018: el primer capítulo de la franja televisiva', url: 'https://www.chilevision.cl/noticias/nacional/a-exactos-30-anos-revive-el-primer-capitulo-de-la-franja-del-no-y-tambien-la-del-si/amp/' },
    recuento: { corto: 'The Clinic, 2022', titulo: 'The Clinic, 5 de octubre de 2022: registros de la noche del plebiscito', url: 'https://www.theclinic.cl/2022/10/05/videos-clave-plebiscito-1988-triunfo-no/amp/' }
  }
};

const TEXTOS = {
  marca: '¿Qué habrías votado?',
  lado: { si: 'Sí', no: 'No' },

  opciones: {
    fuerte: 'Es lo que pienso',
    leve: 'Me acerco más a esto',
    neutra: 'No me decido entre las dos'
  },

  pregunta: {
    de: (i, n) => `Pregunta ${i} de ${n}`,
    leyenda: 'Dos voces de 1988. ¿Con cuál te quedas?',
    anterior: 'Anterior',
    siguiente: 'Siguiente'
  },

  peso: {
    titulo: '¿Cuál de las cinco te pesa más?',
    texto: 'Dos personas pueden coincidir en casi todo y votar distinto, porque no les importa lo mismo. La que marques contará el doble.',
    igual: 'Todas por igual',
    ver: 'Ver dónde me dejan'
  },

  certeza: {
    referencia: 'dato de referencia',
    encuesta: (f, e) => `encuesta de 1988, ±${e.encuesta.margen} puntos`,
    gobierno: 'cifra del Gobierno',
    discurso: 'posición del Gobierno',
    campana: 'cifra de campaña',
    denuncia: 'denuncias sin sentencia'
  },

  bandas: {
    'no-claro': { titular: 'Tus respuestas te dejan en el No.', copia: 'me dejan en el No', marca: 'no', trazo: 'firme', lado: 'no' },
    'no-cerca': { titular: 'Tus respuestas te dejan más cerca del No que del Sí.', copia: 'me dejan más cerca del No que del Sí', marca: 'no', trazo: 'leve', lado: 'no' },
    'indeciso': { titular: 'Tus respuestas no te sacan de la duda.', copia: 'no me sacan de la duda', marca: null, trazo: null, lado: null },
    'si-cerca': { titular: 'Tus respuestas te dejan más cerca del Sí que del No.', copia: 'me dejan más cerca del Sí que del No', marca: 'si', trazo: 'leve', lado: 'si' },
    'si-claro': { titular: 'Tus respuestas te dejan en el Sí.', copia: 'me dejan en el Sí', marca: 'si', trazo: 'firme', lado: 'si' }
  },

  explicacion: {
    no: (f, e, d) => `Votaron No ${f.entero(e.oficial.no)} personas, el ${f.pct(d.pctNoValidos, 2)} de quienes eligieron una de las dos opciones. Su razón más repetida no fue la democracia en abstracto, sino la economía: pobreza, ingresos, empleo.`,
    si: (f, e, d) => `Votaron Sí ${f.entero(e.oficial.si)} personas, el ${f.pct(d.pctSiValidos, 2)} de quienes eligieron una de las dos opciones. Casi la mitad daba la misma razón: orden, tranquilidad y temor al cambio.`,
    indeciso: (f, e) => `No habrías sido una rareza. A pocas semanas del plebiscito, el ${f.pct(e.encuesta.intencion.indecisos)} de los encuestados por el Centro de Estudios Públicos seguía sin declarar su voto.`
  },

  aviso: 'Cinco respuestas no son una persona ni predicen un voto. Indican cuál de los dos repertorios de razones de 1988 se parece más al que has elegido hoy, sabiendo lo que hoy sabes.',

  papeleta: {
    aria: {
      base: 'Papeleta: Plebiscito, Presidente de la República, Augusto Pinochet Ugarte. Dos líneas para marcar: Sí y No.',
      si: 'Marcada la línea del Sí.',
      no: 'Marcada la línea del No.',
      ninguna: 'Sin marcar.'
    },
    pie: {
      firme: 'Tu papeleta, según estas cinco respuestas. Es una recreación, no un facsímil.',
      leve: 'El lápiz se acerca a una línea, sin apretar. Es una recreación, no un facsímil.',
      ninguna: 'El lápiz sigue en el aire. Es una recreación, no un facsímil.'
    }
  },

  empuje: {
    titulo: 'Hacia dónde empuja cada respuesta',
    fuerte: (lado) => `Te quedaste con la voz del ${lado}`,
    leve: (lado) => `Te acercaste a la voz del ${lado}`,
    neutra: 'No te decidiste',
    doble: 'cuenta doble',
    total: (suma, max, lado) => suma === 0
      ? `Total: empate entre los dos lados, sobre ${max} puntos posibles.`
      : `Total: ${Math.abs(suma)} de ${max} puntos posibles hacia el ${lado}.`
  },

  votacion: {
    titulo: 'Así se votó el 5 de octubre',
    texto: (f, e, d) => `Votaron ${f.entero(e.oficial.total)} personas: ${f.entero(e.oficial.no)} por el No, ${f.entero(e.oficial.si)} por el Sí, ${f.entero(e.oficial.nulos)} nulos y ${f.entero(e.oficial.blancos)} en blanco. Sobre todos los votos emitidos, el No tuvo el ${f.pct(d.pctNoTotal, 2)} y el Sí el ${f.pct(d.pctSiTotal, 2)}. Contando solo a quienes eligieron opción, el ${f.pct(d.pctNoValidos, 2)} y el ${f.pct(d.pctSiValidos, 2)}, que son las cifras que suelen citarse.`
  },

  fichas: {
    titulo: 'Las cinco discusiones, con sus datos',
    tuRespuesta: 'Tu respuesta',
    enSi: 'Entre quienes iban a votar Sí',
    enNo: 'Entre quienes iban a votar No',
    entonces: 'Lo que se sabía en 1988',
    despues: 'Lo que se supo después',
    fuente: 'Fuente',
    fuentes: 'Fuentes'
  },

  despues: { titulo: 'Qué pasó después' },

  acciones: {
    copiar: 'Copiar mi resultado',
    copiado: 'Copiado',
    reiniciar: 'Responder otra vez',
    manual: 'No se pudo copiar automáticamente. Selecciona el texto y cópialo.'
  },

  copia: (banda, f, e, d) => `¿Qué habrías votado en Chile en 1988? Respondí cinco preguntas con las voces de entonces y mis respuestas ${banda.copia}. Aquel 5 de octubre votó No el ${f.pct(d.pctNoValidos, 2)} y Sí el ${f.pct(d.pctSiValidos, 2)}.`
};

if (typeof module !== 'undefined' && module.exports) module.exports = { ESCENARIO, TEXTOS };
