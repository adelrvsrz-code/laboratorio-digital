/* Datos de la portada: qué exposiciones enseña, en qué orden y de qué vista sale la imagen de cada una. Sin texto. Lo
   demás de cada exposición está donde ya estaba o en su sitio:
     la frase      portada-textos.<idioma>.js
     el nombre     T.expos, en notas/notas-textos.<idioma>.js
     ruta y color  EXPOS, en notas/notas-data.js
     el icono      portada-iconos.js (solo para las imágenes que se comparten en redes)

   El orden de la lista es el de la rejilla: primero la más reciente, que es la que sale en grande. Una exposición nueva
   se pone la primera, y la que lo era pierde su recorte «grande».

   De dónde sale cada imagen (la hace portada-imagenes-gen.js abriendo la exposición ensamblada):
     hash     la vista: lo mismo que lleva uno de sus enlaces profundos. Vacío, la vista con la que se abre
     ventana  [ancho, alto] en px. Un dibujo de líneas pide una ventana pequeña: el trazo no encoge con ella, así que en
              la rejilla pesa más
     recorte  [x, y, ancho, alto], en px de esa ventana, con la proporción de MEDIDAS.normal
     grande   lo mismo para el hueco grande, con la proporción de MEDIDAS.grande. Solo lo lleva la primera
     rotulos  true: el dibujo conserva sus rótulos (los símbolos de los elementos, que son los mismos en todos los
              idiomas). En las demás se quitan: así una imagen vale para todos los idiomas, y a este tamaño no se leerían
     cajas    false: quita también las cajas de los rótulos, que sin ellos se quedarían vacías
     calidad  la del WebP, de 0 a 1, si no es la de todas: un dibujo de miles de puntos pesa el doble y no la necesita
     margen   solo con «grande»: la parte del ancho y del alto que se deja de fondo a cada lado, con el recorte más pequeño
              y centrado. Para un dibujo que llega hasta el borde de su ventana y no se puede enseñar cortado (una caja
              sin un lado): el hueco grande recorta su imagen (CORTE) y, con el margen, lo que recorta es fondo */
const LISTA = [
  { id: 'gravedad', hash: 'aprieta&a=0.0231', ventana: [960, 900], recorte: [22, 290, 552, 345], grande: [22, 250, 552, 405], cajas: false },
  { id: 'sofa', hash: 'flechas&dia=348', ventana: [960, 900], recorte: [30, 292, 640, 400] },
  { id: 'atomo', hash: 'muro&g=1e-2', ventana: [960, 800], recorte: [84, 168, 744, 465] },
  { id: 'mirada', hash: 'espejo&lugar=neptuno&cosa=tierra&d=0.38', ventana: [1280, 800], recorte: [0, 138, 630, 394] },
  { id: 'humedad', hash: 'aire', ventana: [856, 890], recorte: [0, 190, 856, 535] },
  { id: 'mientras', hash: '117&z=2400', ventana: [1280, 800], recorte: [352, 304, 400, 250] },
  { id: 'mareas', hash: 'mar&t=2026-12-24T02:00', ventana: [1500, 900], recorte: [66, 224, 746, 466] },
  { id: 'encuesta', hash: 'encuesta&k=100', ventana: [1280, 900], recorte: [41, 152, 912, 570] },
  { id: 'cuerpo', hash: 'censo', ventana: [1280, 1000], recorte: [171, 222, 640, 400], calidad: .6 },
  { id: 'co2', hash: 'pulso&t=1000', ventana: [1280, 1000], recorte: [404, 207, 480, 300] },
  { id: 'mapa', hash: 'precio&m=winkel', ventana: [1280, 800], recorte: [244, 137, 790, 494] },
  { id: 'cielo', hash: 'cielo&sol=-4', ventana: [1280, 800], recorte: [200, 270, 600, 375] },
  { id: 'abuelos', hash: 'herencia', ventana: [640, 620], recorte: [16, 230, 286, 179] },
  { id: 'primos', hash: 'encuentro&a=humano&b=champinon&c=roble&d=gallina', ventana: [560, 460], recorte: [56, 36, 494, 309] },
  { id: 'tiempo', hash: 'linea', ventana: [380, 640], recorte: [24, 230, 346, 216] },
  { id: 'gemelos', hash: 'viaje&capa=ahora', ventana: [760, 460], recorte: [92, 38, 572, 358], cajas: false },
  { id: 'elementos', hash: 'tabla', ventana: [1280, 800], recorte: [772, 172, 488, 305], rotulos: true },
  { id: 'reloj', hash: 'relojes', ventana: [820, 520], recorte: [0, 172, 342, 214], cajas: false },
  { id: 'doce', hash: 'quintas', ventana: [640, 620], recorte: [146, 168, 348, 218] },
  { id: 'ondas', hash: 'curva&n=12', ventana: [420, 700], recorte: [12, 160, 396, 248] },
  { id: 'espectro', hash: '', ventana: [700, 560], recorte: [92, 158, 512, 320], cajas: false },
  { id: 'luna', hash: 'madrid-t202701152000', ventana: [820, 560], recorte: [82, 44, 656, 410] },
  { id: 'escalas', hash: 'saturno', ventana: [1280, 800], recorte: [250, 96, 760, 475] },
];

/* Tamaño en px de cada imagen: el doble de lo que ocupa en pantalla, para las de doble densidad. */
const MEDIDAS = { normal: [640, 400], grande: [1280, 940] };

/* Lo que el hueco grande puede recortar de su imagen por cada lado: [de su ancho, de su alto]. El hueco no tiene siempre
   la proporción de la imagen. En dos columnas tiene la de las demás, 16 : 10, y le quita 70 px por arriba y otros tantos
   por abajo (un 7,45 %). En tres y en cuatro depende de los renglones que ocupen los textos de sus dos filas: medido el
   28 de diciembre de 2026 cada 2 px de ancho, de 300 a 2 600, y en los dos idiomas, le quita hasta 84 px por cada lado
   (un 6,5 %, a 1 224 px y en español). Las fichas vecinas cambian con cada exposición nueva: por eso va con holgura. */
const CORTE = [.08, .075];

/* Las que salen en la imagen para compartir de la portada (base/base-compartir-gen.js): ocho, variadas y de las que se
   distinguen en pequeño. Es una muestra y no la lista entera para que no haya que rehacerla con cada exposición nueva. */
const MUESTRA = ['escalas', 'elementos', 'mapa', 'cielo', 'primos', 'luna', 'abuelos', 'doce'];
