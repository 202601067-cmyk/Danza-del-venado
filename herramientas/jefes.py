# Jefes de leyenda (ficción del juego basada en leyendas salvadoreñas) e invitados especiales.
from px import Layer, compose, scale
from personajes import build_sheet, W, H
from elenco import *
from retratos import fondo, cara, ojos, nariz, boca, hombros, S as RS
import os, sys, math, random

# ------------------------------------------------------------ Siguanaba (48x64, 2 cuadros)
def siguanaba(f):
    L = Layer(48, 64)
    sw = [0, 1][f]
    # pelo largo negro
    L.ellipse(24, 18, 13, 12, ('negro', 'cafe_negro', 'violeta'))
    L.poly([(11, 18), (37, 18), (40 + sw, 46), (8 - sw, 46)], ('negro', 'cafe_negro', 'violeta'))
    # vestido blanco que se vuelve neblina
    L.poly([(15, 28), (33, 28), (40 + sw, 56), (8 - sw, 56)], ('lila_claro', 'cal', 'luna'))
    r = random.Random(f)
    for y in range(52, 64):
        for x in range(6, 42):
            if r.random() < (64 - y) / 16: L.set(x, y, r.choice(['lila_claro', 'cal', 'luna']))
    for y in (36, 44): L.hline(12, 36, y, 'lila_claro')
    # brazos
    L.rect(10 - sw, 30, 13 - sw, 44, 'cal'); L.rect(35 + sw, 30, 38 + sw, 44, 'cal')
    # cara de caballo
    L.poly([(19, 10), (29, 10), (31, 30), (26, 38), (22, 38), (17, 30)], ('cafe', 'madera', 'piel'))
    L.ellipse(24, 35, 5, 3.5, ('cafe_negro', 'cafe', 'madera'))
    L.set(22, 35, 'negro'); L.set(26, 35, 'negro')
    L.rect(20, 17, 21, 18, 'rojo'); L.rect(27, 17, 28, 18, 'rojo'); L.set(20, 17, 'oro'); L.set(27, 17, 'oro')
    for y in range(8, 24): L.set(24, y, 'negro')   # crin
    L.outline('negro')
    return L

def ret_siguanaba():
    b = fondo(41, 'noche', ('violeta', 'petroleo'))
    L = Layer(RS, RS)
    L.ellipse(32, 26, 24, 22, ('negro', 'cafe_negro', 'violeta')); L.rect(8, 26, 56, 64, 'cafe_negro')
    for x in range(8, 57, 5): L.vline(x, 30, 63, 'negro')
    L.poly([(22, 12), (42, 12), (46, 40), (38, 56), (26, 56), (18, 40)], ('cafe', 'madera', 'piel'))
    L.ellipse(32, 52, 10, 7, ('cafe_negro', 'cafe', 'madera')); L.rect(27, 51, 29, 53, 'negro'); L.rect(35, 51, 37, 53, 'negro')
    for x in (24, 36): L.ellipse(x + 2, 26, 3, 2.4, ('vino', 'rojo', 'oro'))
    for y in range(6, 32): L.rect(31, y, 32, y, 'negro')
    v = Layer(RS, RS); v.poly([(12, 56), (52, 56), (60, 64), (4, 64)], ('lila_claro', 'cal', 'luna'))
    return compose(RS, RS, [(b, None), (v, 'negro'), (L, 'negro')])

# ------------------------------------------------------------ Cipitío (32x48, generador + sombrerote)
def sombrerote(spec, d, f, bob):
    L = Layer(W, H); cy = 14 + bob
    R = ('madera', 'oro', 'oro_claro')
    L.ellipse(15.5, cy - 5, 15.4, 3.4, R)
    L.ellipse(15.5, cy - 10, 7.4, 5.2, R)
    for x in range(2, 30, 3): L.set(x, cy - 5, 'madera')
    L.hline(9, 22, cy - 7, 'teja')
    return L
def panza(spec, d, f, bob):
    L = Layer(W, H)
    if d == 'down': L.ellipse(16, 30 + bob, 7.5, 5.5, ('piedra_clara', 'cal', 'luna')); L.set(16, 31 + bob, 'piedra_clara')
    elif d == 'left': L.ellipse(12, 30 + bob, 5.5, 5, ('piedra_clara', 'cal', 'luna'))
    return L
