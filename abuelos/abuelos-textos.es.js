/* Textos en español de «El árbol que no cabe». Hay un archivo como este por idioma (abuelos-textos.<idioma>.js) y
   todos tienen las mismas claves y dicen las mismas cifras: lo comprueba abuelos-check.js.
     ui         textos fijos: los de la plantilla (marcadores t:clave) y los que pide abuelos-app.js
     f          frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma.
                Las cifras llegan ya escritas en el formato del idioma (base-fmt.js). Las que empiezan por «lec» son las
                lecturas y dan tres listas: la entrada, el titular (la cifra de la escena) y el detalle, que se leen
                seguidos; cada lista va de más larga a más corta
     gen        cómo se llaman los antepasados de las primeras generaciones
     mundo      cada juego de supuestos del modelo del mundo
     real       las personas del árbol de verdad: n (nombre) y c (corto: es el rótulo de su casilla)
     cert       niveles de certeza: [nombre, qué significa]
     notas      «fuera de la pantalla»: n (título) y d (texto propio)
     pasos      paradas del recorrido guiado: n (título) y d (texto)
   Los miles de las cifras escritas a mano se teclean con un espacio normal; la base lo convierte al cargar.
   Ojo con los números escritos con letra: la comprobación los cuenta como cifras («dos», «diez», «mil»). */
