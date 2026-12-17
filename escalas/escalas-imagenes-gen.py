# Herramienta de desarrollo de «Órdenes de magnitud»: convierte las ilustraciones originales en las imágenes que la
# exposición incrusta. Quita el fondo liso, recorta al objeto, pone el cuadro (lo que mide el catálogo) en 512 px,
# codifica en AVIF y escribe la geometría de cada imagen.
#
#   python3 escalas-imagenes-gen.py <carpeta de originales> [id …] [--png <carpeta>]
#
#   Lee      escalas-imagenes-tabla.json   lo que hay que saber de cada imagen (ver más abajo)
#            <carpeta>/<id>.png            los originales, tal como salieron del generador; no están en el repositorio
#   Escribe  escalas-imagenes/<id>.avif    la imagen reducida, que es la que ensambla escalas-build.js
#            escalas-imagenes.js           el rectángulo que ocupa cada una en unidades del icono; lo carga la exposición
#   Sin ids las hace todas; con ids, solo esas, y conserva las demás filas de escalas-imagenes.js.
#   --png <carpeta> guarda además el recorte a tamaño original y la imagen reducida sin pérdida, para mirarlos.
#
# Necesita Python 3 con numpy y Pillow 11.3 o posterior (el primero que escribe AVIF tal como se instala, sin
# compilarlo con libavif). El resto del laboratorio no necesita nada de esto: las imágenes reducidas están en el
# repositorio y el ensamblado solo las lee.
#
# El recorte tiene otro usuario: ../primos/primos-imagenes-gen.py carga este archivo y llama a recortar(a, fila) con
# estilo 'S'. Si cambia lo que recibe o lo que devuelve, hay que mirar también allí.
#
# La tabla. Una fila por imagen, con su id del catálogo:
#   lote        de qué tanda es el original que vale (historia en escalas-IMAGENES.md)
#   original    [ancho, alto] del original en píxeles; si no coincide, la herramienta se para: no es el mismo archivo
#   estilo      'S' objeto opaco sobre fondo liso, 'E' estrella (se recorta igual que S), 'D' objeto difuso
#   huecos      true si la imagen tiene huecos de verdad por los que se ve el fondo (una celosía, el espacio entre los
#               anillos y el globo): entonces también es fondo lo encerrado que tiene exactamente el color del marco
#   cuadro      qué parte de la imagen es lo que mide el catálogo. 'ancho', 'alto' o 'media': el recorte entero, con el
#               lado igual a su ancho, a su alto o a la media de los dos (un disco). O tres números, [cx, cy, lado], en
#               píxeles del original, cuando el cuadro se ha medido sobre la imagen: el globo de Saturno sin los
#               anillos, el cuerpo de un ácaro sin los pelos, la envoltura de un virus sin las espículas, o hasta
#               dónde llega una nebulosa (donde su brillo cae al 5 % del máximo)
#   sy          factor por el que la imagen se encoge en vertical para que tenga la proporción medida (el ADN)
#   disco_negro true en un agujero negro: el cuadro es su disco negro. La imagen es de estilo D, donde lo negro es
#               transparente, así que la exposición pinta debajo un disco negro del tamaño del cuadro
#   contorno    en vez de cuadro, en un mapa cuya silueta se lleva a la de verdad (escalas-imagenes-contornos.json, que
#               escribe escalas-contornos-gen.py): {modo, ajuste, km}. ajuste es [cx, cy, píxeles por km, giro en
#               grados]: dónde cae en el original el centro de la proyección del contorno, a qué escala y cuánto está
#               girado el dibujo respecto al norte; se midió buscando la mayor coincidencia de las dos siluetas. km es
#               lo que mide el catálogo: con la escala, da el lado del cuadro. modo 'rigido' solo coloca y gira la
#               imagen; 'radial' además estira cada dirección desde el centro lo que haga falta para que la costa
#               dibujada caiga sobre la real
#
# El recorte (estilos S y E). Es fondo lo que tiene el color del marco Y está unido al exterior. Lo oscuro encerrado
# dentro del objeto (los pentágonos negros de un balón, el marco de un teléfono) se queda opaco, salvo que la imagen
# tenga huecos. Bolsas del borde: el generador pinta entre los pelos de una pelota de tenis manchas del color del fondo
# o más negras que él; son fondo las regiones pequeñas, pegadas al exterior, que no son más claras que el fondo en
# ningún canal. Solo una banda fina junto al fondo lleva transparencia parcial, y se mide con lo que el píxel tiene de
# MÁS claro que el fondo: lo que es más negro que el fondo no es luz del objeto.
# Estilo D: la transparencia sale del brillo; lo negro es transparente. Estas imágenes se guardan sin canal alfa, sobre
# negro, y la exposición rehace la transparencia al cargarlas con la misma cuenta (pesan entre cuatro y cinco veces
# menos). La caja no cuenta las motas sueltas del fondo.
# Contorno: la transparencia es el contorno de verdad, sin más. Lo que el dibujo tenía fuera de él se pierde y lo que
# le faltaba junto a la costa se rellena con la propia imagen, reflejada en su orilla: textura suya, no un color corrido.
# Los umbrales en píxeles valen para originales de unos 1254 px de lado, que es lo que devuelve ChatGPT.
import sys, os, json
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, features

