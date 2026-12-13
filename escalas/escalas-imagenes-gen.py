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
# La tabla. Una fila por imagen, con su id del catálogo:
#   lote        de qué tanda es el original que vale (historia en escalas-IMAGENES.md)
#   original    [ancho, alto] del original en píxeles; si no coincide, la herramienta se para: no es el mismo archivo
#   estilo      'S' objeto opaco sobre fondo liso, 'E' estrella (se recorta igual que S), 'D' objeto difuso
#   huecos      true si la imagen tiene huecos de verdad por los que se ve el fondo (una celosía, el espacio entre los
#               anillos y el globo): entonces también es fondo lo encerrado que tiene exactamente el color del marco
#   borde_difuso  true en un disco que se pidió con el borde borroso (las dos supergigantes rojas)
#   cuadro      qué parte de la imagen es lo que mide el catálogo. 'ancho', 'alto' o 'media': el recorte entero, con el
#               lado igual a su ancho, a su alto o a la media de los dos (un disco). O tres números, [cx, cy, lado], en
#               píxeles del original, cuando el cuadro se ha medido sobre la imagen: el globo de Saturno sin los
#               anillos, el cuerpo de un ácaro sin los pelos, la envoltura de un virus sin las espículas, o hasta
#               dónde llega una nebulosa (donde su brillo cae al 5 % del máximo)
#   sy          factor por el que la imagen se encoge en vertical para que tenga la proporción medida (el ADN)
#   volteada    true si se incrusta volteada en horizontal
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
# Borde difuso: el disco se funde con el fondo a lo largo de decenas de píxeles, y el recorte opaco dejaba esa franja
# opaca y casi negra: un cerco oscuro en cuanto detrás hay algo más claro que el fondo. Fuera de 0,8 radios, la opacidad
# es lo que el píxel se aparta del fondo dividido por lo que se apartan los tramos más oscuros del borde del disco.
# Los umbrales en píxeles valen para originales de unos 1254 px de lado, que es lo que devuelve ChatGPT.
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw, features

AQUI = os.path.dirname(os.path.abspath(__file__))
TABLA = os.path.join(AQUI, 'escalas-imagenes-tabla.json')
SALIDA = os.path.join(AQUI, 'escalas-imagenes')
DATOS = os.path.join(AQUI, 'escalas-imagenes.js')
LADO = 512                      # píxeles del cuadro en la imagen reducida
CALIDAD, VELOCIDAD = 50, 4      # del codificador AVIF
GANANCIA = 1.15                 # estilo D: opacidad = canal más brillante × 1,15; la misma cuenta está en escalas-app.js

T0, TN, T1, FUERTE, BANDA = 14.0, 20.0, 44.0, 60.0, 3
RUIDO = 8.0
BOLSA_AREA, BOLSA_DIST, BOLSA_PASADAS = 400, 4, 3   # una bolsa es del borde si mide menos que esto y está a esta distancia del exterior

CABECERA = '''/* Generado por escalas-imagenes-gen.py a partir de escalas-imagenes-tabla.json: no se edita a mano.
   Una fila por imagen de escalas-imagenes/, con el id de su objeto en el catálogo:
     r       el rectángulo que ocupa, [x, y, ancho, alto], en unidades del icono: de 0 a 100 es lo que mide el catálogo
     px      [ancho, alto] del archivo, en píxeles
     brillo  true si el archivo no lleva canal alfa (objetos difusos, guardados sobre negro): la transparencia se
             rehace del brillo al cargarlo */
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


def borde_difuso(a, B):
    """Franja borrosa alrededor de un disco: la transparencia sale de lo que el píxel se aparta del fondo."""
    h, w = a.shape[:2]
    d = np.sqrt((np.clip(a - B, 0, None) ** 2).sum(axis=2))
    m = d > 40; ys, xs = np.where(m); cx, cy = float(xs.mean()), float(ys.mean()); R0 = float(np.sqrt(m.sum() / np.pi))
    # lo que se aparta del fondo el borde del disco, en cada dirección: la mediana entre 0,78 y 0,88 radios
    NA = 360; angs = np.arange(NA) * 2 * np.pi / NA; rr = np.arange(int(0.78 * R0), int(0.88 * R0), 0.5); P = np.zeros(NA)
    for k, t in enumerate(angs):
        x = np.clip(np.round(cx + rr * np.cos(t)).astype(int), 0, w - 1); y = np.clip(np.round(cy + rr * np.sin(t)).astype(int), 0, h - 1)
        P[k] = np.median(d[y, x])
    # una sola referencia para todo el contorno, la de sus tramos más oscuros: así no quedan rayas radiales donde el
    # borde cambia de brillo, y lo que es más claro que ella se queda opaco
    ref = 0.9 * float(np.percentile(P, 10))
    yy, xx = np.mgrid[0:h, 0:w]; fuera = np.hypot(xx - cx, yy - cy) > 0.8 * R0      # dentro del disco no se toca nada
    af = np.clip((d - RUIDO) / (ref - RUIDO), 0, 1)                                 # el fondo no es liso del todo: hasta 6 niveles
    cf = np.clip(B + (a - B) / np.maximum(af[..., None], 0.06), 0, 255)
    fuera &= unido_al_exterior(fuera & (af < 1))                                    # una mancha oscura encerrada en el disco no es franja
    return np.where(fuera, af, 1.0), np.where(fuera[..., None], cf, a)


def recortar(a, fila):
    """Devuelve el recorte RGBA a tamaño original y su caja [x0, y0, x1, y1] en píxeles del original."""
    difuso = fila['estilo'] == 'D'
    B, alfa, color = recortar_difuso(a) if difuso else recortar_opaco(a, bool(fila.get('huecos')))
    zona = np.zeros(alfa.shape, bool)
    if fila.get('borde_difuso'):
        alfa, color = borde_difuso(a, B); zona = alfa < 1
    dentro = (alfa > (0.012 if difuso else 0.5)) | (zona & (alfa > 0.05))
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
    rec, caja, fondo = recortar(np.asarray(orig).astype(np.float32), fila)
    cx, cy, lado = cuadro_de(fila, caja); k = LADO / lado; sy = fila.get('sy', 1)
    red = rec.resize((max(1, round(rec.width * k)), max(1, round(rec.height * k * sy))), Image.LANCZOS)
    u = 100 / lado
    x, y, w, h = 50 - cx * u, 50 - cy * sy * u, rec.width * u, rec.height * sy * u      # en unidades del icono
    if fila.get('volteada'):
        red = red.transpose(Image.FLIP_LEFT_RIGHT); x = 100 - (x + w)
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


main()
