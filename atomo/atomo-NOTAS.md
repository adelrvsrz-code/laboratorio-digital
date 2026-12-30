# Vacío para quién — notas de la exposición

Vigésima primera exposición del laboratorio (prefijo `atomo-`). Sale de una idea del autor, del 29 de diciembre de 2026, a partir de un texto ajeno del que no se copia nada: «¿está vacío un átomo?». La respuesta de la exposición es que depende de quién lo cruce.

- Español: `/vacio-para-quien/` · inglés: `/en/empty-for-whom/`
- Dos salas: **El muro** (`#muro`) y **Los pisos** (`#pisos`).
- Estado: v1, construida el 30 de diciembre de 2026. Sin probar en dispositivos de verdad.

## La idea que organiza todo

«El átomo está vacío» es una cuenta de volúmenes: el protón llena 4 partes de cada 1 000 billones del átomo de hidrógeno. La exposición no abre con el estadio y la canica, que está muy visto, sino con lo que esa cuenta no dice: vacío **para quién**.

- **Sala 1, El muro** (el elemento memorable). Un muro de agua, plomo u oro, del grosor que se quiera, de 0,1 µm a 100 años luz, y seis cosas lanzadas contra él, cien granos de cada una: neutrinos del Sol, neutrones lentos, rayos X, electrones, partículas alfa y la mano de quien mira. La cifra de cada calle es cuántos pasan de cada 100. Para un neutrino, diez centímetros de plomo no están; para la mano, sobra una capa de átomos.
- **Sala 2, Los pisos**. Por qué no atraviesas la mesa: la nube de electrones de un átomo, del hidrógeno al hierro, y un interruptor que quita el principio de exclusión. Sin él todos los electrones bajan al primer piso y el hierro pasa de unos 236 pm a unos 37.

## Archivos

| Archivo | Qué es |
|---|---|
| `atomo-data.js` | Lo que la exposición elige enseñar, cada dato con su fuente: materiales, lo que se lanza, el mando del grosor, la lámina, los ejemplos, la escena de partida, los niveles de certeza, las notas y el recorrido. Sin texto |
| `atomo-fis.js` | Las cuentas (`ATOMO`): caminos medios, lo que pasa y lo que toca, los neutrinos, los alcances, «de cada 100», las casillas del mando, Rutherford, el hidrógeno exacto y cómo se lee la tabla de las nubes. Sin DOM |
| `atomo-scf.js` | El átomo calculado, con exclusión y sin ella. No viaja en la página |
| `atomo-nube-gen.js` | Herramienta: genera `atomo-nube.js` con `atomo-scf.js` (`--mira` dice si está al día) |
| `atomo-nube.js` | Generado: la tabla de las 26 nubes (`NUBE`). No se toca a mano: la comprobación la rehace letra a letra |
| `atomo-partes.js` | Módulo de Node: lo que se lee de otras exposiciones al ensamblar (`VECINAS`) |
| `atomo-textos.es.js`, `atomo-textos.en.js` | Todo lo que se lee, con las mismas claves y las mismas cifras |
| `atomo-app.js` | La lógica: estado, medida, disposición, dibujo de las dos salas, arrastre, lectura, recorrido y enlace. Lo que va entre `/* <cuentas> */` y `/* <enlace> */` lo ejecuta la comprobación sin documento |
| `atomo-styles.css`, `atomo-template.html`, `atomo-build.js` | Estilos, esqueleto y ensamblado (un HTML por idioma) |
| `atomo-check.js` | Comprobaciones sin navegador |
| `atomo-pruebas.js` | La ficha de las pruebas en el navegador, con ocho propias |

## Las cuentas

