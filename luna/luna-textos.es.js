/* Textos en español de «La misma Luna». Hay un archivo como este por idioma (luna-textos.<idioma>.js) y todos tienen
   las mismas claves y dicen las mismas cifras: lo comprueba luna-check.js.
     locale    con qué convenio escribe el navegador las fechas y las horas (Intl)
     ui        textos fijos: los de la plantilla (marcadores t:clave) y los que pide luna-app.js
     f         frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma.
               Las cifras llegan ya escritas en el formato del idioma (base-fmt.js), con su unidad. Las que dan una
               lista son versiones de la misma frase, de la más larga a la más corta: la aplicación pone la más
               larga que cabe entera
     lugares   nombre de cada lugar de luna-data.js
     breves    el mismo nombre, más corto, de los que no caben bajo un cielo pequeño
     luna      nombre de los accidentes de la Luna que se rotulan
     fases     nombre de cada fase
     rumbos    los ocho rumbos, desde el norte y en el sentido de las agujas del reloj
     cielo     cómo está el cielo del observador según la altura del Sol
     pasos     paradas del recorrido guiado: n (título), d (texto) y, en las que tienen animación, demo (el botón
               que la repite)
   Los ids de los lugares son los del enlace profundo y no se traducen: #londres abre Londres en cualquier idioma.
   Ojo con los números escritos con letra: la comprobación los cuenta como cifras («dos», «tres», «diez»). */
