/* Datos de las notas del laboratorio. Sin texto: todo lo que se lee está en notas-textos.<idioma>.js.
   Una nota es una página estática que nace de una exposición: responde a una pregunta, da sus cifras calculadas con
   las matemáticas de esa exposición y termina con un enlace a ella, en el estado del que habla el texto. */

/* Exposiciones a las que puede pertenecer una nota.
   rutas: ruta pública por idioma, la misma que declara el build de la exposición (notas-check.js lo comprueba). Si
          falta un idioma, la nota en ese idioma enlaza a la versión en español y lo avisa.
   tinte: su color de acento en la portada; es el de la nota.
   fuentes, da: archivos de la exposición con los que se calculan las cifras y se dibujan las figuras, y los nombres
          que definen. Se cargan tal cual, sin copiar nada. */
const EXPOS = {
  escalas: { rutas: { es: 'ordenes-de-magnitud/', en: 'en/orders-of-magnitude/' }, tinte: '#ff9a6a' },
  luna: { rutas: { es: 'la-misma-luna/' }, tinte: '#e9e4d3' },
  espectro: { rutas: { es: 'el-espectro/' }, tinte: '#ffd166' },
  ondas: { rutas: { es: 'suma-de-ondas/', en: 'en/sum-of-waves/' }, tinte: '#b794f6' },
  doce: { rutas: { es: 'por-que-doce-notas/', en: 'en/why-twelve-notes/' }, tinte: '#5ee0ff',
    fuentes: ['../doce/doce-mat.js', '../doce/doce-data.js'], da: ['MAT', 'REF', 'LA', 'VISTAS'] },
};

/* Rutas públicas de la sección por idioma: el índice, y cada nota en <índice><slug>/. */
const SECCION = { es: 'notas/', en: 'en/notes/' };

/* Niveles de certeza de una cifra: mat, resultado exacto; ref, dato de referencia; conv, convenio o norma;
   est, estimación; deb, cuestión en debate. Son los mismos de las exposiciones. */
const CERTEZAS = ['mat', 'ref', 'conv', 'est', 'deb'];

/* Las notas, de la más reciente a la más antigua.
   id       clave de sus textos
   expo     exposición a la que pertenece
   fecha, cambio   publicación y última revisión (AAAA-MM-DD); cambio se omite mientras no se revise
   slug     último tramo de su ruta, por idioma
   enlaces  estados de la exposición a los que lleva el texto: clave → hash. «expo» es el del botón final
   figuras  las que usa, de notas-figuras.js, en el orden en que aparecen
   cifras   las que dice el texto, calculadas con lo que da la exposición: clave → [valor, formato, decimales].
            Formato: num, número; cents, intervalo con su unidad. El texto las recibe ya escritas en su idioma. */
const NOTAS = [
  {
    id: 'piano', expo: 'doce', fecha: '2026-12-11',
    slug: { es: 'por-que-un-piano-nunca-esta-afinado', en: 'why-a-piano-is-never-in-tune' },
    enlaces: { expo: 'teclado', quintas: 'quintas', lobo: 'teclado&d=0&k=8&m=quinta', mesotonico: 'teclado&d=-5.377&k=8' },
    figuras: ['circulo', 'reparto'],
    cifras: ({ MAT, REF }) => {
      const Q = MAT.QUINTA, igual = -MAT.COMA_PIT / 12, meso = -MAT.COMA_SIN / 4;
      const DO = REF.teclado, sol = DO * MAT.razon(700), mi = DO * MAT.razon(400);
      return {
        quintas: [12 * Q, 'num', 2],                         /* doce quintas puras, en cents */
        octavas: [7 * MAT.OCTAVA, 'num', 0],                 /* siete octavas */
        coma: [MAT.COMA_PIT, 'cents', 2],                    /* lo que sobra */
        tres: [Math.pow(3, 12), 'num', 0],                   /* 3¹² y 2¹⁹: la razón exacta de la coma */
        dos: [Math.pow(2, 19), 'num', 0],
        igual: [-igual, 'cents', 2],                         /* lo que se estrecha cada quinta en el temperamento igual */
        raiz: [MAT.razon(100), 'num', 6],                    /* la raíz duodécima de dos */
        meso: [-meso, 'cents', 2],                           /* lo que se estrecha en el mesotónico de cuarto de coma */
        loboMeso: [MAT.lobo(Q + meso) - Q, 'cents', 1],      /* lo que se pasa su lobo */
        pura: [MAT.TERCERA, 'num', 1],                       /* la tercera mayor pura, en cents */
        tercera: [400 - MAT.TERCERA, 'cents', 2],            /* lo que se pasa la tercera del piano */
        doHz: [DO, 'num', 1],                                /* el do central, con la = 440 Hz */
        batQuinta: [1 / Math.abs(3 * DO - 2 * sol), 'num', 1],   /* segundos entre dos batidos de la quinta do–sol */
        batTercera: [Math.abs(4 * mi - 5 * DO), 'num', 0],   /* batidos por segundo de la tercera do–mi */
      };
    },
  },
];
