# Herramienta de desarrollo de «Todos somos primos»: convierte las ilustraciones originales en las imágenes que la
# exposición incrusta. Quita el fondo liso, recorta al ser vivo, deja su lado mayor en 192 px y codifica en AVIF.
#
#   python3 primos-imagenes-gen.py <carpeta de originales> [id …] [--png <carpeta>]
#
#   Lee      primos-imagenes-tabla.json   una fila por imagen (ver más abajo)
#            <carpeta>/<id>.png           los originales, tal como salieron del generador; no están en el repositorio
#   Escribe  primos-imagenes/<id>.avif    la imagen reducida, que es la que ensambla primos-build.js
#   Sin ids las hace todas; con ids, solo esas, y no toca las demás.
#   --png <carpeta> guarda además el recorte a tamaño original y la imagen reducida sin pérdida, para mirarlos.
#
# El recorte no se copia: es el de «Órdenes de magnitud», y se carga de ../escalas/escalas-imagenes-gen.py, cuya cabecera
# explica sus reglas (qué es fondo, las bolsas del borde, la transparencia parcial junto a él). Lo que cambia es lo que
# viene después. Allí el cuadro de la imagen es lo que mide el objeto y hay que medirlo y escribir su geometría; aquí la
# imagen es un retrato, que la exposición dibuja entero dentro de un cuadrado, y basta con reducirla. 192 px en el lado
# mayor: el cuadro mide 58 px como mucho y el lienzo se pinta, como mucho, a doble densidad (116 px); en el selector,
# 30 px a triple densidad (90 px).
#
# La tabla. Una fila por imagen, con el id de su ser vivo en el catálogo:
#   lote      de qué tanda es el original que vale (historia en primos-IMAGENES.md)
#   original  [ancho, alto] del original en píxeles; si no coincide, la herramienta se para: no es el mismo archivo
#   huecos    true si la imagen tiene huecos de verdad por los que se ve el fondo (los claros de la copa de un árbol):
#             entonces también es fondo lo encerrado que tiene exactamente el color del marco
#
# Necesita lo mismo que la de «Órdenes de magnitud»: Python 3 con numpy y Pillow 11.3 o posterior.
import sys, os, json
import importlib.util
import numpy as np
from PIL import Image, features

AQUI = os.path.dirname(os.path.abspath(__file__))
TABLA = os.path.join(AQUI, 'primos-imagenes-tabla.json')
SALIDA = os.path.join(AQUI, 'primos-imagenes')
RECORTE = os.path.join(AQUI, '..', 'escalas', 'escalas-imagenes-gen.py')
LADO = 192                      # píxeles del lado mayor de la imagen reducida; primos-check.js exige el mismo
CALIDAD, VELOCIDAD = 50, 4      # del codificador AVIF, como en «Órdenes de magnitud»


def cargar_recorte():
    sys.dont_write_bytecode = True     # que cargarlo no deje un __pycache__ en la carpeta de la otra exposición
    spec = importlib.util.spec_from_file_location('escalas_imagenes_gen', RECORTE)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


def hacer(ident, fila, origen, png, recortar):
    ruta = os.path.join(origen, ident + '.png')
    if not os.path.exists(ruta): sys.exit('falta el original de «%s»: %s' % (ident, ruta))
    orig = Image.open(ruta).convert('RGB')
    if list(orig.size) != fila['original']:
        sys.exit('%s mide %d × %d y la tabla dice %d × %d: no es el original que se revisó' % ((ruta,) + orig.size + tuple(fila['original'])))
    rec, caja, fondo = recortar(np.asarray(orig).astype(np.float32), {'estilo': 'S', 'huecos': bool(fila.get('huecos'))})
    x0, y0, x1, y1 = caja
    if min(x0, y0, orig.width - x1, orig.height - y1) < 2:
        sys.exit('«%s» llega al borde del original (caja %s): está cortado, o el fondo no es liso' % (ident, caja))
    k = LADO / max(rec.size)
    red = rec.resize((max(1, round(rec.width * k)), max(1, round(rec.height * k))), Image.LANCZOS)
    destino = os.path.join(SALIDA, ident + '.avif')
    red.save(destino, 'AVIF', quality=CALIDAD, speed=VELOCIDAD)
    if png:
        rec.save(os.path.join(png, ident + '-recorte.png')); red.save(os.path.join(png, ident + '-%d.png' % LADO))
    peso = os.path.getsize(destino)
    print('%-12s fondo #%02x%02x%02x  caja %-24s →  %3d × %-3d  %5.1f KB' % (
        (ident,) + tuple(int(v) for v in fondo) + (str(caja), red.width, red.height, peso / 1024)))
    return peso


def main():
    args = sys.argv[1:]; png = None
    if '--png' in args:
        k = args.index('--png'); png = args[k + 1]; del args[k:k + 2]; os.makedirs(png, exist_ok=True)
    if not args: sys.exit('uso: python3 primos-imagenes-gen.py <carpeta de originales> [id …] [--png <carpeta>]')
    if not features.check('avif'): sys.exit('este Pillow no escribe AVIF: hace falta la versión 11.3 o posterior, que lo trae de serie')
    origen, pedidas = args[0], args[1:]
    tabla = json.load(open(TABLA, encoding='utf8'))
    for i in pedidas:
        if i not in tabla: sys.exit('«%s» no tiene fila en primos-imagenes-tabla.json' % i)
    os.makedirs(SALIDA, exist_ok=True)
    recortar = cargar_recorte().recortar
    pesos = [hacer(i, fila, origen, png, recortar) for i, fila in tabla.items() if not pedidas or i in pedidas]
    for f in sorted(os.listdir(SALIDA)):    # una imagen sin fila en la tabla sobra, y una fila sin imagen está a medias
        if f.endswith('.avif') and f[:-5] not in tabla: print('aviso: %s no tiene fila en la tabla' % f)
    for i in tabla:
        if not os.path.exists(os.path.join(SALIDA, i + '.avif')): print('aviso: «%s» tiene fila en la tabla y no tiene imagen' % i)
    print('%d imágenes · %.1f KB en total · %.1f KB de media · la mayor, %.1f KB' % (len(pesos), sum(pesos) / 1024, sum(pesos) / len(pesos) / 1024, max(pesos) / 1024))


if __name__ == '__main__': main()