AQUI = os.path.dirname(os.path.abspath(__file__))
TABLA = os.path.join(AQUI, 'escalas-imagenes-tabla.json')
CONTORNOS = os.path.join(AQUI, 'escalas-imagenes-contornos.json')
SALIDA = os.path.join(AQUI, 'escalas-imagenes')
DATOS = os.path.join(AQUI, 'escalas-imagenes.js')
LADO = 512                      # píxeles del cuadro en la imagen reducida
CALIDAD, VELOCIDAD = 50, 4      # del codificador AVIF
GANANCIA = 1.15                 # estilo D: opacidad = canal más brillante × 1,15; la misma cuenta está en escalas-app.js

T0, TN, T1, FUERTE, BANDA = 14.0, 20.0, 44.0, 60.0, 3
BOLSA_AREA, BOLSA_DIST, BOLSA_PASADAS = 400, 4, 3   # una bolsa es del borde si mide menos que esto y está a esta distancia del exterior

CABECERA = '''/* Generado por escalas-imagenes-gen.py a partir de escalas-imagenes-tabla.json: no se edita a mano.
   Una fila por imagen de escalas-imagenes/, con el id de su objeto en el catálogo:
     r       el rectángulo que ocupa, [x, y, ancho, alto], en unidades del icono: de 0 a 100 es lo que mide el catálogo
     px      [ancho, alto] del archivo, en píxeles
     brillo  true si el archivo no lleva canal alfa (objetos difusos, guardados sobre negro): la transparencia se
             rehace del brillo al cargarlo
     negro   true si debajo va un disco negro del tamaño del cuadro (los agujeros negros) */
const IMAGENES = '''


def vecinos(radio):
    return [(dy, dx) for dy in range(-radio, radio + 1) for dx in range(-radio, radio + 1) if (dy, dx) != (0, 0)]


def cerca_de(mascara, radio):
    r = mascara.copy()
    for dy, dx in vecinos(radio):
        r |= np.roll(np.roll(mascara, dy, axis=0), dx, axis=1)
    return r


def fondo_del_marco(a, m=12):
    marco = np.concatenate([a[:m].reshape(-1, 3), a[-m:].reshape(-1, 3), a[:, :m].reshape(-1, 3), a[:, -m:].reshape(-1, 3)])
    return np.median(marco, axis=0)


def unido_al_exterior(cand):
    im = Image.fromarray(np.where(cand, 0, 255).astype(np.uint8), 'L').copy()
    ImageDraw.floodfill(im, (0, 0), 128)
    return np.asarray(im) == 128


def componentes(m):
    """Etiqueta las regiones de una máscara por tramos de fila, con unión-búsqueda (conectividad 8)."""
    h, w = m.shape
    padre = [0]

    def raiz(i):
        while padre[i] != i:
            padre[i] = padre[padre[i]]; i = padre[i]
        return i
    tramos, previos = [], []
    for y in range(h):
        fila = m[y]
        if not fila.any():
            previos = []; continue
        salto = np.diff(np.concatenate([[0], fila.astype(np.int8), [0]]))
        actuales = []
        for x0, x1 in zip(np.where(salto == 1)[0].tolist(), np.where(salto == -1)[0].tolist()):
            et = 0
            for p0, p1, pe in previos:
                if p0 <= x1 and p1 >= x0:
                    r = raiz(pe)
                    if et == 0: et = r
                    elif r != et:
                        padre[max(r, et)] = min(r, et); et = min(r, et)
            if et == 0:
                et = len(padre); padre.append(et)
            actuales.append((x0, x1, et)); tramos.append((y, x0, x1, et))
        previos = actuales
    lab = np.zeros((h, w), np.int32)
    for y, x0, x1, et in tramos:
        lab[y, x0:x1] = raiz(et)
    return lab


