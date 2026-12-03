/* precio-data.js
   Prueba «¿A qué precio sueltas un principio?»: escaleras, cartas, textos y fuentes. Ninguna lógica.
   Los textos con cifras son funciones (f, p, d): f formatea, p es PRUEBA y d son los valores derivados
   (derivados() en precio-app.js), de modo que cada cifra se escribe una sola vez. */
'use strict';

const PRUEBA = {
  id: 'precio-v1',
  precios: 3,          // subidas por escalera

  cifras: {
    /* Slavery Abolition Act 1833 [ley1833], respuesta del Tesoro [tesoro], estimación de liberados [ucl] */
    uk1833: { ley: 1833, vigor: 1834, finResto: 1838, finCampo: 1840, libras: 20e6, pctGasto: 40, horasCampo: 45, liberados: 800000, deudaPagada: 2015 },

    /* USA PATRIOT Act: votaciones [camara] [senado], calendario [historiaCamara], caducidad [caducidad],
       programa de registros telefónicos [pclob], sentencia [clapper], reforma [freedom] */
    eeuu2001: {
      atentado: [2001, 9, 11], antrax: [2001, 10, 15], presentada: [2001, 10, 23], votoCamara: [2001, 10, 24], votoSenado: [2001, 10, 25],
      camaraSi: 357, camaraNo: 66, senadoSi: 98, senadoNo: 1, senadoSinVoto: 1,
      caducaban: 16, permanentes: 14, finCaducidad: 2005, anioPermanentes: 2006,
      desde: 2006, revelado: 2013, comision: 5, discrepantes: 2, fallo: 2015
    },

    /* Caso Dreyfus: [bnf] [actu] [cnrs] [picquart] [larousse] [universalis] [asamblea] */
    francia1898: {
      condena: [1894, 12], carta: [1898, 1, 13], juicioDesde: 7, juicioHasta: 23,
      tirada: 300000, veces: 10, multa: 3000,
      salida: [1898, 7], regreso: [1899, 6],
      picquartPreso: [1898, 7], picquartLibre: [1899, 6],
      rennes: [1899, 9, 9], indulto: [1899, 9, 19],
      rehabilitacion: [1906, 7, 12], muerteZola: 1902
    }
  },

  fuentes: {
    ley1833: { corto: 'Ley de 1833', titulo: 'Slavery Abolition Act 1833 (3 & 4 Will. 4 c. 73), texto original. Irish Statute Book', url: 'https://www.irishstatutebook.ie/1833/en/act/pub/0073/print.html' },
    tesoro: { corto: 'Tesoro británico', titulo: 'HM Treasury, respuesta a la solicitud de información FOI2018/00186 sobre la Slavery Abolition Act 1833 (2018)', url: 'https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/680456/FOI2018-00186_-_Slavery_Abolition_Act_1833_-_pdf_for_disclosure_log__003_.pdf' },
    archivos: { corto: 'National Archives', titulo: 'The National Archives (Reino Unido), «The 1833 Abolition of Slavery Act and compensation claims»', url: 'https://www.nationalarchives.gov.uk/explore-the-collection/explore-by-time-period/georgians/1833-abolition-of-slavery-act-and-compensation-claims/' },
    parlamento: { corto: 'Parlamento británico', titulo: 'UK Parliament, Living Heritage, «The West Indian colonies and emancipation»', url: 'https://www.parliament.uk/about/living-heritage/evolutionofparliament/legislativescrutiny/parliament-and-empire/parliament-and-the-american-colonies-before-1765/the-west-indian-colonies-and-emancipation/' },
    fullfact: { corto: 'Full Fact', titulo: 'Full Fact, «This is what we know about the government loan to pay slave owners compensation after slavery was abolished in 1833»', url: 'https://fullfact.org/economy/slavery-abolition-act-loan/' },
    ucl: { corto: 'UCL', titulo: 'University College London, «Legacies of British Slavery»', url: 'https://www.ucl.ac.uk/made-at-ucl/stories/legacies-british-slavery' },

    camara: { corto: 'Cámara, votación 398', titulo: 'Clerk of the U.S. House of Representatives, votación nominal 398, H.R. 3162, 24 de octubre de 2001', url: 'https://clerk.house.gov/evs/2001/roll398' },
    senado: { corto: 'Senado, votación 313', titulo: 'U.S. Department of Justice, «Detailed Senate vote on the USA PATRIOT Act (Record Vote #313, October 25, 2001)»', url: 'https://www.justice.gov/archive/ll/subs/detailed_vote_2001.htm' },
    historiaCamara: { corto: 'Historiador de la Cámara', titulo: 'U.S. House of Representatives, Office of the Historian, «House passes the USA PATRIOT Act»', url: 'https://history.house.gov/HistoricalHighlight/Detail/25769819218' },
    caducidad: { corto: 'Senado, informe 112-13', titulo: 'U.S. Senate, Committee on the Judiciary, Report 112-13, «USA PATRIOT Act Sunset Extension Act of 2011»', url: 'https://www.govinfo.gov/content/pkg/CRPT-112srpt13/html/CRPT-112srpt13.htm' },
    pclob: { corto: 'Comisión de supervisión, 2014', titulo: 'Privacy and Civil Liberties Oversight Board, «Report on the Telephone Records Program Conducted under Section 215 of the USA PATRIOT Act» (23 de enero de 2014)', url: 'https://documents.pclob.gov/prod/Documents/OversightReport/ec542143-1079-424a-84b3-acc354698560/215-Report_on_the_Telephone_Records_Program.pdf' },
    clapper: { corto: 'ACLU v. Clapper', titulo: 'U.S. Court of Appeals for the Second Circuit, «ACLU v. Clapper», n.º 14-42, 7 de mayo de 2015', url: 'https://epic.org/amicus/fisa/215/aclu/Opinion-2nd-Cir.pdf' },
    freedom: { corto: 'Ley de 2015', titulo: 'Public Law 114-23, USA FREEDOM Act of 2015, artículo 103, «Prohibition on bulk collection of tangible things»', url: 'https://uscode.house.gov/statutes/pl/114/23.pdf' },

    bnf: { corto: 'BnF', titulo: 'Bibliothèque nationale de France, dosier pedagógico sobre Zola y el caso Dreyfus', url: 'https://classes.bnf.fr/pdf/Zola3.pdf' },
    actu: { corto: 'Actu-Juridique', titulo: 'Actu-Juridique, «18 juillet 1898 : Zola est jugé à Versailles»', url: 'https://www.actu-juridique.fr/theorie-sociologie/18-juillet-1898-zola-est-juge-a-versailles/' },
    cnrs: { corto: 'CNRS', titulo: 'CNRS News, «How the Dreyfus Affair Went Global»', url: 'https://news.cnrs.fr/node/1457' },
    picquart: { corto: 'Ministerio de las Fuerzas Armadas', titulo: 'Ministère des Armées (Francia), Chemins de mémoire, «Georges Picquart»', url: 'https://www.defense.gouv.fr/chemins-memoire/histoire-memoires/personnalites/personnalites-lettre-n-lettre-w/georges-picquart' },
    larousse: { corto: 'Larousse', titulo: 'Encyclopédie Larousse, «affaire Dreyfus»', url: 'https://www.larousse.fr/encyclopedie/divers/wd/117099' },
    universalis: { corto: 'Universalis', titulo: 'Encyclopædia Universalis, «Affaire Dreyfus (repères chronologiques)»', url: 'https://www.universalis.fr/encyclopedie/dreyfus-reperes-chronologiques/' },
    asamblea: { corto: 'Asamblea Nacional', titulo: 'Assemblée nationale (Francia), «Commémoration de la réhabilitation du capitaine Dreyfus»', url: 'https://www.assemblee-nationale.fr/histoire/dreyfusindex.asp' }
  },

  escaleras: [
    {
      id: 'trato',
      nombre: 'Ni pago ni plazo',
      situacion: 'En tu país es legal heredar las deudas de los padres y pagarlas trabajando sin sueldo para el acreedor, sin poder marcharse. Por fin hay mayoría para prohibirlo.',
      principio: 'Una injusticia así se acaba hoy, sin plazos y sin pagar a quien vivía de ella.',
      precios: [
        {
          texto: 'Los acreedores tienen votos para bloquear la ley. La dejarán pasar si el Estado les paga lo que pierden y los trabajadores siguen con ellos unos años más.',
          mantener: 'Ni pago ni plazo. Si hoy no sale, se vuelve a votar el año que viene.',
          soltar: 'Que cobren y que haya plazo, pero que la ley salga este año.'
        },
        {
          texto: 'El año que viene no habrá otra votación. Sin ese acuerdo, nadie espera una mayoría antes de diez años.',
          mantener: 'Aun así. Pagarles es reconocer que tenían derecho.',
          soltar: 'Diez años más así pesan más que ese pago.'
        },
        {
          texto: 'Diez años era el cálculo optimista. Lo probable es que quienes hoy trabajan así mueran sin verlo prohibido.',
          mantener: 'Aun así. Una injusticia no se compra.',
          soltar: 'Entonces se paga. Lo primero es que salgan.'
        }
      ],
      carta: {
        lugar: 'Reino Unido, 1833',
        corto: '1833',
        nivel: 0,
        titular: 'Aceptaron el trato, con pago y con plazo',
        ellos: 'El Parlamento británico aceptó las dos condiciones del primer precio.',
        analogia: 'La comparación es una analogía. Nadie sabe cuánto habría tardado una ley sin pago ni plazo.',
        texto: { fuentes: ['ley1833', 'fullfact'], texto: () => 'El Parlamento británico abolió la esclavitud en la mayor parte de su imperio con una ley que llevaba en su propio título la compensación a los dueños.' },
        datos: [
          { certeza: 'oficial', fuentes: ['tesoro'], texto: (f, p) => `${f.millones(p.cifras.uk1833.libras, 0)} de libras para los dueños, cerca del ${f.pct(p.cifras.uk1833.pctGasto)} de lo que gastaba el Estado en un año.` },
          { certeza: 'original', fuentes: ['ley1833', 'archivos'], texto: (f, p, d) => `Los liberados, salvo los niños pequeños, pasaron a ser «aprendices». Seguían trabajando sin sueldo para el mismo dueño, en el campo hasta ${p.cifras.uk1833.horasCampo} horas semanales, durante ${f.palabra(d.aniosResto)} o ${f.palabra(d.aniosCampo)} años.` },
          { certeza: 'estimacion', fuentes: ['ucl', 'ley1833'], texto: (f, p) => `Para ellos, unas ${f.entero(p.cifras.uk1833.liberados)} personas, la ley no fijó ningún pago.` }
        ],
        lecturas: [
          { titulo: 'Quien defiende el trato', fuentes: [], texto: (f, p, d) => `Sin pago no había mayoría, y con él la esclavitud legal terminó en ${f.palabra(d.aniosHastaLibres)} años.` },
          { titulo: 'Quien lo critica', fuentes: ['parlamento'], texto: (f, p) => `Cobró quien había esclavizado y siguió trabajando gratis quien había sido esclavo. Antigua y las Bermudas liberaron del todo en ${p.cifras.uk1833.vigor}, sin plazo.` }
        ],
        despues: { fuentes: ['parlamento', 'tesoro'], texto: (f, p, d) => `El plazo de ${f.palabra(d.aniosCampo)} años no llegó a cumplirse. Presionadas por Londres, las asambleas coloniales lo suprimieron, y el 1 de agosto de ${p.cifras.uk1833.finResto} quedaron libres todos. La deuda emitida para pagar a los dueños se terminó de amortizar en ${p.cifras.uk1833.deudaPagada}.` }
      }
    },

    {
      id: 'privacidad',
      nombre: 'Privacidad',
      situacion: 'Hace seis semanas, un atentado mató a miles de personas en tu país. Nadie sabe si habrá otro.',
      principio: 'El Estado no mira mis comunicaciones ni mis datos sin una sospecha concreta y el permiso de un juez.',
      precios: [
        {
          texto: 'El Gobierno pide poder intervenir más teléfonos y correos, registrar casas avisando después y reclamar los datos que las empresas guardan de sus clientes, con menos control de los jueces. Se vota esta semana. Lo más discutido caduca a los cuatro años.',
          mantener: 'No así. Primero el juez, o no lo voto.',
          soltar: 'Sí. Hace falta ahora y caduca en cuatro años.'
        },
        {
          texto: 'La ley salió. Cuatro años después, un informe independiente calcula que evita uno de cada diez homicidios, y el Gobierno pide hacerla permanente.',
          mantener: 'No. Que la renueven con un juez en cada caso.',
          soltar: 'Sí. Evitar uno de cada diez lo justifica.'
        },
        {
          texto: 'Un segundo informe va más lejos. Con acceso a los datos de todos, sin sospecha previa, los homicidios bajarían a la mitad.',
          mantener: 'Tampoco. Un país entero vigilado ya ha perdido algo.',
          soltar: 'Sí. La mitad de los muertos pesa más que mi privacidad.'
        }
      ],
      carta: {
        lugar: 'Estados Unidos, 2001',
        corto: '2001',
        nivel: 0,
        titular: 'Casi nadie votó en contra',
        ellos: 'El Congreso aprobó lo que se pedía en el primer precio.',
        analogia: 'La comparación es una analogía. Tú respondes sin miedo y con tiempo; ellos votaron con las dos cosas en contra.',
        texto: { fuentes: ['historiaCamara'], texto: (f, p, d) => `${f.mayus(f.palabra(d.semanas))} semanas después de los atentados del 11 de septiembre, el Congreso aprobó una ley que ampliaba los poderes de vigilancia del Gobierno, la USA PATRIOT Act.` },
        datos: [
          { certeza: 'original', fuentes: ['camara', 'senado'], texto: (f, p) => `En la Cámara de Representantes, ${p.cifras.eeuu2001.camaraSi} votos a favor y ${p.cifras.eeuu2001.camaraNo} en contra. En el Senado, ${p.cifras.eeuu2001.senadoSi} a ${p.cifras.eeuu2001.senadoNo}.` },
          { certeza: 'oficial', fuentes: ['historiaCamara'], texto: (f, p) => `La versión final se presentó en la Cámara el ${f.fecha(p.cifras.eeuu2001.presentada)} y se votó al día siguiente. El día ${p.cifras.eeuu2001.antrax[2]} habían encontrado ántrax en una carta enviada al jefe de la mayoría del Senado.` },
          { certeza: 'oficial', fuentes: ['caducidad'], texto: (f, p) => `${f.mayus(f.palabra(p.cifras.eeuu2001.caducaban))} de los poderes nuevos caducaban al acabar ${p.cifras.eeuu2001.finCaducidad}. En ${p.cifras.eeuu2001.anioPermanentes}, ${f.palabra(p.cifras.eeuu2001.permanentes)} pasaron a ser permanentes.` }
        ],
        lecturas: [
          { titulo: 'Quien defiende el voto', fuentes: [], texto: () => 'Nadie sabía si habría otro ataque, y lo más discutido llevaba fecha de caducidad.' },
          { titulo: 'Quien lo critica', fuentes: [], texto: () => 'Se votó sin tiempo para leerlo, y casi todo lo que iba a caducar se quedó.' }
        ],
        despues: { fuentes: ['pclob', 'clapper', 'freedom'], texto: (f, p, d) => `En ${p.cifras.eeuu2001.revelado} se supo que uno de sus artículos servía desde ${p.cifras.eeuu2001.desde} para reunir los registros de casi todas las llamadas de varias compañías telefónicas, es decir, quién llama a quién y cuándo. La comisión independiente que lo revisó no halló ningún caso en que hubiera cambiado el resultado de una investigación antiterrorista, aunque ${f.palabra(p.cifras.eeuu2001.discrepantes)} de sus ${f.palabra(p.cifras.eeuu2001.comision)} miembros respondieron que su valor no se mide solo así. En ${p.cifras.eeuu2001.fallo}, un tribunal federal concluyó que la ley no autorizaba esa recogida y el Congreso la prohibió.` }
      }
    },

    {
      id: 'inocente',
      nombre: 'Dar la cara',
      situacion: 'Han condenado a un hombre por un delito que no cometió, y tú has visto la prueba. Casi todo el país lo cree culpable y desprecia a quien lo defiende.',
      principio: 'Si condenan a un inocente y lo sé, lo digo en público y con mi nombre.',
      precios: [
        {
          texto: 'Decirlo te costará insultos, amistades y buena parte de tus clientes.',
          mantener: 'Lo digo y lo firmo. Callar también es tomar partido.',
          soltar: 'Ayudo sin firmar. Lejos del foco seré más útil.'
        },
        {
          texto: 'Lo has dicho y no ha bastado. Para que el caso se reabra hay que insistir, y a quien insiste lo echan del trabajo.',
          mantener: 'Insisto. Si paro ahora, lo anterior no sirvió de nada.',
          soltar: 'Hasta aquí. Hay una familia que vive de ese sueldo.'
        },
        {
          texto: 'Queda una forma de forzar un juicio a la vista de todos, que es acusar por su nombre a los responsables. Es delito, y la pena es de cárcel.',
          mantener: 'Los acuso. Que me juzguen delante de todos.',
          soltar: 'Hasta aquí. A la cárcel no voy.'
        }
      ],
      carta: {
        lugar: 'Francia, 1898',
        corto: '1898',
        nivel: 3,
        titular: 'Émile Zola no soltó',
        ellos: 'Zola llegó al tercer precio y no soltó.',
        analogia: 'La comparación es una analogía. A ti responder no te cuesta nada.',
        texto: { fuentes: ['bnf'], texto: (f, p, d) => `El capitán Alfred Dreyfus llevaba ${f.palabra(d.aniosPreso)} años condenado por una traición que no había cometido. El ${f.fechaLarga(p.cifras.francia1898.carta)}, el novelista Émile Zola publicó en el diario L’Aurore una carta abierta al presidente de la República, «J’accuse…!», en la que señalaba por su nombre a ministros y generales. Contaba con que lo llevaran a juicio, porque quería que el caso se viera en público.` },
        datos: [
          { certeza: 'secundaria', fuentes: ['bnf'], texto: (f, p) => `Ese día L’Aurore tiró ${f.entero(p.cifras.francia1898.tirada)} ejemplares, unas ${f.palabra(p.cifras.francia1898.veces)} veces lo habitual.` },
          { certeza: 'secundaria', fuentes: ['bnf', 'actu'], texto: (f, p) => `Lo juzgaron por difamación del ${p.cifras.francia1898.juicioDesde} al ${p.cifras.francia1898.juicioHasta} de febrero y le impusieron la pena máxima, un año de cárcel y ${f.entero(p.cifras.francia1898.multa)} francos de multa. La sentencia se anuló por un defecto de forma y se repitió en julio.` },
          { certeza: 'secundaria', fuentes: ['bnf', 'cnrs'], texto: (f, p, d) => `No la cumplió. Esa misma noche salió hacia Inglaterra, donde pasó ${f.palabra(d.mesesExilio)} meses.` },
          { certeza: 'oficial', fuentes: ['picquart'], texto: (f, p, d) => `Al teniente coronel Georges Picquart, que había llegado a la misma conclusión desde dentro del ejército, lo expulsaron en febrero de 1898 y pasó ${f.palabra(d.mesesPicquart)} meses preso.` }
        ],
        lecturas: [
          { titulo: 'Lo que consiguió', fuentes: ['larousse'], texto: () => 'El caso salió de los tribunales militares y se discutió a la vista de todo el país. En 1899, el Tribunal de Casación aceptó revisar la condena.' },
          { titulo: 'Lo que no', fuentes: ['universalis'], texto: (f, p, d) => `El nuevo consejo de guerra volvió a declarar culpable a Dreyfus, con atenuantes. Salió libre ${f.palabra(d.diasIndulto)} días después, por un indulto.` }
        ],
        despues: { fuentes: ['asamblea', 'bnf'], texto: (f, p, d) => `El Tribunal de Casación proclamó la inocencia de Dreyfus el ${f.fechaLarga(p.cifras.francia1898.rehabilitacion)}. Zola había muerto ${f.palabra(d.aniosTrasZola)} años antes.` }
      }
    }
  ]
};