CIPITIO = base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=('cafe', 'piel_sombra', 'piel'),
               top=dict(ramp=('piedra_clara', 'cal', 'luna'), sleeves='short'), bottom=dict(kind='pants', ramp=('piedra_clara', 'cal', 'luna')),
               shoes=('piel_sombra', 'piel', 'piel_clara'), mouth='vino', brow='cafe_negro', extras=[panza, sombrerote])

def ret_cipitio():
    from retratos import persona
    def sombre():
        g = Layer(RS, RS); R = ('madera', 'oro', 'oro_claro')
        g.ellipse(32, 18, 34, 7, R); g.ellipse(32, 9, 15, 9, R); g.rect(17, 13, 47, 16, 'teja')
        for x in range(0, 64, 4): g.set(x, 18, 'madera')
        return g
    return persona(skin=('cafe', 'piel_sombra', 'piel'), pelo=('corto', ('negro', 'cafe_negro', 'cafe')), ropa=('piedra_clara', 'cal', 'luna'),
                   boca_t='abierta', mirada=2, fondo_c=('violeta', ('noche', 'morado')), seed=42, extra=sombre)

# ------------------------------------------------------------ Cadejo negro (64x40, 3 cuadros mirando a la izquierda)
def cadejo(f):
    L = Layer(64, 40)
    N = ('negro', 'noche', 'violeta')
    pata = [(0, 0), (-3, 3), (3, -3)][f]
    L.ellipse(36, 20, 18, 9, N)                              # cuerpo
    L.poly([(52, 16), (62, 8 + f), (60, 14), (54, 20)], N)   # cola
    for (x, dx) in ((24, pata[0]), (30, pata[1]), (44, pata[1]), (50, pata[0])):
        L.rect(x + dx, 26, x + dx + 3, 35, 'noche'); L.rect(x + dx - 1, 35, x + dx + 3, 37, 'piedra')  # pezuñas de cabro
    L.ellipse(14, 15, 10, 8, N)                              # cabeza
    L.poly([(2, 15), (10, 13), (10, 21), (3, 20)], N)        # hocico
    L.poly([(14, 4), (19, 0), (20, 9)], N); L.poly([(9, 5), (12, 1), (15, 8)], N)  # orejas
    L.rect(9, 12, 11, 14, 'rojo'); L.set(10, 12, 'oro'); L.rect(15, 12, 17, 14, 'rojo'); L.set(16, 12, 'oro')
    L.hline(3, 9, 20, 'cal'); L.set(4, 21, 'cal'); L.set(7, 21, 'cal')
    for k in range(6): L.set(20 + k * 2, 22 + (k % 2), 'piedra_clara')   # cadena
    L.outline('negro')
    return L

def ret_cadejo():
    b = fondo(43, 'noche', ('violeta', 'vino'))
    L = Layer(RS, RS); N = ('negro', 'noche', 'violeta')
    L.ellipse(32, 36, 24, 22, N)
    L.poly([(12, 18), (20, 0), (26, 20)], N); L.poly([(52, 18), (44, 0), (38, 20)], N)
    L.ellipse(32, 50, 12, 9, N)
    L.ellipse(32, 46, 4, 3, 'negro')
    for x in (22, 42): L.ellipse(x, 32, 4, 3, ('vino', 'rojo', 'oro')); L.set(x, 31, 'oro_claro')
    for x in range(22, 44, 4): L.vline(x, 56, 59, 'cal')
    for k in range(10): L.ellipse(8 + k * 5, 62, 2, 1.5, ('piedra', 'piedra_clara', 'luna'))
    return compose(RS, RS, [(b, None), (L, 'negro')])