const T = {
  lang: 'es',
  locale: 'es-ES',

  ui: {
    'titulo': 'La misma Luna',
    'descripcion': 'Todo el planeta ve la misma fase de la Luna, pero cada lugar la ve girada de una manera. Mueve a un observador por la Tierra y compruébalo.',
    'subtitulo': 'Todo el planeta ve la misma fase. Lo que cambia de un lugar a otro es cómo aparece girada.',
    'escena': 'Simulador. Arrastra al observador sobre la Tierra o muévelo con las flechas; la rueda del ratón y la regla inferior cambian el instante.',
    'pista': 'Arrastra al observador sobre la Tierra. La rueda y la regla inferior mueven el tiempo.',

    'herramientas': 'Herramientas',
    'cerrar': 'Cerrar',
    'lugares': 'Elegir un lugar',
    'lugares.corto': 'Lugar',
    'lugares.tip': 'Elegir un lugar (/)',
    'lugares.ahora': 'La misma Luna, ahora, desde…',
    'lugares.titulo': 'La misma Luna desde…',
    'lugares.bajo': 'bajo el horizonte',
    'lugares.actual': 'actual',
    'lugares.cambia': 'Cambiar',
    'lugares.cambia.que': 'Cuál de los dos lugares se cambia',
    'campo': 'Lunas sobre la Tierra',
    'campo.corto': 'Lunas',
    'campo.tip': 'Mostrar cómo se ve la Luna desde todo el disco (l)',
    'comparar': 'Comparar dos lugares',
    'comparar.corto': 'Comparar',
    'comparar.tip': 'Comparar dos lugares (c)',
    'recorrido': 'Recorrido guiado',
    'recorrido.corto': 'Recorrido',
    'recorrido.tip': 'Recorrido guiado (r)',
    'datos': 'Datos del instante',
    'datos.corto': 'Datos',
    'datos.tip': 'Datos del instante (d)',
    'ayuda': 'Ayuda',
    'ayuda.corto': 'Ayuda',
    'ayuda.tip': 'Ayuda (?)',

    'irSalida': 'Ir a cuando sale', 'irSalida.breve': 'Cuando sale',

    'instante': 'Instante',
    't.diaAntes': 'Un día antes',
    't.horaAntes': 'Una hora antes',
    't.horaAntes.tip': 'Una hora antes (−)',
    't.correr': 'Dejar pasar el tiempo',
    't.correr.tip': 'Dejar pasar el tiempo (espacio)',
    't.horaDespues': 'Una hora después',
    't.horaDespues.tip': 'Una hora después (+)',
    't.diaDespues': 'Un día después',
    't.ahora': 'Ahora',
    't.ahora.tip': 'Volver al instante actual (Inicio)',
    'regla': 'Instante. Arrastra o usa las flechas para avanzar y retroceder en el tiempo',

    'panel': 'Panel',
    'panel.cerrar': 'Cerrar panel',
    'datos.calculado': 'Calculado. El ± es lo que cambia, como mucho, de un lugar a otro.',
    'datos.regla': 'La regla del punto sublunar',
    'datos.fase': 'Ir a una fase',
    'datos.nota': 'Cálculo propio a partir de series abreviadas. Frente a efemérides de referencia, la posición de la Luna se desvía unos 10″ como mucho; el giro del disco, menos de 0,1°, y la parte iluminada, menos de 0,01 puntos. Las alturas incluyen la refracción atmosférica estándar.',
    'anterior': 'Anterior',
    'siguiente': 'Siguiente',
    'fin': 'Terminar',

    'cv.cenit': 'cénit',
    'cv.norte': 'N',
    'cv.sol': 'Sol',
    'cv.luna': 'Luna',
    'cv.lunaA': 'Luna A',
    'cv.lunaB': 'Luna B',
    'cv.detras': 'al otro lado',
    'pt.n': 'N',
    'pt.s': 'S',
    'pt.e': 'E',
    'pt.o': 'O',

    'cap.cenit': 'Luna en el cénit',
    'cap.bajo': 'Bajo el horizonte',
    'cap.observador': 'El observador',
    'vivo.bajo': 'La Luna está bajo el horizonte',
    'reloj.ahora': 'ahora, en tu hora local',
    'cmp.no': 'En este instante no la ven a la vez',

    'd.altura': 'Altura de la Luna',
    'd.bajo': '(bajo el horizonte)',
    'd.rumbo': 'Rumbo',
    'd.lado': 'Lado iluminado',
    'd.norte': 'Norte de la Luna',
    'd.arriba': 'arriba',
    'd.diametro': 'Diámetro aparente',
    'd.sol': 'Sol',
    'd.sale': 'Sale',
    'd.paso': 'Pasa por el meridiano',
    'd.pone': 'Se pone',
    'd.horas': 'Horas en',
    'd.oficial': 'hora oficial del lugar',
    'd.solar': 'hora solar del lugar',
    'd.distancia': 'Distancia al punto sublunar',
    'd.subsolar': 'Sol en el cénit de',
    'd.elongacion': 'Elongación Luna−Sol',
    'd.ut': 'Hora universal',

    'ayuda.titulo': 'Cómo se usa',
    'ayuda.que': 'El globo es la Tierra vista desde la Luna: contiene justo los lugares que tienen la Luna sobre el horizonte. La otra ventana es el cielo del observador, con su vertical hacia arriba. Allí la Luna aparece muy ampliada (en el cielo real mide medio grado), pero su tamaño cambia de verdad entre el perigeo y el apogeo.',
    'ayuda.arrastrar': 'Arrastrar sobre la Tierra',
    'ayuda.arrastrar.que': 'Mover al observador',
    'ayuda.flechas': 'Moverlo 2° hacia el oeste, el este, el norte o el sur (con',
    'ayuda.flechas.fin': ', 10°)',
    'ayuda.rueda': 'Rueda o regla inferior',
    'ayuda.rueda.que': 'Avanzar y retroceder en el tiempo',
    'ayuda.hora': 'Una hora después o antes',
    'ayuda.dia': 'Un día después o antes',
    'ayuda.correr': 'Dejar pasar el tiempo (una hora por segundo)',
    'ayuda.ahora': 'Volver al instante actual',
    'ayuda.letras': 'Lunas sobre la Tierra, comparar dos lugares, datos, recorrido',
    'ayuda.cerrar': 'Cerrar paneles y ventanas',
    'ayuda.enlace': 'La dirección de la página dice lo que se ve: el lugar, o los dos que se comparan, y el instante, que va en hora universal (UTC) y no en la tuya; si no lo lleva, es ahora. Al compartirla se abre esta misma escena.',
    'ayuda.exacto.titulo': 'Qué es exacto y qué no',
    'ayuda.exacto': 'Las posiciones del Sol y la Luna se calculan en tu navegador con series abreviadas: comparadas con efemérides de referencia entre 1950 y 2075, la Luna se desvía unos 10 segundos de arco como mucho y el giro del disco, menos de una décima de grado. El porcentaje iluminado es el que se ve desde el centro de la Tierra. Cada lugar mira la Luna desde un sitio algo distinto y ve un poco más o un poco menos: eso es el ± que lo acompaña, que nunca llega a 1 punto. Las horas de salida y puesta suponen un horizonte despejado al nivel del mar y la refracción estándar: pueden diferir un par de minutos de las reales.',
    'ayuda.dibujo': 'La Tierra se dibuja con costas simplificadas (Natural Earth, 1:110 millones). El relieve de la Luna es un dibujo esquemático con los mares en su sitio, no una fotografía. Las horas son las de tu dispositivo, salvo las que acompañan a una ciudad, que usan su hora oficial; en un lugar sin ciudad se indica la hora solar media.',
    'ayuda.mareas': 'Las fases se notan también en el mar: en la mayoría de las costas, la marea sube y baja más alrededor de la luna llena y de la luna nueva. El porqué está en',
    'ayuda.mareas.ver': 'Dos mareas al día',
    'tecla.mayus': 'Mayús',
    'tecla.avpag': 'Av Pág',
    'tecla.repag': 'Re Pág',
    'tecla.espacio': 'Espacio',
    'tecla.inicio': 'Inicio',
  },

  f: {
    paso: (i, total) => `Paso ${i} de ${total}`,
    /* una posición de reloj, de 1 a 12: «las 3», «la 1» */
    reloj: h => (h === 1 ? 'la ' : 'las ') + h,
    /* un suceso: «a las 09:02», «el sáb a las 12:39»; dia va vacío si es el día que se está mirando */
    aLas: (dia, hm) => (dia ? `el ${dia} ` : '') + (parseInt(hm, 10) === 1 ? 'a la ' : 'a las ') + hm,
    dias: n => n + (n === '1' ? ' día' : ' días'),
    diasHoras: (dias, horas) => `${dias} y ${horas}`,
    dentro: lapso => `dentro de ${lapso}`,
    hace: lapso => `hace ${lapso}`,
    horaSolar: hm => `hora solar ${hm}`,

    /* bajo cada cielo */
    capAltura: (altura, rumbo) => [`Luna a ${altura} de altura, al ${rumbo}`, `Luna a ${altura}, al ${rumbo}`, `${altura}, al ${rumbo}`, `${altura} de altura`],
    capSale: cuando => [`Bajo el horizonte · sale ${cuando}`, `No se ve · sale ${cuando}`, `Sale ${cuando}`, 'No se ve'],
    capLado: reloj => `Lado iluminado hacia ${reloj}`,
    /* bajo el globo: qué es, y cuando un lugar cae en la cara que no se ve desde la Luna */
    capTierra: () => ['La Tierra vista desde la Luna', 'La Tierra desde la Luna', 'La Tierra'],
    capBorde: () => ['En el centro, la Luna está en el cénit; en el borde, en el horizonte.', 'Centro, Luna en el cénit; borde, en el horizonte.'],
    capDetras: lugar => [`${lugar} está al otro lado de la Tierra: desde allí la Luna no se ve.`, `${lugar} está al otro lado: no ve la Luna.`],
    capLosdos: () => ['Ambos lugares están al otro lado de la Tierra: desde allí la Luna no se ve.', 'Ambos están al otro lado: no ven la Luna.'],
    /* una cifra con su margen, sin que pueda partirse de renglón: «90,4 ± 0,5 %» */
    conMargen: (cifra, mas) => `${cifra}\u00a0±\u00a0${mas}`,
    iluminada: pct => `${pct} iluminada`,
    /* en el pie, junto al nombre de la fase y debajo del reloj */
    iluminadaPie: pct => [`${pct} iluminada, en todo el planeta`, `${pct} iluminada`],
    relojLocal: lapso => [`tu hora local · ${lapso}`, lapso],
    cmpGiro: giro => `Giro entre los dos cielos: ${giro}`,
    cvDetras: lugar => `${lugar}, al otro lado`,
    pistaOculta: lugar => `Ahora la Luna no se ve desde ${lugar}. Toca la Tierra para mover al observador.`,

    /* resumen para lectores de pantalla: de un cielo o, al comparar, de los dos con el giro entre ellos. `donde` es una de las
       frases de cómo está la Luna en ese cielo: vivoLuna, «Luna en el cénit» o «La Luna está bajo el horizonte» */
    vivoLuz: (fase, pct, margen) => `${fase}, ${pct} iluminada, con un margen de ${margen} puntos según el lugar`,
    vivoLuna: (altura, rumbo, reloj) => `Luna a ${altura} de altura, al ${rumbo}, con el lado iluminado hacia ${reloj}`,
    vivoUno: (lugar, hora, luz, donde) => `${lugar}, ${hora}. ${luz}. ${donde}.`,
    vivoCielo: (letra, lugar, hora, donde) => `${letra}, ${lugar}, ${hora}. ${donde}.`,
    vivoDos: (luz, giro, a, b) => `${luz}. ${giro}. ${a} ${b}`,

    datoFase: (fase, km) => `${fase} · a ${km} del centro de la Tierra`,
    haciaReloj: (reloj, grados) => `hacia ${reloj} (${grados})`,
    norteDer: grados => `${grados} a la derecha de la vertical`,
    norteIzq: grados => `${grados} a la izquierda de la vertical`,
    regla: (punto, rumbo, giro) => `La Luna está en el cénit de ${punto}. Desde allí se llega a este lugar con rumbo ${rumbo}, y el norte celeste aparece girado ${giro} respecto a su vertical. Coinciden salvo por el paralaje.`,
    /* al comparar: de las coordenadas de los dos y del giro que sale de restar sus rumbos */
    reglaDos: (punto, rumboA, rumboB, giro) => `La Luna está en el cénit de ${punto}. Desde allí se llega a A con rumbo ${rumboA} y a B con rumbo ${rumboB}. Entre un rumbo y otro hay ${giro}: el giro entre los dos cielos, salvo por el paralaje.`,
    /* en la lista de lugares, el que ya está puesto en el otro cielo */
    lugarYa: letra => `ya es ${letra}`,
    lugaresSub: (dia, hm, n, total, pct) => `${dia}, ${hm} en tu hora local. ${n} de ${total} lugares la tienen sobre el horizonte, todos con el ${pct} iluminado.`,
  },

  lugares: {
    'madrid': 'Madrid',
    'santiago': 'Santiago de Compostela',
    'laspalmas': 'Las Palmas de Gran Canaria',
    'londres': 'Londres',
    'reikiavik': 'Reikiavik',
    'tromso': 'Tromsø',
    'moscu': 'Moscú',
    'elcairo': 'El Cairo',
    'dakar': 'Dakar',
    'nairobi': 'Nairobi',
    'elcabo': 'Ciudad del Cabo',
    'nuevayork': 'Nueva York',
    'mexico': 'Ciudad de México',
    'quito': 'Quito',
    'lima': 'Lima',
    'rio': 'Río de Janeiro',
    'buenosaires': 'Buenos Aires',
    'ushuaia': 'Ushuaia',
    'losangeles': 'Los Ángeles',
    'anchorage': 'Anchorage',
    'honolulu': 'Honolulu',
    'tokio': 'Tokio',
    'pekin': 'Pekín',
    'bombay': 'Bombay',
    'singapur': 'Singapur',
    'darwin': 'Darwin',
    'sidney': 'Sídney',
    'auckland': 'Auckland',
    'mcmurdo': 'Base McMurdo',
  },

  breves: {
    'santiago': 'Santiago',
    'laspalmas': 'Las Palmas',
  },

  luna: {
    'crisis': 'Mar de las Crisis',
    'tycho': 'Tycho',
    'grimaldi': 'Grimaldi',
  },

  fases: {
    'nueva': 'Luna nueva',
    'creciente': 'Creciente',
    'cuartoC': 'Cuarto creciente',
    'gibosaC': 'Gibosa creciente',
    'llena': 'Luna llena',
    'gibosaM': 'Gibosa menguante',
    'cuartoM': 'Cuarto menguante',
    'menguante': 'Menguante',
  },

  rumbos: ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'],

  cielo: {
    'dia': 'de día',
    'alba': 'amaneciendo',
    'ocaso': 'anocheciendo',
    'crepusculo': 'crepúsculo',
    'noche': 'de noche',
  },

  pasos: {
    'fase': { n: 'La misma fase', d: 'El globo es la Tierra tal como se ve desde la Luna en este instante. Todos los lugares de ese disco tienen la Luna en su cielo, y todos la ven con la misma parte iluminada: la fase depende de cómo se colocan el Sol, la Tierra y la Luna, no de dónde estés.' },
    'vertical': { n: 'Cada cual con su vertical', d: 'Cada persona llama «arriba» a la dirección que se aleja del centro de la Tierra. Vistas desde la Luna, esas verticales salen del globo como las púas de un erizo. La otra ventana es el cielo del observador, con su vertical apuntando a lo alto.' },
    'vuelta': { n: 'Gira, pero no cambia', d: 'Si el observador da una vuelta alrededor del centro del globo, la Luna da una vuelta completa en su cielo y la fase no se mueve. Si se aleja del centro, la Luna baja hacia el horizonte sin girar. La distancia al centro decide la altura; la dirección, el giro.', demo: 'Repetir la vuelta' },
    'horas': { n: 'También gira con las horas', d: 'La Tierra rota bajo la Luna. Un lugar entra por la izquierda del globo cuando la Luna sale, lo cruza y se va por la derecha cuando se pone. Por el camino cambia su posición respecto al centro, así que la Luna va girando mientras cruza el cielo.', demo: 'Repetir desde la salida' },
    'frontera': { n: 'La frontera no es el ecuador', d: 'El centro del globo es el punto sublunar: el lugar que tiene la Luna en el cénit. Quien queda a un lado y quien queda al otro la ven girada media vuelta entre sí, como aquí Madrid y Ciudad del Cabo. Ese punto nunca se aleja más de unos 28,7° del ecuador: entre los trópicos, y hasta unos cinco grados más allá, la Luna se ve de una manera o de la otra según el día.' },
  },
};