/* «A», «A y B», «A, B y C» */
const UNIR = (a, conj) => (a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' ' + conj + ' ' + a[a.length - 1]);

const TEXTOS = {
  titulo: '¿A qué precio sueltas un principio?',
  marca: '¿A qué precio?',

  estante: {
    sin: 'sin tocar',
    juego: 'en juego',
    sellada: (n, total) => `${n} de ${total}`,
    historia: (corto, n, total) => `${corto}: ${n} de ${total}`,
    leyenda: 'En latón, la tuya. En contorno, la del caso real. La línea de puntos marca el tamaño máximo.',
    leyendaAjena: 'En latón, la de esa persona. En contorno, la del caso real. La línea de puntos marca el tamaño máximo.'
  },

  inicio: {
    empezar: 'Empezar',
    seguir: 'Seguir donde lo dejaste',
    verResultado: 'Ver mis tres pesas',
    deCero: 'Empezar de cero'
  },

  paso: {
    orden: (k, total) => `Principio ${k} de ${total}`,
    precio: (n, total) => `Precio ${n} de ${total}`,
    mantener: 'Lo mantengo',
    soltar: 'Lo suelto'
  },

  carta: {
    tu: (n, total) => (n === 0 ? 'Soltaste al primer precio.'
      : n === total ? 'No soltaste.'
        : n === 1 ? 'Aguantaste un precio de tres.'
          : 'Aguantaste dos precios de tres.'),
    rotuloTu: 'Tú',
    rotuloEllos: 'El caso real',
    lecturas: 'Dos lecturas',
    despues: 'Después',
    fuente: 'Fuente',
    fuentes: 'Fuentes',
    siguiente: 'Siguiente principio',
    ultimo: 'Ver mis tres pesas'
  },

  certeza: {
    original: 'documento original',
    oficial: 'fuente oficial',
    estimacion: 'estimación',
    secundaria: 'fuente secundaria'
  },

  resultado: {
    titulo: 'Tus tres pesas',
    tituloAjeno: 'Las pesas de otra persona',
    ajeno: 'Así quedaron las pesas de quien te pasó este enlace. Las tuyas pueden salir distintas.',
    iguales: (n, total) => (n === 0 ? 'Soltaste las tres al primer precio.'
      : n === total ? 'No soltaste ninguna de las tres.'
        : `Las tres aguantaron lo mismo, ${n} de ${total}.`),
    mas: (a, n, total) => (n === total ? `No soltaste ${UNIR(a, 'ni')}.`
      : a.length === 1 ? `La que más aguantó fue ${a[0]}.`
        : `Las que más aguantaron fueron ${UNIR(a, 'y')}.`),
    menos: (a, n) => (n === 0 ? `Soltaste al primer precio ${UNIR(a, 'y')}.`
      : a.length === 1 ? `La que menos aguantó fue ${a[0]}.`
        : `Las que menos aguantaron fueron ${UNIR(a, 'y')}.`),
    fila: (nivel, total, lugar, hist) => `Tú, ${nivel} de ${total}. ${lugar}, ${hist} de ${total}.`,
    filaAjena: (nivel, total, lugar, hist) => `Esa persona, ${nivel} de ${total}. ${lugar}, ${hist} de ${total}.`,
    verCarta: 'Ver la carta',
    aviso: 'Las pesas miden el precio que dices estar dispuesto a pagar hoy, sin pagarlo. Quienes decidieron de verdad lo hicieron con miedo, con prisa o con su libertad en juego. Una pesa grande no es mejor que una pequeña.',
    hacer: 'Hacer la prueba',
    verMias: 'Ver las mías'
  },

  acciones: {
    copiar: 'Copiar mi resultado',
    copiado: 'Copiado',
    reiniciar: 'Repetir la prueba',
    manual: 'No se pudo copiar automáticamente. Selecciona el texto y cópialo.'
  },

  copia: (lineas, casos) => `¿A qué precio sueltas un principio? Mis tres pesas: ${lineas}. En los casos reales: ${casos}.`
};

if (typeof module !== 'undefined' && module.exports) module.exports = { PRUEBA, TEXTOS };
