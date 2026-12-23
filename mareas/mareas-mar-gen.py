"""Herramienta de desarrollo de «Dos mareas al día»: escribe mareas-mar.js. No entra en el HTML.

La sala del mar dibuja la marea de todos los océanos a la vez, y para eso necesita, en cada punto del mapa, cuánto mide cada
onda de la marea y a qué hora llega. Eso lo da EOT20, un atlas hecho con veintisiete años de medidas de satélites: once que
han ido midiendo la altura del mar desde arriba.

    Hart-Davis, M. G., Piccioni, G., Dettmering, D., Schwatke, C., Passaro, M. y Seitz, F. (2021): «EOT20: a global ocean tide
    model from multi-mission satellite altimetry». Earth System Science Data 13, 3869-3884, doi 10.5194/essd-13-3869-2021.
    Datos: SEANOE, https://doi.org/10.17882/79489, con licencia CC BY 4.0.

El atlas viene en una rejilla de 1/8 de grado y ocupa más de cien megas por onda. Aquí se queda en lo que se ve en un mapa del
mundo: las ocho ondas mayores, en celdas de un grado (la media de los nodos de mar de cada una) y en pasos de 5 mm. Todo ello
comprimido sin perder nada más; lo despliega mareas-mapa.js, que lleva la misma cuenta al revés.

Además, las ocho ondas de unos pocos puertos (PUERTOS) que no tienen un mareógrafo que se pueda usar: se toman del nodo de mar
más cercano, sin hacer medias. La página dice cuáles son.

Cada valor se predice con los que ya se conocen (el del oeste, el del norte, la otra mitad de la onda y la onda mayor de su
familia) y se guarda solo lo que falla la predicción, con un codificador aritmético de los que se adaptan sobre la marcha. Los
coeficientes de la predicción se ajustan aquí y van en el archivo.

    python3 mareas-mar-gen.py <carpeta>             calcula, compara con el mareas-mar.js que haya y no escribe
    python3 mareas-mar-gen.py <carpeta> --escribe   escribe mareas-mar.js
    python3 mareas-mar-gen.py <carpeta> --cuentas   además, las cifras que citan los textos, con el atlas sin resumir

La carpeta es la del zip «ocean_tides» de SEANOE, con un archivo <onda>_ocean_eot20.nc por onda. Necesita numpy y h5py."""
import base64, math, os, sys
import numpy as np

ONDAS = ['M2', 'S2', 'N2', 'K2', 'K1', 'O1', 'P1', 'Q1']
MADRE = [None, 0, 0, 1, None, 4, 4, 5]                    # la onda mayor en la que se apoya la predicción de cada una
NY, NX, PASO = 180, 360, 5                                # celdas de un grado, y milímetros de cada paso
PUERTOS = {                                               # latitud y longitud de cada puerto que sale del atlas
    'bilbao': (43.36, -3.05), 'gijon': (43.56, -5.70), 'huelva': (37.13, -6.83), 'alicante': (38.34, -.48),
    'valencia': (39.46, -.33), 'barcelona': (41.34, 2.16), 'hong-kong': (22.30, 114.20), 'san-felipe': (31.02, -114.82)}


def lee(carpeta):
    """Las ondas en metros, como números complejos A·e^{iG}, y qué nodos son mar. Fila 0, el polo norte; columna 0, Greenwich."""
    import h5py
    todas = []
    for o in ONDAS:
        with h5py.File(os.path.join(carpeta, o + '_ocean_eot20.nc'), 'r') as f:
            lat, lon = f['lat'][:].astype(float), f['lon'][:].astype(float)
            re, im = (np.ma.masked_invalid(np.asarray(f[c][:], float)) for c in ('real', 'imag'))
            hueco = f['real'].attrs.get('_FillValue')
            nada = np.ma.getmaskarray(re) | (np.abs(re.filled(1e9)) > 1e4) | (False if hueco is None else re.filled(1e9) == hueco[0])
            todas.append(np.where(nada, np.nan, re.filled(0) + 1j * im.filled(0)) / 100)
    if lat[0] < lat[-1]: lat, todas = lat[::-1], [a[::-1] for a in todas]
    A = np.stack(todas)
    if lon[-1] - lon[0] >= 360: A, lon = A[:, :, :-1], lon[:-1]             # el meridiano de Greenwich viene dos veces
    mar = ~np.isnan(A).any(0)
    return np.where(mar, A, 0), mar, lat, lon