const T = {
  lang: 'es',

  ui: {
    'titulo': 'El árbol que no cabe',
    'descripcion': 'Cada generación dobla los puestos de tu árbol genealógico, y hacia la número 29 ya son más que las personas que había en el mundo. Una recta que se sale del dibujo, el árbol de un rey con 62 puestos para 32 personas, un pueblo simulado en el que todos acaban siendo parientes y los antepasados que no te dejaron nada de ADN.',
    'subtitulo': 'Dos padres, cuatro abuelos, ocho bisabuelos… Sigue doblando y, unos siglos atrás, tu árbol tiene más puestos que gente había en el mundo. Dónde se rompe la cuenta y qué pasa entonces.',
    'pista': 'Arrastra para ir de una generación a otra. Con la rueda o con dos dedos, aléjate.',
    'escena': 'El dibujo de la sala. En la primera, una recta con los puestos de tu árbol, que se doblan en cada generación, sobre una banda con la población del mundo en cada fecha. En la segunda, el árbol de un rey, casilla a casilla, o un pueblo simulado con una fila por generación. En la tercera, una rejilla con los antepasados de una generación, encendidos los que te dejaron ADN, y tus cromosomas pintados a trozos. Todo se maneja también con los mandos y con las flechas del teclado, y lo que se elige se lee en el pie.',

    'herramientas': 'Herramientas',
    'cerrar': 'Cerrar',
    'recorrido': 'Recorrido guiado',
    'recorrido.corto': 'Recorrido',
    'recorrido.tip': 'Recorrido guiado (r)',
    'recorrido.cerrar': 'Cerrar el recorrido',
    'anterior': 'Anterior',
    'siguiente': 'Siguiente',
    'fin': 'Terminar',
    'fuera': 'Fuera de la pantalla',
    'fuera.boton': 'Notas: fuera de la pantalla',
    'fuera.corto': 'Notas',
    'fuera.tip': 'Fuera de la pantalla (i)',
    'fuera.titulo': 'Fuera de la pantalla',
    'fuera.texto': 'De dónde sale cada cifra, qué es cuenta exacta y qué es modelo, y lo que se ha quedado sin entrar.',
    'ayuda': 'Ayuda',
    'ayuda.corto': 'Ayuda',
    'ayuda.tip': 'Ayuda (?)',

    'salas': 'Salas',
    'sala.cuenta': 'La cuenta',
    'sala.pueblo': 'El pueblo',
    'sala.herencia': 'La herencia',

    'generacion': 'Generación',
    'generacion.lejos': 'más atrás',
    'generacion.cerca': 'tus padres',
    'anos': 'Cada generación',
    'nace': 'Naces en',
    'vista': 'Cuánto se ve',
    'vista.cerca': 'Cerca',
    'vista.lejos': 'Lejos',
    'modo': 'Qué se mira',
    'modo.real': 'Un árbol de verdad',
    'modo.pueblo': 'Un pueblo simulado',
    'modo.real.corto': 'Árbol real',
    'modo.pueblo.corto': 'Pueblo',
    'tam': 'Vecinos',
    'alcance': 'Buscan pareja en',
    'alc.todo': 'todo el pueblo',
    'alc.barrio': 'su barrio',
    'alc.calle': 'su calle',
    'tirada': 'Otra tirada',
    'quitar': 'Soltar',
    'cero': 'Empezar de nuevo',
    'ver.tiempo': 'Esa fecha, en «Hace cuánto»',
    'ver.tiempo.corto': 'En «Hace cuánto»',
    'ver.primos': 'Seguir en «Todos somos primos»',

    'cv.banda': 'población del mundo',
    'cv.puestos': 'puestos en tu árbol',
    'cv.cruce': 'aquí deja de caber',
    'cv.escala': 'escala logarítmica: ×10 en cada raya,',
    'cv.recta': 'por eso doblar se ve recto',
    'cv.tu': 'tú',
    'cv.hoy': 'hoy',
    'cv.comun': 'último antepasado común de todos los vivos',
    'cv.iguales': 'antes de aquí, cada cual lo es de todos o de nadie',
    'cv.comun.corto': 'último antepasado común',
    'cv.iguales.corto': 'de todos o de nadie',
    'cv.T': 'el primer antepasado de todos',
    'cv.U': 'cada cual, de todos o de nadie',
    'cv.repite': 'alguien se repite',
    'cv.veces': 'veces que aparece:',
    'cv.primero': 'el primer antepasado compartido',
    'cv.mismos': 'los mismos antepasados',
    'cv.padre': 'la familia de tu padre',
    'cv.padre.corto': 'padre',
    'cv.madre': 'la familia de tu madre',
    'cv.madre.corto': 'madre',
    'cv.cromosomas': 'tus 22 pares de cromosomas: cada tono, un antepasado',
    'cv.cromosomas.corto': 'tus cromosomas',
    'lado.p': 'padre',
    'lado.m': 'madre',

    'v.justo': 'Caben, pero por poco.',
    'v.duda': 'Depende de la estimación: con la más baja ya no caben.',
    'v.nocaben': 'Ya no caben, ni con la estimación más alta.',
    'v.caben.corto': 'Caben.',
    'v.duda.corto': 'Depende de la estimación.',
    'v.nocaben.corto': 'No caben.',
    'v.nacidos': 'Son más puestos que personas han nacido en toda la historia.',
    'lec.mundo': 'Las barras violetas son las fechas del modelo de 2004: el punto lleno, el último antepasado común de todos los vivos; el hueco, el momento desde el que cada cual lo es de todos o de nadie.',

    'ayuda.titulo': 'Qué estás viendo',
    'ayuda.cuenta': 'Sala 1. La recta son los puestos de tu árbol: 2 padres, 4 abuelos, y el doble en cada generación. La banda es la población del mundo en cada fecha, entre la estimación más baja y la más alta. Mientras la recta no llega a la banda, los puestos caben; cuando la cruza, no hay gente para llenarlos, y eso solo tiene una salida: que la misma persona ocupe muchos. La raya de trazos son todos los que han nacido. La escala de las cantidades es logarítmica: cada raya es 10 veces la anterior, y por eso doblar en cada generación se ve como una recta. El mando de la generación va como el dibujo, de lo más antiguo a hoy.',
    'ayuda.pueblo': 'Sala 2. Un árbol de verdad, el de Carlos II de España, con una casilla por puesto: quien ocupa varios va de color, más vivo cuantos más ocupa. Y un pueblo simulado, con una fila por generación: toca a alguien de hoy y se encienden sus antepasados; sin nadie elegido, cada persona brilla según de cuántos de los de hoy es antepasada.',
    'ayuda.herencia': 'Sala 3. Una casilla por antepasado de la generación elegida, encendida si te dejó algún trozo de ADN en esta tirada, y tus cromosomas pintados a trozos, un tono por antepasado. Cada tirada es un reparto posible, no el tuyo.',
    'ayuda.arrastrar': 'Arrastrar',
    'ayuda.arrastrar.que': 'Cambiar de generación; en el pueblo, de persona',
    'ayuda.tocar': 'Tocar',
    'ayuda.tocar.que': 'Elegir una generación, un puesto, una persona o un antepasado',
    'ayuda.rueda': 'Rueda o dos dedos',
    'ayuda.rueda.que': 'En la sala 1, ver más o menos años',
    'ayuda.vistas': 'La cuenta; el pueblo; la herencia',
    'ayuda.lados': 'Otra generación; en la sala 2, el puesto o la persona de al lado',
    'ayuda.vertical': 'En la sala 1, acercar y alejar; en el árbol de verdad, ir a los padres o al hijo; en el pueblo, pasar de una persona elegida a la otra; en la sala 3, recorrer los antepasados que dejaron ADN',
    'ayuda.m': 'En la sala 1, ver cerca o lejos; en la sala 2, cambiar entre el árbol de verdad y el pueblo',
    'ayuda.t': 'Otra tirada del pueblo o de la herencia',
    'ayuda.ri': 'Recorrido guiado; fuera de la pantalla',
    'ayuda.cerrar': 'Cerrar ventanas y el recorrido; soltar lo elegido',
    'ayuda.rigor': 'Qué es seguro y qué no. Los puestos son una cuenta exacta. La población antigua es una estimación con mucho margen, y por eso es una banda. El árbol de Carlos II consta en documentos. El pueblo y la herencia son modelos: enseñan cómo funciona el mecanismo, no predicen tu caso. «Fuera de la pantalla» dice de dónde sale cada cosa.',
    'ayuda.encuesta': 'El pueblo y la herencia son sorteos, y cada tirada sale distinta. A las encuestas les pasa lo mismo:',
    'ayuda.encuesta.ver': 'Cuánto margen tiene una encuesta',
  },

  f: {
    paso: (i, total) => `${i} de ${total}`,
    anos: n => `${n} años`,
    ano: (n, antes) => antes ? `${n} a. C.` : `año ${n}`,
    hacia: (n, antes) => antes ? `hacia el ${n} a. C.` : `hacia el año ${n}`,
    entre: (a, b) => `entre ${a} y ${b}`,
    unos: a => `unos ${a}`,
    /* de: si la cifra acaba en una palabra de escala («268 millones de personas») */
    personas: (c, de) => `${c}${de ? ' de' : ''} personas`,
    puestos: (c, de) => `${c}${de ? ' de' : ''} puestos`,
    porPuesto: (c, de) => `${c}${de ? ' de' : ''} personas por cada puesto`,
    porPersona: (c, de) => `${c}${de ? ' de' : ''} puestos por cada persona`,
    caben: s => `Caben de sobra: hay ${s}.`,
    noCaben: s => `No caben: hay ${s}.`,
    /* Las lecturas: { a: la entrada, t: el titular, d: el detalle }. Cada parte, de más larga a más corta: se pone la más
       larga que cabe entera. Las tres primeras, seguidas, son la frase que oye quien no ve el dibujo. */
    lecCuenta: (g, quien, cuando, puestos, gente, juicio, corto, nacidos, mundo) => {
      const d = `En el mundo vivían ${gente}. ${juicio}`, n = nacidos ? ' ' + nacidos : '', m = mundo ? ' ' + mundo : '';
      return {
        a: [`Generación ${g}${quien ? ', ' + quien : ''}, ${cuando}:`, `Generación ${g}, ${cuando}:`, `Generación ${g}:`],
        t: [`${puestos} en tu árbol.`, `${puestos}.`],
        d: [d + n + m, ...(m ? [d + m] : []), d + n, d, `En el mundo, ${gente}. ${corto}`, `Vivían ${gente}. ${corto}`, corto],
      };
    },
    cvGen: (g, cuando) => `generación ${g} · ${cuando}`,
    cvGenCorto: (g, cuando) => `${g} · ${cuando}`,
    cvNacidos: c => `nacidos en toda la historia: ${c}`,
    cvNacidosCorto: c => `nacidos: ${c}`,
    fila: (g, p, q) => `generación ${g}: ${p} puestos, ${q} personas`,
    filaCorta: (g, p, q) => `${g}: ${p} puestos, ${q} personas`,
    vida: (n, a, b) => `${n} (${a}–${b})`,
    lecReal: (nombre, corto, puestos, personas, g, pg, qg) => ({
      a: [`El árbol de ${nombre}, hasta la generación ${g}:`, `El árbol de ${corto}, hasta la generación ${g}:`, `${corto}, hasta la generación ${g}:`],
      t: [`${puestos} puestos para ${personas} personas.`],
      d: [`Solo en la generación ${g}, ${pg} puestos para ${qg} personas. Toca una casilla.`, `Solo en la generación ${g}, ${pg} puestos para ${qg} personas.`, `En la generación ${g}, ${pg} para ${qg}.`],
    }),
    lecPersona: (nombre, corto, veces, total, raiz) => ({
      a: [`${nombre} ocupa`, `${corto} ocupa`],
      t: [`${veces} de los ${total} puestos.`],
      d: veces > 1 ? [`Hasta esta persona se llega desde ${raiz} por ${veces} caminos.`, `Se llega desde ${raiz} por ${veces} caminos.`] : [''],
    }),
    lecRaiz: (nombre, corto) => ({ a: ['De aquí sale el árbol:'], t: [`${nombre}.`, `${corto}.`], d: ['Cada fila es una generación más atrás.'] }),
    /* t y u: la generación del primer antepasado de todos y la de «todos o nadie»; null si no se llega */
    lecPueblo: (n, t, u, todos, nadie, gens) => ({
      a: [`Un pueblo de ${n} personas por generación.`, `Un pueblo de ${n} personas.`],
      t: t ? [`Antepasado de todos: generación ${t}.`, `Antepasado de todos: la ${t}.`] : ['Ningún antepasado de todos.'],
      d: !t ? [`En ${gens} generaciones no aparece nadie que lo sea de todos los de hoy.`, `No aparece en ${gens} generaciones.`]
        : !u ? [`Es el primero que lo es de todos los de hoy. En ${gens} generaciones aún no se llega a que cada cual lo sea de todos o de nadie.`, `En ${gens} generaciones aún no se llega a que cada cual lo sea de todos o de nadie.`, 'Es el primero que lo es de todos los de hoy.']
          : [`Es el primero que lo es de todos los de hoy. Desde la ${u}, cada cual lo es de todos (${todos} personas) o de nadie (${nadie}).`, `Desde la ${u}, cada cual lo es de todos (${todos} personas) o de nadie (${nadie}).`, `Desde la ${u}, cada cual, de todos (${todos}) o de nadie (${nadie}).`, `Desde la ${u}, de todos (${todos}) o de nadie (${nadie}).`],
    }),
    lecUno: (i, n, r, cuantos, puestos, u, todos, gens) => ({
      a: r ? [`Persona ${i} de ${n}. Su árbol deja de doblarse en la generación ${r}:`, `Persona ${i}. Deja de doblarse en la generación ${r}:`, `Persona ${i}, generación ${r}:`] : [`Persona ${i} de ${n}.`],
      t: [r ? `${cuantos} personas para ${puestos} puestos.` : 'Su árbol no deja de doblarse.'],
      d: u ? [`En la generación ${u} sus antepasados ya son los de todos: ${todos} personas.`, `En la ${u} ya son los de todos: ${todos} personas.`] : [`En ${gens} generaciones sus antepasados no llegan a ser los de todos.`, `En ${gens} no llegan a ser los de todos.`],
    }),
    lecDos: (i, j, primero, iguales, gens) => ({
      a: [`Personas ${i} y ${j}.`],
      t: [primero ? `Antepasado común: generación ${primero}.` : 'Ningún antepasado común.'],
      d: !primero ? [`En ${gens} generaciones no llegan a compartir ninguno.`]
        : iguales ? [`Es el primero que comparten. Desde la ${iguales}, sus antepasados son exactamente los mismos.`, `Desde la ${iguales}, sus antepasados son exactamente los mismos.`, `Desde la ${iguales}, son los mismos.`] : ['Es el primero que comparten.'],
    }),
    lecHerencia: (k, quien, n, con, sin, media, max) => ({
      a: [`${quien ? `Generación ${k}, ${quien}` : `Antepasados de la generación ${k}`}, en esta tirada:`, `Generación ${k}, en esta tirada:`, 'En esta tirada:'],
      t: [`${con} de ${n} te dejaron ADN.`],
      d: [`${sin} no te dejaron ningún trozo; el que más, un ${max}. De media, en este modelo, te lo dejan ${media}.`, `${sin} no te dejaron ninguno. De media, en este modelo, te lo dejan ${media}.`, `De media, en este modelo, te lo dejan ${media}.`],
    }),
    lecHerenciaTodos: (k, quien, n, min, max) => ({
      a: [`${quien ? `Generación ${k}, ${quien}` : `Antepasados de la generación ${k}`}, en esta tirada:`, `Generación ${k}, en esta tirada:`, 'En esta tirada:'],
      t: [`Los ${n} te dejaron ADN.`],
      d: [`Pero no a partes iguales: entre un ${min} y un ${max}.`, `Entre un ${min} y un ${max}.`],
    }),
    lecHerenciaIgual: (k, quien, n, cada) => ({
      a: [`Generación ${k}${quien ? ', ' + quien : ''}: ${n} antepasados.`, `Generación ${k}: ${n} antepasados.`],
      t: [`Cada uno te dejó un ${cada} de tu ADN.`, `Cada uno, un ${cada} de tu ADN.`],
      d: [''],
    }),
    lecAnt: (lado, trozos, parte) => {
      const t = trozos === 1 ? '1 trozo de ADN' : `${trozos} trozos de ADN`;
      return { a: [`Esta persona, antepasada tuya por parte de ${lado}, te dejó`, `Esta persona, por parte de ${lado}, te dejó`, `Por parte de ${lado}, te dejó`], t: [`${t}: un ${parte} del total.`, `${t}: un ${parte}.`], d: [''] };
    },
    lecAntNada: lado => ({ a: [`Esta persona, antepasada tuya por parte de ${lado}:`, `Esta persona, por parte de ${lado}:`, `Por parte de ${lado}:`], t: ['Ningún trozo de ADN en esta tirada.', 'Ningún trozo en esta tirada.'], d: ['Está en tu árbol, pero no en tu genoma.'] }),
  },

  gen: { 1: 'tus padres', 2: 'tus abuelos', 3: 'tus bisabuelos', 4: 'tus tatarabuelos' },

  mundo: { poca: 'con poca migración', mas: 'con más migración' },

  real: {
    carlos2: { n: 'Carlos II de España', c: 'Carlos II' },
    felipe4: { n: 'Felipe IV de España', c: 'Felipe IV' },
    mariana: { n: 'Mariana de Austria', c: 'Mariana' },
    felipe3: { n: 'Felipe III de España', c: 'Felipe III' },
    margarita: { n: 'Margarita de Austria-Estiria', c: 'Margarita' },
    fernando3: { n: 'El emperador Fernando III', c: 'Fernando III' },
    mariaana: { n: 'María Ana de España', c: 'María Ana' },
    felipe2: { n: 'Felipe II de España', c: 'Felipe II' },
    ana1549: { n: 'Ana de Austria, reina de España', c: 'Ana, reina' },
    carlosestiria: { n: 'Carlos II de Estiria', c: 'Carlos de Estiria' },
    mariabav1551: { n: 'María Ana de Baviera, archiduquesa', c: 'M.ª Ana de Baviera' },
    fernando2: { n: 'El emperador Fernando II', c: 'Fernando II' },
    mariabav1574: { n: 'María Ana de Baviera, su sobrina', c: 'M.ª Ana, sobrina' },
    carlos5: { n: 'El emperador Carlos V', c: 'Carlos V' },
    isabel: { n: 'Isabel de Portugal', c: 'Isabel' },
    maximiliano2: { n: 'El emperador Maximiliano II', c: 'Maximiliano II' },
    maria: { n: 'María de Austria, emperatriz', c: 'María' },
    fernando1: { n: 'El emperador Fernando I', c: 'Fernando I' },
    anabohemia: { n: 'Ana de Bohemia y Hungría', c: 'Ana de Bohemia' },
    alberto5: { n: 'Alberto V de Baviera', c: 'Alberto V' },
    ana1528: { n: 'Ana de Austria, duquesa de Baviera', c: 'Ana, duquesa' },
    guillermo5: { n: 'Guillermo V de Baviera', c: 'Guillermo V' },
    renata: { n: 'Renata de Lorena', c: 'Renata' },
    felipe1: { n: 'Felipe el Hermoso', c: 'Felipe I' },
    juana: { n: 'Juana I de Castilla', c: 'Juana I' },
    manuel1: { n: 'Manuel I de Portugal', c: 'Manuel I' },
    mariaaragon: { n: 'María de Aragón', c: 'María de Aragón' },
    vladislao2: { n: 'Vladislao II de Bohemia y Hungría', c: 'Vladislao II' },
    anafoix: { n: 'Ana de Foix-Candale', c: 'Ana de Foix' },
    guillermo4: { n: 'Guillermo IV de Baviera', c: 'Guillermo IV' },
    mariajacoba: { n: 'María Jacoba de Baden', c: 'María Jacoba' },
    francisco1: { n: 'Francisco I de Lorena', c: 'Francisco I' },
    cristina: { n: 'Cristina de Dinamarca', c: 'Cristina' },
  },

  cert: {
    mat: ['Cuenta exacta', 'Sale de una operación: no tiene margen.'],
    doc: ['Documentado', 'Consta en documentos de la época; no es una estimación.'],
    med: ['Medida', 'Un resultado publicado, con su margen.'],
    est: ['Estimación', 'Una cifra aproximada, con mucho margen.'],
    mod: ['Modelo', 'Lo que da un modelo: vale lo que valgan sus supuestos.'],
  },

  notas: {
    'colapso': { n: 'Por qué el árbol tiene que plegarse', d: 'Los puestos son una cuenta exacta: 2 elevado al número de la generación. En la 29 son 536 870 912, más que las personas que había; en la 40, más de 1 billón. Como ningún puesto puede quedarse vacío (todo el mundo tiene padre y madre), solo hay una salida: que la misma persona ocupe muchos. Tus antepasados se casaron, sin saberlo, con parientes lejanos, y cada vez que eso pasa un trozo del árbol aparece repetido. Los genealogistas lo llaman colapso del árbol. No hacen falta reyes: basta con que los novios de un pueblo compartan algún tatarabuelo.' },
    'poblacion': { n: 'La banda es una estimación', d: 'La población de la sala 1 es la tabla histórica de la Oficina del Censo de Estados Unidos, que reúne las estimaciones de varios autores y da, para cada fecha, la más baja y la más alta. No son medidas: para el año 1 van de 170 a 400 millones, y para el 1100, de 301 a 320 millones. Entre una fecha y otra de la tabla, la banda supone un crecimiento constante. Desde 1955 la cifra es la de Naciones Unidas, en su revisión de 2024, y ya es una sola. La banda cuenta a todos los vivos, también a los niños y a quienes no tuvieron hijos: los que podían ocupar un puesto de tu árbol eran menos.' },
    'nacidos': { n: 'Cuánta gente ha nacido', d: 'La raya de trazos de la sala 1 marca cuántas personas han nacido en toda la historia: unos 117 000 millones, según la estimación de Kaneda y Haub para el Population Reference Bureau (2022), que cuenta desde el 190 000 a. C. Sus propios autores la llaman «semicientífica», porque de casi todo ese tiempo no hay censos. Aun así sirve de techo: desde la generación 37, tu árbol tiene más puestos que personas han existido.' },
    'generacion': { n: 'Cuánto dura una generación', d: 'En la sala 1 cada generación dura 30 años, y el mando deja ponerla entre 25 y 35. Es la edad media de los padres cuando nace un hijo, y no es igual por la rama de las madres que por la de los padres. En las genealogías de Saguenay, en Quebec, sale de 31,7 años: 28,9 por las madres y 34,5 por los padres. En Islandia, entre 28,12 y 28,72 años de madre a hija y entre 31,13 y 31,93 de padre a hijo. Un estudio de 2023, a partir de las mutaciones, da 26,9 años de media para los últimos 250 000, con un margen de 3,4; otros investigadores discuten el método. Cambiarla mueve las fechas, no el resultado: con cualquier valor del mando, la primera generación que ya no cabe es la 29.' },
    'carlos': { n: 'El árbol de Carlos II', d: 'El árbol de verdad de la sala 2 es el de Carlos II de España (1661–1700), el último rey Habsburgo de España. Hasta la generación 5 tiene 62 puestos, y los ocupan 32 personas; en la generación 5, donde cualquiera espera 32 antepasados distintos, él tenía 18. Sus padres eran tío y sobrina. Padres y fechas son los de Wikidata, cotejados con la Wikipedia en inglés, cuyo árbol de sus antepasados cita, para los padres de 20 de las 23 personas que los llevan en el dibujo, diccionarios biográficos alemanes y austriacos y la Enciclopedia Británica de 1911.' },
    'modelo': { n: 'El pueblo es un modelo', d: 'El pueblo de la sala 2 es el modelo de Joseph Chang (1999), aquí con hombres y mujeres: gente que no cambia de número y que elige pareja al azar. La teoría dice que, en un pueblo grande de n personas, el primer antepasado común de todos aparece hacia la generación log₂ n, y que hacia la 1,77 · log₂ n cada cual es antepasado de todos o de nadie; de nadie lo es el 20 %. En un pueblo de 100, y con dos sexos, tarda algo más: de media, 7 y 14 generaciones en 200 tiradas de esta exposición. Ningún pueblo real es así, y para eso está el mando «Buscan pareja en»: si cada cual la busca cerca de casa, tarda más, pero llega igual.' },
    'mundo': { n: 'Las fechas del modelo del mundo', d: 'Al alejarse, la sala 1 enseña cuatro fechas de un modelo del mundo entero: el de Rohde, Olson y Chang (Nature, 2004), que simula la población del planeta con sus continentes, sus países y sus migraciones. Con poca migración, el último antepasado común de todos los vivos sale hacia el 1415 a. C., y hacia el 5353 a. C. cada persona es antepasada de todos los de hoy o de ninguno. Con más migración, las fechas son el 55 d. C. y el 2158 a. C. Los autores avisan de que la fecha del antepasado común no se puede precisar, y su mundo simulado no pasa de 55 millones de habitantes. Una población aislada lleva la otra más atrás: si Tasmania quedó separada hace entre 9 000 y 12 000 años, el momento en que cada cual lo es de todos o de nadie es anterior a eso. El antepasado común no es la «Eva mitocondrial»: ella lo es solo por la línea de las madres, y es muchísimo más antigua.' },
    'europa': { n: 'Se ve en el ADN', d: 'Que esto no es solo aritmética se ve en los genomas. Ralph y Coop (2013) compararon los de 2 257 europeos y encontraron trozos de ADN compartidos, heredados de los mismos antepasados, entre gente de un extremo y otro del continente. De ahí estiman que dos europeos cualesquiera, por lejos que vivan, comparten millones de puestos del árbol en los últimos 1 000 años, que ocupan, como poco, miles de personas distintas.' },
    'adn': { n: 'La herencia es otro modelo', d: 'En la sala 3, cada antepasado pasa a su hijo la mitad de su ADN, pero no una mitad cualquiera: en cada cromosoma mezcla las dos copias que recibió, con unos pocos cortes. Aquí los cortes caen al azar, con las longitudes del mapa genético de Bhérer, Campbell y Auton (2017): unos 26 de media en los autosomas de un hombre y unos 41 en los de una mujer. Con eso, de los 1 024 antepasados de la generación 10 te dejan algún trozo, de media, 436; la cuenta aproximada de Graham Coop (2013), con números redondos, da 475. Lo que no entra: los cortes de verdad se estorban entre sí y no caen en los mismos sitios en hombres y en mujeres, y faltan los cromosomas sexuales y el ADN de las mitocondrias. Cada tirada es un reparto posible, no el tuyo.' },
    'faltan': { n: 'Lo que no ha entrado', d: 'Los techos por regiones: tus antepasados de hace 1 000 años no estaban repartidos por todo el planeta, así que tu árbol dejó de caber bastante antes de lo que dice la sala 1, que lo compara con el mundo entero. Cuánto antes depende de dónde vivieran, y no hay una tabla fiable que dibujar. Tampoco entran la consanguinidad y sus efectos, que son otra historia; los árboles de gente corriente, que rara vez están bien documentados más allá de unas pocas generaciones; ni los linajes de una sola rama, el de las madres y el de los padres, que tienen sus propias fechas.' },
  },

  pasos: {
    'doble': { n: 'Cada generación, el doble', d: 'Tienes 2 padres, 4 abuelos y 8 bisabuelos. Cada punto de la recta es una generación, y en cada una los puestos de tu árbol se doblan. Aquí naces en el año 2000 y cada generación queda 30 años más atrás. Parece que sube despacio, pero mira el eje de las cantidades: cada cifra es mil veces la anterior.' },
    'cruce': { n: 'El cruce', d: 'La banda es la población del mundo, entre la estimación más baja y la más alta. En la generación 28, hacia el año 1160, tu árbol tiene 268 millones de puestos y aún cabe. En la 29, hacia el año 1130, tiene 537 millones, y en el mundo vivían entre 320 y 350 millones de personas. Ahí la recta cruza la banda: tu árbol ya no cabe en el planeta.' },
    'billon': { n: 'Un billón de puestos', d: 'Sigue doblando. En la generación 37, hacia el año 890, hay más puestos en tu árbol que personas han nacido en toda la historia: unos 117 000 millones. En la 40, hacia el año 800, los puestos pasan de 1 billón, y en el mundo vivían unos 220 millones de personas. No falta gente: es la misma gente, que ocupa muchos puestos a la vez.' },
    'rey': { n: 'Un árbol que se pliega', d: 'Esto no es un modelo. Carlos II de España tenía, como todo el mundo, 62 puestos en su árbol hasta la generación 5. Pero los ocupan 32 personas: los Habsburgo se casaban entre primos, y entre tíos y sobrinas. Cada casilla es un puesto, y las de color son de alguien que aparece más de una vez. En la generación 5 hay 32 puestos y 18 personas.' },
    'repite': { n: 'La misma persona, 5 veces', d: 'El emperador Fernando I, hermano de Carlos V, ocupa 5 de los 62 puestos: 1 en la generación 4 y 4 en la 5. Hasta él se llega desde Carlos II por 5 caminos. En los reyes se ve porque sus árboles están escritos; en un pueblo pequeño pasaba lo mismo, solo que nadie lo apuntó.' },
    'vecina': { n: 'Un pueblo de 100', d: 'Ahora sí, un modelo: un pueblo cerrado de 100 personas por generación, que eligen pareja al azar. Cada fila es una generación, y la de hoy lleva su nombre. Sigue a la persona 37: tiene 2 padres, 4 abuelos y 8 bisabuelos, pero en la generación 4 ya solo encuentra 13 personas para sus 16 puestos. Su árbol se pliega enseguida: no hay tanta gente.' },
    'dos': { n: 'Dos vecinos cualesquiera', d: 'Elige a otra persona, la 80. En azul, los antepasados de una; en rosa, los de la otra; en blanco, los que comparten. El primero aparece en la generación 5: son primos lejanos. Y desde la generación 14 no queda ni azul ni rosa: sus antepasados son exactamente los mismos.' },
    'todos': { n: 'De todos o de nadie', d: 'Suelta lo elegido y mira el pueblo entero: cada persona brilla según de cuántos de los de hoy es antepasada. En la generación 7 aparece la primera que lo es de todos. Y en la 14 ya no hay medias tintas: 80 personas son antepasadas de todos los de hoy y 20 no lo son de nadie, porque su descendencia se extinguió. Otra tirada cambia el detalle, no el resultado.' },
    'calle': { n: 'Si nadie se va lejos', d: 'Hasta ahora cada cual buscaba pareja en todo el pueblo. Aquí, solo cerca de casa: a 5 casas de la suya, como mucho. Los linajes se extienden despacio, de puerta en puerta, pero el final es el mismo: el primer antepasado de todos aparece en la generación 18 en vez de en la 7, y desde la 26 cada cual lo es de todos o de nadie. La distancia retrasa el parentesco; no lo impide.' },
    'mundo': { n: 'El mundo, casi un pueblo', d: '¿Y el planeta entero, con sus océanos y sus fronteras? Un modelo de 2004 lo simuló con migraciones. Con poca migración, el último antepasado común de todos los vivos sale hacia el 1415 a. C., y hacia el 5353 a. C. cada persona de entonces lo es de todos los de hoy o de nadie. Con más migración, hacia el 55 d. C. y el 2158 a. C. Son fechas de un modelo; lo que aguanta es el tamaño: miles de años, no millones.' },
    'trozos': { n: 'No un octavo de cada uno', d: 'Tus 8 bisabuelos están en tu árbol por igual, pero no en tu ADN. Cada padre pasa la mitad del suyo, troceada al azar, y los trozos son grandes: en esta tirada, un bisabuelo te dejó un 17 % y otro un 9,0 %, en vez del 12,5 % que tocaría a cada uno. Los cromosomas pintados representan los tuyos: cada tono, un antepasado.' },
    'adn': { n: 'Antepasados sin ADN', d: 'En la generación 10 tienes 1 024 antepasados y unos 650 trozos de ADN que repartir. No hay para todos: en esta tirada, 437 te dejaron alguno y 587 no te dejaron nada. De media, en este modelo, te lo dejan 436. Más de la mitad de tus antepasados de hace 300 años no están en tu genoma, y no por eso dejan de ser tus antepasados.' },
    'polvo': { n: 'Dos historias distintas', d: 'En la generación 16 son 65 536 antepasados, y en esta tirada solo 960 te dejaron ADN: uno de cada 68. Cuanto más atrás, muchos más antepasados y casi los mismos trozos. Tu árbol y tu genoma cuentan historias distintas: por el árbol desciendes de muchísima gente; por el genoma, de unos pocos de ellos. Y si sigues hacia atrás lo bastante, el árbol te junta con todo lo vivo.' },
  },
};
