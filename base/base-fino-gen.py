"""Herramienta de desarrollo: escribe base-fino.css, con la tipografía «Fino», que solo tiene el espacio de los miles (U+202F).

    python3 base/base-fino-gen.py > base/base-fino.css

El espacio mide ANCHO. Las medidas verticales no pasan de las de Instrument Sans ni de las de Syne, para que no agrande ningún
renglón. Vale para todos los pesos: si no, algún navegador engorda por su cuenta la letra que no tiene negrita, y al espacio le
suma un píxel. Necesita fontTools y brotli."""
import base64, io
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

EM, ANCHO = 1000, .2                                      # unidades por em, y lo que ocupa el espacio, en em
SUBE, BAJA = 920, 200                                     # Instrument Sans: 970 y 250; Syne: 925 y 275

COMENTARIO = """/* Base compartida: «Fino», una tipografía de un solo carácter, el espacio fino de los miles (U+202F). Ni Syne ni Instrument Sans lo
   traen, y cada navegador ponía el suyo: en Chrome, medio espacio normal, una décima de em, y «362 400» se leía de un tirón. Este
   mide un quinto de em, lo que un espacio fino de imprenta, y lo mismo en el texto, en el dibujo y en cualquier equipo.
   Va la primera en todas las listas de tipografías, las de los estilos y las del lienzo, y con `unicode-range`, para que no decida
   nada más. El ensamblado la pone en todas las páginas, y base-check.js mira que ninguna lista se la deje. La escribe
   base-fino-gen.py */"""

def tipografia():
    caja = TTGlyphPen(None)                               # el dibujo de «no está», que toda tipografía tiene que llevar
    for i, p in enumerate([(50, 0), (50, 500), (150, 500), (150, 0)]): (caja.lineTo if i else caja.moveTo)(p)
    caja.closePath()
    f = FontBuilder(EM, isTTF=True); a = round(EM * ANCHO)
    f.setupGlyphOrder(['.notdef', 'uni202F']); f.setupCharacterMap({0x202F: 'uni202F'})
    f.setupGlyf({'.notdef': caja.glyph(), 'uni202F': TTGlyphPen(None).glyph()})
    f.setupHorizontalMetrics({'.notdef': (a, 50), 'uni202F': (a, 0)})
    f.setupHorizontalHeader(ascent=SUBE, descent=-BAJA, lineGap=0)
    f.setupNameTable({'familyName': 'Fino', 'styleName': 'Regular'})
    f.setupOS2(sTypoAscender=SUBE, sTypoDescender=-BAJA, sTypoLineGap=0, usWinAscent=SUBE, usWinDescent=BAJA)
    f.setupPost(keepGlyphNames=False)
    f.font['name'].names = [n for n in f.font['name'].names if n.platformID == 3 and n.nameID in (1, 2)]
    f.font['head'].created = f.font['head'].modified = 0; f.font.recalcTimestamp = False      # que salga siempre igual
    f.font.flavor = 'woff2'; b = io.BytesIO(); f.save(b)
    return b.getvalue()

if __name__ == '__main__':
    print(COMENTARIO)
    print('@font-face{font-family:"Fino";font-weight:100 900;src:url(data:font/woff2;base64,' + base64.b64encode(tipografia()).decode() + ') format("woff2");unicode-range:U+202F}')
