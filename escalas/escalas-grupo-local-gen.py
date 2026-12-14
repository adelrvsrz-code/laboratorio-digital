"""Herramienta de desarrollo: el mapa del Grupo Local que guarda el catálogo.

    python3 escalas-grupo-local-gen.py dwarf_all.csv > grupo.js

Lee la tabla de galaxias enanas de la Local Volume Database (A. B. Pace, 2025, The Open Journal of Astrophysics 8, 142;
github.com/apace7/local_volume_database, carpeta data, CC0; aquí, la versión 1.1.3), pone cada una en su sitio en tres
dimensiones a partir de su longitud y latitud galácticas y su distancia, y las proyecta sobre un plano a la escala del
icono: el cuadro, de 100 unidades, son los 9,5e22 m del catálogo. Escribe GRUPO en el formato de escalas-data.js, donde
se pega. Solo usa la biblioteca estándar.

El plano: el centro es el punto medio entre la Vía Láctea y Andrómeda; el eje horizontal va de una a otra, así que su
separación sale entera, sin acortar; el vertical es, de los perpendiculares a ese, aquel en el que más se reparten las
demás galaxias, con el norte galáctico hacia arriba. Lo que queda por delante o por detrás del plano se aplasta sobre
él: es una proyección, y dos puntos juntos en el mapa pueden estar lejos en profundidad.

Qué entra: lo que la tabla da por real y por galaxia (confirmed_real y confirmed_galaxy a 1; fuera los candidatos y
los sistemas que podrían ser cúmulos de estrellas) y está a menos de medio cuadro del centro. Andrómeda y el Triángulo
no están en esa tabla (son anfitrionas, no enanas): sus posiciones y distancias son las de las fichas m_031.yaml y
m_033.yaml de la misma base de datos, que toman la distancia de Savino et al. (2022, ApJ 938, 101)."""
import csv, math, sys

M, KPC, R0 = 9.5e22, 3.0857e19, 8.2            # lado del cuadro en metros; un kilopársec; el Sol, a 8,2 kpc del centro galáctico
ANFITRIONAS = {'m31': (10.683916666666665, 41.26566666666666, 24.45), 'm33': (23.462, 30.6603, 24.67)}   # ascensión recta, declinación (J2000, grados) y módulo de distancia

def galacticas(ra, dec):                      # ecuatoriales J2000 a galácticas: polo en 192,85948° y 27,12825°; nodo en 122,93192°
    a, d, ap, dp, lp = map(math.radians, (ra, dec, 192.85948, 27.12825, 122.93192))
    b = math.asin(math.sin(d) * math.sin(dp) + math.cos(d) * math.cos(dp) * math.cos(a - ap))
    l = lp - math.atan2(math.cos(d) * math.sin(a - ap), math.sin(d) * math.cos(dp) - math.cos(d) * math.sin(dp) * math.cos(a - ap))
    return math.degrees(l) % 360, math.degrees(b)

def sitio(l, b, d):                           # kilopársecs, con el origen en el centro galáctico
    l, b = math.radians(l), math.radians(b)
    return (d * math.cos(b) * math.cos(l) - R0, d * math.cos(b) * math.sin(l), d * math.sin(b))

resta = lambda a, b: tuple(x - y for x, y in zip(a, b))
punto = lambda a, b: sum(x * y for x, y in zip(a, b))
norma = lambda a: math.sqrt(punto(a, a))
por = lambda a, k: tuple(x * k for x in a)
cruz = lambda a, b: (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])

filas = list(csv.DictReader(open(sys.argv[1], newline='')))
peor = max(math.hypot((galacticas(float(f['ra']), float(f['dec']))[0] - float(f['ll']) + 180) % 360 - 180,
                      galacticas(float(f['ra']), float(f['dec']))[1] - float(f['bb'])) for f in filas)
assert peor < .01, peor                       # la conversión a galácticas, contra la de la tabla

