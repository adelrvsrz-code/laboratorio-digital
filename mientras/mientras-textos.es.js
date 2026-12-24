/* Textos en español de «Mientras tanto». Hay un archivo como este por idioma (mientras-textos.<idioma>.js) y todos tienen las
   mismas claves y dicen las mismas cifras: lo comprueba mientras-check.js.
     ui            textos fijos: los de la plantilla (marcadores t:clave) y los que pide mientras-app.js
     f             frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma. Las cifras llegan
                   ya escritas en el formato del idioma (base-fmt.js). *Así* se escribe lo que va en negrita
     lugares       los trece: n (nombre), en (dentro de una frase), c (más corto, si hace falta) y s (en una lista, con artículo)
     estados       cómo se llama cada estado, de una a tres maneras: «etiqueta|en una frase|corta». Con una sola, es la de la
                   frase, con su artículo, y la etiqueta es la misma sin él
     reinos        igual, los reinados. Los papas, los emperadores de China y los sogunes llevan su tratamiento en la frase (f.trato)
     imperios      los que se colorean
     hitos         los sucesos: n (nombre), c (detrás de «Qué pasaba en el mundo cuando…»; solo los que se ofrecen ahí), d (qué
                   se ha fechado, si hace falta decirlo) y q (por qué no coinciden sus fuentes). Los de «Hace cuánto» solo llevan
                   c: su nombre viene de allí al ensamblar
     sobre         lo que hay que saber de un estado o de un reinado para leer bien sus fechas
     certeza       cómo de firme es una fecha, según lo que dicen sus lecturas
     fuentes       los nombres de las instituciones
     pasos         paradas del recorrido guiado: n (título) y d (texto)
     notas         «qué queda fuera»: t (título) y d (texto propio)
   Los nombres no llevan adjetivos: ni «gran», ni «glorioso», ni quién fue mejor. Ojo con los números escritos con letra: la
   comprobación los cuenta como cifras. Y con las palabras que dicen dónde está algo del dibujo: cambia de sitio con la pantalla. */