- **Lo que no tiene carga** (neutrinos, neutrones, rayos X) cruza sin enterarse hasta que toca algo: pasa `exp(−L/λ)`. Lo que toca se calcula con `expm1`, no restando de 1: en diez centímetros de plomo, a un neutrino le toca 1 de cada 610 000 billones.
- **λ**: rayos X, del coeficiente de atenuación; neutrones, de la sección eficaz por átomo o por molécula; neutrinos, de la suma del choque con cada núcleo entero (σ = G_F²·Q_W²·⟨E²⟩/4π) y con cada electrón (lo medido por Borexino).
- **Lo que tiene carga** (electrones, alfas) va frenando hasta su alcance. Cuántos cruzan un grosor menor sale de un reparto: se paran, por igual, entre dos fracciones del alcance (`reparto`). Es un supuesto de la exposición.
- **«De cada 100» son los granos del dibujo.** El grano que ocupa la centésima *j* pasa si *j* + ½ < 100·*p*. Nunca se dice «100» sin serlo («más de 99») ni «0» quedando algo («menos de 1»). «0» se dice por debajo de 1 entre 10³⁰ en lo que no tiene carga, y desde el doble del alcance en lo que la tiene. La mano, siempre 0, con el nivel «modelo» (decisión 18).
- **El mando del grosor** tiene 251 casillas: una serie redonda (1; 1,25; 1,6; 2…) de 10⁻⁷ m a 10¹⁵ m y luego en años luz hasta 100. Dos casillas dan un grosor justo: el diámetro de la Tierra (12 742 km, de «Órdenes de magnitud») y la distancia a Próxima (4,2465 años luz, de la paralaje que usa «Qué verían hoy de nosotros»).
- **Sala 2.** El hidrógeno es la solución de libro. El helio, el átomo de Hartree de dos electrones. Desde el litio, con exclusión: aproximación local de la densidad (intercambio de Dirac, correlación de Vosko, Wilk y Nusair), sin relatividad, sin polarizar el espín y con cada capa promediada en todas las direcciones, que es la cuenta que el NIST publica como referencia. Sin exclusión: todos los electrones en la misma órbita, cada uno notando el núcleo y la nube de los demás.
- **El borde de una nube** es un convenio: donde la densidad baja a 0,001 electrones por radio de Bohr al cubo.

## Decisiones y motivos

Las tomé yo al construir. Ninguna está confirmada por el autor salvo que diga otra cosa: van dichas también en el PR.

