"""Herramienta de desarrollo: los contornos de verdad a los que se ajustan dos ilustraciones de «Órdenes de magnitud».

    python3 escalas-contornos-gen.py ne_10m_admin_0_countries.geojson new-york-city-boroughs.geojson > escalas-imagenes-contornos.json

El generador de imágenes da el relieve de la península ibérica y de Manhattan, pero no su silueta: la costa le sale
aproximada. escalas-imagenes-gen.py lleva cada una al contorno de verdad, y el contorno sale de aquí:

  iberia     los polígonos peninsulares de España, Portugal, Andorra y Gibraltar de Natural Earth a 1:10 000 000
             (dominio público; github.com/nvkelso/natural-earth-vector, carpeta geojson). Juntos son la península, con
             la frontera de Francia por el Pirineo.
  manhattan  el mayor polígono del distrito de Manhattan en los límites de distritos del Departamento de Urbanismo de
             la ciudad de Nueva York, tomados de la copia que publica el proyecto click_that_hood
             (github.com/codeforgermany/click_that_hood, public/data/new-york-city-boroughs.geojson).

Cada contorno se proyecta con una acimutal equidistante centrada en él, en kilómetros y con el norte arriba, y se
simplifica (Douglas-Peucker) con una tolerancia muy por debajo de lo que ocupa un píxel de la imagen incrustada.
Solo usa la biblioteca estándar."""
import json, math, sys

R = 6371.0
QUE = {'iberia': dict(centro=(40.0, -3.5), tol=.3), 'manhattan': dict(centro=(40.78, -73.97), tol=.008)}   # (latitud, longitud) y tolerancia en km

def proyecta(lon, lat, centro):
    f0, l0, f, l = math.radians(centro[0]), math.radians(centro[1]), math.radians(lat), math.radians(lon)
    c = math.acos(max(-1.0, min(1.0, math.sin(f0) * math.sin(f) + math.cos(f0) * math.cos(f) * math.cos(l - l0))))
    k = c / math.sin(c) if c > 1e-12 else 1.0
    return (R * k * math.cos(f) * math.sin(l - l0), R * k * (math.cos(f0) * math.sin(f) - math.sin(f0) * math.cos(f) * math.cos(l - l0)))

def simplifica(pts, tol):                                # Douglas-Peucker, sin recursión
    queda = [False] * len(pts); queda[0] = queda[-1] = True; pila = [(0, len(pts) - 1)]
    while pila:
        a, b = pila.pop(); (x1, y1), (x2, y2) = pts[a], pts[b]; L = math.hypot(x2 - x1, y2 - y1) or 1e-12; m, im = 0, 0
        for i in range(a + 1, b):
            d = abs((x2 - x1) * (y1 - pts[i][1]) - (x1 - pts[i][0]) * (y2 - y1)) / L
            if d > m: m, im = d, i
        if m > tol: queda[im] = True; pila += [(a, im), (im, b)]
    return [p for p, q in zip(pts, queda) if q]

def anillo(pts, tol):                                    # un anillo cerrado se simplifica en dos mitades, partido por su punto más lejano
    if pts[0] == pts[-1]: pts = pts[:-1]
    j = max(range(len(pts)), key=lambda i: (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2)
    return simplifica(pts[:j + 1], tol)[:-1] + simplifica(pts[j:] + pts[:1], tol)[:-1]

def mayor(geom): return max(geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']], key=lambda p: len(p[0]))[0]

paises = {f['properties']['ADMIN']: f['geometry'] for f in json.load(open(sys.argv[1], encoding='utf8'))['features']}
barrios = {f['properties']['name']: f['geometry'] for f in json.load(open(sys.argv[2], encoding='utf8'))['features']}
crudo = {'iberia': [mayor(paises[n]) for n in ('Spain', 'Portugal', 'Andorra', 'Gibraltar')], 'manhattan': [mayor(barrios['Manhattan'])]}
sale = {}
for ident, anillos in crudo.items():
    q = QUE[ident]; rs = [anillo([proyecta(x, y, q['centro']) for x, y in a], q['tol']) for a in anillos]
    dec = 2 if ident == 'iberia' else 4
    sale[ident] = {'centro': list(q['centro']), 'anillos': [[[round(x, dec), round(y, dec)] for x, y in r] for r in rs]}
    xs = [x for r in rs for x, _ in r]; ys = [y for r in rs for _, y in r]
    print('%s: %s puntos (de %s) · %.1f km de oeste a este y %.1f de norte a sur' % (ident, [len(r) for r in rs], [len(a) for a in anillos], max(xs) - min(xs), max(ys) - min(ys)), file=sys.stderr)
print('{\n' + ',\n'.join('  %s: %s' % (json.dumps(k), json.dumps(v, separators=(',', ':'))) for k, v in sale.items()) + '\n}')
