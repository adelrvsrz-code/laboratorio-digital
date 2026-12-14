"""Herramienta de desarrollo: la geometría de la β-D-glucopiranosa del icono de la glucosa.

    python3 escalas-glucosa-gen.py > glucosa.js      (necesita RDKit y numpy; la última línea va a stderr)

Genera confórmeros (RDKit, ETKDG), los relaja con el campo de fuerzas MMFF94 y se queda con el de menor energía que sea una silla con los cinco
sustituyentes ecuatoriales. Escribe los átomos (elemento y coordenadas en Å, centradas y con el anillo de cara)
y los enlaces, en el formato de GLUCOSA de escalas-data.js, donde se pega. Es una geometría calculada, no medida.
escalas-check.js no la recalcula: comprueba la fórmula, las valencias y que cada enlace mida lo que suele."""
import sys, numpy as np
from rdkit import Chem
from rdkit.Chem import AllChem
SMILES = 'C([C@@H]1[C@H]([C@@H]([C@H]([C@@H](O1)O)O)O)O)O'      # beta-D-glucopiranosa (SMILES isomérico de PubChem, CID 64689)
m = Chem.AddHs(Chem.MolFromSmiles(SMILES))
print('fórmula', Chem.rdMolDescriptors.CalcMolFormula(m), '· centros', Chem.FindMolChiralCenters(m, useLegacyImplementation=False), file=sys.stderr)
ids = AllChem.EmbedMultipleConfs(m, 300, randomSeed=20261213)
res = AllChem.MMFFOptimizeMoleculeConfs(m, maxIters=2000)
ring = list(m.GetRingInfo().AtomRings()[0])
def ecuatorial(conf):
    X = conf.GetPositions(); c = X[ring].mean(0); u, s, vt = np.linalg.svd(X[ring] - c); n = vt[2]; ang = []
    for a in ring:
        at = m.GetAtomWithIdx(a)
        if at.GetSymbol() != 'C': continue
        for nb in at.GetNeighbors():
            if nb.GetIdx() in ring or nb.GetSymbol() == 'H': continue
            v = X[nb.GetIdx()] - X[a]; ang.append(np.degrees(np.arccos(abs(v @ n) / np.linalg.norm(v))))
    return min(ang)          # ángulo con la normal del anillo: cerca de 90 es ecuatorial; cerca de 0, axial
cand = sorted((e, i) for i, (ok, e) in zip(ids, res) if ok == 0)
for e, i in cand:
    if ecuatorial(m.GetConformer(i)) > 60: break
conf = m.GetConformer(i); X = conf.GetPositions()
print('confórmero', i, 'energía MMFF94 %.2f kcal/mol; el más bajo de todos, %.2f; sustituyente menos ecuatorial a %.0f grados de la normal' % (e, cand[0][0], ecuatorial(conf)), file=sys.stderr)
c = X[ring].mean(0); u, s, vt = np.linalg.svd(X[ring] - c); Y = (X - X.mean(0)) @ vt.T      # el anillo, en el plano xy
els = [a.GetSymbol() for a in m.GetAtoms()]
print('const GLUCOSA = {\n  atomos: [' + ', '.join("['%s', %.3f, %.3f, %.3f]" % (el, *p) for el, p in zip(els, Y)) + '],')
print('  enlaces: [' + ', '.join('[%d, %d]' % (b.GetBeginAtomIdx(), b.GetEndAtomIdx()) for b in m.GetBonds()) + '],\n};')
d = lambda i, j: np.linalg.norm(X[i] - X[j])
by = {}
for b in m.GetBonds():
    k = ''.join(sorted([els[b.GetBeginAtomIdx()], els[b.GetEndAtomIdx()]])); by.setdefault(k, []).append(d(b.GetBeginAtomIdx(), b.GetEndAtomIdx()))
print({k: (round(min(v), 3), round(max(v), 3), len(v)) for k, v in by.items()}, file=sys.stderr)
D = np.linalg.norm(X[:, None] - X[None], axis=2); print('distancia mayor entre núcleos %.2f Å; con dos radios de van der Waals del hidrógeno (1,10 Å), %.2f Å' % (D.max(), D.max() + 2.2), file=sys.stderr)