1. **Título, «Vacío para quién»** (*Empty for whom*), y no la pregunta del encargo: la pregunta es el título de la nota del sitio.
2. **Dos salas**, como la maqueta. Lo eligió el chat del proyecto según mi recomendación; el autor dio el visto bueno a construir sin tocar la tarjeta. La tercera posible, «La nube» (el hidrógeno medido muchas veces, con el borde movible), queda en ideas pendientes.
3. **Seis calles y sus energías**: neutrinos de la fusión de dos protones (hasta 0,42 MeV), neutrones de 2 200 m/s, rayos X de 60 keV, electrones de 1 MeV, alfas de 5,5 MeV y la mano. Cada una es el caso más corriente de su clase, y para cada una hay una tabla o una medida que leer.
4. **Agua, plomo y oro**: el cuerpo, el blindaje y la lámina de Rutherford.
5. **La cifra es «pasan sin tocar nada»** en lo que no tiene carga y **«cruzan, con menos energía»** en lo que la tiene: son dos cosas distintas y la lectura las nombra distinto.
6. **Los electrones son un modelo grueso** (nivel «modelo»): no he leído una curva de transmisión, y el reparto va de 0 al alcance entero. Su alcance es camino recorrido, no hondura.
7. **Los neutrinos son un cálculo**, sin margen, y tres notas dicen qué parte está medida (el autor pidió el 30-12 publicar «con más notas de forma clara»). **Medido**: el choque con un electrón, con estos mismos neutrinos (Borexino); contando solo eso, el camino en plomo sería de unos 500 años luz, y no de 6,4. Y el choque con un núcleo entero, con neutrinos de más energía: COHERENT (2017, entre 16 y 53 MeV) y CONUS+ (2026, junto a una central nuclear: 1 565 ± 155 choques contados frente a 1 701 ± 198 esperados). Con neutrinos del Sol solo hay indicios, de 2024 y con los del boro 8 (XENONnT y PandaX-4T, a 2,7 y 2,6 σ). **Sin medir**: ese choque a la energía de estos neutrinos, donde un núcleo de plomo se llevaría menos de 2 eV (2E²/M). La cifra es, por tanto, una fórmula comprobada a energías mayores y llevada más abajo. En los textos de la exposición el margen va escrito («con un margen de 155»), porque el signo «±» no entra en ellos.
8. **La lámina de oro** (0,4 µm, 1 de cada 20 000) es la medida de Geiger y Marsden como la cita Rutherford en 1911, y solo se dice en su escena. Con la fórmula y un solo choque sale 1 de cada 31 000: van las dos, cada una con su nombre.
9. **El nivel de certeza va junto a la cifra** en el dibujo, en la lectura, en su versión breve y en el texto accesible. En el dibujo, bajo la cifra si la calle da para dos renglones y, si no, a su lado: nunca se quita.
10. **«Pisos» y no «capas»**: es la palabra de quien no ha estudiado química, y el dibujo los colorea.
11. **Del hidrógeno al hierro**: más allá, la cuenta sin relatividad se aparta cada vez más.
12. **Las veces salen de lo que se lee.** «6,4 veces más ancha» y «260 veces más sitio» se calculan con los dos bordes ya redondeados a picómetros, para que las cifras que se leen juntas cuadren. Se apartan de la cuenta exacta un 2,3 % como mucho en el ancho y un 6,8 % en el sitio, en los 26 átomos.
13. **El hidrógeno y el helio no cambian** al quitar la exclusión: caben en el primer piso. El interruptor lo dice en vez de apagarse.
14. **La dirección**: `#muro&m=oro&g=4e-7&c=alfa` y `#pisos&z=26&sin=1`. El grosor va en metros con cinco cifras como mucho; lo que coincide con la escena de partida no se escribe.
15. **Escenas de partida**: diez centímetros de plomo con los neutrones elegidos (2 de cada 100) y el sodio (2, 8 y 1).
16. **Los rótulos junto a un mando tienen el ancho del más largo**, medido en la página y no en el lienzo, que no sabe de cifras de ancho fijo: con el lienzo, el mando de los electrones cambiaba 1 px en inglés.
17. **En la portada**, la sala 1 con un centímetro de plomo, y la frase sin cifras.
18. **El 0 de la mano lleva su nivel: «modelo»** (revisión de Muse del 30-12: era la única cifra sin él, en el dibujo, en la lectura y en el texto accesible). No sale de una tabla ni de una cuenta: es un supuesto de la página, que la mano y el muro siguen enteros, y la nota «Tu mano, un supuesto» dice cuál es y qué deja fuera (que el muro se rompa o se aparte). No es «medida», porque no hay artículo que leer; ni «exacto», porque nadie ha hecho esa cuenta; ni «convenio», porque no es algo que se acuerde. La lectura de la mano sigue sin cifras: su 0 va en el dibujo y en el texto accesible.
19. **En la frase de sin exclusión, el borde con exclusión lleva también su nivel pegado** («unos 236 pm (cálculo)»): es otra cifra, con otro nivel que el de la frase de al lado, que es de modelo (misma revisión).
20. **La dirección se escribe medio segundo después del último cambio**, como en las otras diecisiete exposiciones que la guardan así: arrastrar un mando no escribe el historial a cada paso. Copiada en ese medio segundo, trae el paso anterior (lo vio la misma revisión, sin darlo por fallo); el enlace de idioma no espera, porque la guarda al pulsarlo. Se queda.

## Qué está contrastado y qué no