const T = {
  lang: 'es',

  ui: {
    'titulo': 'Mientras tanto',
    'descripcion': 'Qué pasaba en el resto del mundo cuando cayó Granada, cuando se levantó la primera pirámide o cuando nació quien tú quieras: trece lugares en paralelo, del 3400 antes de Cristo a hoy, y un corte que dice quién coincidía.',
    'subtitulo': 'Trece lugares en paralelo. Pon un año bajo el corte y mira quién coincidía.',
    'escena': 'El dibujo: los lugares, uno por fila, con sus estados como bandas y sus reinados debajo; los sucesos son puntos, y una línea los corta todos por el mismo año. Todo lo que muestra está también en «Lugar por lugar».',
    'herramientas': 'Herramientas',
    'cerrar': 'Cerrar',
    'recorrido': 'Recorrido guiado',
    'recorrido.tip': 'Recorrido guiado (r)',
    'recorrido.cerrar': 'Cerrar el recorrido',
    'anterior': 'Anterior',
    'siguiente': 'Siguiente',
    'fin': 'Terminar',
    'fuera': 'Qué queda fuera',
    'fuera.tip': 'Qué queda fuera (i)',
    'fuera.titulo': 'Qué queda fuera, y de dónde sale cada fecha',
    'fuera.texto': 'Una historia del mundo en trece líneas deja fuera casi todo. Esto es lo que falta, y cómo se han elegido y cotejado las fechas que hay.',
    'ayuda': 'Ayuda',
    'ayuda.tip': 'Ayuda (?)',

    'cuando': 'Qué pasaba en el mundo cuando…',
    'cuando.corto': 'Qué pasaba cuando…',
    'cuando.pre': 'Qué pasaba en el mundo cuando',
    'elige': 'elige un suceso',
    'suceso.ant': 'Suceso anterior',
    'suceso.sig': 'Suceso siguiente',
    'buscar.campo': 'Un suceso, un lugar o un año',
    'buscar.nada': 'Nada con esas palabras. Prueba con un lugar («Japón») o con un año («1492», «44 a. C.»).',
    'a.c.': 'ac a antesdecristo aec ane bc bce',
    'd.c.': 'dc d despuesdecristo ec ad ce',

    'mandos': 'Mandos',
    'corte': 'Cuánto dura el corte',
    'corte.ano': 'Un año',
    'corte.vida': 'Una vida',
    'ficha': 'Ficha',
    'lista': 'Lugar por lugar',
    'lista.corto': 'Lugares',
    /* en «Lugar por lugar»: quitar un lugar de la pantalla y poner otro de los que no se ven */
    'lista.quitar': 'Quitar',
    'lista.poner': 'Poner',
    'lista.fuera': 'No están en pantalla',
    'lista.lleno': 'Para poner alguno, quita antes otro.',
    'lista.partida': 'Volver a los lugares de partida',
    'lista.recorrido': 'Con el recorrido abierto se ven los lugares de partida.',
    'menos': 'Alejar',
    'mas': 'Acercar',
    'todo': 'Todo',
    'vec.tiempo': 'Y antes de la historia:',
    'vec.tiempo.n': 'Hace cuánto',
    'pista': 'Arrastra el tiempo',
    /* el aviso de entrada, de más largo a más corto: va el más largo que cabe entero. *Así*, en negrita */
    'aviso': 'Cómo se lee el dibujo',
    'aviso.cerrar': 'Cerrar el aviso',
    'aviso.1': 'Cada fila es *un lugar del mapa de hoy*, no un país de entonces. Solo llevan *color* los imperios que ocuparon tres lugares o más: el color dice «es el mismo», no «es más importante».',
    'aviso.2': 'Cada fila es *un lugar del mapa de hoy*, no un país de entonces. Solo llevan *color* los imperios que ocuparon tres lugares o más.',
    'aviso.3': 'Cada fila es *un lugar de hoy*, no un país de entonces. Llevan *color* los imperios que ocuparon tres o más.',
    'hoy': 'hoy',
    'otros': 'En otros lugares',
    'nada': 'sin estados fechados',      /* una fila sin nada bajo el corte, en el dibujo y en «Lugar por lugar»; la ayuda lo cita tal cual */

    'reinado': 'reinado',
    'papado': 'papa',
    'ficha.anterior': 'Anterior',
    'ficha.siguiente': 'Siguiente',
    'ficha.empieza': 'Empieza',
    'ficha.acaba': 'Acaba',
    'ficha.fecha': 'Fecha',
    'ficha.vez': 'A la vez',
    'ficha.corte': 'Cortar por lo que dura',
    'ficha.ano': 'Cortar por un año',
    'ficha.tiempo': 'Verlo en «Hace cuánto»',
    'ficha.otra': 'La fecha y su fuente son las de «Hace cuánto».',
    'fuentes': 'Las fuentes',

    'ayuda.titulo': 'Cómo se usa',
    'ayuda.que': 'Cada fila es un lugar del mapa de hoy, no un país de entonces. Las bandas son los estados que lo ocuparon; si dos coinciden, se reparten la fila. Debajo asoman los reinados cuando te acercas. Los puntos son sucesos, y una puntada une los que tocan a dos lugares.',
    'ayuda.color': 'Solo llevan color los imperios que tienen banda en tres lugares o más, se vean o no, el mismo en todos ellos. Los demás van en gris: el color dice «es el mismo», no «es más importante».',
    'ayuda.duda': 'Un borde que se desvanece es una fecha en la que las fuentes no coinciden: mide lo que va de la una a la otra. En el corte, cada gobernante lleva entre paréntesis su estado, y lo que no es seguro ese año se escribe más apagado.',
    'ayuda.frase': 'La frase nombra a seis como mucho, y los lugares se turnan de año en año para que ninguno quede siempre fuera. Al final dice en cuántos más hay algo, y eso abre «Lugar por lugar», donde están todos con sus fechas.',
    'ayuda.vacio': 'A los gobernantes se les sigue uno a uno entre 1400 y 1800, donde se conocen; antes y después solo salen algunos, y donde no hay ninguno se nombra el estado. Una fila que dice «sin estados fechados» no es un lugar vacío: es que no hemos encontrado un estado con fechas que poner en ella.',
    'ayuda.arrastrar': 'Arrastrar',
    'ayuda.arrastrar.que': 'mover el tiempo',
    'ayuda.rueda': 'Rueda o pellizco',
    'ayuda.rueda.que': 'ver más o menos años',
    'ayuda.tocar': 'Tocar',
    'ayuda.tocar.que': 'elegir un estado, un reinado o un suceso; otra vez, su ficha',
    'ayuda.lados': 'un año atrás o adelante (con Mayús, diez)',
    'ayuda.altos': 'acercar o alejar',
    'ayuda.sucesos': 'suceso anterior o siguiente',
    'ayuda.v': 'cortar por un año o por una vida',
    'ayuda.bl': 'buscar; lugar por lugar',
    'ayuda.t': 'ver toda la historia escrita; otra vez, volver',
    'ayuda.ri': 'recorrido; qué queda fuera',
    'ayuda.cerrar': 'cerrar o soltar lo elegido',
    'ayuda.rigor': 'Cada fecha dice quién la da y si las fuentes coinciden: está en la ficha de cada estado, reinado y suceso.',
  },

  f: {
    /* un año: los de antes de Cristo llegan en negativo */
    ano: y => { const n = Math.abs(y), s = n < 1e4 ? String(n) : `${Math.floor(n / 1000)}\u202f${String(n % 1000).padStart(3, '0')}`; return y < 0 ? `${s}\u00a0a.\u00a0C.` : s; },     /* los millares, separados desde cinco cifras */
    /* de un año a otro; si es el mismo, se dice una vez */
    tramo: (a, b, antes) => a === b ? a : `${antes ? a.replace(/\u00a0a\.\u00a0C\.$/, '') : a}–${b}`,
    deA: (a, b) => a === b ? a : `de ${a} a ${b}`,
    entre: (a, b) => `${a} a ${b}`,
    hace: (n, s) => n === 0 ? 'este año' : n === 1 ? 'hace 1 año' : `hace ${s} años`,
    anos: n => `${n} años`,
    unaVida: n => `una vida de ${n} años`,
    dura: (a, b, dif, n) => dif && dif === n ? `${b} ${n === 1 ? 'año' : 'años'} como mucho` : dif ? `entre ${a} y ${b} años` : n === 0 ? 'menos de un año' : n === 1 ? '1 año' : `${b} años`,
    siglo: y => { const r = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n % 10], s = Math.ceil(Math.abs(y) / 100); return `Siglo ${'X'.repeat(Math.floor(s / 10))}${r(s)}${y < 0 ? '\u00a0a.\u00a0C.' : ''}`; },
    paso: (i, n) => `${i} de ${n}`,
    /* «el Imperio azteca», de etiqueta: «Imperio azteca» */
    etiqueta: s => { const t = s.replace(/^(el|la|los|las) /, ''); return t.charAt(0).toUpperCase() + t.slice(1); },
    trato: { papa: s => 'el papa ' + s, era: s => 'el emperador ' + s, sogun: s => 'el sogún ' + s },
    /* un nombre de suceso dentro de una frase: sin mayúscula, si su primera palabra es común */
    min: s => s.replace(/^(El|La|Los|Las|Un|Una|Se|Caen?|Acaban?|Empiezan?|Crecen?|Vuelven?|Aparece|Muere|Queman|Llegada|Zarpa|Ondas|Suevos)\b/, m => m.toLowerCase()),
    may: s => s.replace(/^(\*?)(.)/, (m, a, b) => a + b.toUpperCase()),
    lista: v => v.length < 2 ? v.join('') : v.slice(0, -1).join(', ') + (/^\*?h?i(?!e)/i.test(v[v.length - 1]) ? ' e ' : ' y ') + v[v.length - 1],
    lista2: v => v.join('; '),
    yMas: (v, n) => v.join(', ') + (n ? ` y ${n} más` : ''),
    puntos3: s => '…' + s,
    /* «Ahuítzotl en México»; si el nombre ya dice el lugar («la España de los Austrias»), no se repite */
    alguien: (quien, en) => quien.includes(en.replace(/^en (la |los )?/, '')) ? quien : `${quien} ${en}`,
    imperio: (c, y) => c === 'roma' && y > 476 ? 'el Imperio bizantino' : T.imperios[c],

    /* La lectura de un año: qué ocurrió y quiénes coincidían. m dice cómo es ese año: 'hacia', si la fecha del suceso elegido es
       dudosa; 'hoy', si es el año en curso, y entonces el verbo va en presente. Un año de menos de cuatro cifras se dice «el año 1».
       mas: lo que va detrás de los nombres, ya escrito (f.mas), o nada */
    elAno: a => /^\*?\d{1,3}\*?$/.test(a) ? `el año ${a}` : a,
    corte: (ano, cuando, quienes, m, mas) => `${m === 'hacia' ? 'Hacia' : 'En'} ${T.f.elAno(ano)}${cuando.length ? `, cuando ${T.f.lista(cuando)}` : ''}${quienes.length ? `${cuando.length ? ',' : ''} ${T.f.hubo(quienes, m === 'hoy')}${mas ? `, ${mas}` : ''}` : ''}.`,
    vez: (ano, quienes, m, mas) => `${m === 'hacia' ? 'Hacia' : 'En'} ${T.f.elAno(ano)}${quienes.length ? ` ${T.f.hubo(quienes, m === 'hoy')}${mas ? `, ${mas}` : ''}` : ''}.`,      /* sin sus lugares, para cuando no caben */
    /* con sus lugares pero sin verbo, para un móvil estrecho: es lo último que se prueba antes de quitar los lugares */
    escueta: (ano, quienes, m, mas) => `${m === 'hacia' ? 'Hacia' : 'En'} ${T.f.elAno(ano)}: ${T.f.lista(quienes)}${mas ? `, ${mas}` : ''}.`,
    /* lo que la frase calla (mas): en cuántos lugares más hay algo. Va detrás de los nombres, y abre «Lugar por lugar». La breve es
       para cuando la entera no deja sitio a los lugares de los que sí se nombran */
    mas: (n, breve) => breve ? `y ${n} más` : n === 1 ? 'y 1 lugar más' : `y ${n} lugares más`,
    /* uno solo puede ser plural: «estaban los Reyes Católicos», «estaban Huáscar y Atahualpa» y «estaba el reino de Asturias y León» */
    hubo: (v, hoy) => `${v.length > 1 ? (hoy ? 'coinciden' : 'coincidían') : /^\*?(los|las) /.test(v[0]) || !/^\*?(el|la) /.test(v[0]) && / y /.test(v[0]) ? (hoy ? 'están' : 'estaban') : hoy ? 'está' : 'estaba'} ${T.f.lista(v)}`,
    ocupa: (imperio, lugares) => `${T.f.may(imperio)} ${/^\*?los /.test(imperio) ? 'estaban' : 'estaba'} en ${T.f.lista(lugares)}.`,
    cerca: v => `Cerca de ese año: ${v.join('; ')}.`,
    suceso: (n, fecha) => `${T.f.min(n)} (${fecha})`,
    /* la de un tramo: lo que dura lo elegido, o una vida */
    elegido: (n, i, z, dura) => `${T.f.may(n)}: ${T.f.deA(i, z)}, ${dura}.`,
    elegidoBreve: (n, dura) => `${T.f.may(n)}, ${dura}.`,
    vida: (tramo, n) => `${T.f.may(tramo)}, una vida de ${n} años.`,
    caben: v => `Hubo ${T.f.lista(v.map((x, i) => x.l === 'ita' ? `${x.n} papas` : `${x.n}${v.slice(0, i).some(q => q.l !== 'ita') ? '' : ' reinados'} ${x.en}`))}.`,
    entero: v => `A la vez: ${T.f.lista(v)}.`,
    entretanto: v => `Entretanto: ${v.join('; ')}.`,

    aLaVez: v => `${T.f.may(T.f.lista(v))}.`,
    lectura: (fecha, ca) => ca ? `hacia ${fecha}` : fecha,
    hacia: fecha => `h.\u00a0${fecha}`,      /* en corto, para la lista de un corte: «h. 1200» */
    irAlAno: s => `Ir al año ${s}`,
    enAno: s => `En ${T.f.elAno(s)}`,
    cuandoEmpieza: s => `A la vez, cuando empezó (${s})`,
    cuandoAcaba: s => `Y cuando acabó (${s})`,

    /* «Lugar por lugar»: quitar y poner. n, el nombre del lugar */
    quitar: n => `Quitar ${n}`,
    poner: n => `Poner ${n}`,
    /* cuántos lugares se ven (n) de los que hay (total), y cuántos más caben (sitio); esperan: los nombres de los pedidos que no caben */
    enPantalla: (n, total, sitio, esperan) => n === total ? `En pantalla, los ${total} lugares.` : `En pantalla, ${n} lugares de ${total}. ${esperan.length ? `No cabe ninguno más: ${T.f.lista(esperan)} ${esperan.length > 1 ? 'esperan' : 'espera'} sitio.` : !sitio ? 'No cabe ninguno más.' : sitio === total - n ? (sitio === 1 ? 'Cabe el que falta.' : `Caben los ${sitio} que faltan.`) : sitio === 1 ? 'Cabe uno más.' : `Caben ${sitio} más.`}`,
    /* el aviso de que algunos de los lugares pedidos no caben en esta pantalla */
    noCaben: n => n === 1 ? 'No cabe un lugar más' : `No caben ${n} lugares más`,
    /* en la ayuda: cuántos lugares hay y cuántos se ven de partida */
    hayLugares: (total, partida) => `Hay ${total} lugares, y de partida se ven ${partida}. Los demás se ponen, y cualquiera se quita, en «Lugar por lugar»: caben los que dejan a cada fila sitio para sus reinados. El enlace de la página recuerda los que has elegido.`,
  },

  lugares: {
    mex: { n: 'México', en: 'en México' },
    and: { n: 'Andes', en: 'en los Andes', s: 'los Andes' },
    sah: { n: 'África occidental', en: 'en África occidental', c: 'África occ.' },
    esp: { n: 'España', en: 'en España' },
    fra: { n: 'Francia', en: 'en Francia' },
    ita: { n: 'Italia', en: 'en Italia' },
    ana: { n: 'Turquía', en: 'en Turquía' },
    egi: { n: 'Egipto', en: 'en Egipto' },
    mes: { n: 'Irak', en: 'en Irak' },
    ira: { n: 'Irán', en: 'en Irán' },
    ind: { n: 'India', en: 'en la India', s: 'la India' },
    chi: { n: 'China', en: 'en China' },
    jap: { n: 'Japón', en: 'en Japón' },
  },

  imperios: { persia: 'el Imperio persa', roma: 'Roma', califato: 'el califato', mongol: 'los mongoles', otoman: 'el Imperio otomano', hispana: 'la monarquía hispánica', britan: 'el Imperio británico' },

  estados: {
    /* México */
    'olmecas': 'los olmecas', 'teotihuacan': 'Teotihuacan', 'tula': 'Toltecas de Tula|los toltecas de Tula|Tula', 'valle-de-mexico': 'Ciudades del valle de México|las ciudades del valle de México|Valle de México', 'tenochtitlan': 'Tenochtitlan', 'azteca': 'el Imperio azteca', 'nueva-espana': 'Nueva España|la Nueva España', 'mexico': 'México',
    /* los Andes */
    'chavin': 'Chavín|la cultura Chavín', 'paracas': 'Paracas|la cultura Paracas', 'moche': 'Moche|la cultura Moche', 'nazca': 'Nazca|la cultura Nazca', 'wari': 'Wari|los wari', 'tiwanaku': 'Tiwanaku', 'cuzco': 'Señorío del Cuzco|el señorío del Cuzco|Cuzco', 'chimu': 'Reino Chimú|el reino Chimú|Chimú', 'inca': 'el Imperio inca', 'peru-virreinato': 'Perú español|el Perú español|Perú', 'peru': 'Perú',
    /* África occidental */
    'yenne': 'Yenné-Yeno|la ciudad de Yenné-Yeno|Yenné', 'ghana': 'Imperio de Ghana|el Imperio de Ghana|Ghana', 'mali': 'Imperio de Malí|el Imperio de Malí|Malí', 'songhai': 'Imperio songhai|el Imperio songhai|Songhai', 'pachas': 'Bajás de Tombuctú|los bajás de Tombuctú|Bajás', 'segu': 'Reino de Segú|el reino de Segú|Segú', 'tukulor': 'Imperio tuculor|el Imperio tuculor|Tuculor', 'mali-frances': 'Sudán francés|el Sudán francés', 'mali-republica': 'Malí',
    /* España */
    'tartessos': 'Tartesos', 'iberos': 'los iberos', 'hispania': 'Hispania romana|la Hispania romana|Roma', 'visigodos': 'Suevos y visigodos|los suevos y los visigodos|Visigodos', 'al-andalus-califal': 'Al-Ándalus, del califato|la provincia omeya de al-Ándalus|Califato', 'cordoba': 'Emirato de Córdoba|el emirato de Córdoba|Córdoba', 'cordoba-califato': 'Califato de Córdoba|el califato de Córdoba|Córdoba', 'taifas': 'Reinos de taifas|los reinos de taifas|Taifas', 'almoravides': 'los almorávides', 'almohades': 'los almohades', 'granada': 'Reino de Granada|el reino de Granada|Granada',
    'asturias': 'Reino de Asturias y León|el reino de Asturias y León|León', 'castilla': 'León y Castilla|los reinos de León y Castilla|Castilla', 'aragon': 'Corona de Aragón|la Corona de Aragón|Aragón', 'reyes-catolicos': 'Castilla y Aragón, unidas|las coronas unidas de Castilla y Aragón|Unión', 'austrias': 'España de los Austrias|la España de los Austrias|Austrias', 'borbones-espana': 'España de los Borbones|la España de los Borbones|Borbones', 'sexenio': 'Sexenio Democrático|el Sexenio Democrático|Sexenio', 'restauracion-espana': 'Restauración|la España de la Restauración', 'republica-espana': 'Segunda República|la Segunda República|II República', 'franquismo': 'Dictadura de Franco|la dictadura de Franco|Franco', 'democracia': 'Democracia|la democracia de hoy',
    /* Francia */
    'hallstatt': 'Cultura de Hallstatt|la cultura de Hallstatt|Hallstatt', 'galos': 'Galos|los galos', 'galia': 'Galia romana|la Galia romana|Roma', 'merovingios': 'los merovingios', 'carolingios': 'los carolingios', 'capetos': 'los Capetos', 'valois': 'los Valois', 'borbones-francia': 'los Borbones', 'revolucion-y-napoleon': 'Revolución y Napoleón|la Revolución y Napoleón|Revolución', 'restauracion-francia': 'Restauración|la Restauración', 'orleans': 'Monarquía de Julio|la Monarquía de Julio|Julio', 'republica2': 'Segunda República|la Segunda República|II República', 'imperio2': 'Segundo Imperio|el Segundo Imperio|II Imperio', 'republica3': 'Tercera República|la Tercera República|III República', 'vichy': 'Vichy|la Francia de Vichy', 'republica4': 'Gobierno provisional y Cuarta República|la Cuarta República|IV República', 'republica5': 'Quinta República|la Quinta República|V República',
    /* Italia */
    'villanova': 'Cultura de Villanova|la cultura de Villanova|Villanova', 'etruscos': 'los etruscos', 'roma-republica': 'República romana|la República romana|Roma', 'roma-imperio': 'Imperio romano|el Imperio romano|Roma', 'odoacro': 'Reino de Odoacro|el reino de Odoacro|Odoacro', 'ostrogodos': 'los ostrogodos', 'italia-bizantina': 'Italia bizantina|la Italia bizantina|Bizancio', 'lombardos': 'los lombardos', 'italia-carolingia': 'los carolingios', 'sacro-imperio': 'Sacro Imperio|el Sacro Imperio', 'ciudades-italia': 'Repúblicas y ducados del norte|las repúblicas y los ducados del norte|Norte', 'estados-pontificios': 'Estados Pontificios|los Estados Pontificios|Pontificios', 'sicilia': 'Sicilia y Nápoles|los reinos de Sicilia y Nápoles|Sicilia', 'italia-espanola': 'Italia española|la Italia española', 'napoles': 'Nápoles y Sicilia|los reinos de Nápoles y Sicilia|Nápoles', 'italia-napoleon': 'Italia de Napoleón|la Italia de Napoleón|Napoleón', 'restauracion-italia': 'Restauración|la Italia de la Restauración', 'reino-de-italia': 'Reino de Italia|el reino de Italia', 'italia': 'Italia',
    /* Turquía */
    'hititas': 'los hititas', 'frigia': 'Frigia', 'lidia': 'Lidia', 'ana-persa': 'Imperio persa|el Imperio persa|Persia', 'ana-helenisticos': 'Reinos helenísticos|los reinos helenísticos|Helenísticos', 'ana-roma': 'Imperio romano|el Imperio romano|Roma', 'bizancio': 'Imperio bizantino|el Imperio bizantino|Bizancio', 'rum': 'Sultanato de Rum|el sultanato de Rum|Rum', 'otomano': 'Imperio otomano|el Imperio otomano|Otomanos', 'turquia': 'Turquía',
    /* Egipto */
    'primeras-dinastias': 'Primeras dinastías|las primeras dinastías', 'egi-antiguo': 'Imperio Antiguo|el Imperio Antiguo', 'intermedio1': 'Primer Periodo Intermedio|el Primer Periodo Intermedio|Intermedio', 'egi-medio': 'Imperio Medio|el Imperio Medio', 'intermedio2': 'Segundo Periodo Intermedio|el Segundo Periodo Intermedio|Intermedio', 'egi-nuevo': 'Imperio Nuevo|el Imperio Nuevo', 'intermedio3': 'Tercer Periodo Intermedio|el Tercer Periodo Intermedio|Intermedio', 'egi-tardio': 'Baja Época|la Baja Época', 'egi-persa': 'Imperio persa|el Imperio persa|Persia', 'ultimas-dinastias': 'Últimas dinastías|las últimas dinastías', 'egi-persa2': 'Imperio persa|el Imperio persa|Persia', 'ptolomeos': 'los Ptolomeos', 'egi-roma': 'Imperio romano|el Imperio romano|Roma', 'egi-bizancio': 'Imperio bizantino|el Imperio bizantino|Bizancio', 'egi-califato': 'Califato|el califato', 'tulunies': 'los tuluníes', 'egi-califato2': 'Califato|el califato', 'ijshidies': 'los ijshidíes', 'fatimies': 'los fatimíes', 'ayubies': 'los ayubíes', 'mamelucos': 'los mamelucos', 'egi-otomano': 'Imperio otomano|el Imperio otomano|Otomanos', 'dinastia-de-mehmet-ali': 'Dinastía de Mehmet Alí|la dinastía de Mehmet Alí|Mehmet Alí', 'egi-britanico': 'Ocupación británica|la ocupación británica|Británicos', 'egipto': 'Egipto',
    /* Irak */
    'uruk': 'Uruk', 'yemdet-nasr': 'Yemdet Nasr|la cultura de Yemdet Nasr', 'sumerias': 'Ciudades sumerias|las ciudades sumerias|Sumer', 'acad': 'Imperio acadio|el Imperio acadio|Acad', 'ur3': 'Tercera dinastía de Ur|la tercera dinastía de Ur|Ur', 'babilonia': 'Babilonia y otros reinos amorreos|Babilonia y otros reinos amorreos|Babilonia', 'casitas': 'los casitas', 'asiria': 'Imperio asirio|el Imperio asirio|Asiria', 'neobabilonico': 'Imperio neobabilónico|el Imperio neobabilónico|Babilonia', 'mes-persa': 'Imperio persa|el Imperio persa|Persia', 'mes-seleucidas': 'los seléucidas', 'mes-partos': 'los partos', 'mes-sasanidas': 'los sasánidas', 'mes-califato': 'Califato|el califato', 'mes-mongoles': 'los mongoles', 'yalayeries': 'los yalayeríes', 'mes-qara': 'los Qara Qoyunlu', 'mes-aq': 'los Aq Qoyunlu', 'mes-safavidas': 'los safávidas', 'mes-otomano': 'Imperio otomano|el Imperio otomano|Otomanos', 'mes-safavidas2': 'los safávidas', 'mes-otomano2': 'Imperio otomano|el Imperio otomano|Otomanos', 'mes-britanico': 'los británicos', 'irak': 'Irak',
    /* Irán */
    'elam': 'Elam', 'medos': 'los medos', 'aquemenidas': 'Imperio persa|el Imperio persa|Persia', 'ira-seleucidas': 'los seléucidas', 'partos': 'los partos', 'sasanidas': 'los sasánidas', 'ira-califato': 'Califato|el califato', 'dinastias-iranias': 'Dinastías iranias|las dinastías iranias', 'selyucidas': 'los selyúcidas', 'corasmios': 'Sahs de Corasmia|los sahs de Corasmia|Corasmia', 'ira-mongoles': 'los mongoles', 'ira-muzafaries': 'Muzafaríes y yalayeríes|los muzafaríes y los yalayeríes|Muzafaríes', 'timuridas': 'los timúridas', 'ira-qara': 'los Qara Qoyunlu', 'ira-aq': 'los Aq Qoyunlu', 'safavidas': 'los safávidas', 'afsaries-y-zand': 'Afsaríes y Zand|los afsaríes y los Zand|Afsaríes', 'kayar': 'los Kayar', 'pahlavi': 'los Pahlaví', 'republica-islamica': 'República Islámica|la República Islámica',
    /* la India */
    'indo': 'Civilización del Indo|la civilización del Indo|Indo', 'vedico': 'India védica|la India védica|Védica', 'ganges': 'Ciudades del Ganges|las ciudades del Ganges|Ganges', 'maurya': 'Imperio maurya|el Imperio maurya|Maurya', 'kushan': 'Kushán y otros reinos|los kushán y otros reinos|Kushán', 'gupta': 'Imperio gupta|el Imperio gupta|Gupta', 'harsha': 'Imperio de Harsha|el imperio de Harsha|Harsha', 'pratihara': 'los Pratihara', 'rajputas': 'Reinos rajputas|los reinos rajputas|Rajputas', 'delhi': 'Sultanato de Delhi|el sultanato de Delhi|Delhi', 'vijayanagar': 'Vijayanagar|el Imperio de Vijayanagar', 'mogol': 'Imperio mogol|el Imperio mogol|Mogoles', 'compania': 'Compañía Británica de las Indias Orientales|la Compañía Británica de las Indias Orientales|Compañía', 'raj': 'Raj británico|el Raj británico|Raj', 'india': 'India',
    /* China */
    'xia': 'Xia|la dinastía Xia', 'shang': 'Shang|la dinastía Shang', 'zhou-occidental': 'Zhou occidentales|los Zhou occidentales|Zhou', 'primaveras-y-otonos': 'Primaveras y Otoños|el periodo de las Primaveras y Otoños|Zhou', 'combatientes': 'Reinos Combatientes|los Reinos Combatientes|Combatientes', 'qin': 'Qin|la dinastía Qin', 'han': 'Han|la dinastía Han', 'tres-reinos': 'Tres Reinos|los Tres Reinos', 'jin': 'Jin|la dinastía Jin', 'norte-y-sur': 'Dinastías del Norte y del Sur|las dinastías del Norte y del Sur|Norte y Sur', 'sui': 'Sui|la dinastía Sui', 'tang': 'Tang|la dinastía Tang', 'cinco-dinastias': 'Cinco Dinastías|las Cinco Dinastías', 'liao': 'Liao|la dinastía Liao', 'jin-yurchen': 'Jin de los yurchen|la dinastía Jin de los yurchen|Jin', 'song': 'Song|la dinastía Song', 'yuan': 'Yuan, de los mongoles|la dinastía mongola Yuan|Yuan', 'ming': 'Ming|la dinastía Ming', 'qing': 'Qing|la dinastía Qing', 'republica-china': 'República de China|la República de China|República', 'china-popular': 'República Popular China|la República Popular China|R. P. China',
    /* Japón */
    'jomon': 'Jōmon|la cultura Jōmon', 'yayoi': 'Yayoi|la cultura Yayoi', 'kofun': 'Kofun|el periodo Kofun', 'asuka': 'Asuka|el periodo Asuka', 'nara': 'Nara|el periodo Nara', 'heian': 'Heian|el periodo Heian', 'kamakura': 'Kamakura|el sogunato de Kamakura', 'muromachi': 'Muromachi, sogunato Ashikaga|el sogunato Ashikaga|Muromachi', 'momoyama': 'Momoyama|el periodo Momoyama', 'edo': 'Edo, sogunato Tokugawa|el sogunato Tokugawa|Edo', 'meiji': 'Meiji|la era Meiji', 'taisho': 'Taishō|la era Taishō', 'showa': 'Shōwa|la era Shōwa', 'heisei': 'Heisei|la era Heisei', 'reiwa': 'Reiwa|la era Reiwa',
  },

  reinos: {
    'acamapichtli': 'Acamapichtli', 'huitzilihuitl': 'Huitzilíhuitl', 'chimalpopoca': 'Chimalpopoca', 'itzcoatl': 'Itzcóatl', 'moctezuma1': 'Moctezuma I', 'axayacatl': 'Axayácatl', 'tizoc': 'Tízoc', 'ahuitzotl': 'Ahuítzotl', 'moctezuma2': 'Moctezuma II', 'cuitlahuac': 'Cuitláhuac', 'cuauhtemoc': 'Cuauhtémoc',
    'pachacutec': 'Pachacútec', 'tupac-yupanqui': 'Túpac Yupanqui', 'huayna-capac': 'Huayna Cápac', 'huascar-y-atahualpa': 'Huáscar y Atahualpa',
    'sundiata': 'Sundiata Keita', 'mansa-musa': 'Mansa Musa', 'sonni-ali': 'Sonni Alí', 'askia-mohamed': 'Askia Mohamed', 'askia-musa': 'Askia Musa', 'askia-benkan': 'Askia Benkan', 'askia-ismail': 'Askia Ismail', 'askia-ishaq1': 'Askia Ishaq I', 'askia-daud': 'Askia Daud', 'askia-hach': 'Askia al-Hach', 'askia-bana': 'Askia Bana', 'askia-ishaq2': 'Askia Ishaq II',
    'biton': 'Biton Kulibali', 'ngolo': 'Ngolo Diarra', 'monzon': 'Monzón Diarra', 'da-monzon': 'Da Monzón',
    'juan2': 'Juan II', 'enrique4': 'Enrique IV', 'isabel-y-fernando': 'los Reyes Católicos', 'juana': 'Juana I', 'felipe1': 'Felipe I', 'carlos1': 'Carlos I', 'felipe2': 'Felipe II', 'felipe3': 'Felipe III', 'felipe4': 'Felipe IV', 'carlos2': 'Carlos II', 'felipe5': 'Felipe V', 'luis1': 'Luis I', 'felipe5b': 'Felipe V', 'fernando6': 'Fernando VI', 'carlos3': 'Carlos III', 'carlos4': 'Carlos IV', 'fernando7a': 'Fernando VII', 'jose1': 'José I Bonaparte', 'fernando7': 'Fernando VII', 'isabel2': 'Isabel II', 'amadeo': 'Amadeo I', 'alfonso12': 'Alfonso XII', 'alfonso13': 'Alfonso XIII', 'juan-carlos1': 'Juan Carlos I', 'felipe6': 'Felipe VI',
    'carlos6': 'Carlos VI', 'carlos7': 'Carlos VII', 'luis11': 'Luis XI', 'carlos8': 'Carlos VIII', 'luis12': 'Luis XII', 'francisco1': 'Francisco I', 'enrique2': 'Enrique II', 'francisco2': 'Francisco II', 'carlos9': 'Carlos IX', 'enrique3': 'Enrique III', 'enrique4-francia': 'Enrique IV', 'luis13': 'Luis XIII', 'luis14': 'Luis XIV', 'luis15': 'Luis XV', 'luis16': 'Luis XVI', 'convencion': 'la Convención', 'directorio': 'el Directorio', 'napoleon': 'Napoleón', 'luis18': 'Luis XVIII', 'carlos10': 'Carlos X', 'luis-felipe': 'Luis Felipe', 'napoleon3': 'Napoleón III',
    'augusto': 'Augusto', 'tiberio': 'Tiberio', 'neron': 'Nerón', 'vespasiano': 'Vespasiano', 'trajano': 'Trajano', 'adriano': 'Adriano', 'marco-aurelio': 'Marco Aurelio', 'septimio-severo': 'Septimio Severo', 'diocleciano': 'Diocleciano', 'constantino': 'Constantino', 'teodosio1': 'Teodosio I',
    'bonifacio9': 'Bonifacio IX', 'inocencio7': 'Inocencio VII', 'gregorio12': 'Gregorio XII', 'martin5': 'Martín V', 'eugenio4': 'Eugenio IV', 'nicolas5': 'Nicolás V', 'calixto3': 'Calixto III', 'pio2': 'Pío II', 'pablo2': 'Pablo II', 'sixto4': 'Sixto IV', 'inocencio8': 'Inocencio VIII', 'alejandro6': 'Alejandro VI', 'pio3': 'Pío III', 'julio2': 'Julio II', 'leon10': 'León X', 'adriano6': 'Adriano VI', 'clemente7': 'Clemente VII', 'pablo3': 'Pablo III', 'julio3': 'Julio III', 'marcelo2': 'Marcelo II', 'pablo4': 'Pablo IV', 'pio4': 'Pío IV', 'pio5': 'Pío V', 'gregorio13': 'Gregorio XIII', 'sixto5': 'Sixto V', 'urbano7': 'Urbano VII', 'gregorio14': 'Gregorio XIV', 'inocencio9': 'Inocencio IX', 'clemente8': 'Clemente VIII', 'leon11': 'León XI', 'pablo5': 'Pablo V', 'gregorio15': 'Gregorio XV', 'urbano8': 'Urbano VIII', 'inocencio10': 'Inocencio X', 'alejandro7': 'Alejandro VII', 'clemente9': 'Clemente IX', 'clemente10': 'Clemente X', 'inocencio11': 'Inocencio XI', 'alejandro8': 'Alejandro VIII', 'inocencio12': 'Inocencio XII', 'clemente11': 'Clemente XI', 'inocencio13': 'Inocencio XIII', 'benedicto13': 'Benedicto XIII', 'clemente12': 'Clemente XII', 'benedicto14': 'Benedicto XIV', 'clemente13': 'Clemente XIII', 'clemente14': 'Clemente XIV', 'pio6': 'Pío VI', 'pio7': 'Pío VII', 'leon12': 'León XII', 'pio8': 'Pío VIII', 'gregorio16': 'Gregorio XVI', 'pio9': 'Pío IX',
    'justiniano': 'Justiniano', 'basilio2': 'Basilio II', 'bayaceto1': 'Bayaceto I', 'mehmed1': 'Mehmed I', 'murad2': 'Murad II', 'mehmed2a': 'Mehmed II', 'murad2b': 'Murad II', 'mehmed2': 'Mehmed II', 'bayaceto2': 'Bayaceto II', 'selim1': 'Selim I', 'soliman': 'Solimán I', 'selim2': 'Selim II', 'murad3': 'Murad III', 'mehmed3': 'Mehmed III', 'ahmed1': 'Ahmed I', 'mustafa1': 'Mustafá I', 'osman2': 'Osmán II', 'mustafa1b': 'Mustafá I', 'murad4': 'Murad IV', 'ibrahim': 'Ibrahim I', 'mehmed4': 'Mehmed IV', 'soliman2': 'Solimán II', 'ahmed2': 'Ahmed II', 'mustafa2': 'Mustafá II', 'ahmed3': 'Ahmed III', 'mahmud1': 'Mahmud I', 'osman3': 'Osmán III', 'mustafa3': 'Mustafá III', 'abdulhamid1': 'Abdülhamid I', 'selim3': 'Selim III', 'mustafa4': 'Mustafá IV', 'mahmud2': 'Mahmud II', 'abdulmecid1': 'Abdülmecid I', 'abdulaziz': 'Abdülaziz', 'murad5': 'Murad V', 'abdulhamid2': 'Abdülhamid II', 'mehmed5': 'Mehmed V', 'mehmed6': 'Mehmed VI',
    'zoser': 'Zoser', 'keops': 'Keops', 'hatshepsut': 'Hatshepsut', 'tutmosis3': 'Tutmosis III', 'akenaton': 'Akenatón', 'tutankamon': 'Tutankamón', 'ramses2': 'Ramsés II', 'cleopatra7': 'Cleopatra VII', 'saladino': 'Saladino', 'baybars': 'Baybars', 'qalawun': 'Qalawún', 'nasir-muhammad': 'al-Násir Muhámmad', 'barquq': 'Barquq', 'faraj': 'Fáraj', 'shaykh': 'al-Muayad Shayj', 'barsbay': 'Barsbay', 'jaqmaq': 'Yaqmaq', 'inal': 'Inal', 'jushqadam': 'Jushqadam', 'qaitbay': 'Qaitbay', 'qansuh': 'Qansuh al-Guri', 'mehmet-ali': 'Mehmet Alí',
    'sargon': 'Sargón', 'hammurabi': 'Hammurabi', 'asurnasirpal2': 'Asurnasirpal II', 'asurbanipal': 'Asurbanipal', 'nabucodonosor2': 'Nabucodonosor II', 'al-mansur': 'al-Mansur', 'harun': 'Harún al-Rashid', 'ahmad-yalayir': 'Ahmad Yalayir',
    'ciro': 'Ciro II', 'dario1': 'Darío I', 'jerjes': 'Jerjes I', 'alejandro': 'Alejandro Magno', 'timur': 'Tamerlán', 'shahruj': 'Shahruj', 'qara-yusuf': 'Qara Yusuf', 'iskandar': 'Iskandar', 'jahan-shah': 'Yahan Shah', 'uzun-hasan': 'Uzun Hasán', 'yaqub': 'Yaqub', 'ismail1': 'Ismail I', 'tahmasp1': 'Tahmasp I', 'ismail2': 'Ismail II', 'jodabande': 'Muhammad Jodabandé', 'abas1': 'Abás I', 'safi1': 'Safi I', 'abas2': 'Abás II', 'soleiman1': 'Solimán I', 'husein': 'Huséin I', 'tahmasp2': 'Tahmasp II', 'abas3': 'Abás III', 'nader': 'Nader Shah', 'karim-jan': 'Karim Kan', 'ali-murad': 'Alí Murad', 'yafar': 'Yafar Kan', 'lotf-ali': 'Lotf Alí', 'aga-mohamed': 'Aga Mohamed', 'fath-ali': 'Fath Alí', 'mohamed-kayar': 'Mohamed Shah', 'nasereddin': 'Naser al-Din', 'mozafareddin': 'Mozafar al-Din', 'mohamed-ali-kayar': 'Mohamed Alí', 'ahmad-kayar': 'Ahmad Shah',
    'asoka': 'Asoka', 'harshavardhana': 'Harsha', 'mahmud-tughluq': 'Mahmud Tughluq', 'jizr-jan': 'Jizr Kan', 'mubarak': 'Mubarak Shah', 'muhammad-sayyid': 'Muhammad Shah', 'alam-shah': 'Alam Shah', 'bahlul': 'Bahlul Lodi', 'sikandar': 'Sikandar Lodi', 'ibrahim-lodi': 'Ibrahim Lodi', 'babur': 'Babur', 'humayun': 'Humayun', 'sher-shah': 'Sher Shah', 'islam-shah': 'Islam Shah', 'humayun2': 'Humayun', 'akbar': 'Akbar', 'jahangir': 'Jahangir', 'shah-jahan': 'Shah Jahan', 'aurangzeb': 'Aurangzeb', 'bahadur1': 'Bahadur Shah I', 'jahandar': 'Jahandar Shah', 'farrujsiyar': 'Farrukhsiyar', 'muhammad-shah': 'Muhammad Shah', 'ahmad-shah': 'Ahmad Shah', 'alamgir2': 'Alamgir II', 'shah-alam2': 'Shah Alam II', 'akbar2': 'Akbar II', 'bahadur2': 'Bahadur Shah II',
    'qin-shi-huang': 'Qin Shi Huang', 'wudi': 'Wudi|el emperador Wudi', 'taizong': 'Taizong|el emperador Taizong', 'wu-zetian': 'Wu Zetian|la emperatriz Wu Zetian', 'xuanzong': 'Xuanzong|el emperador Xuanzong', 'kublai': 'Kublai Kan',
    'hongwu': 'Hongwu', 'jianwen': 'Jianwen', 'yongle': 'Yongle', 'hongxi': 'Hongxi', 'xuande': 'Xuande', 'zhengtong': 'Zhengtong', 'jingtai': 'Jingtai', 'tianshun': 'Tianshun', 'chenghua': 'Chenghua', 'hongzhi': 'Hongzhi', 'zhengde': 'Zhengde', 'jiajing': 'Jiajing', 'longqing': 'Longqing', 'wanli': 'Wanli', 'taichang': 'Taichang', 'tianqi': 'Tianqi', 'chongzhen': 'Chongzhen',
    'shunzhi': 'Shunzhi', 'kangxi': 'Kangxi', 'yongzheng': 'Yongzheng', 'qianlong': 'Qianlong', 'jiaqing': 'Jiaqing', 'daoguang': 'Daoguang', 'xianfeng': 'Xianfeng', 'tongzhi': 'Tongzhi', 'guangxu': 'Guangxu', 'puyi': 'Puyi|el emperador Puyi',
    'yoshimitsu': 'Yoshimitsu', 'yoshimochi': 'Yoshimochi', 'yoshikazu': 'Yoshikazu', 'yoshinori': 'Yoshinori', 'yoshikatsu': 'Yoshikatsu', 'yoshimasa': 'Yoshimasa', 'yoshihisa': 'Yoshihisa', 'yoshitane': 'Yoshitane', 'yoshizumi': 'Yoshizumi', 'yoshitane2': 'Yoshitane', 'yoshiharu': 'Yoshiharu', 'yoshiteru': 'Yoshiteru', 'yoshihide': 'Yoshihide', 'yoshiaki': 'Yoshiaki', 'nobunaga': 'Oda Nobunaga', 'hideyoshi': 'Toyotomi Hideyoshi',
    'ieyasu': 'Ieyasu', 'hidetada': 'Hidetada', 'iemitsu': 'Iemitsu', 'ietsuna': 'Ietsuna', 'tsunayoshi': 'Tsunayoshi', 'ienobu': 'Ienobu', 'ietsugu': 'Ietsugu', 'yoshimune': 'Yoshimune', 'ieshige': 'Ieshige', 'ieharu': 'Ieharu', 'ienari': 'Ienari', 'ieyoshi': 'Ieyoshi', 'iesada': 'Iesada', 'iemochi': 'Iemochi', 'yoshinobu': 'Yoshinobu',
  },

  hitos: {
    /* los de «Hace cuánto»: solo cómo siguen a «Qué pasaba en el mundo cuando…» */
    'escritura': { c: 'se inventó la escritura' }, 'piramide': { c: 'se levantó la primera pirámide' }, 'mamut': { c: 'murieron los últimos mamuts' }, 'eratostenes': { c: 'Eratóstenes midió la Tierra' }, 'imprenta': { c: 'Gutenberg imprimió su Biblia' }, 'america': { c: 'Colón llegó a América' },
    'copernico': { c: 'Copérnico puso el Sol en el centro' }, 'galileo': { c: 'Galileo publicó lo que vio con su telescopio' }, 'principia': { c: 'Newton publicó los «Principia»' }, 'vapor': { c: 'Watt patentó su máquina' }, 'vacuna': { c: 'Jenner probó la primera vacuna' }, 'origen': { c: 'Darwin publicó «El origen de las especies»' },
    'tabla': { c: 'Mendeléiev ordenó los elementos' }, 'vuelo': { c: 'volaron los hermanos Wright' }, 'relatividad': { c: 'Einstein acabó la relatividad general' }, 'penicilina': { c: 'Fleming descubrió la penicilina' }, 'trinity': { c: 'estalló la primera bomba nuclear' }, 'adn': { c: 'se publicó la doble hélice del ADN' },
    'sputnik': { c: 'despegó el Sputnik' }, 'luna69': { c: 'se pisó la Luna' }, 'web': { c: 'se propuso la web' }, 'genoma': { c: 'se completó el genoma humano' }, 'ondasg': { c: 'se detectaron las ondas gravitacionales' }, 'agujero': { c: 'se vio la primera imagen de un agujero negro' },

    /* México */
    'olmecas-empiezan': { n: 'Empiezan los olmecas' }, 'olmecas-acaban': { n: 'Acaban los olmecas' }, 'teotihuacan-crece': { n: 'Crece Teotihuacan' }, 'teotihuacan-cae': { n: 'Cae Teotihuacan' }, 'tula-crece': { n: 'Crece Tula' }, 'tula-cae': { n: 'Cae Tula' },
    'tenochtitlan-se-funda': { n: 'Se funda Tenochtitlan', c: 'se fundó Tenochtitlan', q: 'La fecha de siempre es 1325. La Larousse añade que pudo ser 1345.' },
    'triple-alianza': { n: 'Empieza el Imperio azteca', c: 'empezó el Imperio azteca', d: 'Es el año de la Triple Alianza de Tenochtitlan, Texcoco y Tlacopan.' },
    'templo-mayor': { n: 'Se consagra el Templo Mayor', c: 'se consagró el Templo Mayor de Tenochtitlan' }, 'tenochtitlan-cae': { n: 'Cae Tenochtitlan', c: 'cayó Tenochtitlan' }, 'mexico-independiente': { n: 'México se independiza', c: 'México se independizó' },
    /* los Andes */
    'chavin-empieza': { n: 'Empieza la cultura Chavín' }, 'chavin-acaba': { n: 'Acaba la cultura Chavín' }, 'paracas-empieza': { n: 'Empieza la cultura Paracas' }, 'paracas-acaba': { n: 'Acaba la cultura Paracas' }, 'moche-empieza': { n: 'Empieza la cultura Moche' }, 'moche-acaba': { n: 'Acaba la cultura Moche' }, 'nazca-empieza': { n: 'Empieza la cultura Nazca' }, 'nazca-acaba': { n: 'Acaba la cultura Nazca' },
    'wari-empieza': { n: 'Se extienden los wari' }, 'wari-acaba': { n: 'Acaban los wari' }, 'tiwanaku-empieza': { n: 'Crece Tiwanaku' }, 'tiwanaku-acaba': { n: 'Acaba Tiwanaku' }, 'cuzco-se-funda': { n: 'Los incas se asientan en el Cuzco' }, 'chimu-empieza': { n: 'Empieza el reino Chimú' }, 'chimu-cae': { n: 'Los incas conquistan el reino Chimú' },
    'incas-se-expanden': { n: 'Empieza el Imperio inca', c: 'empezó el Imperio inca', q: 'El año 1438 sale de una crónica del siglo XVI. El radiocarbono dice que unas décadas antes ya mandaban en el norte de Chile, lejos de Cuzco.' },
    'atahualpa-preso': { n: 'Pizarro apresa a Atahualpa', c: 'Pizarro apresó a Atahualpa' }, 'cuzco-cae': { n: 'Los españoles entran en el Cuzco' }, 'peru-independiente': { n: 'Perú se independiza', c: 'Perú se independizó', q: 'Se proclamó en 1821; la guerra acabó en 1824, en Ayacucho.' },
    'machu-picchu': { n: 'Machu Picchu', c: 'se construía Machu Picchu', q: 'Se daba por obra de Pachacútec, que reina desde 1438. El radiocarbono dice que en 1420 ya se usaba.' }, 'lima': { n: 'Se funda Lima', c: 'se fundó Lima' }, 'potosi': { n: 'La plata de Potosí', c: 'empezó a salir plata de Potosí' },
    /* África occidental */
    'yenne-empieza': { n: 'Se puebla Yenné-Yeno' }, 'yenne-acaba': { n: 'Se abandona Yenné-Yeno' }, 'ghana-empieza': { n: 'Empieza el Imperio de Ghana' }, 'ghana-cae': { n: 'Los almorávides toman la capital de Ghana' }, 'mali-empieza': { n: 'Empieza el Imperio de Malí', c: 'empezó el Imperio de Malí' }, 'mali-acaba': { n: 'Acaba el Imperio de Malí', q: 'Fue perdiendo tierras poco a poco, y cada fuente pone el final en un sitio.' },
    'songhai-empieza': { n: 'Empieza el Imperio songhai' }, 'tondibi': { n: 'Marruecos vence en Tondibi', c: 'Marruecos venció a los songhai en Tondibi' }, 'pachas-acaban': { n: 'Los tuaregs vencen a los bajás de Tombuctú' }, 'segu-empieza': { n: 'Biton Kulibali toma el poder en Segú' }, 'segu-cae': { n: 'Cae Segú' }, 'franceses-en-mali': { n: 'Francia conquista el Sudán occidental' }, 'mali-independiente': { n: 'Malí se independiza', c: 'Malí se independizó' },
    'mansa-musa-en-el-cairo': { n: 'Mansa Musa pasa por El Cairo', c: 'Mansa Musa pasó por El Cairo' },
    /* España */
    'tartessos-empieza': { n: 'Empieza Tartesos' }, 'tartessos-acaba': { n: 'Acaba Tartesos' }, 'iberos-empiezan': { n: 'Empiezan los iberos' }, 'roma-en-hispania': { n: 'Roma conquista Hispania', d: 'De la primera campaña a la última pasaron dos siglos: la banda se desvanece a lo largo de toda la conquista.' }, 'barbaros-en-hispania': { n: 'Suevos, vándalos y alanos entran en Hispania' },
    'arabes-en-hispania': { n: 'Los musulmanes entran en Hispania', c: 'los musulmanes entraron en Hispania' }, 'emirato-de-cordoba': { n: 'Empieza el emirato de Córdoba' }, 'califato-de-cordoba': { n: 'Abderramán III se proclama califa', c: 'Abderramán III se proclamó califa en Córdoba' }, 'cordoba-se-deshace': { n: 'Acaba el califato de Córdoba' }, 'almoravides-en-hispania': { n: 'Los almorávides toman al-Ándalus' }, 'almohades-en-hispania': { n: 'Los almohades toman al-Ándalus' }, 'almohades-acaban': { n: 'Los almohades pierden al-Ándalus' },
    'granada-empieza': { n: 'Empieza el reino de Granada' }, 'covadonga': { n: 'Empieza el reino de Asturias' }, 'leon-y-castilla': { n: 'León y Castilla se unen' }, 'aragon-y-cataluna': { n: 'Aragón y Cataluña se unen' }, 'castilla-y-aragon': { n: 'Castilla y Aragón, bajo los mismos reyes' }, 'granada-cae': { n: 'Cae Granada', c: 'cayó Granada' }, 'carlos-en-espana': { n: 'Carlos I empieza a reinar' }, 'borbones-en-espana': { n: 'Muere Carlos II y llegan los Borbones' }, 'gloriosa': { n: 'La Revolución de 1868' }, 'restauracion-espanola': { n: 'Vuelven los Borbones' },
    'segunda-republica': { n: 'La Segunda República española', c: 'se proclamó la Segunda República española' }, 'acaba-la-guerra-civil': { n: 'Acaba la guerra civil' }, 'muere-franco': { n: 'Muere Franco', c: 'murió Franco' },
    'navas': { n: 'Las Navas de Tolosa', c: 'se libró la batalla de Las Navas de Tolosa' }, 'elcano': { n: 'Elcano completa la vuelta al mundo', c: 'Elcano completó la vuelta al mundo' }, 'armada': { n: 'La Armada contra Inglaterra', c: 'zarpó la Armada contra Inglaterra' }, 'quijote': { n: 'Se publica el «Quijote»', c: 'se publicó el «Quijote»', d: 'Es el año de la primera parte; la segunda salió en 1615.' }, 'meninas': { n: 'Velázquez pinta «Las meninas»', c: 'Velázquez pintó «Las meninas»' }, 'dos-de-mayo': { n: 'El Dos de Mayo', c: 'Madrid se levantó contra los franceses' }, 'cuba': { n: 'España pierde Cuba y Filipinas', c: 'España perdió Cuba y Filipinas' }, 'guerra-civil': { n: 'Empieza la guerra civil española', c: 'empezó la guerra civil española' },
    /* Francia */
    'hallstatt-empieza': { n: 'Empieza la cultura de Hallstatt' }, 'la-tene': { n: 'Empieza la cultura de La Tène' }, 'cesar-en-galia': { n: 'César conquista la Galia', c: 'César conquistó la Galia' }, 'clodoveo': { n: 'Clodoveo, rey de los francos' }, 'pipino': { n: 'Pipino, rey de los francos' }, 'hugo-capeto': { n: 'Hugo Capeto, rey' }, 'valois': { n: 'Empiezan los Valois' }, 'borbones-en-francia': { n: 'Empiezan los Borbones' }, 'republica-francesa': { n: 'Francia se hace república', c: 'Francia se hizo república' }, 'cae-napoleon': { n: 'Cae Napoleón', c: 'cayó Napoleón', q: 'Abdicó en 1814, volvió al año siguiente y duró cien días.' }, 'luis-felipe': { n: 'La Revolución de julio' }, 'febrero-1848': { n: 'La Revolución de febrero' }, 'segundo-imperio': { n: 'Empieza el Segundo Imperio' }, 'tercera-republica': { n: 'Empieza la Tercera República' }, 'vichy': { n: 'Empieza el régimen de Vichy' }, 'cuarta-republica': { n: 'Acaba el régimen de Vichy' }, 'quinta-republica': { n: 'Empieza la Quinta República' },
    'poitiers': { n: 'Carlos Martel vence en Poitiers', c: 'Carlos Martel venció en Poitiers' }, 'juana-de-arco': { n: 'Queman a Juana de Arco', c: 'quemaron a Juana de Arco' }, 'cien-anos-acaba': { n: 'Acaba la guerra de los Cien Años', c: 'acabó la guerra de los Cien Años' }, 'san-bartolome': { n: 'La matanza de San Bartolomé', c: 'ocurrió la matanza de San Bartolomé' }, 'nantes': { n: 'El Edicto de Nantes', c: 'se firmó el Edicto de Nantes' }, 'versalles': { n: 'La corte se muda a Versalles', c: 'la corte francesa se mudó a Versalles' }, 'bastilla': { n: 'La toma de la Bastilla', c: 'cayó la Bastilla' }, 'napoleon-en-egipto': { n: 'Napoleón llega a Egipto', c: 'Napoleón llegó a Egipto' }, 'napoleon-emperador': { n: 'Napoleón, emperador', c: 'coronaron emperador a Napoleón' }, 'torre-eiffel': { n: 'La Torre Eiffel', c: 'se inauguró la Torre Eiffel' },
    /* Italia */
    'villanova': { n: 'Empieza la cultura de Villanova' }, 'etruscos': { n: 'Empiezan los etruscos' }, 'roma-se-funda': { n: 'Se funda Roma, según la tradición', c: 'se fundó Roma, según la tradición' }, 'republica-romana': { n: 'Empieza la República romana', c: 'empezó la República romana' }, 'augusto-emperador': { n: 'Augusto, emperador', c: 'Augusto se convirtió en emperador' }, 'vesubio': { n: 'El Vesubio sepulta Pompeya', c: 'el Vesubio sepultó Pompeya' }, 'coliseo': { n: 'Se inaugura el Coliseo', c: 'se inauguró el Coliseo' }, 'edicto-de-milan': { n: 'El Edicto de Milán', c: 'Roma dejó de perseguir a los cristianos' }, 'saqueo-de-roma': { n: 'Los visigodos saquean Roma', c: 'los visigodos saquearon Roma' },
    'cae-roma': { n: 'Cae el último emperador de Occidente', c: 'cayó el último emperador romano de Occidente', d: 'Es el último de Occidente: en Constantinopla, el Imperio romano siguió hasta 1453.' }, 'teodorico': { n: 'Teodorico vence a Odoacro' }, 'justiniano-en-italia': { n: 'Justiniano recupera Italia' }, 'lombardos': { n: 'Los lombardos entran en Italia' }, 'papas-soberanos': { n: 'Empiezan los Estados Pontificios' }, 'carlomagno-en-italia': { n: 'Carlomagno vence a los lombardos' }, 'carlomagno-emperador': { n: 'Carlomagno, emperador', c: 'coronaron emperador a Carlomagno' }, 'carolingios-acaban-italia': { n: 'Acaban los carolingios en Italia' }, 'oton': { n: 'Otón I, emperador' }, 'federico2-muere': { n: 'Muere Federico II' }, 'roger2': { n: 'Roger II, rey de Sicilia' },
    'peste-negra': { n: 'La peste negra', c: 'llegó la peste negra', d: 'El año en que entró en Italia; en los siguientes recorrió Europa.' }, 'cupula-de-florencia': { n: 'La cúpula de Florencia', c: 'se acabó la cúpula de Florencia' }, 'gioconda': { n: 'Leonardo pinta la «Gioconda»', c: 'Leonardo pintaba la «Gioconda»' }, 'capilla-sixtina': { n: 'Miguel Ángel acaba la Capilla Sixtina', c: 'Miguel Ángel acabó el techo de la Capilla Sixtina' }, 'saco-de-roma': { n: 'El saco de Roma', c: 'las tropas de Carlos V saquearon Roma' }, 'espanoles-en-napoles': { n: 'Nápoles pasa a la Corona española' }, 'lepanto': { n: 'La batalla de Lepanto', c: 'se libró la batalla de Lepanto' }, 'utrecht': { n: 'La paz de Utrecht' }, 'venecia-cae': { n: 'Cae la República de Venecia' }, 'viena-1815': { n: 'El Congreso de Viena' }, 'reino-de-italia': { n: 'Se proclama el reino de Italia', c: 'se proclamó el reino de Italia' }, 'roma-capital': { n: 'El reino de Italia toma Roma' }, 'republica-italiana': { n: 'Italia se hace república' },
    /* Turquía */
    'hititas-empiezan': { n: 'Empiezan los hititas' }, 'hititas-caen': { n: 'Cae el Imperio hitita', c: 'cayó el Imperio hitita' }, 'frigia-empieza': { n: 'Empieza Frigia' }, 'frigia-acaba': { n: 'Acaba Frigia' }, 'lidia-empieza': { n: 'Empieza Lidia' }, 'creso-cae': { n: 'Ciro vence a Creso' }, 'alejandro-en-asia': { n: 'Alejandro entra en Asia' }, 'pergamo-a-roma': { n: 'Pérgamo pasa a Roma' }, 'constantinopla': { n: 'Se inaugura Constantinopla', c: 'se inauguró Constantinopla' }, 'rum-empieza': { n: 'Empieza el sultanato de Rum' }, 'rum-acaba': { n: 'Acaba el sultanato de Rum' },
    'osman': { n: 'Empieza el Imperio otomano', c: 'empezó el Imperio otomano', q: 'Unas cuentan desde que Osmán encabeza a los suyos; otra, desde que se declara independiente, según la tradición.' },
    'constantinopla-cae': { n: 'Cae Constantinopla', c: 'cayó Constantinopla' }, 'sultanato-abolido': { n: 'Turquía suprime el sultanato' }, 'republica-turca': { n: 'Turquía se hace república', c: 'Turquía se hizo república' }, 'ankara': { n: 'Tamerlán vence a los otomanos', c: 'Tamerlán venció a los otomanos en Ankara' }, 'chaldiran': { n: 'Los otomanos vencen en Chaldirán', c: 'los otomanos vencieron a los safávidas en Chaldirán' }, 'viena': { n: 'Los otomanos sitian Viena', c: 'los otomanos sitiaron Viena' },
    /* Egipto */
    'egipto-se-une': { n: 'Egipto se une', c: 'Egipto se unió bajo un solo rey' }, 'imperio-antiguo': { n: 'Empieza el Imperio Antiguo' }, 'imperio-antiguo-acaba': { n: 'Acaba el Imperio Antiguo' }, 'imperio-medio': { n: 'Empieza el Imperio Medio' }, 'hicsos': { n: 'Los hicsos mandan en el delta' }, 'imperio-nuevo': { n: 'Empieza el Imperio Nuevo' }, 'imperio-nuevo-acaba': { n: 'Acaba el Imperio Nuevo' }, 'baja-epoca': { n: 'Empieza la Baja Época', q: 'Una cuenta desde los faraones venidos de Nubia y la otra, desde los de Sais.' }, 'cambises-en-egipto': { n: 'Cambises conquista Egipto', c: 'los persas conquistaron Egipto' }, 'persas-fuera': { n: 'Egipto se libra de los persas' }, 'persas-vuelven': { n: 'Los persas vuelven a Egipto' }, 'alejandro-en-egipto': { n: 'Alejandro entra en Egipto' }, 'roma-en-egipto': { n: 'Muere Cleopatra', c: 'murió Cleopatra' }, 'egipto-bizantino': { n: 'Egipto queda en el Imperio de Oriente', q: 'Una cuenta desde que se inaugura Constantinopla y las otras, desde que el Imperio romano se reparte en dos.' }, 'arabes-en-egipto': { n: 'Los árabes conquistan Egipto' }, 'tulunies': { n: 'Empiezan los tuluníes' }, 'tulunies-acaban': { n: 'Acaban los tuluníes' }, 'ijshidies': { n: 'Empiezan los ijshidíes' },
    'fatimies': { n: 'Los fatimíes conquistan Egipto', c: 'los fatimíes conquistaron Egipto' }, 'saladino-en-egipto': { n: 'Saladino acaba con los fatimíes' }, 'mamelucos': { n: 'Los mamelucos toman el poder' }, 'otomanos-en-el-cairo': { n: 'Los otomanos toman El Cairo', c: 'los otomanos tomaron El Cairo' }, 'mehmet-ali': { n: 'Mehmet Alí, gobernador de Egipto' }, 'britanicos-en-egipto': { n: 'Los británicos ocupan Egipto' }, 'egipto-independiente': { n: 'Egipto se independiza' }, 'republica-egipcia': { n: 'Egipto se hace república' }, 'suez': { n: 'Se abre el canal de Suez', c: 'se abrió el canal de Suez' }, 'tumba-de-tutankamon': { n: 'Aparece la tumba de Tutankamón', c: 'apareció la tumba de Tutankamón' },
    /* Irak */
    'uruk-empieza': { n: 'Empieza la cultura de Uruk' }, 'uruk-acaba': { n: 'Acaba la cultura de Uruk' }, 'ciudades-sumerias': { n: 'Empiezan las dinastías sumerias' }, 'sargon-de-acad': { n: 'Sargón funda el Imperio acadio', c: 'Sargón fundó el Imperio acadio' }, 'acad-cae': { n: 'Cae el Imperio acadio' }, 'ur-tercera': { n: 'Empieza la tercera dinastía de Ur' }, 'ur-cae': { n: 'Cae Ur' }, 'hititas-en-babilonia': { n: 'Los hititas toman Babilonia' }, 'casitas-acaban': { n: 'Acaban los casitas' }, 'asiria-crece': { n: 'Crece Asiria', q: 'Una cuenta desde Adad-nirari II, hacia 911 a. C.; la otra, desde Assurnasirpal II, en 883.' }, 'ninive-cae': { n: 'Cae Nínive', c: 'cayó Nínive' }, 'ciro-en-babilonia': { n: 'Ciro toma Babilonia', c: 'Ciro tomó Babilonia' }, 'gaugamela': { n: 'Alejandro vence en Gaugamela', c: 'Alejandro venció a los persas en Gaugamela' }, 'partos-en-mesopotamia': { n: 'Los partos toman Mesopotamia' }, 'sasanidas-en-mesopotamia': { n: 'Los sasánidas vencen a los partos' }, 'ctesifonte-cae': { n: 'Los árabes toman Ctesifonte' },
    'bagdad-se-funda': { n: 'Se funda Bagdad', c: 'se fundó Bagdad' }, 'mongoles-en-bagdad': { n: 'Los mongoles toman Bagdad', c: 'los mongoles tomaron Bagdad' }, 'yalayeries': { n: 'Empiezan los yalayeríes' }, 'qara-en-bagdad': { n: 'Los Qara Qoyunlu toman Bagdad' }, 'aq-en-bagdad': { n: 'Los Aq Qoyunlu toman Bagdad' }, 'ismail-en-bagdad': { n: 'Ismail I toma Bagdad' }, 'soliman-en-bagdad': { n: 'Solimán toma Bagdad', c: 'Solimán tomó Bagdad' }, 'abas-en-bagdad': { n: 'Abás I toma Bagdad' }, 'murad-en-bagdad': { n: 'Murad IV toma Bagdad' }, 'britanicos-en-bagdad': { n: 'Los británicos toman Bagdad' }, 'irak-independiente': { n: 'Irak se independiza' },
    /* Irán */
    'elam': { n: 'Empieza Elam' }, 'elam-cae': { n: 'Asurbanipal vence a Elam' }, 'medos': { n: 'Empieza el reino de los medos', q: 'Uno cuenta desde que Deyoces funda el reino, y el otro, desde que los medos vencen a Asiria.' }, 'ciro-vence-a-los-medos': { n: 'Ciro vence a los medos' }, 'persepolis-cae': { n: 'Alejandro acaba con el Imperio persa' }, 'partos': { n: 'Empiezan los partos', q: 'En 247 a. C. empieza la dinastía, en el norte de Irán. Otra fuente pone hacia 150 a. C. su dominio de la mayor parte del país.' }, 'sasanidas': { n: 'Empiezan los sasánidas' }, 'yazdegerd-muere': { n: 'Muere el último rey sasánida' }, 'tahiries': { n: 'Empiezan los tahiríes' }, 'selyucidas': { n: 'Los selyúcidas toman Irán' }, 'selyucidas-acaban': { n: 'Acaban los selyúcidas' }, 'mongoles-en-iran': { n: 'Los mongoles invaden Irán', c: 'los mongoles invadieron Irán' }, 'mongoles-de-iran-acaban': { n: 'Se deshace el Irán mongol' }, 'tamerlan-en-iran': { n: 'Tamerlán entra en Irán', q: 'Entra en Irán en 1380. El dominio timúrida se cuenta desde 1389 o desde 1393, cuando vence a los muzafaríes.' }, 'timuridas-acaban': { n: 'Acaban los timúridas' }, 'qara-en-iran': { n: 'Los Qara Qoyunlu toman Tabriz' }, 'aq-en-iran': { n: 'Los Aq Qoyunlu vencen a los Qara Qoyunlu' }, 'ismail': { n: 'Ismail I, sah de Irán', c: 'Ismail I se proclamó sah de Irán' }, 'safavidas-caen': { n: 'Caen los safávidas', q: 'Los afganos tomaron la capital en 1722; quedaron sahs de nombre hasta 1736.' }, 'nader': { n: 'Nader Shah, sah de Irán' }, 'zand-acaban': { n: 'Acaban los Zand' }, 'kayar-acaban': { n: 'Acaban los Kayar' }, 'revolucion-irani': { n: 'La revolución iraní', c: 'triunfó la revolución iraní' },
    /* la India */
    'indo-empieza': { n: 'Empiezan las ciudades del Indo' }, 'indo-acaba': { n: 'Se abandonan las ciudades del Indo' }, 'ganges': { n: 'Crecen las ciudades del Ganges' }, 'maurya': { n: 'Empieza el Imperio maurya' }, 'maurya-acaba': { n: 'Acaba el Imperio maurya' }, 'kushan-acaba': { n: 'Acaban los kushán' }, 'gupta': { n: 'Empieza el Imperio gupta' }, 'gupta-acaba': { n: 'Acaba el Imperio gupta' }, 'harsha': { n: 'Harsha empieza a reinar' }, 'harsha-muere': { n: 'Muere Harsha' }, 'pratihara': { n: 'Empiezan los Pratihara' }, 'mahmud-de-gazni': { n: 'Mahmud de Gazni ataca el norte de la India', q: 'Hizo campañas desde 1000 hasta 1027. En 1019 destruyó Kanauj, la capital de los Pratihara.' }, 'sultanato-de-delhi': { n: 'Empieza el sultanato de Delhi', c: 'empezó el sultanato de Delhi', q: 'En 1192 los ejércitos de Gur vencen en Tarain; en 1206, su general se queda con Delhi por su cuenta.' }, 'vijayanagar': { n: 'Se funda Vijayanagar' }, 'vijayanagar-cae': { n: 'Cae Vijayanagar', q: 'La ciudad se saqueó en 1565; la dinastía siguió, cada vez con menos tierra, hasta 1646.' }, 'panipat': { n: 'Babur vence en Panipat', c: 'Babur venció en Panipat' }, 'corona-britanica': { n: 'La India pasa a la Corona británica', c: 'la India pasó a la Corona británica' }, 'india-independiente': { n: 'La India se independiza', c: 'se independizó la India' },
    'tamerlan-en-delhi': { n: 'Tamerlán saquea Delhi', c: 'Tamerlán saqueó Delhi' }, 'gama': { n: 'Vasco de Gama llega a la India', c: 'Vasco de Gama llegó a la India' }, 'taj-mahal': { n: 'Empieza el Taj Mahal', c: 'empezaron a construir el Taj Mahal', d: 'Es el año en que empezaron las obras. La Unesco las da por acabadas en 1648.' }, 'nader-en-delhi': { n: 'Nader Shah saquea Delhi', c: 'Nader Shah saqueó Delhi' }, 'plassey': { n: 'La batalla de Plassey', c: 'los británicos vencieron en Plassey' }, 'cipayos': { n: 'La rebelión de los cipayos', c: 'se rebelaron los cipayos' },
    /* China */
    'xia': { n: 'Empieza la dinastía Xia' }, 'shang': { n: 'Empieza la dinastía Shang' }, 'zhou': { n: 'Los Zhou vencen a los Shang' }, 'zhou-oriental': { n: 'Los Zhou se mudan al este' }, 'combatientes': { n: 'Empiezan los Reinos Combatientes' }, 'china-se-unifica': { n: 'Qin Shi Huang unifica China', c: 'Qin Shi Huang unificó China' }, 'han': { n: 'Empieza la dinastía Han' }, 'tres-reinos': { n: 'Acaba la dinastía Han' }, 'jin': { n: 'Empieza la dinastía Jin' }, 'jin-acaba': { n: 'Acaba la dinastía Jin' }, 'sui': { n: 'Empieza la dinastía Sui' }, 'tang': { n: 'Empieza la dinastía Tang', c: 'empezó la dinastía Tang' }, 'cinco-dinastias': { n: 'Acaba la dinastía Tang' }, 'song': { n: 'Empieza la dinastía Song' }, 'song-acaba': { n: 'Los mongoles acaban con los Song' }, 'liao': { n: 'Empieza la dinastía Liao' }, 'liao-cae': { n: 'Acaba la dinastía Liao' }, 'jin-yurchen': { n: 'Los yurchen fundan su dinastía Jin' }, 'jin-yurchen-cae': { n: 'Los mongoles vencen a los yurchen' }, 'yuan': { n: 'Empieza la dinastía Yuan', q: 'Kublai tomó el nombre de Yuan en 1271, venció a los últimos Song en 1279, y hay quien cuenta desde el año siguiente.' }, 'ming': { n: 'Empieza la dinastía Ming', c: 'empezó la dinastía Ming' }, 'pekin-cae': { n: 'Los manchúes toman Pekín', c: 'los manchúes tomaron Pekín' }, 'republica-de-china': { n: 'China se hace república', c: 'China se hizo república' }, 'republica-popular': { n: 'La República Popular China', c: 'se proclamó la República Popular China' },
    'zheng-he': { n: 'Zarpa la flota de Zheng He', c: 'zarpó la flota de Zheng He' }, 'ciudad-prohibida': { n: 'Se termina la Ciudad Prohibida', c: 'se terminó la Ciudad Prohibida' }, 'opio': { n: 'La primera guerra del Opio', c: 'empezó la primera guerra del Opio' },
    /* Japón */
    'jomon': { n: 'Empieza la cultura Jōmon' }, 'yayoi': { n: 'Empieza la cultura Yayoi' }, 'kofun': { n: 'Empieza el periodo Kofun' }, 'asuka': { n: 'Empieza el periodo Asuka' }, 'nara': { n: 'La capital pasa a Nara' }, 'heian': { n: 'La capital pasa a Kioto', c: 'la capital de Japón pasó a Kioto' }, 'kamakura': { n: 'Empieza el sogunato de Kamakura', c: 'empezó el primer sogunato', q: 'En 1185 ganó la guerra; en 1192 el emperador le dio el título de sogún.' }, 'kamakura-cae': { n: 'Acaba el sogunato de Kamakura' }, 'muromachi': { n: 'Empieza el sogunato Ashikaga', q: 'Se cuenta desde que cae Kamakura, desde que los Ashikaga toman Kioto, desde que uno de ellos es sogún o desde que solo hay una corte.' }, 'muromachi-acaba': { n: 'Acaba el sogunato Ashikaga' }, 'edo': { n: 'Empieza el sogunato Tokugawa', c: 'empezó el sogunato Tokugawa', q: 'Ieyasu ganó en Sekigahara en 1600, fue sogún en 1603 y acabó con sus últimos rivales en 1615.' }, 'meiji': { n: 'Empieza la era Meiji', c: 'empezó la era Meiji' }, 'taisho': { n: 'Empieza la era Taishō' }, 'showa': { n: 'Empieza la era Shōwa' }, 'heisei': { n: 'Empieza la era Heisei' }, 'reiwa': { n: 'Empieza la era Reiwa' },
    'portugueses-en-japon': { n: 'Los portugueses llegan a Japón', c: 'los portugueses llegaron a Japón' }, 'corea': { n: 'Japón invade Corea', c: 'Japón invadió Corea' }, 'perry': { n: 'Los barcos de Perry llegan a Japón', c: 'los barcos de Perry llegaron a Japón' }, 'hiroshima': { n: 'La bomba de Hiroshima', c: 'cayó la bomba de Hiroshima' },
    /* de otros lugares */
    'lutero': { n: 'Las tesis de Lutero', c: 'Lutero publicó sus tesis' }, 'lisboa': { n: 'El terremoto de Lisboa', c: 'un terremoto destruyó Lisboa' }, 'estados-unidos': { n: 'Estados Unidos se independiza', c: 'se independizó Estados Unidos' }, 'haiti': { n: 'La revuelta de los esclavos en Haití', c: 'se levantaron los esclavos de Haití' }, 'primera-guerra': { n: 'Empieza la Primera Guerra Mundial', c: 'empezó la Primera Guerra Mundial' }, 'revolucion-rusa': { n: 'La Revolución rusa', c: 'estalló la Revolución rusa' }, 'segunda-guerra': { n: 'Empieza la Segunda Guerra Mundial', c: 'empezó la Segunda Guerra Mundial' }, 'muro-de-berlin': { n: 'Cae el Muro de Berlín', c: 'cayó el Muro de Berlín' }, 'revolucion-mexicana': { n: 'La Revolución mexicana', c: 'empezó la Revolución mexicana' },
  },

  /* lo que hace falta saber para leer bien las fechas de un estado o de un reinado */
  sobre: {
    'tenochtitlan': 'La ciudad, antes de mandar sobre otras.', 'azteca': 'Tres ciudades aliadas: Tenochtitlan, Texcoco y Tlacopan.', 'cuitlahuac': 'Gobernó 80 días o cuatro meses, según la fuente, y murió de viruela.', 'cuzco': 'Los incas, antes de su expansión.', 'huascar-y-atahualpa': 'Dos hermanos en guerra por el trono.', 'nueva-espana': 'Virreinato desde 1535.', 'peru-virreinato': 'Virreinato desde 1542.', 'ghana': 'Que los almorávides tomaran su capital hacia 1076 está en debate: dos historiadores repasaron las fuentes en 1982 y no encontraron ninguna que lo dijera con claridad.',
    'yenne': 'Una ciudad sin rey conocido, anterior a la Yenné de hoy.', 'segu': 'Hubo antes otro reino bambara en Segú, en el siglo XVII, que duró poco. La banda empieza con el segundo, el de Biton Kulibali.', 'pachas': 'Primero los nombró Marruecos; después mandaron por su cuenta. Siguió habiendo bajás tras la derrota ante los tuaregs, pero ya sometidos a ellos.',
    'visigodos': 'Los suevos, los vándalos y los alanos llegaron en 409, y los visigodos, poco después. El reino de los suevos duró hasta 585.', 'cordoba': 'Los omeyas de Córdoba, mientras sus soberanos se titularon emires.', 'cordoba-califato': 'El mismo estado: en 929, su emir Abderramán III se proclamó califa.', 'asturias': 'El mismo reino, con la capital en Oviedo y después en León.', 'castilla': 'Dos coronas que se unieron y se separaron varias veces.', 'reyes-catolicos': 'Dos coronas con los mismos reyes, cada una con sus leyes.',
    'juan2': 'Rey de Castilla. Heredó con un año, al morir su padre, Enrique III.', 'enrique4': 'Rey de Castilla.', 'isabel-y-fernando': 'Isabel reinó en Castilla desde 1474 y Fernando en Aragón desde 1479.', 'juana': 'Reina de nombre. Gobernaron por ella su padre, Fernando; en 1506, su marido, Felipe I, y desde 1516, su hijo Carlos. Una fuente cuenta su reinado hasta 1506 y otra hasta su muerte, en 1555; aquí acaba cuando empieza el de su hijo.', 'felipe1': 'Marido de Juana I. Reinó con ella en 1506, el año en que murió.', 'carlos1': 'El emperador Carlos V.', 'felipe5': 'Dejó el trono a su hijo en enero de 1724.', 'luis1': 'Reinó siete meses, hasta que murió. Volvió al trono su padre.', 'felipe5b': 'Su segundo reinado, al morir su hijo.', 'fernando7a': 'Reinó unas semanas, hasta que Napoleón puso en su lugar a José I.', 'fernando7': 'Su segundo reinado.',
    'borbones-espana': 'Entre 1808 y 1813 reinó José I, hermano de Napoleón.', 'jose1': 'Hermano de Napoleón. A la vez, media España reconocía a Fernando VII.',
    'republica4': 'Primero hubo un gobierno provisional; la constitución de la Cuarta República es de 1946.',
    'ciudades-italia': 'Venecia, Génova, Milán, Florencia y otras. El emperador seguía siendo, de nombre, el señor de casi todas.', 'sicilia': 'Un reino que se partió en dos y se volvió a juntar, con reyes normandos, alemanes, franceses y aragoneses.', 'italia-napoleon': 'Repúblicas aliadas de Francia y, después, un reino con Napoleón de rey.', 'restauracion-italia': 'Cerdeña, Toscana y otros reinos y ducados; el nordeste, de Austria.', 'italia-espanola': 'Nápoles, desde 1504, y Sicilia, desde 1516. Francia renunció a ambas en 1559.', 'napoles': 'Austriacos hasta 1734 y, desde entonces, con reyes Borbones. Desde 1816, reino de las Dos Sicilias.',
    'bizancio': 'Es la mitad oriental del Imperio romano, y sus habitantes se llamaban romanos: por eso lleva el mismo color.', 'italia-bizantina': 'Rávena, Roma y el sur, gobernados desde Constantinopla.', 'egi-bizancio': 'Gobernado desde Constantinopla. Los persas lo ocuparon unos años, a principios del siglo VII.', 'ana-helenisticos': 'Los reinos que dejó Alejandro y los que salieron de ellos: seléucidas, Pérgamo, Ponto, Capadocia.',
    'mehmed2a': 'Su primer reinado, de niño. Volvió al trono en 1451.', 'murad2b': 'Volvió al trono cuando ya se lo había dejado a su hijo.', 'mustafa1b': 'Su segundo reinado.',
    'zoser': 'El principio de su reinado se ha fechado también con radiocarbono. Esa es la fecha que lleva aquí su pirámide, la primera.', 'akenaton': 'Los primeros años reinó como Amenhotep IV. En la lista del museo Met ocupa dos líneas, una con cada nombre; aquí van juntas.',
    'egi-califato': 'Una provincia de los califas omeyas y, después, de los abasíes.', 'egi-califato2': 'Otra vez una provincia de los califas abasíes.', 'al-andalus-califal': 'Una provincia de los califas omeyas de Damasco.', 'egi-britanico': 'Con tropas desde 1882 y como protectorado desde 1914. La dinastía de Mehmet Alí siguió en el trono.', 'mes-britanico': 'Una ocupación militar y, desde 1920, un mandato de la Sociedad de Naciones.', 'mamelucos': 'Soldados comprados de niños como esclavos, que se quedaron con el poder.',
    'babilonia': 'Varios reinos amorreos. Con Hammurabi, Babilonia se impone a los demás.', 'mes-qara': 'En turco, «los de la oveja negra».', 'mes-aq': 'En turco, «los de la oveja blanca».', 'ira-qara': 'En turco, «los de la oveja negra».', 'ira-aq': 'En turco, «los de la oveja blanca».',
    'dinastias-iranias': 'Tahiríes, safaríes, samaníes, buyíes y gaznavíes, a menudo varios a la vez.', 'ira-muzafaries': 'Al deshacerse el dominio mongol, Irán se repartió entre varias dinastías: los muzafaríes en el sur, los yalayeríes en el noroeste y los sarbadaríes en Jorasán. La banda lleva el nombre de dos.', 'timur': 'Reinaba desde 1370 en Asia Central, con la capital en Samarcanda. Aquí se le cuenta desde que entra en Irán.', 'afsaries-y-zand': 'Los descendientes de Nader Shah y, en Shiraz, los Zand.',
    'vedico': 'El museo Met llama védico a todo el periodo, que pone entre 1900 y 800 a. C. En su primera parte, hasta 1300 a. C., sitúa también la última fase de la civilización del Indo.',
    'kushan': 'Entre los Maurya y los Gupta mandaron a la vez varios reinos: shungas, indogriegos, sakas, satavahanas y kushán. La banda lleva el nombre de uno de ellos.', 'compania': 'Una empresa con ejército propio, que gobernó buena parte de la India en nombre de los mogoles.', 'mogol': 'Desde mediados del siglo XVIII, los emperadores mandaban en poco más que Delhi.', 'raj': 'La India gobernada por la Corona británica.', 'humayun': 'Perdió el trono y lo recuperó en 1555.', 'sher-shah': 'No era mogol: es el primero de los Sur, que apartaron del trono a Humayun.', 'islam-shah': 'De los Sur, como Sher Shah; no era mogol.', 'humayun2': 'Su segundo reinado.',
    'xia': 'El museo Met la da por no confirmada: las primeras historias de China la citan como el primer poder que hubo allí. Por eso su banda es más tenue y la frase no la nombra.',
    'jin': 'Desde 317, solo el sur.', 'norte-y-sur': 'Unas en el norte y otras en el sur, a la vez.', 'alejandro': 'Rey de Macedonia desde 336 a. C.; en cada lugar, desde que lo conquista.', 'ptolomeos': 'Primero, Alejandro. Cuando murió, en 323 a. C., Ptolomeo, uno de sus generales, se quedó con Egipto.', 'mes-seleucidas': 'Primero, Alejandro; desde 312 a. C., Seleuco, uno de sus generales, y sus descendientes.', 'ira-seleucidas': 'Primero, Alejandro. Tras su muerte, Seleuco, uno de sus generales, y sus descendientes.', 'song': 'Desde 1127, solo el sur: el norte era de los yurchen.', 'republica-china': 'Desde 1949 sigue en Taiwán.', 'zhengtong': 'Lo capturaron los mongoles en 1449. Volvió al trono en 1457 con otro nombre de era, Tianshun.', 'tianshun': 'El mismo emperador que Zhengtong, de vuelta en el trono.',
    'yoshitane': 'Lo echaron en 1493 y volvió en 1508.', 'yoshitane2': 'Su segundo mandato.', 'yoshihide': 'Fue sogún unos meses, sin llegar a gobernar en Kioto.', 'nobunaga': 'No fue sogún: mandó sin ese título.', 'hideyoshi': 'No fue sogún: mandó sin ese título.', 'muromachi': 'Hasta 1392 hubo dos cortes, cada una con su emperador.',
  },

  certeza: {
    una: 'Solo hemos encontrado una fuente que dé esta fecha.',
    difieren: 'Las fuentes no coinciden.',
    hacia: 'Las fuentes coinciden, y todas la dan por aproximada.',
    igual: 'Las fuentes coinciden.',
  },

  fuentes: {
    met: 'Museo Metropolitano de Arte, Nueva York', museosvaticanos: 'Museos Vaticanos', modeurope: 'Encyclopedia of Modern Europe', islamworld: 'Encyclopedia of Islam and the Muslim World', earlymodern: 'Europe, 1450 to 1789: Encyclopedia of the Early Modern World', quirinale: 'Presidencia de la República Italiana', kunaicho: 'Agencia de la Casa Imperial de Japón', louvre: 'Museo del Louvre', bne: 'Biblioteca Nacional de España', tesauro: 'Diccionarios del patrimonio cultural de España', legado: 'Fundación El legado andalusí, Granada', nam: 'National Army Museum, Londres', bnf: 'Biblioteca Nacional de Francia', napoleon: 'Fondation Napoléon', sardis: 'Exploración Arqueológica de Sardes, Harvard y Cornell', larousse: 'Enciclopedia Larousse', ucsd: 'Universidad de California en San Diego', cdmx: 'Gobierno de la Ciudad de México', menil: 'Colección Menil, Houston', radiocarbon: 'estudio de radiocarbono en la revista «Radiocarbon»', science: 'estudio de radiocarbono en la revista «Science»',
    unesco: 'Unesco', whe: 'World History Encyclopedia', embmali: 'Embajada de Malí en Alemania', historyfiles: 'The History Files', columbiaenc: 'Columbia Encyclopedia', prado: 'Museo del Prado', pares: 'PARES, Archivos Estatales de España', cervantes: 'Biblioteca Virtual Miguel de Cervantes', ebsco: 'EBSCO Research Starters', vaticano: 'Santa Sede', catholic: 'Catholic Encyclopedia', ashmolean: 'Museo Ashmolean, Oxford', estado: 'Departamento de Estado de Estados Unidos, Oficina del Historiador',
    islamiccoins: 'Islamic Coins Group', cambridge: 'Cambridge University Press', ucla: 'UCLA Encyclopedia of Egyptology', iranica: 'Encyclopædia Iranica', loc: 'Biblioteca del Congreso de Estados Unidos', griffith: 'Instituto Griffith, Universidad de Oxford', versalles: 'palacio de Versalles', archaeology: 'revista «Archaeology»', duomo: 'Opera di Santa Maria del Fiore', iwm: 'Museos Imperiales de la Guerra, Londres', ww1: '1914-1918 Online, Universidad Libre de Berlín', bpb: 'Centro Federal para la Educación Política, Alemania',
    harvard: 'Universidad de Harvard', columbia: 'Universidad de Columbia', nla: 'Biblioteca Nacional de Australia', british: 'Museo Británico', kotobank: 'Kotobank, enciclopedias japonesas', jref: 'Japan Reference', history: 'History (canal de televisión)', waraku: 'revista «Waraku»',
  },

  pasos: {
    corte: { n: 'Un año, trece lugares', d: 'La línea corta los trece lugares por el mismo año. En 1492, cuando Colón cruza el Atlántico, al otro lado gobiernan Ahuítzotl, en México, y Túpac Yupanqui, en los Andes. Arrastra y verás quién coincide en otro año.' },
    azteca: { n: 'Lo que duró el Imperio azteca', d: 'El corte también puede durar lo que duró algo. El Imperio azteca, unos 93 años. En ese tiempo pasaron por Roma 12 papas.' },
    dos: { n: 'Dos finales en un año', d: 'En 1453 cae Constantinopla y acaba la guerra de los Cien Años. Se cuentan en capítulos distintos, y son del mismo año.' },
    roma: { n: 'Un color, cinco lugares', d: 'En el año 117, un mismo color ocupa España, Francia, Italia, Turquía y Egipto: es Roma. A la vez, en China, la dinastía Han. El color dice que es el mismo imperio, y nada más.' },
    mongoles: { n: 'Otro color, tres', d: 'En 1279 los mongoles acaban con los Song. En 1280 tienen a la vez China, Irán e Irak.' },
    vida: { n: 'Una vida', d: 'Quien nació en 1492 y vivió 80 años supo de Lutero, de la vuelta al mundo y de la caída de Tenochtitlan, y llegó a ver Lepanto. Prueba con el año en que nació alguien de tu familia.' },
    duda: { n: 'Un borde que se desvanece', d: '¿Cuándo empieza el Imperio inca? Los libros dicen 1438; el radiocarbono, unas décadas antes. Si las fuentes no coinciden, el borde de la banda mide lo que va de una a otra.' },
    todo: { n: 'Toda la historia escrita', d: 'Entre la pirámide de Keops y la muerte de Cleopatra pasaron unos 2 500 años. Entre Cleopatra y hoy, menos: unos 2 050. Elige tú el siguiente suceso.' },
  },

  notas: [
    { t: 'Los lugares que no están', d: 'No hay fila para los mayas, los jemeres, Etiopía, Alemania, Rusia ni casi ningún otro sitio. De partida se ven trece, que es lo que cabe en un móvil sin que las bandas dejen de leerse, y elegirlos es cosa nuestra: no son los trece más importantes. Los demás que hay se ponen en «Lugar por lugar». Los sucesos de fuera van en su propia fila, o en la regla si no hay sitio.' },
    { t: 'Qué dice una banda', d: 'Que ese estado mandaba en buena parte de lo que hoy es ese lugar, no en todo ni en todas partes a la vez. Las fronteras no se dibujan: piden un mapa por año. Los nombres son los de hoy, porque son los que sirven para situarse; en 1492 no había Irak, ni Italia.' },
    { t: 'Lo que no se mide', d: 'Ni la población, ni la riqueza, ni quién era más poderoso. Una banda más ancha dura más, y nada más.' },
    { t: 'Los reinados', d: 'Entre 1400 y 1800 van uno detrás de otro en los lugares en que se conocen, aunque en algunos faltan los que duraron meses. Antes y después, solo unos cuantos muy conocidos. Donde no hay ninguno es porque nadie reinaba sobre todo el lugar, porque hubo una guerra por el trono o porque no hemos encontrado una fuente que lo diga. Solo se cuentan donde la lista está completa. La lista de Italia es la de los papas y, antes, la de algunos emperadores romanos.' },
    { t: 'Quién gana en un año de relevo', d: 'Quien llega. En 1516 el corte dice Carlos I, y no Juana ni Fernando. Un suceso se pinta en la mitad de su año, porque de muchos no se sabe el día.' },
    { t: 'Dos fuentes por fecha', d: 'Cada fecha se ha leído, siempre que ha sido posible, en dos instituciones distintas, y la ficha dice cuáles. Nada se promedia. Si no coinciden, muchas veces no es por el año, sino por lo que cada una cuenta como principio. Las que solo hemos encontrado en una lo dicen.' },
    { t: 'Los calendarios', d: 'El año chino y el musulmán no empiezan el 1 de enero, y uno suyo cae en dos de los nuestros: por eso dos fuentes pueden llevarse un año sin que ninguna se equivoque. En China se cuentan eras, que empiezan el año nuevo siguiente a la muerte del emperador anterior. Y no hubo año cero: del 1 a. C. se pasa al 1.' },
    { t: 'Los sucesos', d: 'Son los que abren o cierran un estado y unos cuantos más, elegidos porque son los que se usan de referencia. Los de ciencia vienen de «Hace cuánto», con su fecha y su fuente.' },
  ],
};
