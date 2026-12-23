# Licencia de los contenidos

Los textos, los iconos y las ilustraciones de este laboratorio (en particular los textos del catálogo en `*-data.js`, los dibujos de `*-icons.js`, las notas `*-NOTAS.md` y el `README.md`) son obra de Adel Rivas Suárez y se publican bajo la licencia **Creative Commons Reconocimiento-CompartirIgual 4.0 Internacional (CC BY-SA 4.0)**. De las ilustraciones generadas con una IA de imagen se habla aparte, más abajo.

Resumen orientativo (no sustituye al texto legal): puedes copiar, redistribuir y adaptar estos contenidos, incluso con fines comerciales, siempre que cites la autoría («Laboratorio digital, Adel Rivas Suárez», con enlace a este repositorio), indiques si has hecho cambios y publiques las adaptaciones bajo esta misma licencia.

- Texto legal: https://creativecommons.org/licenses/by-sa/4.0/legalcode.es
- Resumen oficial: https://creativecommons.org/licenses/by-sa/4.0/deed.es

Las cifras y los hechos en sí (el diámetro de la Luna, la masa del protón) no están sujetos a esta licencia porque no son obra protegible; sí lo están su redacción, su selección y los dibujos.

El código del laboratorio (lógica, estilos, plantillas, scripts de build y comprobación) tiene su propia licencia: véase `LICENSE` (MIT).

## Ilustraciones generadas

Las 69 imágenes de «Órdenes de magnitud» (`escalas/escalas-imagenes/`) no están dibujadas a mano: se generaron con ChatGPT, de OpenAI, en diciembre de 2026. Cada una salió de una descripción escrita para este laboratorio, que está entera en `escalas/escalas-IMAGENES.md`; después se eligió, se revisó contra lo que se sabe del objeto, se recortó y se redujo aquí. En la exposición, la ficha de cada objeto dice que su imagen es generada.

«Todos somos primos» usa diez de esas imágenes para sus seres vivos y tiene las suyas en `primos/primos-imagenes/` (sesenta y una, de diciembre de 2026), hechas de la misma manera a partir de las descripciones de `primos/primos-IMAGENES.md`; su ayuda dice que son ilustraciones generadas y no fotografías.

Las imágenes de la portada (`site/portada/`) son capturas de las propias exposiciones: en la de «Órdenes de magnitud» y en la de «Todos somos primos» salen algunas de estas ilustraciones.

Se publican con los demás contenidos, bajo CC BY-SA 4.0, en la medida en que haya derechos sobre ellas. Dos cosas que conviene saber antes de reutilizarlas (esto no es asesoramiento legal):

- Las condiciones de uso de OpenAI para Europa (actualizadas el 16 de enero de 2026, consultadas el 13 de diciembre de 2026) dicen que, entre OpenAI y quien usa el servicio y hasta donde la ley lo permita, lo generado es de quien lo usa, y que OpenAI le cede los derechos que pudiera tener sobre ello. Avisan también de que otra persona puede recibir un resultado parecido.
- No todos los países reconocen derechos de autor sobre una imagen generada a partir de una descripción. La Oficina de Derechos de Autor de Estados Unidos, por ejemplo, concluyó en enero de 2025 que dar la descripción no basta. Donde no los haya, esta licencia no tiene nada que condicionar en las imágenes; las descripciones, que son texto propio, van bajo ella en cualquier caso.

## Datos de terceros

Algunos dibujos de «Órdenes de magnitud» se hacen con datos ajenos, que no son obra de este laboratorio y conservan sus condiciones:

- La costa de Queensland y los arrecifes del mapa de la Gran Barrera, y la silueta de la península ibérica: Natural Earth, dominio público.
- La silueta de Manhattan: límites de distritos del Departamento de Urbanismo de la ciudad de Nueva York, tomados de la copia que publica el proyecto click_that_hood.
- Las posiciones de las galaxias del Grupo Local: Local Volume Database, de A. B. Pace (2025), publicada con CC0.
- Las órbitas de los planetas y las posiciones de las sondas Voyager: elementos orbitales y efemérides del Jet Propulsion Laboratory (NASA).
- La cáscara de la Burbuja Local: modelo de O'Neill, Zucker, Goodman y Edenhofer (2024), publicado con CC0 en Harvard Dataverse.
- Las regiones de formación estelar del brazo de Orión y la espiral ajustada: Reid et al. (2019), *The Astrophysical Journal* 885, 131.
- Las galaxias del mapa del vacío de Bootes: Sloan Digital Sky Survey, DR17.
- Las líneas de corriente de Laniakea: campo de velocidades y cuencas de atracción de Cosmicflows-4 (Courtois et al., 2023; Dupuy y Courtois, 2023), que piden que se cite el artículo.
- Los estallidos de rayos gamma de la Gran Muralla: tabla de estallidos de la misión Swift (NASA).