def honda():
    L = Layer(24, 24)
    L.rect(11, 12, 13, 22, 'madera'); L.vline(13, 12, 22, 'cafe')
    for i in range(7): L.set(11 - i, 12 - i, 'madera'); L.set(10 - i, 12 - i, 'madera'); L.set(13 + i, 12 - i, 'madera'); L.set(14 + i, 12 - i, 'cafe')
    for x in range(4, 21): L.set(x, 5 + abs(x - 12) // 4, 'rojo')
    L.rect(10, 8, 14, 10, 'cafe')
    L.outline('negro')
    return L

# ------------------------------------------------------------ invitados especiales (cameos)
def gorra(col=('vino', 'rojo', 'buganvilia'), reves=False):
    def fn(spec, d, f, bob):
        L = Layer(W, H); cy = 14 + bob
        L.ellipse(15.5, cy - 5, 8.6, 4.2, col)
        if d == 'down' and not reves: L.rect(8, cy - 3, 23, cy - 2, col[0])
        if d == 'up' and reves: L.rect(8, cy - 3, 23, cy - 2, col[0])
        if d == 'left': L.rect(3 if not reves else 20, cy - 3, 12 if not reves else 27, cy - 2, col[0])
        return L
    return fn
def lentes(col='negro'):
    def fn(spec, d, f, bob):
        L = Layer(W, H); cy = 14 + bob
        if d == 'down': L.rect(9, cy, 13, cy + 2, col); L.rect(18, cy, 22, cy + 2, col); L.hline(13, 18, cy, col)
        elif d == 'left': L.rect(8, cy, 12, cy + 2, col)
        return L
    return fn
def barba(col='negro'):
    def fn(spec, d, f, bob):
        L = Layer(W, H); cy = 14 + bob
        if d == 'down':
            for y in range(cy + 3, cy + 8):
                w = 6 - max(0, y - cy - 5) * 2
                L.hline(16 - w, 15 + w, y, col)
            L.hline(13, 18, cy + 5, 'vino')
        elif d == 'left': L.rect(8, cy + 3, 14, cy + 7, col)
        return L
    return fn
def audifonos(col=('azul', 'lavanda', 'turq_claro')):
    def fn(spec, d, f, bob):
        L = Layer(W, H); cy = 14 + bob
        if d in ('down', 'up'):
            for x in range(8, 24): L.set(x, cy - 8 - (3 if 11 < x < 20 else (2 if 9 < x < 22 else 0)), col[0])
            L.rect(6, cy - 1, 8, cy + 3, col[1]); L.rect(23, cy - 1, 25, cy + 3, col[1])
        else: L.rect(16, cy - 1, 19, cy + 3, col[1]); L.vline(17, cy - 10, cy - 1, col[0])
        return L
    return fn
def corbata(spec, d, f, bob):
    L = Layer(W, H)
    if d == 'down': L.rect(15, 22 + bob, 16, 30 + bob, 'noche'); L.rect(14, 23 + bob, 17, 24 + bob, 'noche')
    return L
def alas(spec, d, f, bob):
    L = Layer(W, H); a = [0, 1, -1][f]
    for side in (-1, 1):
        x0 = 15.5 + side * 8
        L.ellipse(x0 + side * 6, 26 + bob - a, 7, 9, ('lila_claro', 'cal', 'luna'))
        for k in range(3): L.hline(int(x0 + side * (2 + k * 3)) - 1, int(x0 + side * (2 + k * 3)) + 1, 30 + bob + k * 2 - a, 'lila_claro')
    return L
def aureola(spec, d, f, bob):
    L = Layer(W, H); cy = 14 + bob
    L.ellipse(15.5, cy - 11, 7, 1.6, ('naranja', 'oro', 'oro_claro'))
    L.ellipse(15.5, cy - 11, 4.6, 0.6, ('naranja', 'oro', 'oro')) if False else None
    for x in range(12, 20): L.set(x, cy - 11, None) if False else None
    return L

PM = ('cafe', 'piel_sombra', 'piel')
CAMEOS = {
    'driver':    base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=PM, top=dict(ramp=('negro', 'noche', 'violeta'), sleeves='short'),
                      bottom=dict(kind='pants', ramp=('azul', 'lavanda', 'turq_claro')), extras=[gorra(('vino', 'rojo', 'buganvilia')), lentes()]),
    'nucatron':  base(hair=dict(style='corto', ramp=('cafe_negro', 'cafe', 'madera')), top=dict(ramp=('petroleo', 'turquesa', 'turq_claro'), sleeves='long'),
                      bottom=dict(kind='pants', ramp=('noche', 'violeta', 'morado')), extras=[audifonos()]),
    'hno_fausto': base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=PM, top=dict(ramp=('lila_claro', 'cal', 'luna'), sleeves='long'),
                      bottom=dict(kind='pants', ramp=('negro', 'noche', 'violeta')), extras=[corbata, lentes('cafe_negro')]),
    'rene':      base(hair=dict(style='corto', ramp=('cafe_negro', 'cafe', 'madera')), top=dict(ramp=('azul', 'lavanda', 'turq_claro'), sleeves='short'),
                      bottom=dict(kind='pants', ramp=('cafe_negro', 'cafe', 'madera')), bigote='cafe_negro', extras=[lentes()]),
    'yeik':      base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=PM, top=dict(ramp=('violeta', 'morado', 'lila'), sleeves='long'),
                      bottom=dict(kind='pants', ramp=('negro', 'noche', 'violeta')), extras=[gorra(('azul', 'lavanda', 'turq_claro'), reves=True)]),
    'fernanfloo': base(hair=dict(style='corto', ramp=('cafe', 'madera', 'teja')), top=dict(ramp=('azul', 'lavanda', 'turq_claro'), sleeves='long'),
                      bottom=dict(kind='pants', ramp=('noche', 'violeta', 'morado')), extras=[audifonos(('rojo', 'buganvilia', 'oro_claro'))]),
    'cocolito':  base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=PM, top=dict(ramp=('naranja', 'oro', 'oro_claro'), sleeves='short'),
                      bottom=dict(kind='pants', ramp=('verde_osc', 'verde', 'pasto'))),
    'techis':    base(hair=dict(style='bob', ramp=('negro', 'cafe_negro', 'cafe')), top=dict(ramp=('lila_claro', 'cal', 'luna'), sleeves='puff'),
                      bottom=dict(kind='skirt', ramp=('lila_claro', 'cal', 'luna')), extras_atras=[alas], extras=[aureola]),
    'komanche':  base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=PM, top=dict(ramp=('lila_claro', 'cal', 'luna'), sleeves='short'),
                      bottom=dict(kind='pants', ramp=('lila_claro', 'cal', 'luna')), extras_atras=[alas], extras=[gorra(('lila_claro', 'cal', 'luna')), aureola]),
    'wichito':   base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=PM, top=dict(ramp=('vino', 'rojo', 'buganvilia'), sleeves='short'),
                      bottom=dict(kind='pants', ramp=('azul', 'lavanda', 'turq_claro')), bigote='negro', extras=[gorra(('oro', 'oro_claro', 'cal'))]),
    'choli':     base(hair=dict(style='bob', ramp=('cafe_negro', 'cafe', 'madera')), top=dict(ramp=('magenta', 'buganvilia', 'piel_clara'), sleeves='puff'),
                      bottom=dict(kind='long_skirt', ramp=('petroleo', 'turquesa', 'turq_claro')), earrings='oro'),
    'bukele':    base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), top=dict(ramp=('negro', 'noche', 'violeta'), sleeves='long'),
                      bottom=dict(kind='pants', ramp=('negro', 'noche', 'violeta')), extras=[gorra(('negro', 'noche', 'violeta'), reves=True), barba('cafe_negro')]),
}

if __name__ == '__main__':
    out = sys.argv[1]
    from PIL import Image
    for nombre, fn, w, h, n in (('siguanaba', siguanaba, 48, 64, 2), ('cadejo', cadejo, 64, 40, 3)):
        sh = Image.new('RGBA', (w * n, h))
        for f in range(n): sh.paste(fn(f).im, (f * w, 0))
        sh.save(os.path.join(out, 'jefe_%s.png' % nombre))
    sp = dict(CIPITIO); sp['name'] = 'cipitio'; build_sheet(sp).save(os.path.join(out, 'spr_cipitio.png'))
    ret_siguanaba().im.save(os.path.join(out, 'ret_siguanaba.png'))
    ret_cipitio().im.save(os.path.join(out, 'ret_cipitio.png'))
    ret_cadejo().im.save(os.path.join(out, 'ret_cadejo.png'))
    honda().im.save(os.path.join(out, 'obj2_honda.png'))
    for k, s in CAMEOS.items():
        s = dict(s); s['name'] = k; build_sheet(s).save(os.path.join(out, 'spr_cam_%s.png' % k))
    print('ok')
