/* Tablas de «Cuánto tarda en irse el CO₂». No se edita a mano: lo escribe co2-tablas-gen.js. Son datos, no código: el
   resumen de dos series publicadas por otros, que no están en el repositorio (más, en co2-NOTAS.md y en
   LICENSE-CONTENIDOS.md).
     aire, mar, tierra   de 100 GtC soltadas de golpe sobre el aire de 2010 (389 ppm), qué parte (en tanto por ciento)
                         sigue en el aire, ha ido al mar y ha ido a la tierra: la media de los modelos. Con D detrás,
                         dos desviaciones típicas. Son medias de conjuntos de modelos algo distintos: no suman 100
     antes, antesD       lo mismo, solo el aire, si se sueltan sobre el aire de antes de la industria
     modelos             cuántos modelos hay detrás de cada fecha de aire, mar y tierra
                         La fecha número i es 10^(desde + i / porDecada) años. Resumen de los archivos que acompañan a
                         Joos y otros, Atmospheric Chemistry and Physics 13, 2793 (2013), doi:10.5194/acp-13-2793-2013;
                         su página pide que se cite el artículo y no dice otras condiciones
     bomba               el carbono 14 del CO₂ del aire en el hemisferio norte, media de cada año desde `desde`, en tantos
                         por mil por encima (o por debajo) del patrón (Δ¹⁴C). De la tabla S1 de Graven y otros,
                         Geoscientific Model Development 10, 4405 (2017), doi:10.5194/gmd-10-4405-2017, con licencia
                         CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ */
const TABLAS = {
  desde: 0, porDecada: 10,
  aire: [94.5, 93.05, 91.22, 88.92, 86.58, 83.83, 81.09, 78.29, 75.62, 73.01, 69.33, 65.6, 62.47, 59.68, 57.12, 54.43, 51.38, 48.56, 45.88, 43.76, 41.21, 38.83, 36.83, 35.19, 33.59, 32.02, 30, 28.14, 25.91, 24.65, 24.72],
  aireD: [5.57, 5.37, 5.13, 4.82, 5.44, 6.2, 7.03, 7.09, 7.54, 8.58, 9.88, 12.05, 13.21, 14.07, 13.92, 13.31, 13.21, 13.09, 13.14, 11.86, 13.16, 12.83, 11.83, 10.81, 10.67, 11.06, 10.68, 10.03, 9.81, 9.44, 9],
  mar: [4.66, 5.31, 6.13, 7.16, 8.2, 9.41, 10.62, 11.8, 12.99, 14.34, 15.72, 17.08, 18.5, 19.96, 21.47, 23.14, 24.93, 26.73, 28.63, 30.79, 32.99, 36.21, 38.95, 41.72, 44.46, 48.07, 50.6, 52.94, 54.78, 56.71, 58.51],
  marD: [4.81, 4.76, 4.7, 4.62, 4.78, 4.96, 5.12, 5.32, 5.57, 5.81, 5.96, 6.18, 6.44, 6.75, 7.04, 7.36, 7.8, 8.43, 9.55, 10.7, 12.03, 13.6, 14.52, 15.14, 15.47, 14.76, 14.56, 14.01, 14.13, 13.19, 12.4],
  tierra: [2.29, 2.97, 3.83, 4.91, 5.93, 7.13, 8.3, 9.56, 10.61, 11.78, 14.27, 16.26, 17.77, 19.08, 20.13, 21.14, 22.34, 23.35, 24.09, 24.01, 24.36, 22.55, 21.8, 20.71, 19.68, 17.84, 17.43, 17.07, 17.36, 17.19, 15.51],
  tierraD: [2.98, 3.49, 4.14, 4.95, 5.97, 7.06, 7.75, 7.93, 8.22, 8.79, 11.54, 13.8, 14.92, 15.98, 16.47, 16.89, 18.17, 19.77, 21.26, 20.94, 22.64, 21.76, 20.28, 18.12, 16.63, 14.72, 14.1, 13.63, 13.89, 13.51, 14.02],
  antes: [93.21, 90.97, 88.14, 84.58, 81.1, 77.07, 73.28, 69.89, 66.2, 62.01, 58.13, 53.89, 50.16, 46.75, 43.43, 40.68, 38.46, 36.4, 34.17, 32.17, 30.04, 28.13, 26.47, 24.91, 23.13, 21.32, 19.8, 18.76, 17.75, 16.65, 15.49],
  antesD: [6.5, 6.08, 5.55, 4.88, 5.29, 5.88, 6.83, 7.87, 8.35, 8.81, 9.45, 9.04, 9.32, 9.6, 9.56, 8.85, 8.85, 8.84, 8.17, 7.83, 7.53, 7.52, 7.42, 7.34, 7.3, 7.11, 6.5, 5.87, 5.2, 4.87, 5.21],
  modelos: [15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 13, 13, 13, 13, 12, 12, 12, 11, 11, 9],
  bomba: { desde: 1950, v: [-24.8, -24.8, -24.9, -23.9, -21.1, -8.2, 26.5, 73, 140.2, 228, 212.3, 221.7, 358.5, 718.3, 835.7, 756.3, 691.9, 623.6, 564.5, 545.4, 529.1, 499.4, 465.6, 418.6, 400.8, 369.8, 352.5, 333.9, 325.8, 295.8, 264.5, 256.7, 238.3, 224.2, 209.3, 201.1, 191.1, 183.6, 174.7, 163.7, 152.2, 142.4, 136.3, 128.7, 122.1, 115.8, 109.8, 103.1, 99.2, 94.1, 88.3, 82.2, 76.2, 70.6, 65.4, 60.7, 56.6, 52.9, 49.4, 45.8, 41.6, 37.3, 30.4, 24.3, 19.6, 13.8] },
};
