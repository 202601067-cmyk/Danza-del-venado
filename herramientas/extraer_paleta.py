# Extrae candidatos de color de las imágenes originales con k-means (numpy puro).
import numpy as np, glob, sys
from PIL import Image
SRC = sys.argv[1]
files = glob.glob(SRC + '/01_Arte_generado_original/*.png')
rng = np.random.default_rng(7)
samples = []
for f in files:
    im = Image.open(f).convert('RGB')
    im.thumbnail((400, 400))
    a = np.asarray(im).reshape(-1, 3).astype(np.float32)
    idx = rng.choice(len(a), size=min(25000, len(a)), replace=False)
    samples.append(a[idx])
X = np.concatenate(samples)
# quitar fondo negro puro del sheet de sprites
X = X[(X.sum(1) > 25)]
K = 64
C = X[rng.choice(len(X), K, replace=False)]
for it in range(40):
    d = ((X[:, None, :] - C[None]) ** 2).sum(-1)
    lab = d.argmin(1)
    for k in range(K):
        m = X[lab == k]
        if len(m): C[k] = m.mean(0)
cnt = np.bincount(lab, minlength=K)
order = np.argsort(-cnt)
import colorsys
rows = []
for k in order:
    r, g, b = C[k]
    h, l, s = colorsys.rgb_to_hls(r/255, g/255, b/255)
    rows.append((int(h*360), int(l*100), int(s*100), '#%02x%02x%02x' % (int(r), int(g), int(b)), int(cnt[k])))
rows.sort()
for r in rows: print(r)
# hoja visual
sw = Image.new('RGB', (8*40, 8*40))
from PIL import ImageDraw
d = ImageDraw.Draw(sw)
for i, r in enumerate(rows):
    x, y = (i % 8)*40, (i//8)*40
    d.rectangle([x, y, x+39, y+39], fill=r[3])
    d.text((x+2, y+28), r[3][1:], fill='white' if r[1] < 50 else 'black')
sw.save('/tmp/claude-0/-home-user/fa2becba-7ef1-5ff0-8d2b-9cf729ef51b2/scratchpad/kmeans64.png')