grandes = {k: sitio(*galacticas(ra, dec), 10 ** (mu / 5 - 2)) for k, (ra, dec, mu) in ANFITRIONAS.items()}
grandes['mw'] = (0.0, 0.0, 0.0)
enanas = {}
for f in filas:
    p = sitio(float(f['ll']), float(f['bb']), float(f['distance']))
    for dato, ref in ((norma(p), f['distance_gc']), (norma(resta(p, grandes['m31'])), f['distance_m31'])):
        assert abs(dato - float(ref)) < max(2.0, .005 * dato), (f['key'], dato, ref)   # las distancias al centro galáctico y a Andrómeda, contra las de la tabla
    if f['confirmed_real'] == '1' and f['confirmed_galaxy'] == '1': enanas[f['key']] = p

centro = por(tuple(a + b for a, b in zip(grandes['mw'], grandes['m31'])), .5)
ex = por(grandes['m31'], 1 / norma(grandes['m31']))
u = cruz(ex, (0, 0, 1)); u = por(u, 1 / norma(u)); v = cruz(ex, u)       # una base cualquiera del plano perpendicular al eje
radio = M / KPC / 2
dentro = {k: resta(p, centro) for k, p in enanas.items() if norma(resta(p, centro)) < radio}
suu = sum(punto(p, u) ** 2 for p in dentro.values()); svv = sum(punto(p, v) ** 2 for p in dentro.values())
suv = sum(punto(p, u) * punto(p, v) for p in dentro.values())
t = .5 * math.atan2(2 * suv, suu - svv)                                   # el eje de mayor reparto, en forma cerrada
ey = tuple(math.cos(t) * a + math.sin(t) * b for a, b in zip(u, v))
if ey[2] < 0: ey = por(ey, -1)

k = 100 * KPC / M
def n(x): s = ('%.1f' % x).rstrip('0').rstrip('.'); return '0' if s in ('-0', '') else s

pts = sorted(((50 + k * punto(p, ex), 50 - k * punto(p, ey)) for p in dentro.values()))
xy = {g: (50 + k * punto(resta(p, centro), ex), 50 - k * punto(resta(p, centro), ey)) for g, p in grandes.items()}
print("const GRUPO = {")
for g in ('mw', 'm31', 'm33'): print("  %s: [%s, %s]," % (g, n(xy[g][0]), n(xy[g][1])))
print("  enanas: '%s',\n};" % ' '.join(n(x) + ',' + n(y) for x, y in pts))

sep = norma(grandes['m31'])
print('%d filas; %d reales y galaxias; %d dentro del cuadro (radio %.0f kpc)' % (len(filas), len(enanas), len(dentro), radio), file=sys.stderr)
print('Vía Láctea a Andrómeda: %.1f kpc, %.2f unidades (en el mapa, %.2f); Triángulo a %.1f kpc de nosotros' % (
    sep, sep * k, xy['m31'][0] - xy['mw'][0], norma(resta(grandes['m33'], (-R0, 0, 0)))), file=sys.stderr)
print('eje horizontal (galácticas): %s; vertical: %s; conversión a galácticas, error máximo %.5f°' % (
    tuple(round(a, 3) for a in ex), tuple(round(a, 3) for a in ey), peor), file=sys.stderr)
prof = sorted(abs(punto(p, cruz(ex, ey))) for p in dentro.values())
print('profundidad aplastada: mediana %.0f kpc, máxima %.0f kpc' % (prof[len(prof) // 2], prof[-1]), file=sys.stderr)
print('las de más lejos del centro: %s' % ', '.join('%s (%.0f)' % (a, norma(p)) for a, p in sorted(dentro.items(), key=lambda kv: -norma(kv[1]))[:6]), file=sys.stderr)
print('fuera por poco: %s' % ', '.join('%s (%.0f)' % (a, norma(resta(p, centro))) for a, p in sorted(enanas.items(), key=lambda kv: norma(resta(kv[1], centro))) if radio <= norma(resta(p, centro)) < radio * 1.25), file=sys.stderr)
