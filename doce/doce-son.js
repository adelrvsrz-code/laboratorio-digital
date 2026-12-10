/* Sonido de «Por qué doce notas»: el grafo de Web Audio, aparte de la aplicación para poder medirlo.
   Hasta VOCES notas sostenidas, todas con los mismos armónicos (una onda periódica), y notas sueltas para oír una
   escala. Los osciladores de las notas sostenidas arrancan a la vez, con fase cero y parados (frecuencia cero), y
   su frecuencia solo cambia a saltos en instantes que se apuntan (MAT.fases): así se sabe en qué punto del ciclo va
   cada nota y el dibujo del batido puede ir a la par de lo que suena. Sirve para cualquier contexto de audio, también
   uno sin altavoz (OfflineAudioContext), que es como se comprueba. No toca el DOM ni lee los datos. */
const SON = (() => {
'use strict';
const VOCES = 4;
const ADELANTO = .03;           /* segundos de margen, como poco, con los que se programa cada cambio */
const SUAVE = .03;              /* constante de tiempo con la que sube y baja el volumen de una nota */

function motor(ctx, volumen) {
  const bus = ctx.createGain(), sal = ctx.createGain();          /* bus: las notas sostenidas; sal: todo */
  bus.connect(sal); sal.connect(ctx.destination);
  const F = MAT.fases(VOCES);
  let voces = [], onda = null, clave = '', t0 = 0;
  /* Los cambios se programan justo en el borde de un bloque de cálculo (128 muestras). Hay navegadores que aplican
     un cambio de frecuencia desde el principio del bloque en el que cae y no en su instante exacto; en el borde, los
     dos criterios coinciden y la cuenta de fases no se desvía. */
  const bloque = (ctx.renderQuantumSize || 128) / ctx.sampleRate;
  const programar = () => Math.ceil((ctx.currentTime + ADELANTO) / bloque - 1e-6) * bloque;

  function ondaDe(amps) {
    const k = Array.from(amps).join(',');
    if (k !== clave) {
      const re = new Float32Array(amps.length + 1), im = new Float32Array(amps.length + 1);
      for (let i = 0; i < amps.length; i++) im[i + 1] = amps[i];          /* cada armónico, un seno que empieza en cero */
      onda = ctx.createPeriodicWave(re, im, { disableNormalization: true }); clave = k;
      for (const v of voces) v.osc.setPeriodicWave(onda);
    }
    return onda;
  }
  /* osciladores nuevos, parados y con fase cero; los anteriores se apagan. Se llama cada vez que se enciende el
     sonido, para que la cuenta de fases no arrastre el redondeo de minutos de funcionamiento */
  function arrancar() {
    const ahora = ctx.currentTime;
    for (const v of voces) { v.g.gain.cancelScheduledValues(ahora); v.g.gain.setTargetAtTime(0, ahora, SUAVE / 2); v.osc.stop(ahora + .3); }
    t0 = programar(); voces = []; F.reiniciar(t0);
    for (let i = 0; i < VOCES; i++) {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      if (onda) osc.setPeriodicWave(onda);
      osc.frequency.value = 0; g.gain.value = 0; osc.connect(g); g.connect(bus); osc.start(t0);
      voces.push({ osc, g, f: 0, on: false });
    }
  }
  /* las notas que suenan sostenidas, en hercios, y la amplitud de sus armónicos */
  function sostener(frecs, amps) {
    if (!voces.length) arrancar();
    const tc = Math.max(programar(), t0), n = Math.min(frecs.length, VOCES), niv = n ? volumen / Math.sqrt(n) : 0;
    ondaDe(amps);
    voces.forEach((v, i) => {
      if (i < n) {
        const f = Math.fround(frecs[i]);                         /* la frecuencia que de verdad usa el oscilador */
        if (f !== v.f) { v.f = f; v.osc.frequency.setValueAtTime(f, tc); F.poner(i, f, tc); }
        v.g.gain.setTargetAtTime(niv, tc, SUAVE); v.on = true;
      } else if (v.on) { v.g.gain.setTargetAtTime(0, tc, SUAVE); v.on = false; }
    });
  }
  function callar() {
    const tc = ctx.currentTime;
    for (const v of voces) if (v.on) { v.g.gain.setTargetAtTime(0, tc, SUAVE); v.on = false; }
  }
  /* una nota suelta, con ataque rápido y caída */
  function nota(f, t, dur, amps) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.setPeriodicWave(ondaDe(amps)); osc.frequency.value = f;
    g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volumen, t + .012); g.gain.setTargetAtTime(0, t + dur * .5, dur * .22);
    osc.connect(g); g.connect(sal); osc.start(t); osc.stop(t + dur * 2 + .2);
  }
  /* varias notas seguidas, una cada `paso` segundos; mientras suenan, las sostenidas callan. Devuelve cuándo
     empieza la primera, en el reloj del contexto */
  function secuencia(frecs, paso, amps) {
    const t = ctx.currentTime + .06, fin = t + frecs.length * paso + .3;
    bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(0, ctx.currentTime, .015); bus.gain.setTargetAtTime(1, fin, .05);
    frecs.forEach((f, i) => nota(f, t + i * paso, Math.max(paso * 1.5, .3), amps));
    return t;
  }
  return { arrancar, sostener, callar, secuencia, fase: (i, t) => F.fase(i, t), inicio: () => t0 };
}

return { VOCES, ADELANTO, motor };
})();