| Qué | Con qué | Estado |
|---|---|---|
| Densidades, Z/A y coeficientes de atenuación a 60 keV | Tablas del NIST (Hubbell y Seltzer), leídas el 30-12-2026 | Contrastado; los caminos, además, contra otro programa |
| Alcances de electrones de 1 MeV y de alfas de 5,5 MeV | ESTAR y ASTAR del NIST, leídas el 30-12-2026 (antes iban de memoria) | Contrastado: los seis valores, tecleados en la comprobación |
| Neutrones lentos en plomo y oro | Tabla de Sears (1992), en el NIST | Contrastado |
| Neutrones lentos en agua | Neill, Russell y Brown (1968), leída en EXFOR (14218): 107,6 barns por molécula | Contrastado. Es la única medida directa de la sala |
| Neutrinos: energía, ángulo débil y choque con electrones | Vitagliano y otros (2020), Erler y Ferro-Hernández (2018), Borexino (2019) | Leídos. El choque con el núcleo es la fórmula: **sin medida y sin margen** a esta energía |
| Dónde se ha medido el choque con un núcleo entero | COHERENT (2017, arXiv:1708.01294), CONUS+ (2026, arXiv:2610.37318), XENONnT (arXiv:2408.02877) y PandaX-4T (arXiv:2407.10892), los dos de 2024 | Leídos sus resúmenes el 30-12-2026; las cifras de CONUS+, tecleadas en los datos (`MEDIDO`). Los umbrales de cada detector, sin leer: por eso la nota no los compara con los 2 eV y dice solo que es un golpe más flojo que los contados |
| La lámina de oro | Rutherford, _Phil. Mag._ 21, 669 (1911) | Leído. El artículo de Geiger y Marsden de 1909, no: el año y los «90° de media» son como los cita Rutherford |
| Las 26 nubes con exclusión | Energías de referencia del NIST para He, C, Ne, Na y Fe | Coinciden a menos de 5·10⁻⁷ hartrees |
| El convenio del borde | Rahm, Hoffmann y Ashcroft (2016) | Se toma el convenio, no sus radios |
| La solidez y la exclusión | E. H. Lieb (2004), arXiv:math-ph/0401004, que cuenta la demostración de Dyson y Lenard (1967) | Leído el repaso; los artículos de Dyson y Lenard, no |
| El tamaño del electrón | Bourilkov (2001): menos de 2,8·10⁻¹⁹ m, con un 95 % de confianza | Tecleado de su resumen. Es una cota: no se le ha visto tamaño |

Sin leer, y por eso no entra nada de ellas: una curva de transmisión de electrones, los átomos muónicos y los radios de Rahm.

## Límites conocidos

- La sala 1 es un haz estrecho que entra de frente en un muro liso: no hay rebotes, ni lo que el choque produce después.
- «Sin tocar nada» cuenta cualquier choque. Un rayo X que se desvía ya ha tocado.
- Los electrones, con su reparto, pueden apartarse mucho de una medida de verdad; por eso llevan «modelo» y «menos de 1» hasta el doble del alcance.
- El agua es agua líquida, y la mano, agua: no pasa ni un átomo.
- La sala 2 es campo medio: no da la química fina de cada átomo. Sus bordes llevan «unos».
- El átomo sin exclusión no existe: es un modelo de algo que no se puede probar, y lo dice.
- Probada en Chrome sin cabeza, con dedo y con ratón emulados. En móviles de verdad, Safari, Firefox y con lector de pantalla no se ha visto. El inglés no lo ha leído un nativo.

## Cómo ampliar

- **Otro material**: una entrada en `MATERIALES` con su densidad y su Z/A, y su dato en cada calle (`mu`, `sigma`, `alcance`), todos leídos en su tabla. La comprobación pide teclear los caminos de referencia.
- **Otra calle**: una entrada en `COSAS` con su tipo, su nivel en cada material y sus textos. Si es de una clase nueva, su cuenta va en `ATOMO.camino`.
- **Otro ejemplo u otra parada**: una entrada en `CASOS` o en `RECORRIDO` con casillas del mando, y su texto en los dos idiomas.
- **Más átomos**: `HASTA` en `atomo-nube-gen.js` y regenerar la tabla. Más allá del hierro habría que mirar la relatividad.
- **La tercera sala**, «La nube»: el hidrógeno, exacto, ya está en `atomo-fis.js` (`dentro1s`, `radio1s`, `borde1s`).