Las fechas de «Todos somos primos» son las que publican los estudios que cita `primos/primos-NOTAS.md`, tecleadas de sus artículos. Las dieciocho de mamíferos se han calculado con el árbol fechado que Álvarez-Carretero y otros (*Nature*, 2022) depositaron con su artículo (doi:10.6084/m9.figshare.14885691); el árbol no está en este repositorio y su depósito no indica licencia. Las cuatro de aves, con el árbol fechado que Stiller y otros (*Nature*, 2024) publicaron en el archivo de datos de su artículo (doi:10.17894/ucph.85624f66-c8e5-4b89-8e8a-fe984ca89e4a), que tampoco está en este repositorio ni indica licencia. Las fechas son datos; la selección de seres vivos, el árbol reducido a ellos y las cotas son de este laboratorio.

«El árbol que no cabe» usa cifras ajenas, tecleadas de sus fuentes:

- La población del mundo hasta 1950: tabla «Historical Estimates of World Population» de la Oficina del Censo de Estados Unidos, que reúne las estimaciones de varios autores.
- La población desde 1955: Naciones Unidas, *World Population Prospects 2024*, con licencia CC BY 3.0 IGO, leída en Our World in Data.
- Las personas que han nacido: una cifra de Kaneda y Haub para el Population Reference Bureau (2022).
- Los padres y las fechas de los antepasados de Carlos II: Wikidata (CC0), cotejada con la Wikipedia en inglés.
- La longitud genética de cada cromosoma: mapas de Bhérer, Campbell y Auton (*Nature Communications*, 2017). El artículo es CC BY 4.0; el repositorio donde depositaron los mapas no indica licencia. Aquí solo entra la longitud total de cada autosoma en cada sexo, 44 números; los mapas no están en este repositorio.

Las cifras son datos; la selección, las cuentas, los modelos y los dibujos son de este laboratorio.

«Por qué el cielo es azul» calcula con cuatro tablas ajenas. Ninguna está en este repositorio: `cielo/cielo-tablas.js` lleva la media de cada una en 80 bandas de 5 nm, de 380 a 780 nm, que escribe `cielo/cielo-tablas-gen.js`. Ese archivo es de datos, no de código, y no va bajo la licencia MIT. Las tablas se bajaron el 21 de diciembre de 2026:

