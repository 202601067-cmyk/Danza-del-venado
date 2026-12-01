# Segunda pasada: colores poco frecuentes pero clave (cal, verdes vivos, turquesa, grises)
import numpy as np, glob, sys, colorsys
from PIL import Image
SRC = sys.argv[1]
px = []
for f in glob.glob(SRC + '/01_Arte_generado_original/*.png') + glob.glob(SRC + '/02_Arte_extraido_del_HTML/*.png'):
    im = Image.open(f).convert('RGB'); im.thumbnail((400, 400))
    px.append(np.asarray(im).reshape(-1, 3))
X = np.concatenate(px).astype(np.float32) / 255
mx = X.max(1); mn = X.min(1); L = (mx + mn) / 2
S = np.where(mx == mn, 0, (mx - mn) / (1 - np.abs(2 * L - 1) + 1e-6))
import math
r, g, b = X.T
H = np.degrees(np.arctan2(math.sqrt(3) * (g - b), 2 * r - g - b)) % 360
def km(sel, k, name):
    Y = X[sel] * 255
    rng = np.random.default_rng(3)
    Y = Y[rng.choice(len(Y), min(20000, len(Y)), replace=False)]
    C = Y[rng.choice(len(Y), k, replace=False)]
    for _ in range(30):
        lab = ((Y[:, None] - C[None]) ** 2).sum(-1).argmin(1)
        for i in range(k):
            m = Y[lab == i]
            if len(m): C[i] = m.mean(0)
    print(name, ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in C], np.bincount(lab, minlength=k))
km((L > 0.78) & (S < 0.6), 4, 'claros/cal')
km((H > 80) & (H < 160) & (S > 0.35) & (L > 0.2) & (L < 0.6), 4, 'verdes vivos')
km((H > 160) & (H < 195) & (S > 0.4) & (L > 0.35), 3, 'turquesas')
km((S < 0.15) & (L > 0.3) & (L < 0.75), 3, 'grises')