## Pruebas hechas

- **`node atomo/atomo-check.js`**, sin problemas. La física, contra valores de otro programa tecleados y contra las tablas del NIST; la tabla de las nubes, rehecha entera; los umbrales de «de cada 100», en el paso de antes y en el de después; los enlaces; y, con las funciones de la propia página, las 3 817 escenas de los mandos en cada idioma (251 grosores por 3 materiales por 5 calles elegidas, y 26 átomos con exclusión y sin ella), cada cifra recalculada por otro camino.
- **Las otras comprobaciones**, sin problemas: la de las notas (21 notas en los dos idiomas), la de la portada (21 exposiciones y 22 imágenes) y la del sitio ensamblado (88 páginas).
- **Pruebas en el navegador** (`node base/base-pruebas.js atomo`), en los dos idiomas: 35 347 comprobaciones, sin problemas (con las de caber a 320 × 568, que la base estrenó ese mismo día). Las de la casa y ocho propias: cada umbral en el paso de antes y en el de después, con las flechas del mando; la certeza junto a la cifra del dibujo, en seis tamaños; que el dibujo y los mandos no cambian de tamaño; tocar elige la calle y arrastrar cambia el grosor; las teclas con el foco fuera de los mandos; que la pista no tapa el muro; el movimiento reducido; y la lectura tumbada y estrecha.
- **Tras el sí del autor** (decisión 7): la nota de los neutrinos pasa a ser tres. La comprobación recalcula el golpe al núcleo de plomo, exige las cifras de CONUS+ como están en los datos y mira que lo contado y lo esperado coincidan dentro de sus márgenes; estropeado de cinco maneras, las ve todas.
- **Tras la revisión de Muse del 30-12** (decisiones 18 a 20): la comprobación exige el nivel de la mano en los datos, en el titular, en su breve y en el texto del dibujo, y el del borde con exclusión pegado a su cifra; en el navegador (36 280 comprobaciones, sin problemas), que el dibujo escriba tantos niveles como calles, en seis tamaños, con la mano en plomo y en agua. Estropeado de nueve maneras, una cada vez: ocho las veía alguna comprobación a la primera; la otra, el texto accesible del dibujo sin el nivel de la mano, pasaba limpia porque los electrones llevan el mismo, y ahora los niveles se cuentan uno por uno.
- **Lo que encontraron.** En los móviles pequeños el dibujo no ponía el nivel junto a la cifra (decisión 9), y un mando cambiaba 1 px de ancho en inglés (decisión 16). Y el título del repaso de Lieb, que iba de memoria y estaba mal.
- **Las pruebas, probadas.** Con los datos, las cuentas, la tabla, la lógica, los estilos, la plantilla, los textos, la nota y la portada estropeados de 56 maneras, una cada vez: 53 las veía alguna comprobación a la primera. Dos pedían una que faltaba y ya está: dos niveles de certeza con el mismo nombre, y el nivel de una calle cambiado en los datos (lo veía el navegador y no la comprobación). La otra no estaba estropeada: la página guarda el movimiento reducido por dos sitios y con uno le basta; rotos los dos, la prueba avisa.
- **A ojo**, en capturas: las dos salas en un ordenador, en un móvil de pie (390 × 664, 375 × 548 y 320 × 568) y tumbado (640 × 331), en los dos idiomas.
- **Sin hacer**: móviles de verdad, Safari, Firefox y un lector de pantalla.
- Los guiones que no están en la ficha (el de estropear y las tablas leídas) están fuera del repositorio, en la carpeta compartida del proyecto (`atomo-construccion/`); el programa independiente de las cuentas, en `atomo-plan/pruebas/`.

## Ideas pendientes

- La tercera sala, «La nube».
- Leer una curva de transmisión de electrones y cambiar el reparto por ella.
- Un margen para la cuenta de los neutrinos, si alguna fuente lo da.
