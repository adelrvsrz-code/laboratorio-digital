"""Herramienta de desarrollo: el mapa de la Gran Barrera de Coral que guarda el catálogo.

    python3 escalas-barrera-gen.py ne_10m_land.geojson ne_10m_reefs.geojson > barrera.js

Lee la tierra y los arrecifes de Natural Earth a 1:10 000 000 (dominio público; github.com/nvkelso/natural-earth-vector,
carpeta geojson), los proyecta con una acimutal equidistante centrada en el arrecife, a la escala del icono (el cuadro,
de 100 unidades, son los 2 300 km del catálogo), recorta la tierra por el cuadro, simplifica y escribe BARRERA en el
formato de escalas-data.js, donde se pega. De los arrecifes solo se quedan los de la Gran Barrera: los que caen dentro
de ZONA, un polígono trazado a mano que deja fuera los de Papúa Nueva Guinea y los del mar del Coral (Osprey, Holmes,
Flinders, Marion…), que son otra cosa. Solo usa la biblioteca estándar."""
import json, math, sys

LAT0, LON0, KM, R = -16.6, 147.3, 2300.0, 6371.0
ZONA = [(142.0, -9.1), (144.6, -9.1), (144.6, -12.5), (146.0, -14.6), (147.3, -17.5), (150.3, -19.0), (153.3, -20.6),
        (153.3, -24.6), (150.5, -24.6), (145.0, -19.5), (142.0, -11.0)]          # (longitud, latitud)

def proj(lon, lat):
    f0, l0, f, l = map(math.radians, (LAT0, LON0, lat, lon))
    c = math.acos(max(-1.0, min(1.0, math.sin(f0) * math.sin(f) + math.cos(f0) * math.cos(f) * math.cos(l - l0))))
    k = c / math.sin(c) if c > 1e-12 else 1.0
    return (50 + 100 / KM * R * k * math.cos(f) * math.sin(l - l0),
            50 - 100 / KM * R * k * (math.cos(f0) * math.sin(f) - math.sin(f0) * math.cos(f) * math.cos(l - l0)))

def dentro(p, pol):
    x, y = p; d = False
    for (x1, y1), (x2, y2) in zip(pol, pol[1:] + pol[:1]):
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1): d = not d
    return d

def recorta(pol, lo=0.0, hi=100.0):                      # Sutherland-Hodgman contra el cuadro
    for eje, lim, signo in ((0, lo, 1), (0, hi, -1), (1, lo, 1), (1, hi, -1)):
        sal = []
        for a, b in zip(pol, pol[1:] + pol[:1]):
            da, db = signo * (a[eje] - lim), signo * (b[eje] - lim)
            if da >= 0: sal.append(a)
            if (da >= 0) != (db >= 0):
                t = da / (da - db); sal.append((a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])))
        pol = sal
        if len(pol) < 3: return []
    return pol

def simplifica(pts, tol):                                # Douglas-Peucker
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]; L = math.hypot(x2 - x1, y2 - y1) or 1e-12; m, im = 0, 0
    for i in range(1, len(pts) - 1):
        d = abs((x2 - x1) * (y1 - pts[i][1]) - (x1 - pts[i][0]) * (y2 - y1)) / L
        if d > m: m, im = d, i
    return simplifica(pts[:im + 1], tol)[:-1] + simplifica(pts[im:], tol) if m > tol else [pts[0], pts[-1]]

def n(v): s = ('%.1f' % v).rstrip('0').rstrip('.'); return '0' if s in ('-0', '') else s
def camino(pts, cerrar): return 'M' + 'L'.join(n(x) + ' ' + n(y) for x, y in pts) + ('Z' if cerrar else '')

sys.setrecursionlimit(100000)
tierra = []
for f in json.load(open(sys.argv[1]))['features']:
    g = f['geometry']
    for pol in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
        anillo = [(x, y) for x, y in pol[0] if 125 < x < 170 and -42 < y < 2]      # lo que queda cerca; el resto lo cierra una cuerda por tierra adentro
        if len(anillo) < 3: continue
        rec = recorta([proj(x, y) for x, y in anillo])
        if len(rec) < 3: continue
        area = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(rec, rec[1:] + rec[:1]))) / 2
        if area < .06: continue                                                     # islotes de menos de unos 6 km de lado
        lejos = max(range(len(rec)), key=lambda i: math.hypot(rec[i][0] - rec[0][0], rec[i][1] - rec[0][1]))   # un anillo se simplifica en dos mitades
        s = simplifica(rec[:lejos + 1], .2)[:-1] + simplifica(rec[lejos:] + rec[:1], .2)[:-1]
        if len(s) >= 3: tierra.append((area, s))
tierra.sort(reverse=True)
arrecifes = []; fuera = 0
for f in json.load(open(sys.argv[2]))['features']:
    g = f['geometry']
    for linea in (g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]):
        if not any(140 < x < 156 and -27 < y < -7 for x, y in linea): continue
        if not all(dentro((x, y), ZONA) for x, y in linea): fuera += 1; continue
        arrecifes.append(simplifica([proj(x, y) for x, y in linea], .05))
arrecifes.sort(key=lambda l: l[0][1])
t = ''.join(camino(s, True) for a, s in tierra); a = ''.join(camino(l, False) for l in arrecifes)
todos = [p for l in arrecifes for p in l]; ys = [p[1] for p in todos]; xs = [p[0] for p in todos]
norte, sur = min(todos, key=lambda p: p[1]), max(todos, key=lambda p: p[1])
print("const BARRERA = {\n  tierra: '%s',\n  arrecifes: '%s',\n};" % (t, a))
print('tierra: %d polígonos, %d puntos, %.1f KB · arrecifes: %d líneas (fuera de la zona, %d), %d puntos, %.1f KB' % (len(tierra), sum(len(s) for _, s in tierra), len(t) / 1024, len(arrecifes), fuera, len(todos), len(a) / 1024), file=sys.stderr)
print('los arrecifes van de x = %.1f a %.1f y de y = %.1f a %.1f; de punta a punta en línea recta, %.0f km' % (min(xs), max(xs), min(ys), max(ys), math.hypot(norte[0] - sur[0], norte[1] - sur[1]) * KM / 100), file=sys.stderr)
