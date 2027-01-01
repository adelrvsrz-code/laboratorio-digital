# «Cuánto hay que apretar» (`gravedad-`): notas

Vigesimotercera exposición. Una bola que no gira, con vacío fuera, y dos mandos: su masa y su ancho. Sala 1, `aprieta`
(«Aprieta»): una linterna en el suelo cuyos rayos se curvan y, por debajo de 1,5 veces el horizonte, vuelven, y nueve
lecturas. Sala 2, `existe` («Lo que existe»): un plano de masa y tamaño con once objetos de verdad y una lupa de las
estrellas de neutrones. Rutas: `/cuanto-hay-que-apretar/` y `/en/how-hard-to-squeeze/`.

Idea del autor del 1 de enero de 2027 («¿Selectores de masa y volumen para ver efectos de la gravedad? Se podría llegar
hasta una singularidad»). Plan breve y maqueta, ese día; el autor eligió «Construir las dos salas».

## Estado de la construcción

**EN CONSTRUCCIÓN** (se va subiendo a la rama `claude/project-thread-cl5o1r`; este apartado se quita al acabar).

Hecho:

- `gravedad-fis.js`: las cuentas (exterior de Schwarzschild). Cotejadas con `cuentas.py` (mpmath) del plan.
- `gravedad-partes.js`: lo que se lee de «Órdenes de magnitud» (catálogo, nombres, iconos, tamaños), de «El reloj que
  adelanta» (GM de la Tierra, LG) y de «Dos mareas al día» (GM de la Luna, su distancia, la unidad astronómica).
- `gravedad-data.js`: constantes, los once objetos con su fuente y su margen, mandos, paradas, límites, lecturas, notas
  y recorrido.

Falta, por este orden: textos (es, en); plantilla, estilos, app y build (copiando el patrón de `sofa-*`); registrar
`gravedad` en `EXPOS` de `notas/notas-data.js`; `gravedad-check.js`; `gravedad-pruebas.js` y las pruebas en el
navegador; estropicios; capturas; portada, nota del sitio, imagen para compartir, `pages.yml`, README, estas notas
enteras y las instrucciones (v33); PR.

Material del plan (maqueta que funciona, con sus fuentes, cuentas y pruebas): `/mnt/project-files/gravedad-plan/`.
La maqueta es una página que se desplaza; la exposición va en pantalla fija, como las demás.

### Decidido al construir (falta pasarlo a «Decisiones» con sus motivos)

1. **Estado.** `m`: la masa, el id de un objeto o el logaritmo de la masa en soles (de −7,5 a 10, de 0,05 en 0,05).
   El tamaño: `t`, una casilla con nombre (`real`, `dentro`, `foton` = 1,5 y `limite` = 9/8) o, si no, `a`, el ancho en
   metros con cuatro cifras. `o`: el objeto elegido en la sala 2. Cambiar la masa conserva el ancho (una casilla con
   nombre pasa a ser un ancho; «Dentro» se queda). En un agujero negro, `real` es `dentro`.
2. **Enlaces.** `#aprieta&m=tierra&t=1.5`, `#aprieta&m=tierra&a=0.0355`, `#existe&o=j0740`. La bola vale en las dos
   salas (la sala 2 la marca en el plano), así que `#existe` la lleva cuando no es la de partida.
3. **Lecturas.** Nueve con suelo (luz, peso, irse, reloj, roza, marea, densidad, horizonte, lejos) y seis sin él (luz,
   centro, marea, densidad, horizonte, lejos). «De lejos» se da como fracción de tu peso en la Tierra, no en m/s². En el
   lienzo van las que caben, cada una con su nivel; la lista entera, en la ventana «Lecturas» y en el texto accesible.
4. **Niveles.** `calc` lo calculado, `med` lo medido (la desviación junto al Sol, el enrojecimiento de Sirio B), `conv`
   la densidad media, `ref` los tamaños de referencia, `mod` el supuesto de la bola sin giro.
5. **Márgenes heredados.** En el tamaño de verdad de un objeto medido, las lecturas van con dos extremos («entre A y
   B», con la unidad una vez): los del radio en Sirio B y en los tres púlsares (con la masa central; en J0030, cuya
   masa sale del mismo ajuste, se dice), y los de la masa en los tres agujeros negros.
6. **Dos desajustes, resueltos por defecto y dichos al autor.** El reloj de la Tierra da aquí 60,1 µs al día (redonda y
   sin giro) y una nota dice que la de verdad da 60,2 (`reloj-`). Sagitario A* va con GRAVITY 2022 (4,297 millones de
   soles) y se dice que «Órdenes de magnitud» usa 4,0 millones.
7. **Tres iconos en la cabecera** (recorrido, notas, ayuda). La ayuda enlaza con «Órdenes de magnitud», «El reloj que
   adelanta» y «Dos mareas al día» (`vecinas`).
8. **Al apretar más de lo que aguanta la materia** no se dice «ningún material»: 9/8 vale para fluidos (Buchdahl); 7/6
   si la presión no pasa de la densidad de energía (Heinzle 2007); 49/48 con la condición de energía dominante
   (Andréasson 2008); unas 1,5 veces por causalidad (Lattimer y Prakash 2004).