def rejilla(A, mar, lat, lon):
    """La media de los nodos de mar de cada celda de un grado, pesada por superficie. Es mar la celda que lo tiene en la quinta
    parte de sus nodos. Fila 0, al norte; columna 0, de 180° a 179° O."""
    LO, LA = np.meshgrid((lon + 180) % 360 - 180, lat)
    c = (np.clip(((90 - LA)).astype(int), 0, NY - 1) * NX + np.clip((LO + 180).astype(int), 0, NX - 1)).ravel()
    w = (np.maximum(np.cos(np.radians(LA)), 1e-3) * mar).ravel(); suma = lambda v: np.bincount(c, v, NX * NY)
    ok = suma(mar.ravel().astype(float)) >= .2 * suma(np.ones(mar.size)); W = np.maximum(suma(w), 1e-12)
    Z = np.stack([(suma(w * a.real.ravel()) + 1j * suma(w * a.imag.ravel())) / W for a in A])
    return np.where(ok, Z, 0).reshape(-1, NY, NX), ok.reshape(NY, NX)


# ---------- empaquetar ----------
# Los vecinos de una celda, siempre ya conocidos: al oeste, al norte, al noroeste, al nordeste, y dos más allá. En la primera
# columna, el del oeste es el del norte.
def vecinos(a):
    n = np.zeros_like(a); n[1:] = a[:-1]; nn = np.zeros_like(a); nn[2:] = a[:-2]
    o = np.roll(a, 1, 1).copy(); o[:, 0] = n[:, 0]; oo = np.roll(a, 2, 1).copy(); oo[:, :2] = o[:, :2]
    return [o, n, np.roll(n, 1, 1), np.roll(n, -1, 1), oo, nn]


def pistas(F, k, c):
    """De qué se deduce la mitad c (0, real; 1, imaginaria) de la onda k."""
    X = vecinos(F[k][c])
    if c: X += [F[k][0]] + vecinos(F[k][0])[:4]
    if MADRE[k] is not None:
        for d in (0, 1): X += [F[MADRE[k]][d]] + vecinos(F[MADRE[k]][d])[:3]
    return X


class Codificador:
    """Codificador aritmético binario, como el de LZMA. Cada decisión lleva dos cuentas de lo probable que es un 0, una que se
    adapta deprisa y otra despacio, y usa la media."""
    def __init__(self): self.bajo, self.rango, self.cache, self.pend, self.sale, self.p = 0, 0xFFFFFFFF, 0, 1, bytearray(), {}
    def _saca(self):
        if self.bajo < 0xFF000000 or self.bajo > 0xFFFFFFFF:
            acarreo = self.bajo >> 32
            while self.pend: self.sale.append(self.cache + acarreo & 255); self.cache = 255; self.pend -= 1
            self.cache = self.bajo >> 24 & 255
        self.pend += 1; self.bajo = (self.bajo & 0x00FFFFFF) << 8
    def bit(self, b, clave):
        a, l = self.p.get(clave, (32768, 32768)); lim = (self.rango >> 12) * max(1, a + l >> 5)
        if b: self.bajo += lim; self.rango -= lim; self.p[clave] = (a - (a >> 4), l - (l >> 7))
        else: self.rango = lim; self.p[clave] = (a + (65536 - a >> 4), l + (65536 - l >> 7))
        while self.rango < 1 << 24: self.rango = self.rango << 8 & 0xFFFFFFFF; self._saca()
    def fin(self):
        for _ in range(5): self._saca()
        return bytes(self.sale[1:])


