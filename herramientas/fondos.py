# Recorta y optimiza los fondos pintados originales a 480x270 (resolución interna del juego).
# Los atlas originales pesan ~3 MB; cada escena final pesa ~60-120 KB.
from PIL import Image
import sys, os
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
A1 = Image.open(os.path.join(SRC, '01_Arte_generado_original', 'Atlas de plazas, máscaras y flores lunares.png')).convert('RGB')
A2 = Image.open(os.path.join(SRC, '01_Arte_generado_original', 'Atlas pixelado de aventuras salvadoreñas.png')).convert('RGB')
COVER = Image.open(os.path.join(SRC, '01_Arte_generado_original', 'La linterna y el ciervo mágico.png')).convert('RGB')
q1w, q1h = A1.width // 2, A1.height // 2
q2w, q2h = A2.width // 2, A2.height // 2
def crop16x9(im, box, xoff=0.5, yoff=0.5, inset=3):
    x0, y0, x1, y1 = box
    x0 += inset; y0 += inset; x1 -= inset; y1 -= inset
    w, h = x1 - x0, y1 - y0
    if w / h > 16 / 9:
        nw = int(h * 16 / 9); x0 = x0 + int((w - nw) * xoff); x1 = x0 + nw
    else:
        nh = int(w * 9 / 16); y0 = y0 + int((h - nh) * yoff); y1 = y0 + nh
    return im.crop((x0, y0, x1, y1))
escenas = {
    'plaza':    (A1, (0, 0, q1w, q1h), 0.5, 0.5),
    'museo':    (A1, (q1w, 0, A1.width, q1h), 0.5, 0.5),
    'taller':   (A1, (0, q1h, q1w, A1.height), 0.4, 0.5),
    'bosque':   (A1, (q1w, q1h, A1.width, A1.height), 0.5, 0.5),
    'azotea':   (A2, (0, 0, q2w, q2h), 0.5, 0.35),
    'quebrada': (A2, (q2w, 0, A2.width, q2h), 0.5, 0.4),
    'cueva':    (A2, (0, q2h, q2w, A2.height), 0.5, 0.45),
    'funcion':  (A2, (q2w, q2h, A2.width, A2.height), 0.5, 0.35),
}
for n, (im, box, xo, yo) in escenas.items():
    c = crop16x9(im, box, xo, yo).resize((480, 270), Image.LANCZOS)
    c = c.quantize(colors=160, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    p = os.path.join(OUT, 'fondo_%s.png' % n); c.save(p, optimize=True)
    print(n, os.path.getsize(p) // 1024, 'KB')
c = COVER.resize((480, 270), Image.LANCZOS).quantize(colors=200, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
c.save(os.path.join(OUT, 'portada.png'), optimize=True); print('portada', os.path.getsize(os.path.join(OUT, 'portada.png')) // 1024, 'KB')