def bolsas_del_borde(dmas, nucleo):
    """Regiones no más claras que el fondo que no tocan el exterior, pero son pequeñas y están pegadas a él."""
    total = np.zeros_like(nucleo)
    for _ in range(BOLSA_PASADAS):
        lab = componentes((dmas < TN) & ~nucleo)
        if not lab.any(): break
        areas = np.bincount(lab.ravel())
        junto = np.unique(lab[cerca_de(nucleo, BOLSA_DIST) & (lab > 0)])
        valen = [int(i) for i in junto if areas[i] <= BOLSA_AREA]
        if not valen: break
        nuevas = np.isin(lab, valen)
        total |= nuevas; nucleo = nucleo | nuevas
    return total


def recortar_opaco(a, huecos):
    B = fondo_del_marco(a)
    dif = a - B
    d = np.sqrt((dif ** 2).sum(axis=2))
    dmas = np.sqrt((np.clip(dif, 0, None) ** 2).sum(axis=2))    # solo lo que el píxel tiene de más claro que el fondo
    nucleo = unido_al_exterior(d < TN)                  # fondo de fuera
    nucleo = nucleo | bolsas_del_borde(dmas, nucleo)    # y lo que se ve entre pelos, junto al borde
    encerrado = (d < T0) & ~nucleo                      # color de fondo, pero dentro del objeto
    if huecos: nucleo = nucleo | encerrado
    banda = cerca_de(nucleo, BANDA) & ~nucleo & (dmas < T1)
    t = np.clip((dmas - T0) / (T1 - T0), 0, 1); suave = t * t * (3 - 2 * t)
    alfa = np.ones_like(d)
    alfa = np.where(nucleo | banda, suave, alfa)
    color = a.copy()
    # junto al fondo, transparencia parcial de verdad: el píxel es mezcla del fondo con el color del objeto de al lado.
    # F es el color más alejado del fondo en un radio de 3 px; la transparencia es la proyección del píxel sobre F.
    # Así un pelo fino o una sombra entre pelos no dejan un cerco oscuro cuando la imagen se ve sobre un halo claro.
    F = a.copy(); dF = d.copy()
    for dy, dx in vecinos(3):
        ds = np.roll(np.roll(d, dy, axis=0), dx, axis=1)
        cs = np.roll(np.roll(a, dy, axis=0), dx, axis=1)
        mejor = ds > dF
        dF = np.where(mejor, ds, dF); F = np.where(mejor[..., None], cs, F)
    FB = F - B
    proy = np.clip((dif * FB).sum(axis=2) / np.maximum(dF * dF, 1e-6), 0, 1)
    orilla = cerca_de(nucleo, BANDA) & ~(nucleo & (d < T0))
    mezcla = orilla & (dF >= FUERTE) & (d < 0.8 * dF)
    alfa = np.where(mezcla, proy, alfa)
    color = np.where(mezcla[..., None], F, color)
    return B, alfa, color


def recortar_difuso(a):
    B = fondo_del_marco(a)
    p = np.clip(a - B, 0, 255)
    alfa = np.clip(p.max(axis=2) / 255.0 * GANANCIA, 0, 1)
    color = np.clip(p / np.maximum(alfa[..., None], 1e-3), 0, 255)
    return B, alfa, color