- La luz del Sol (`sol`): adaptada del TSIS-1 Hybrid Solar Reference Spectrum (HSRS), versión 2, de Coddington y otros (*Geophysical Research Letters* 48, e2020GL091709, 2021, https://doi.org/10.1029/2020GL091709; *Earth and Space Science* 10, e2022EA002637, 2023, https://doi.org/10.1029/2022EA002637), que distribuye el Laboratory for Atmospheric and Space Physics (LASP) de la Universidad de Colorado con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). El LASP pide esta mención: «The results presented in this document rely on data from the TSIS-1 Hybrid Solar Reference Spectrum (HSRS) model described in Coddington et al. 2023 (https://doi.org/10.1029/2022EA002637)».
- El observador colorimétrico (`x`, `y`, `z`): adaptado de «Colour-matching functions of CIE 1931 standard colorimetric observer», de la Comisión Internacional de Iluminación (CIE, 2019), https://doi.org/10.25039/CIE.DS.xvudnb9b, con licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Los tres conos (`l`, `m`, `s`): adaptados de «CIE 2006 LMS cone fundamentals for 2° field size in terms of energy», de la CIE, https://doi.org/10.25039/CIE.DS.tijidesg, con licencia CC BY-SA 4.0.
- La absorción del ozono (`o3`): de las medidas de Gorshelev, Serdyuchenko y otros (*Atmospheric Measurement Techniques* 7, 609 y 625, 2014), tomadas del archivo que ofrece el laboratorio de espectroscopia molecular de la Universidad de Bremen. Los artículos tienen licencia CC BY 3.0; la página del archivo no dice licencia ni condiciones de uso. Aquí solo entran 80 medias de la columna de 223 K.

El cambio hecho a las tres primeras es el mismo: promediarlas en bandas de 5 nm; los conos valen cero donde su tabla no llega. Esas medias se publican con la licencia CC BY-SA 4.0, la de los contenidos de este laboratorio, sin garantía de ninguna clase, y ni la CIE ni el LASP avalan este uso. Las cuentas, el modelo del cielo y los dibujos son de este laboratorio.

«El mapa que miente» usa contornos y cifras ajenos:

- Las siluetas de sus piezas (`mapa/mapa-piezas.js`): Natural Earth a escala 1:50 millones, versión 5.1.2, que es de dominio público. Entran simplificadas, solo las del catálogo. Ese archivo es de datos, no de código: lo escribe `mapa/mapa-piezas-gen.js`, su cabecera dice de dónde sale y no lleva más condiciones que las de su origen, que no pone ninguna. Los archivos de Natural Earth no están en este repositorio.
- La tierra y el mar del fondo: las costas de «La misma Luna» (`luna/luna-mapa.js`), también de Natural Earth.
- Las superficies de referencia de las piezas, tecleadas de sus fuentes: la tabla 3 del *Demographic Yearbook 2024* de las Naciones Unidas; la de Sudán, del Banco Mundial; las de Alaska y Estados Unidos, de la Oficina del Censo de Estados Unidos (2010); la de la Antártida, del British Antarctic Survey.

Las siluetas y las cifras son datos; el catálogo, la regla que decide qué pieza entra, las cuentas y los dibujos son de este laboratorio.

«Cuánto tarda en irse el CO₂» usa series y cifras ajenas. Las series están en `co2/co2-tablas.js`, un archivo de datos, no de código, que escribe `co2/co2-tablas-gen.js` a partir de archivos que no están en este repositorio:

- Lo que queda en el aire, en el mar y en la tierra después de soltar 100 GtC: resumen de los archivos que acompañan a Joos y otros (*Atmospheric Chemistry and Physics* 13, 2793, 2013, https://doi.org/10.5194/acp-13-2793-2013), que ofrece la [Universidad de Berna](https://climatehomes.unibe.ch/~joos/IRF_Intercomparison/results.html). Su página pide que se cite el artículo y no dice licencia; el artículo tiene licencia CC BY 3.0. Aquí solo entran 31 fechas, y en cada una la media de los modelos, dos desviaciones típicas y cuántos modelos son; las series de cada modelo, no.
- El carbono 14 del aire del hemisferio norte, de 1950 a 2015: 66 valores, sin cambiarlos, de la tabla S1 del suplemento de Graven y otros (*Geoscientific Model Development* 10, 4405, 2017, https://doi.org/10.5194/gmd-10-4405-2017), con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Las curvas que llegan a los 100 000 años y la de las moléculas marcadas se calculan con los coeficientes que publican Jeltsch-Thömmes y Joos (*Climate of the Past* 16, 423, 2020) y Kaufhold y otros (*Biogeosciences* 22, 2767, 2025), los dos con licencia CC BY 4.0, y con seis cifras de Archer (*Journal of Geophysical Research* 110, C09S05, 2005), tecleados de sus tablas. Las demás cifras sueltas llevan su fuente en `co2/co2-NOTAS.md`. Ninguno de esos autores avala este uso. Las cifras son datos; la selección, el reparto en granos, la cuenta del mar y los dibujos son de este laboratorio.

«El censo de tu cuerpo» usa cifras ajenas, tecleadas de sus fuentes en `cuerpo/cuerpo-data.js`:

- El censo: cuántas células tiene cada parte del cuerpo y cuánto pesan, las bacterias y los otros cuerpos. De Sender, Fuchs y Milo (*PLOS Biology* 14, e1002533, 2016, https://doi.org/10.1371/journal.pbio.1002533) y de su hoja de cálculo S1 Data, con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cambios: varias filas de la hoja van reunidas en una sola parte, «otras células» es lo que falta hasta sus totales y el peso de la dermis se calcula con el volumen de una de sus células.
- La edad de los huesos: de Hall, Forbes y Szpak (*American Journal of Biological Anthropology* 189, e70199, 2026, https://doi.org/10.1002/ajpa.70199), con licencia CC BY 4.0.
- La curva del carbono 14 del aire es la de «Cuánto tarda en irse el CO₂»: se lee de sus tablas al ensamblar y tiene sus condiciones.

Lo que dura cada parte y las muestras fechadas con el carbono 14 son cifras sueltas, cada una con su estudio en su ficha y en `cuerpo/cuerpo-NOTAS.md`. Ninguno de esos autores avala este uso. Las cifras son datos; el reparto en diecisiete partes, la silueta, los granos, el modelo que calcula lo que queda y los dibujos son de este laboratorio.

«Cuánto margen tiene una encuesta» usa dos tablas y cifras ajenas. Las tablas están en `encuesta/encuesta-tablas.js`, un archivo de datos, no de código, que escribe `encuesta/encuesta-tablas-gen.js` a partir de archivos que no están en este repositorio:

- Las encuestas de Estados Unidos comprobadas en las urnas: de FiveThirtyEight, [`pollster-ratings/raw_polls.csv`](https://github.com/fivethirtyeight/data/tree/master/pollster-ratings), con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cambios: entran solo las generales de presidente, Senado y gobernador de los últimos 21 días y sin un partido detrás, una por encuesta y elección, y de cada una, dos números calculados: cuánta gente eligió a uno de los dos primeros y cuántos puntos falló ese reparto.
- Las tiradas de moneda inventadas: del experimento de The Pudding, [`random/trials.csv`](https://github.com/the-pudding/data/tree/master/random), con licencia MIT, cuyo aviso va copiado en la cabecera de ese archivo. Cambios: entra cuánta gente escribió cada serie, y cien de ellas, sacadas a suertes.

Las cuatro encuestas sobre la tortilla son del Centro de Investigaciones Sociológicas (estudios 3419, 3471, 3521 y 3573), que [deja reutilizar sus datos](https://www.cis.es/en/conditions-reusing-cis-data) si se le cita y no se desvirtúa su sentido; están tecleadas de sus informes en `encuesta/encuesta-data.js`. Las demás cifras sueltas llevan su fuente en su ficha o en su nota y en `encuesta/encuesta-NOTAS.md`. Ninguno de esos autores avala este uso. Las cifras son datos; la selección, las cuentas, las simulaciones y los dibujos son de este laboratorio.

«Dos mareas al día» usa datos ajenos de dos sitios. Están en dos archivos de datos, no de código, que escriben sus herramientas a partir de archivos que no están en este repositorio:

- El mar entero y las ondas de ocho puertos (`mareas/mareas-mar.js`): del atlas de mareas EOT20, de Hart-Davis, Piccioni, Dettmering, Schwatke, Passaro y Seitz (*Earth System Science Data* 13, 3869, 2021, https://doi.org/10.5194/essd-13-3869-2021), publicado en [SEANOE](https://doi.org/10.17882/79489) con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cambios: entran solo las ocho ondas mayores, la media de cada celda de un grado, en pasos de 5 mm; de los ocho puertos, sus ondas en el punto de mar más cercano.
- Las ondas de 92 puertos (`mareas/mareas-puertos.js`): de TICON-4, de Hart-Davis, Dettmering y Seitz (2025), que reúne lo que midieron los mareógrafos de muchos organismos, publicado en [SEANOE](https://doi.org/10.17882/109129) con licencia CC BY 4.0. Cambios: entran solo esos puertos y, de cada uno, las ondas que llegan a 4 mm, sin las lentas ni la que marca el Sol cada 24 horas justas. Quién midió cada una se dice en la ficha del puerto.

Las costas y la posición de la Luna y del Sol son las de «La misma Luna». Las demás cifras sueltas llevan su fuente en su ficha o en su nota y en `mareas/mareas-NOTAS.md`. Ninguno de esos autores ni organismos avala este uso, y nada de esto sirve para navegar. Las cifras son datos; la selección, las cuentas, el mapa y los dibujos son de este laboratorio.

«Mientras tanto» no lleva ninguna base de datos ajena. Sus fechas están tecleadas de las páginas de museos, enciclopedias, universidades y archivos que enlaza cada ficha (en `mientras/mientras-data.js` y, para comprobarlas, otra vez en `mientras/mientras-lecturas.js`). Ninguna de esas instituciones avala este uso. Las fechas son datos; la selección, los trece lugares, los textos, las cuentas y el dibujo son de este laboratorio.
