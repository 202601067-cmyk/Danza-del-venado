# Logos PNG retro: título del juego y logo de inicio. Hechos con la fuente propia + pixel art.
from px import Layer, compose, scale
from fuente import FONT, text_width
from pal import RGB
from PIL import Image
import sys, os

def text_layer(s, k, grad, W=None):
    """Texto escalado xk con degradado vertical (lista de colores de arriba a abajo)."""
    tw = text_width(s, k)
    L = Layer(W or tw + 8, 12 * k + 8)
    ox = ((W or tw + 8) - tw) // 2
    cx = ox
    for c in s:
        rows = FONT.get(c, FONT['?'])
        for ry, r in enumerate(rows):
            for rx, v in enumerate(r):
                if v == '#':
                    for yy in range(k):
                        y = 4 + ry * k + yy
                        t = (ry * k + yy - 2 * k) / (8 * k)
                        col = grad[max(0, min(len(grad) - 1, int(t * len(grad))))]
                        for xx in range(k): L.set(cx + rx * k + xx, y, col)
        cx += (len(rows[0]) + 1) * k
    return L

def grueso(L, col, n):
    for _ in range(n): L.outline(col, diag=True)
    return L

def mascara_tigre_icono():
    L = Layer(36, 34); Y = ('naranja', 'oro', 'oro_claro')
    L.ellipse(18, 18, 14, 13, Y)
    for x in (7, 29): L.ellipse(x, 7, 4, 4, Y); L.ellipse(x, 7.5, 2, 2, 'buganvilia')
    for (x, y) in [(11, 10), (18, 7), (25, 10), (7, 18), (29, 18), (14, 13), (22, 13)]: L.rect(x, y, x + 1, y, 'negro')
    for x in (12, 22): L.rect(x, 15, x + 3, 17, 'luna'); L.rect(x + 2, 16, x + 3, 17, 'negro')
    L.rect(16, 19, 19, 20, 'cafe_negro')
    L.ellipse(18, 26, 7, 4, ('negro', 'vino', 'vino')); L.ellipse(18, 27.5, 4, 2, 'buganvilia')
    for x in (12, 14, 22, 24): L.vline(x, 23, 25, 'cal')
    L.outline('negro')
    return L

