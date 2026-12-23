"""Herramienta de desarrollo: la tipografía «Fino», que solo tiene el espacio de los miles (U+202F).

    python3 abuelos-fino-gen.py > fino.txt

Ni Syne ni Instrument Sans llevan ese espacio, así que cada sistema lo tomaba de otra tipografía, con el ancho que tuviera
ahí. Esta lo fija en ANCHO y va la primera en las listas de la exposición; con las mismas medidas verticales que Instrument
Sans, para que no mueva ninguna línea. Escribe el @font-face de abuelos-styles.css, con la tipografía incrustada.
Necesita fontTools y brotli."""
import base64, io
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

EM, ANCHO = 1000, .16                                     # unidades por em, y lo que ocupa el espacio, en em
SUBE, BAJA, SUBE_WIN, BAJA_WIN = 970, 250, 986, 350       # las medidas verticales de Instrument Sans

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
    f.setupOS2(sTypoAscender=SUBE, sTypoDescender=-BAJA, sTypoLineGap=0, usWinAscent=SUBE_WIN, usWinDescent=BAJA_WIN)
    f.setupPost(keepGlyphNames=False)
    f.font['name'].names = [n for n in f.font['name'].names if n.platformID == 3 and n.nameID in (1, 2)]
    f.font['head'].created = f.font['head'].modified = 0; f.font.recalcTimestamp = False      # que salga siempre igual
    f.font.flavor = 'woff2'; b = io.BytesIO(); f.save(b)
    return b.getvalue()

if __name__ == '__main__':
    print('@font-face{font-family:"Fino";src:url(data:font/woff2;base64,' + base64.b64encode(tipografia()).decode() + ') format("woff2");unicode-range:U+202F}')