def nivel(a): return min(11, int(math.log2(a + 1) * 1.5))
TOPE = 15                                                 # hasta aquí se cuenta de uno en uno; lo que pase, en binario


def empaqueta(Z, ok):
    I = np.stack([np.round(Z.real * 1000 / PASO), np.round(Z.imag * 1000 / PASO)], 1).astype(int)
    F = I.copy()                                          # en tierra se arrastra el valor de al lado: así todo tiene vecinos
    for j in range(NY):
        for i in range(NX):
            if not ok[j, i]: F[:, :, j, i] = F[:, :, j, i - 1] if i else (F[:, :, j - 1, i] if j else 0)
    C = Codificador(); m = ok.astype(int).tolist()
    for j in range(NY):                                   # primero, qué es mar
        for i in range(NX):
            o, n, no, ne, oo = (m[j][i - 1] if i else 0), *((m[j - 1][i], m[j - 1][i - 1], m[j - 1][(i + 1) % NX]) if j else (0, 0, 0)), (m[j][i - 2] if i > 1 else 0)
            C.bit(m[j][i], ('m', o + 2 * n + 4 * no + 8 * ne + 16 * oo))
    coef = []
    for k in range(len(ONDAS)):
        for c in (0, 1):
            X, y = pistas(F, k, c), F[k][c]; M = np.stack([x[ok] for x in X], 1).astype(float); t = y[ok].astype(float); w = np.ones(len(t))
            for _ in range(15):                           # un ajuste al que no le pesen de más las pocas celdas que fallan mucho
                q = np.linalg.lstsq(M * w[:, None], t * w, rcond=None)[0]; w = 1 / np.sqrt(np.abs(t - M @ q) + .6)
            q = np.round(q * 4096).astype(int).tolist(); coef.append(q)
            r = np.where(ok, y - ((sum(a * x for a, x in zip(q, X)) + 2048) >> 12), 0).tolist(); s = 2 * k + c
            for j in range(NY):
                for i in range(NX):
                    if not m[j][i]: continue
                    o, n, ne = (r[j][i - 1] if i else 0), (r[j - 1][i] if j else 0), (r[j - 1][(i + 1) % NX] if j else 0)
                    x, v = nivel(abs(o) + abs(n) + abs(ne)), r[j][i]; a = abs(v)
                    for u in range(min(a, TOPE)): C.bit(1, (s, x, u))
                    if a < TOPE: C.bit(0, (s, x, a))
                    else:                                 # lo que pasa del tope: cuántas cifras tiene, y las cifras
                        e = a - TOPE + 1; h = e.bit_length() - 1
                        for u in range(h): C.bit(1, ('l', u))
                        C.bit(0, ('l', h))
                        for u in range(h - 1, -1, -1): C.bit(e >> u & 1, ('b', u))
                    if a: C.bit(v < 0, ('s', s, (o > 0) - (o < 0), (n > 0) - (n < 0)))
    return I, coef, C.fin()


# ---------- los puertos y las cuentas ----------
def puerto(A, mar, lat, lon, la, lo):
    d = np.hypot((lat[:, None] - la) * 111.2, ((lon[None, :] - lo + 540) % 360 - 180) * 111.2 * math.cos(math.radians(la)))
    d = np.where(mar, d, 1e9); j, i = np.unravel_index(np.argmin(d), d.shape)
    ondas = ' '.join('%s,%d,%d' % (o, round(abs(a[j, i]) * 1000), round(math.degrees(np.angle(a[j, i])) % 360 * 10)) for o, a in zip(ONDAS, A) if abs(a[j, i]) >= .0035)
    return "{ lat: %g, lon: %g, km: %d, o: '%s' }" % (la, lo, round(d[j, i]), ondas)