def mascara_venado_icono():
    L = Layer(36, 40); B = ('cafe', 'madera', 'piel')
    # astas
    for side in (-1, 1):
        x0 = 18 + side * 6
        for t in range(12): L.set(x0 + side * (t // 3), 12 - t, 'cal'); L.set(x0 + side * (t // 3) + 1, 12 - t, 'piedra_clara')
        for t in range(5): L.set(x0 + side * (3 + t), 6 - t // 2, 'cal'); L.set(x0 + side * 1 - side * t // 2, 5 - t, 'cal')
    for x in (8, 28): L.ellipse(x, 16, 4, 2.6, B)
    L.ellipse(18, 21, 9, 9, B)
    L.poly([(12, 24), (24, 24), (21, 37), (15, 37)], B)
    L.ellipse(18, 35, 4, 3, ('piedra', 'piedra_clara', 'cal')); L.rect(16, 35, 19, 36, 'negro')
    for x in (13, 22): L.rect(x, 19, x + 2, 21, 'turquesa'); L.rect(x + 1, 20, x + 2, 21, 'negro')
    L.vline(18, 14, 30, 'cafe')
    L.outline('negro')
    return L

def tambor_icono():
    L = Layer(30, 30)
    L.ellipse(15, 8, 12, 4.5, ('piedra_clara', 'cal', 'luna'))
    L.rect(3, 8, 27, 24, 'vino'); L.ellipse(15, 24, 12, 4.5, ('vino', 'rojo', 'rojo'))
    L.ellipse(15, 8, 12, 4.5, ('piedra_clara', 'cal', 'luna'))
    for i, x in enumerate(range(4, 27, 4)):
        L.vline(x, 11 + (i % 2) * 2, 24, 'oro'); L.set(x + 1, 17, 'oro_claro')
    L.hline(3, 27, 11, 'oro'); L.hline(3, 27, 23, 'oro')
    L.rect(22, 0, 23, 6, 'madera'); L.rect(25, 1, 26, 6, 'madera')
    L.outline('negro')
    return L

def papel_tira(W, seed=0):
    cols = ['buganvilia', 'oro', 'turquesa', 'lila', 'naranja', 'rojo', 'turq_claro']
    L = Layer(W, 18)
    L.hline(0, W - 1, 1, 'cafe_negro')
    for i, x in enumerate(range(2, W - 8, 11)):
        c = cols[(i + seed) % len(cols)]
        L.rect(x, 2, x + 8, 13, c)
        for (dx, dy) in [(2, 4), (6, 4), (4, 6), (3, 9), (5, 9)]: L.p[x + dx, 2 + dy] = (0, 0, 0, 0)
        for k in range(0, 9, 2): L.p[x + k, 13] = (0, 0, 0, 0)
    return L

def logo_titulo():
    W, H = 340, 132
    base = Layer(W, H)
    t1 = text_layer('TIGRE Y VENADO', 3, ['oro_claro', 'oro_claro', 'oro', 'oro', 'naranja', 'naranja', 'teja'], W)
    sombra = Layer(W, H); sombra.paste(t1, 0, 4); grueso(sombra, 'vino', 2)
    for y in range(H):
        for x in range(W):
            if sombra.on(x, y): sombra.set(x, y, 'vino')
    t1o = Layer(W, H); t1o.paste(t1, 0, 0); grueso(t1o, 'cafe_negro', 1); t1o.outline('negro')
    base.paste(papel_tira(W - 40, 0), 20, 0)
    base.paste(sombra, 0, 18); base.paste(t1o, 0, 18)
    # cinta del subtítulo
    sub = text_layer('¡Las máscaras perdidas!', 2, ['cal', 'cal', 'luna', 'lila_claro'])
    sw = sub.w + 16
    cx = W // 2
    rib = Layer(W, H)
    rib.rect(cx - sw // 2, 70, cx + sw // 2, 96, 'magenta'); rib.hline(cx - sw // 2, cx + sw // 2, 70, 'buganvilia')
    rib.hline(cx - sw // 2, cx + sw // 2, 96, 'vino')
    for side in (-1, 1):   # colas de la cinta
        x0 = cx + side * (sw // 2)
        rib.poly([(x0, 74), (x0 + side * 16, 74), (x0 + side * 10, 84), (x0 + side * 16, 100), (x0, 100)], ('vino', 'magenta', 'magenta'))
    rib.outline('negro')
    base.paste(rib)
    so = Layer(sub.w, sub.h); so.paste(sub); so.outline('vino')
    base.paste(so, cx - sub.w // 2, 69)
    lugar = text_layer('SAN JUAN NONUALCO · LA PAZ', 1, ['turq_claro', 'turq_claro', 'turquesa'])
    lo = Layer(lugar.w, lugar.h); lo.paste(lugar); lo.outline('noche')
    base.paste(lo, cx - lugar.w // 2, 108)
    ti = mascara_tigre_icono(); ve = mascara_venado_icono()
    base.paste(ti, 6, 64); base.paste(ve, W - 42, 58)
    return base

def logo_inicio():
    W, H = 220, 124
    L = Layer(W, H)
    t = text_layer('POCHÍN POCHÍN', 2, ['oro_claro', 'oro', 'oro', 'naranja'])
    to = Layer(t.w, t.h); to.paste(t); grueso(to, 'vino', 1); to.outline('negro')
    dr = tambor_icono()
    big = Layer(60, 60)
    for y in range(30):
        for x in range(30):
            c = dr.p[x, y]
            if c[3]:
                for k in range(4): big.p[x * 2 + k % 2, y * 2 + k // 2] = c
    L.paste(big, W // 2 - 30, 0)
    L.paste(to, W // 2 - to.w // 2, 60)
    s = text_layer('juegos hechos con cariño de pueblo', 1, ['lila_claro', 'lila_claro', 'lila'])
    L.paste(s, W // 2 - s.w // 2, 92)
    s2 = text_layer('Digitalización en Contexto · 2026', 1, ['turq_claro', 'turq_claro', 'turquesa'])
    L.paste(s2, W // 2 - s2.w // 2, 106)
    return L

if __name__ == '__main__':
    out = sys.argv[1]; prev = sys.argv[2]
    os.makedirs(prev, exist_ok=True)
    for n, fn in (('logo_titulo', logo_titulo), ('logo_inicio', logo_inicio)):
        L = fn()
        L.im.save(os.path.join(out, n + '.png'), optimize=True)
        scale(L.im, 4).save(os.path.join(prev, n + '_x4.png'))
    for n, fn in (('icono_tigre', mascara_tigre_icono), ('icono_venado', mascara_venado_icono), ('icono_tambor', tambor_icono)):
        fn().im.save(os.path.join(out, n + '.png'))
    print('ok')