def encajar(a, forma, anillos):
    """Lleva un mapa dibujado al contorno de verdad. Devuelve el recorte RGBA, el centro y el lado del cuadro en sus
    píxeles, y el color del fondo."""
    cx, cy, s, giro = forma['ajuste']; giro = math.radians(giro); SS, N, SIGMA = 3, 720, 4
    B = fondo_del_marco(a); a8 = a.astype(np.uint8)
    # margen: puesto en su sitio y sin giro, el contorno puede salirse del marco del original
    xs = [x for r in anillos for x, _ in r]; ys = [y for r in anillos for _, y in r]
    M = int(max(0, -(cx + s * min(xs)), cx + s * max(xs) - a.shape[1], -(cy - s * max(ys)), cy - s * min(ys) - a.shape[0])) + 24
    a8 = np.pad(a8, ((M, M), (M, M), (0, 0)), mode='edge'); cx += M; cy += M; H, W = a8.shape[:2]
    d = np.sqrt(((a8.astype(np.float32) - B) ** 2).sum(axis=2))
    dibujo = ~unido_al_exterior(d < TN)                                            # la silueta que dibujó el generador
    lienzo = Image.new('L', (W * SS, H * SS), 0); pinta = ImageDraw.Draw(lienzo)
    for r in anillos:
        pts = [((cx + s * x) * SS, (cy - s * y) * SS) for x, y in r]; pinta.polygon(pts, fill=255)
        if len(anillos) > 1: pinta.line(pts + pts[:1], fill=255, width=3)          # cierra la rendija entre dos países vecinos
    alfa = np.asarray(lienzo.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255; real = alfa > .5
    yy, xx = np.mgrid[:H, :W].astype(np.float32); c, sn = math.cos(-giro), math.sin(-giro)
    if forma['modo'] == 'radial':
        ry, rx = np.nonzero(real); ox, oy = float(rx.mean()), float(ry.mean()); ang = np.arange(N) / N * 2 * np.pi
        nucleo = np.exp(-.5 * (np.arange(-3 * SIGMA, 3 * SIGMA + 1) / SIGMA) ** 2); nucleo /= nucleo.sum(); mitad = len(nucleo) // 2

        def radios(m, g):       # hasta dónde llega la silueta en cada dirección, suavizado
            r = np.arange(0, int(math.hypot(W, H)), .5); sal = []
            for t in ang:
                x = np.round(ox + r * math.cos(t + g)).astype(int); y = np.round(oy + r * math.sin(t + g)).astype(int)
                ok = (x >= 0) & (x < W) & (y >= 0) & (y < H); den = np.zeros(len(r), bool); den[ok] = m[y[ok], x[ok]]
                sal.append(r[np.nonzero(den)[0].max()])
            v = np.array(sal); return np.convolve(np.concatenate([v[-mitad:], v, v[:mitad]]), nucleo, 'valid')
        k = radios(dibujo, -giro) / radios(real, 0)
        dx, dy = xx - ox, yy - oy; f = (np.arctan2(dy, dx) % (2 * np.pi)) / (2 * np.pi) * N; i0 = np.floor(f).astype(int) % N; fr = f - np.floor(f)
        kk = k[i0] * (1 - fr) + k[(i0 + 1) % N] * fr
        sx = ox + kk * (dx * c - dy * sn); sy = oy + kk * (dx * sn + dy * c); nota = 'estirado de %.2f a %.2f' % (k.min(), k.max())
    else:
        dx, dy = xx - cx, yy - cy; sx = cx + dx * c - dy * sn; sy = cy + dx * sn + dy * c; nota = 'sin estirar'
    # Donde el punto de origen cae fuera de la tierra del dibujo, o en su filo (que lleva fondo mezclado), se toma el
    # punto de tierra reflejado en la orilla: el de tierra más cercano, y otro tanto hacia dentro.
    tierra = np.asarray(Image.fromarray((dibujo * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9))) > 0
    ny, nx = np.mgrid[:H, :W].astype(np.float32); gy, gx = ny.copy(), nx.copy(); v = tierra.copy()
    for _ in range(71):         # el punto de tierra más cercano a cada píxel, propagado de vecino en vecino
        if v.all(): break
        by, bx = ny.copy(), nx.copy(); bd = np.full((H, W), np.inf, np.float32)
        for q in vecinos(1):
            vv = np.roll(v, q, (0, 1)); qy = np.roll(ny, q, (0, 1)); qx = np.roll(nx, q, (0, 1))
            dd = np.where(vv, (qy - gy) ** 2 + (qx - gx) ** 2, np.inf); mej = dd < bd; bd[mej] = dd[mej]; by[mej] = qy[mej]; bx[mej] = qx[mej]
        nuevo = ~v & np.isfinite(bd); ny[nuevo] = by[nuevo]; nx[nuevo] = bx[nuevo]; v |= nuevo
    en = lambda x, y: (np.clip(np.round(y).astype(int), 0, H - 1), np.clip(np.round(x).astype(int), 0, W - 1))
    iy, ix = en(sx, sy); fuera = ~tierra[iy, ix] | (sx < 0) | (sx > W - 1) | (sy < 0) | (sy > H - 1)
    px, py = nx[iy, ix], ny[iy, ix]
    qx, qy = np.where(fuera, 2 * px - sx, sx), np.where(fuera, 2 * py - sy, sy)
    mal = fuera & ~tierra[en(qx, qy)]; qx, qy = np.where(mal, px, qx), np.where(mal, py, qy)   # un cabo fino: el reflejo vuelve a caer fuera
    x0 = np.clip(np.floor(qx).astype(int), 0, W - 2); y0 = np.clip(np.floor(qy).astype(int), 0, H - 2)
    fx = np.clip(qx - x0, 0, 1)[..., None]; fy = np.clip(qy - y0, 0, 1)[..., None]; af = a8.astype(np.float32)
    color = (af[y0, x0] * (1 - fx) + af[y0, x0 + 1] * fx) * (1 - fy) + (af[y0 + 1, x0] * (1 - fx) + af[y0 + 1, x0 + 1] * fx) * fy
    ys_, xs_ = np.nonzero(alfa > 0); bx0, bx1, by0, by1 = int(xs_.min()), int(xs_.max()) + 1, int(ys_.min()), int(ys_.max()) + 1
    rgba = np.dstack([np.clip(color, 0, 255), alfa * 255]).round().astype(np.uint8)[by0:by1, bx0:bx1]
    ry, rx = np.nonzero(real)
    print('%-16s contorno %s: %s; dentro, el %.1f %% sale del dibujo y el %.1f %% se rellena con su reflejo' % (
        '', forma['modo'], nota, 100 * (real & ~fuera).sum() / real.sum(), 100 * (real & fuera).sum() / real.sum()))
    # el cuadro, centrado en la caja del contorno; su lado, lo que mide el catálogo a la escala del ajuste
    return Image.fromarray(rgba, 'RGBA'), (float(rx.min() + rx.max() + 1) / 2 - bx0, float(ry.min() + ry.max() + 1) / 2 - by0, forma['km'] * s), B


def recortar(a, fila):
    """Devuelve el recorte RGBA a tamaño original y su caja [x0, y0, x1, y1] en píxeles del original."""
    difuso = fila['estilo'] == 'D'
    B, alfa, color = recortar_difuso(a) if difuso else recortar_opaco(a, bool(fila.get('huecos')))
    dentro = alfa > (0.012 if difuso else 0.5)
    if difuso:
        # una mota suelta del fondo no es parte de la nube (un píxel de brillo 3 en una esquina llevaba la caja hasta
        # el borde del original): cuenta lo que tiene vecinos
        vec = sum(np.roll(np.roll(dentro, dy, axis=0), dx, axis=1).astype(np.int8) for dy in (-1, 0, 1) for dx in (-1, 0, 1))
        dentro &= vec >= 5
    ys, xs = np.where(dentro)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    rgba = np.dstack([np.clip(color, 0, 255), alfa * 255]).round().astype(np.uint8)[y0:y1, x0:x1]
    return Image.fromarray(rgba, 'RGBA'), [x0, y0, x1, y1], B


def cuadro_de(fila, caja):
    """Centro y lado del cuadro, en píxeles del recorte."""
    x0, y0, x1, y1 = caja; w, h = x1 - x0, y1 - y0; c = fila['cuadro']
    if c == 'ancho': return w / 2, h / 2, float(w)
    if c == 'alto': return w / 2, h / 2, float(h)
    if c == 'media': return w / 2, h / 2, (w + h) / 2
    cx, cy, lado = c
    return cx - x0, cy - y0, float(lado)


def hacer(ident, fila, origen, png):
    ruta = os.path.join(origen, ident + '.png')
    if not os.path.exists(ruta): sys.exit('falta el original de «%s»: %s' % (ident, ruta))
    orig = Image.open(ruta).convert('RGB')
    if list(orig.size) != fila['original']:
        sys.exit('%s mide %d × %d y la tabla dice %d × %d: no es el original con el que se midió su cuadro' % ((ruta,) + orig.size + tuple(fila['original'])))
    if 'contorno' in fila:
        rec, (cx, cy, lado), fondo = encajar(np.asarray(orig).astype(np.float32), fila['contorno'], json.load(open(CONTORNOS, encoding='utf8'))[ident]['anillos'])
        caja = 'al contorno real'
    else:
        rec, caja, fondo = recortar(np.asarray(orig).astype(np.float32), fila)
        cx, cy, lado = cuadro_de(fila, caja)
    k = LADO / lado; sy = fila.get('sy', 1)
    red = rec.resize((max(1, round(rec.width * k)), max(1, round(rec.height * k * sy))), Image.LANCZOS)
    u = 100 / lado
    x, y, w, h = 50 - cx * u, 50 - cy * sy * u, rec.width * u, rec.height * sy * u      # en unidades del icono
    difuso = fila['estilo'] == 'D'
    if difuso:      # sin canal alfa: sobre negro
        negro = Image.new('RGBA', red.size, (0, 0, 0, 255)); negro.alpha_composite(red); final = negro.convert('RGB')
    else:
        final = red
    destino = os.path.join(SALIDA, ident + '.avif')
    final.save(destino, 'AVIF', quality=CALIDAD, speed=VELOCIDAD)
    if png:
        rec.save(os.path.join(png, ident + '-recorte.png')); red.save(os.path.join(png, ident + '-%d.png' % LADO))
    dato = {'r': [round(v, 2) for v in (x, y, w, h)], 'px': list(final.size)}
    if difuso: dato['brillo'] = True
    if fila.get('disco_negro'):
        if not difuso or isinstance(fila['cuadro'], str): sys.exit('«%s»: el disco negro pide estilo D y un cuadro medido' % ident)
        dato['negro'] = True
    print('%-16s fondo #%02x%02x%02x  caja %-22s cuadro %6.1f px  →  %4d × %-4d  %5.1f KB   r %s' % (
        (ident,) + tuple(int(v) for v in fondo) + (str(caja), lado, final.width, final.height, os.path.getsize(destino) / 1024, dato['r'])))
    return dato


def leer_datos():
    if not os.path.exists(DATOS): return {}
    s = open(DATOS, encoding='utf8').read()
    return json.loads(s[s.index('const IMAGENES = ') + len('const IMAGENES = '):].rstrip().rstrip(';'))


def escribir_datos(datos):
    filas = ['  %s: %s' % (json.dumps(i), json.dumps(d)) for i, d in datos.items()]
    open(DATOS, 'w', encoding='utf8').write(CABECERA + '{\n' + ',\n'.join(filas) + '\n};\n')


def main():
    args = sys.argv[1:]; png = None
    if '--png' in args:
        k = args.index('--png'); png = args[k + 1]; del args[k:k + 2]; os.makedirs(png, exist_ok=True)
    if not args: sys.exit('uso: python3 escalas-imagenes-gen.py <carpeta de originales> [id …] [--png <carpeta>]')
    if not features.check('avif'): sys.exit('este Pillow no escribe AVIF: hace falta la versión 11.3 o posterior, que lo trae de serie')
    origen, pedidas = args[0], args[1:]
    tabla = json.load(open(TABLA, encoding='utf8'))
    for i in pedidas:
        if i not in tabla: sys.exit('«%s» no tiene fila en escalas-imagenes-tabla.json' % i)
    os.makedirs(SALIDA, exist_ok=True)
    antes = leer_datos() if pedidas else {}
    datos = {}
    for ident, fila in tabla.items():       # en el orden de la tabla
        if pedidas and ident not in pedidas:
            if ident not in antes: sys.exit('«%s» no está en escalas-imagenes.js: hay que hacerlas todas una vez' % ident)
            datos[ident] = antes[ident]
        else:
            datos[ident] = hacer(ident, fila, origen, png)
    escribir_datos(datos)
    for f in sorted(os.listdir(SALIDA)):    # una imagen sin fila en la tabla sobra
        if f.endswith('.avif') and f[:-5] not in tabla: print('aviso: %s no tiene fila en la tabla' % f)
    pesos = [os.path.getsize(os.path.join(SALIDA, i + '.avif')) for i in datos]
    print('%d imágenes · %.1f KB en total · %.1f KB de media · la mayor, %.1f KB' % (len(pesos), sum(pesos) / 1024, sum(pesos) / len(pesos) / 1024, max(pesos) / 1024))


if __name__ == '__main__': main()       # primos-imagenes-gen.py carga este archivo para usar su recorte