def cuentas(A, mar, lat, lon):
    w = np.cos(np.radians(lat))[:, None] * mar; k = (np.degrees(np.angle(A[0])) + 2 * lon[None, :]) % 360; h = np.where(k > 180, k - 360, k) / 28.9841042
    parte = lambda si, donde: 100 * (w * si * donde).sum() / (w * donde).sum()
    todo, tropico = np.ones_like(mar), (np.abs(lat) <= 30)[:, None] & np.ones_like(mar)
    print('Con la Luna (la pleamar de M2, a menos de una hora de su paso): %.1f %% del mar; entre 30° N y 30° S, %.1f; al azar, %.1f' % (parte(np.abs(h) < 1, todo), parte(np.abs(h) < 1, tropico), 100 * 2 / 12.4206))
    F = (np.abs(A[4]) + np.abs(A[5])) / np.maximum(np.abs(A[0]) + np.abs(A[1]), 1e-9)
    print('Una sola marea al día (número de forma mayor que 3): %.1f %% del mar' % parte(F > 3, todo))
    print('Mayor M2 del atlas: %.2f m' % np.abs(A[0]).max())


CABEZA = """/* El mar entero, para «Dos mareas al día». No se edita a mano: lo escribe mareas-mar-gen.py, donde se cuenta cómo.
   Son datos, no código: el atlas de mareas EOT20, hecho con medidas de satélites entre 1992 y 2019, resumido.

     Hart-Davis, M. G., Piccioni, G., Dettmering, D., Schwatke, C., Passaro, M. y Seitz, F. (2021): «EOT20: a global ocean
     tide model from multi-mission satellite altimetry». Earth System Science Data 13, 3869-3884,
     https://doi.org/10.5194/essd-13-3869-2021. Datos: SEANOE, https://doi.org/10.17882/79489, con licencia CC BY 4.0,
     https://creativecommons.org/licenses/by/4.0/

   Cambios respecto al original: solo las ocho ondas mayores, la media de cada celda de un grado, y en pasos de %d mm.
     MAR     la rejilla comprimida; la despliega mareas-mapa.js
     ATLAS   las ondas, sin hacer medias, de los puertos que no tienen un mareógrafo que se pueda usar: onda, milímetros y
             décimas de grado de retraso respecto a Greenwich, en el nodo de mar más cercano, a `km` del puerto */
"""


def main():
    carpeta = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(carpeta) != 1: sys.exit(__doc__)
    A, mar, lat, lon = lee(carpeta[0]); Z, ok = rejilla(A, mar, lat, lon); I, coef, b = empaqueta(Z, ok)
    suma = 0                                              # para que quien lo despliegue sepa si le ha salido lo mismo
    for v in I[:, :, ok].transpose(2, 0, 1).ravel().tolist(): suma = (suma * 31 + v) % 2147483647
    texto = CABEZA % PASO + "const MAR = { ondas: '%s', paso: %d, celdas: %d, suma: %d,\ncoef: [%s],\nb: '%s' };\nconst ATLAS = {\n%s\n};\n" % (
        ' '.join(ONDAS), PASO, ok.sum(), suma, ','.join('[' + ','.join(map(str, q)) + ']' for q in coef), base64.b64encode(b).decode(),
        ',\n'.join("  %s: %s" % ("'%s'" % k if '-' in k else k, puerto(A, mar, lat, lon, *p)) for k, p in PUERTOS.items()))
    print('%d celdas de mar; %d kB comprimidas, %d en el archivo' % (ok.sum(), len(b) // 1000, len(texto) // 1000))
    if '--cuentas' in sys.argv: cuentas(A, mar, lat, lon)
    sale = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mareas-mar.js')
    if '--escribe' in sys.argv:
        with open(sale, 'w', encoding='utf8') as f: f.write(texto)
        print('escrito', sale)
    else:
        igual = os.path.exists(sale) and open(sale, encoding='utf8').read() == texto
        print('igual que el que hay' if igual else 'DISTINTO del que hay (con --escribe se cambia)')


if __name__ == '__main__': main()
