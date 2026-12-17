/* Iconos de «Todos somos primos»: lo que dibuja a un ser vivo mientras no tiene imagen. Uno por tipo de ser vivo, no por
   especie: son un marcador de sitio, propios y hechos con formas simples.
   Cada icono se dibuja en un cuadro de 24 × 24: f, lo que va relleno (con la regla par-impar, para poder abrir huecos);
   s, lo que va solo trazado, con el grosor w (1.8 si no dice otro) y los extremos redondos. Sirven igual para el lienzo
   (Path2D) y para un <svg> de la interfaz. */
const ICONOS = (() => {
  const r2 = x => Math.round(x * 100) / 100;
  /* círculo y elipse como trazado */
  const e = (x, y, rx, ry) => `M${r2(x - rx)} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
  const c = (x, y, r) => e(x, y, r, r);
  /* estrella de n puntas */
  const estrella = (x, y, R, r, n) => 'M' + Array.from({ length: 2 * n }, (_, i) => { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r : R; return r2(x + q * Math.cos(a)) + ' ' + r2(y + q * Math.sin(a)); }).join('L') + 'z';
  return {
    /* huella: los mamíferos de tierra */
    pata: { f: e(12, 15.6, 5, 4.1) + c(5.4, 10.4, 1.9) + c(9.5, 6.4, 2) + c(14.5, 6.4, 2) + c(18.6, 10.4, 1.9) },
    /* cola de ballena: los mamíferos del agua */
    aleta: { f: 'M10.6 21.5C11 17.5 11.2 14.5 11 12 8.5 11.5 5 10 2.5 6.5 6 6.7 9.5 7.3 12 9.3c2.5-2 6-2.6 9.5-2.8C19 10 15.5 11.5 13 12c-.2 2.5 0 5.5.4 9.5z' },
    /* huevo: reptiles y aves */
    huevo: { f: 'M12 3c3.6 0 6.6 5.6 6.6 10.3 0 4.2-3 7.2-6.6 7.2s-6.6-3-6.6-7.2C5.4 8.6 8.4 3 12 3z' },
    /* pez: peces, anfibios y el anfioxo */
    pez: { f: 'M2.5 12C5 8 8.6 6.4 11.8 6.4c3 0 5.6 1.5 7.1 4L22 7.4v9.2l-3.1-3c-1.5 2.5-4.1 4-7.1 4-3.2 0-6.8-1.6-9.3-5.6z' + c(7.6, 10.9, .95) },
    /* bicho de seis patas, visto desde arriba: artrópodos y tardígrados */
    bicho: { f: c(12, 6.3, 2.3) + e(12, 11.4, 3, 2.7) + e(12, 17.2, 3.7, 3.8), s: 'M9.3 10.4 5 7.8M9 12l-4.6.6M9.5 13.6 5.4 17M14.7 10.4 19 7.8M15 12l4.6.6M14.5 13.6 18.6 17M11 4.4 9.6 2.4M13 4.4l1.4-2', w: 1.5 },
    estrella: { f: estrella(12, 12.6, 10, 4.3, 5) },
    /* campana con tentáculos: medusa y pulpo */
    medusa: { f: 'M4.4 12.2C4.4 7.2 7.8 3.4 12 3.4s7.6 3.8 7.6 8.8z', s: 'M7.4 13.5c-.6 2.8 1 4.3 0 7.2M12 13.5c-.7 2.9.7 4.6 0 7.6M16.6 13.5c.6 2.8-1 4.3 0 7.2', w: 1.9 },
    /* concha en espiral: caracol */
    espiral: { s: 'M12.4 12.6c0-1-1.4-1.3-1.9-.2-.7 1.8 1.4 3.3 3.3 2.4 2.7-1.3 2.6-5.2-.2-6.5-3.7-1.7-7.4 1.3-7.2 5.2.2 4 4 6.3 7.7 5.5 3.5-.8 5.6-3.9 5.6-7', w: 2.3 },
    /* gusano: lombriz y nematodo */
    gusano: { s: 'M3.2 15.6c1.9-3.8 4.5-3.8 6.3 0s4.5 3.8 6.3 0c1.2-2.4 2.9-3.2 5-2.3', w: 3.1 },
    /* rama con ramillas: coral */
    coral: { s: 'M12 21.4v-7.6M12 13.8 8.3 9.5M8.3 9.5l-.9-4.6M8.3 9.5 4.4 8.3M12 13.8l3.5-4.9M15.5 8.9l.5-4.4M15.5 8.9l3.9-1.3M12 17.2l3.6-1.9M12 16.4 8.6 14.9', w: 2 },
    /* vaso con poros: esponja y ascidia */
    poros: { f: 'M6.8 4.4c1.6 1.2 8.8 1.2 10.4 0 1.6 4.6 1 11.6-1.6 16.2H8.4C5.8 16 5.2 9 6.8 4.4z' + c(10, 9.4, 1.05) + c(14, 11.4, 1.05) + c(10.4, 14.4, 1.05) + c(13.4, 17, .95) },
    /* seta: hongos con sombrero */
    seta: { f: 'M3.4 11.6C3.4 6.6 7.4 3.4 12 3.4s8.6 3.2 8.6 8.2zM9.7 13.2h4.6c-.3 2.6-.1 5.1.9 7.4H8.8c1-2.3 1.2-4.8.9-7.4z' },
    /* célula suelta, con su núcleo: levadura y ameba */
    gota: { f: 'M8 5c3-2 7-.6 9 2 2.5 1.5 4 5 2 8-.5 3.5-4 5.5-7 4-3 2-7 0-7-3.5C2.5 13 3.5 8.5 6 8c.2-1.4 1-2.4 2-3z' + c(11.6, 12.2, 2.1) },
    /* hoja: plantas */
    hoja: { f: 'M12 2.6c5.6 3.4 7.6 9 5 14-1.2 2.3-3 3.8-5 4.6-2-.800-3.8-2.3-5-4.6-2.6-5-.600-10.6 5-14z', s: 'M12 21.2v2', w: 1.8 },
    /* frondes: algas */
    alga: { s: 'M7 21.5c-2-4 2-7 0-11-1-2 0-4 1-5.5M12 21.5c2-4-2-8 0-12 1-2 0-4 0-6M17 21.5c2-3.5-2-6 0-9.5 1-2 0-3.5-.5-5', w: 2.3 },
    /* bastón con flagelo: bacterias y arqueas */
    bacilo: { f: 'M6 8h8a4 4 0 0 1 0 8H6a4 4 0 0 1 0-8z', s: 'M18.4 12c.9-1.8 1.8 1.8 2.8 0', w: 1.4 },
  };
})();
