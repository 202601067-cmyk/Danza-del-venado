# Retratos 64x64 para la caja de diálogo. Fondo verde "fieltro" como los retratos originales.
from px import Layer, compose, scale
import random
S = 64

def fondo(seed=1, base='verde_osc', tex=('verde', 'petroleo')):
    L = Layer(S, S)
    L.rect(0, 0, S - 1, S - 1, base)
    rnd = random.Random(seed)
    for _ in range(140):
        x, y = rnd.randrange(S), rnd.randrange(S)
        L.set(x, y, tex[rnd.randrange(2)])
    return L

def cara(L, sk, cx=32, cy=31, rx=13.5, ry=15.5):
    """Cara con sombreado suave: base amplia, sombra sólo en el borde derecho y la barbilla."""
    for y in range(int(cy - ry - 1), int(cy + ry + 2)):
        for x in range(int(cx - rx - 1), int(cx + rx + 2)):
            nx = (x + 0.5 - cx) / rx; ny = (y + 0.5 - cy) / ry
            t = max(0, ny - 0.5) / 0.5
            w = 1 - 0.38 * t * t           # mandíbula más fina
            if ny > 0 and abs(nx) > w: continue
            if nx * nx + ny * ny > 1: continue
            col = sk[1]
            if nx > 0.70 - 0.15 * max(0, ny) or ny > 0.86 or (nx > 0.45 and ny > 0.55): col = sk[0]
            elif -0.75 < nx < -0.35 and -0.5 < ny < 0.15: col = sk[2]
            L.set(x, y, col)

def ojos(L, y=30, xs=(23, 37), iris='cafe', mirada=1, cerrar=False):
    for x in xs:
        if cerrar:
            L.hline(x, x + 4, y + 2, 'negro'); L.set(x, y + 1, 'negro'); L.set(x + 4, y + 1, 'negro'); continue
        L.rect(x, y, x + 4, y + 3, 'luna')
        ix = x + 1 + mirada
        L.rect(ix, y, ix + 2, y + 3, iris); L.rect(ix + 1, y + 1, ix + 2, y + 3, 'cafe_negro')
        L.set(ix, y, 'luna')
        L.hline(x - 1, x + 5, y - 1, 'negro'); L.set(x - 1, y, 'negro')

def nariz(L, cx=32, y=35, sh='piel_sombra', lt='piel_clara'):
    L.set(cx + 1, y, sh); L.set(cx + 1, y + 1, sh); L.hline(cx - 1, cx + 1, y + 2, sh); L.set(cx - 1, y, lt)

def boca(L, cx=32, y=40, tipo='sonrisa'):
    if tipo == 'sonrisa':
        L.hline(cx - 3, cx + 3, y, 'vino'); L.set(cx - 4, y - 1, 'vino'); L.set(cx + 4, y - 1, 'vino')
        L.hline(cx - 2, cx + 2, y + 1, 'piel_sombra')
    elif tipo == 'picara':
        L.hline(cx - 2, cx + 3, y, 'vino'); L.set(cx + 4, y - 1, 'vino'); L.set(cx - 3, y, 'vino')
        L.hline(cx - 1, cx + 2, y + 1, 'piel_sombra')
    elif tipo == 'abierta':
        L.rect(cx - 3, y - 1, cx + 3, y + 2, 'vino'); L.hline(cx - 2, cx + 2, y - 1, 'cal'); L.hline(cx - 1, cx + 1, y + 2, 'buganvilia')

def hombros(L, ramp, y0=50):
    L.poly([(14, y0), (50, y0), (60, 64), (4, 64)], ramp)

# ------------------------------------------------------------------ MAR
def mar():
    sk = ('piel_sombra', 'piel', 'piel_clara')
    pelo = ('negro', 'cafe_negro', 'cafe')
    back = fondo(3)
    hair_b = Layer(S, S)
    hair_b.ellipse(32, 27, 20, 19, pelo)
    hair_b.rect(12, 28, 52, 46, 'cafe_negro')
    for x in range(12, 53, 4):  # puntas onduladas
        hair_b.rect(x, 46, x + 2, 48, 'cafe_negro'); hair_b.set(x + 1, 49, 'cafe_negro')
    hair_b.vline(12, 28, 46, 'negro'); hair_b.vline(52, 28, 46, 'negro')
    cuerpo = Layer(S, S)
    hombros(cuerpo, ('petroleo', 'turquesa', 'turq_claro'), 50)
    # mangas abullonadas
    cuerpo.ellipse(10, 56, 8, 6, ('petroleo', 'turquesa', 'turq_claro'))
    cuerpo.ellipse(54, 56, 8, 6, ('petroleo', 'turquesa', 'turquesa'))
    for x in range(20, 46, 3): cuerpo.set(x, 61, 'turq_claro'); cuerpo.set(x + 1, 62, 'cal')
    cuello = Layer(S, S)
    cuello.rect(26, 42, 38, 52, 'piel_sombra'); cuello.rect(27, 42, 33, 50, 'piel')
    panuelo = Layer(S, S)
    panuelo.poly([(18, 49), (46, 49), (32, 63)], ('vino', 'rojo', 'rojo'))
    panuelo.rect(24, 47, 40, 51, 'rojo'); panuelo.ellipse(32, 51, 4, 3, ('vino', 'rojo', 'rojo'))
    panuelo.hline(26, 30, 48, 'naranja')
    head = Layer(S, S)
    cara(head, sk)
    head.ellipse(18.5, 33, 2.5, 3.5, sk); head.ellipse(45.5, 33, 2.5, 3.5, ('piel_sombra', 'piel_sombra', 'piel'))
    rasgos = Layer(S, S)
    ojos(rasgos, 30, (23, 36), mirada=2)
    rasgos.hline(22, 27, 26, 'cafe_negro'); rasgos.hline(36, 41, 25, 'cafe_negro'); rasgos.set(41, 26, 'cafe_negro')
    nariz(rasgos); boca(rasgos, 33, 41, 'picara')
    for (x, y) in [(21, 36), (24, 37), (39, 36), (42, 37), (22, 38)]: rasgos.set(x, y, 'piel_sombra')
    rasgos.hline(20, 23, 35, 'piel_clara'); rasgos.hline(40, 43, 35, 'piel_clara')
    hair_f = Layer(S, S)
    hair_f.ellipse(32, 19, 18, 9.5, ('cafe_negro', 'cafe_negro', 'cafe_negro'))
    for (x, tip, dx) in [(17, 30, 1), (22, 27, 2), (28, 25, 1), (34, 26, 2), (40, 27, 3), (46, 31, 2)]:
        hair_f.poly([(x - 5, 17), (x + 5, 17), (x + dx, tip)], 'cafe_negro')
    hair_f.rect(13, 22, 18, 46, 'cafe_negro'); hair_f.rect(46, 22, 51, 46, 'cafe_negro')
    hair_f.vline(51, 22, 46, 'negro')
    for (x0, x1, y) in [(19, 23, 14), (22, 26, 13), (27, 29, 13), (36, 40, 13), (40, 42, 14)]:
        hair_f.hline(x0, x1, y, 'cafe')
    for (x, y0, y1) in [(15, 26, 40), (24, 18, 22), (31, 18, 21), (44, 19, 23), (48, 26, 38)]:
        hair_f.vline(x, y0, y1, 'negro')
    hair_f.set(16, 24, 'cafe'); hair_f.set(16, 25, 'cafe')
    # flor de buganvilia/hibisco en el pelo
    flor = Layer(S, S)
    for dx, dy in [(0, -2), (2, 0), (0, 2), (-2, 0)]:
        flor.ellipse(48 + dx, 18 + dy, 1.8, 1.8, ('vino', 'rojo', 'buganvilia'))
    flor.set(48, 18, 'oro_claro')
    img = compose(S, S, [(back, None), (hair_b, None), (cuerpo, 'negro'), (cuello, None), (panuelo, 'negro'),
                         (head, 'negro'), (rasgos, None), (hair_f, None), (flor, 'negro')])
    return img

# --------------------------------------------------------------- ABUELA
def abuela():
    sk = ('piel_sombra', 'piel', 'piel_clara')
    canas = ('piedra_clara', 'lila_claro', 'luna')
    back = fondo(5)
    cuerpo = Layer(S, S)
    hombros(cuerpo, ('violeta', 'morado', 'lila'), 50)
    # bordado de flores en el cuello de la blusa
    for i, x in enumerate(range(18, 48, 5)):
        c = 'rojo' if i % 2 == 0 else 'naranja'
        cuerpo.ellipse(x, 57, 1.7, 1.7, (c, c, 'oro_claro')); cuerpo.set(x + 2, 59, 'pasto'); cuerpo.set(x - 2, 59, 'pasto')
    cuerpo.hline(16, 48, 53, 'lila_claro')
    rebozo = Layer(S, S)
    rebozo.poly([(0, 50), (16, 48), (22, 64), (0, 64)], ('magenta', 'morado', 'morado'))
    rebozo.poly([(64, 50), (48, 48), (42, 64), (64, 64)], ('magenta', 'morado', 'morado'))
    for y in range(49, 64, 3):
        for x in range(S):
            if rebozo.on(x, y): rebozo.set(x, y, 'buganvilia' if y % 2 else 'magenta')
    cuello = Layer(S, S)
    cuello.rect(26, 42, 38, 52, 'piel_sombra'); cuello.rect(27, 42, 33, 50, 'piel')
    cuello.hline(27, 31, 46, 'piel_sombra')
    head = Layer(S, S)
    cara(head, sk, cy=32)
    head.ellipse(18.5, 34, 2.5, 3.5, sk); head.ellipse(45.5, 34, 2.5, 3.5, ('piel_sombra', 'piel_sombra', 'piel'))
    rasgos = Layer(S, S)
    ojos(rasgos, 31, (23, 36), iris='cafe', mirada=1)
    rasgos.hline(22, 27, 27, 'piedra_clara'); rasgos.hline(36, 41, 27, 'piedra_clara')
    for (x, y) in [(21, 33), (22, 34), (42, 33), (41, 34), (25, 36), (39, 36), (27, 44), (37, 44), (26, 42), (38, 42)]:
        rasgos.set(x, y, 'piel_sombra')
    nariz(rasgos, 32, 36); boca(rasgos, 32, 42, 'sonrisa')
    rasgos.hline(20, 23, 38, 'piel_clara'); rasgos.hline(41, 44, 38, 'piel_clara')
    aretes = Layer(S, S)
    for x in (18, 46):
        aretes.ellipse(x, 41, 2.2, 2.6, ('naranja', 'oro', 'oro_claro'))
        aretes.set(x, 41, None) if False else aretes.p.__setitem__((x, 41), (0, 0, 0, 0))
    pelo = Layer(S, S)
    pelo.ellipse(32, 19, 17.5, 8, ('piedra_clara', 'lila_claro', 'lila_claro'))
    pelo.poly([(14, 18), (27, 19), (19, 27), (15, 34)], ('piedra_clara', 'lila_claro', 'luna'))
    pelo.poly([(50, 18), (37, 19), (45, 27), (49, 34)], ('piedra_clara', 'piedra_clara', 'lila_claro'))
    pelo.vline(32, 13, 22, 'piedra_clara')
    import math
    for k in range(4):   # mechones curvos hacia los lados
        for t in range(12):
            a = t / 11
            x1 = 31 - a * (15 - k * 2); y1 = 13 + k * 2 + a * a * 9
            x2 = 33 + a * (14 - k * 2)
            pelo.set(round(x1), round(y1), 'piedra_clara' if k % 2 else 'luna')
            pelo.set(round(x2), round(y1), 'piedra_clara')
    trenza = Layer(S, S)
    trenza.ellipse(32, 10, 15, 3.6, ('piedra_clara', 'lila_claro', 'luna'))
    for x in range(18, 46, 4):     # textura de trenza
        trenza.set(x, 9, 'piedra_clara'); trenza.set(x + 1, 10, 'piedra_clara'); trenza.set(x + 2, 11, 'piedra_clara')
        trenza.set(x + 2, 13, 'piedra_clara'); trenza.set(x + 3, 12, 'piedra_clara')
        trenza.set(x, 11, 'luna'); trenza.set(x + 1, 12, 'luna')
    img = compose(S, S, [(back, None), (cuerpo, 'negro'), (rebozo, 'negro'), (cuello, None), (head, 'negro'),
                         (rasgos, None), (pelo, 'negro'), (trenza, 'negro'), (aretes, 'negro')])
    return img

# ---------------------------------------------------------------- TIGRE
def tigre():
    Y = ('naranja', 'oro', 'oro_claro')
    back = fondo(9, 'violeta', ('noche', 'morado'))
    cuerpo = Layer(S, S)
    hombros(cuerpo, Y, 50)
    for (x, y) in [(10, 58), (18, 55), (27, 60), (40, 56), (48, 60), (54, 55), (33, 54), (22, 62), (44, 62)]:
        cuerpo.ellipse(x, y, 1.8, 1.4, 'cafe_negro'); cuerpo.set(x, y, 'naranja')
    head = Layer(S, S)
    head.ellipse(32, 30, 22, 20, Y, hi=0.45, lo=-0.4)
    orejas = Layer(S, S)
    for x in (13, 51):
        orejas.ellipse(x, 12, 6, 6, Y); orejas.ellipse(x, 13, 3, 3, ('vino', 'buganvilia', 'buganvilia'))
    deco = Layer(S, S)
    # manchas
    for (x, y) in [(20, 18), (30, 13), (40, 17), (14, 30), (50, 30), (24, 22), (44, 23), (35, 20), (17, 39), (47, 39)]:
        deco.ellipse(x, y, 2.2, 1.6, 'negro'); deco.set(x, y, 'cafe_negro')
    # ojos grandes
    for x in (23, 41):
        deco.ellipse(x, 28, 5, 4.4, ('lila_claro', 'luna', 'luna'))
        deco.ellipse(x + 1, 28.5, 2.4, 2.8, 'negro'); deco.set(x, 27, 'luna')
        deco.hline(x - 5, x + 4, 23, 'negro'); deco.set(x - 5, 24, 'negro')
    # hocico
    deco.ellipse(32, 38, 10, 5, ('oro', 'oro_claro', 'cal'))
    deco.rect(29, 33, 35, 36, 'piel_sombra'); deco.rect(30, 33, 34, 34, 'cafe_negro')
    # boca abierta con colmillos y lengua
    deco.ellipse(32, 46, 11, 6.5, ('negro', 'vino', 'vino'))
    deco.ellipse(32, 49, 6, 3.5, ('magenta', 'buganvilia', 'buganvilia'))
    for x in (23, 26, 38, 41):
        deco.vline(x, 41, 44, 'cal'); deco.vline(x + 1, 41, 43, 'luna')
    for x in (16, 18, 46, 48):
        deco.hline(x - 6 if x < 32 else x, x if x < 32 else x + 6, 38 + (x % 3), 'cal')
    img = compose(S, S, [(back, None), (cuerpo, 'negro'), (orejas, 'negro'), (head, 'negro'), (deco, None)])
    return img

if __name__ == '__main__':
    import sys, os
    out = sys.argv[1]
    for n, fn in (('mar', mar), ('abuela', abuela), ('tigre', tigre)):
        fn().im.save(os.path.join(out, 'ret_%s.png' % n))
    print('ok')

# ======================================================================= PASO 2
from mascaras import Esc, DIBUJOS
import mascaras

def persona(skin=('piel_sombra', 'piel', 'piel_clara'), pelo=None, ropa=('violeta', 'morado', 'lila'), fondo_c=('verde_osc', ('verde', 'petroleo')),
            gorro=None, bigote=None, cejas='cafe_negro', mirada=1, boca_t='sonrisa', viejo=False, patron=None, panuelo=None,
            aretes=None, seed=11, extra=None):
    back = fondo(seed, fondo_c[0], fondo_c[1])
    capas = [(back, None)]
    atras = Layer(S, S)
    if gorro and gorro[0] == 'capucha':
        _, ramp, orejas, manchas = gorro
        atras.ellipse(32, 30, 23, 24, ramp)
        if orejas == 'perro':
            for x in (8, 56): atras.ellipse(x, 34, 6, 14, (ramp[0], ramp[0], ramp[0]))
        capas.append((atras, 'negro'))
    elif gorro and gorro[0] == 'mantilla':
        atras.poly([(8, 14), (56, 14), (62, 64), (2, 64)], ('lila_claro', 'cal', 'luna'))
        for y in range(18, 64, 4):
            for x in range(4, 62, 3):
                if atras.on(x, y): atras.set(x, y, 'lila_claro')
        capas.append((atras, 'negro'))
    elif pelo and pelo[0] in ('largo',):
        atras.ellipse(32, 28, 19, 19, pelo[1]); atras.rect(13, 28, 51, 46, pelo[1][1]); capas.append((atras, None))
    cuerpo = Layer(S, S); hombros(cuerpo, ropa, 50)
    if patron == 'tigre':
        for (x, y) in [(10, 58), (18, 55), (27, 60), (40, 56), (48, 60), (54, 55), (33, 54), (22, 62), (44, 62)]:
            cuerpo.ellipse(x, y, 1.8, 1.4, 'cafe_negro')
    elif patron == 'venado':
        for (x, y) in [(12, 58), (20, 55), (44, 56), (52, 60), (30, 61), (38, 59)]:
            cuerpo.ellipse(x, y, 1.8, 1.4, 'piel_clara')
    elif patron == 'saco':
        cuerpo.poly([(26, 50), (38, 50), (32, 64)], ('piedra_clara', 'cal', 'luna')); cuerpo.poly([(30, 52), (34, 52), (32, 62)], 'rojo')
    elif patron == 'bordado':
        for i, x in enumerate(range(18, 48, 5)):
            c = 'rojo' if i % 2 == 0 else 'oro'
            cuerpo.ellipse(x, 57, 1.6, 1.6, (c, c, 'oro_claro'))
    elif patron == 'guayabera':
        for x in (22, 42): cuerpo.vline(x, 52, 63, 'piedra_clara')
        for y in (55, 59): cuerpo.set(32, y, 'piedra')
    capas.append((cuerpo, 'negro'))
    cuello = Layer(S, S); cuello.rect(26, 42, 38, 52, skin[0]); cuello.rect(27, 42, 33, 50, skin[1]); capas.append((cuello, None))
    if panuelo:
        pa = Layer(S, S); pa.poly([(20, 49), (44, 49), (32, 60)], panuelo); pa.rect(24, 47, 40, 51, panuelo[1]); capas.append((pa, 'negro'))
    head = Layer(S, S); cara(head, skin)
    head.ellipse(18.5, 33, 2.5, 3.5, skin); head.ellipse(45.5, 33, 2.5, 3.5, (skin[0], skin[0], skin[1]))
    capas.append((head, 'negro'))
    r = Layer(S, S)
    ojos(r, 30, (23, 36), mirada=mirada)
    if cejas: r.hline(22, 27, 26, cejas); r.hline(36, 41, 26, cejas)
    nariz(r, 32, 35, skin[0], skin[2])
    if viejo:
        for (x, y) in [(21, 33), (22, 34), (42, 33), (41, 34), (25, 37), (39, 37), (27, 44), (37, 44)]: r.set(x, y, skin[0])
    if bigote:
        r.ellipse(27, 39.5, 5, 1.8, bigote); r.ellipse(37, 39.5, 5, 1.8, bigote)
        boca(r, 32, 43, boca_t)
    else: boca(r, 32, 41, boca_t)
    r.hline(20, 23, 35, skin[2]); r.hline(40, 43, 35, skin[2])
    capas.append((r, None))
    frente = Layer(S, S)
    if pelo and pelo[0] == 'corto':
        frente.ellipse(32, 20, 16, 7.5, pelo[1]); frente.rect(16, 20, 19, 31, pelo[1][1]); frente.rect(45, 20, 48, 31, pelo[1][0])
        frente.hline(22, 30, 14, pelo[1][2])
    elif pelo and pelo[0] == 'mono':
        frente.ellipse(32, 20, 16, 7.5, pelo[1]); frente.rect(16, 20, 19, 30, pelo[1][1]); frente.rect(45, 20, 48, 30, pelo[1][0])
        frente.ellipse(32, 9, 8, 5, pelo[1]); frente.hline(23, 31, 14, pelo[1][2])
    capas.append((frente, None))
    if gorro:
        g = Layer(S, S)
        if gorro[0] == 'sombrero':
            ramp, banda = gorro[1], gorro[2]
            g.ellipse(32, 19, 30, 5.5, ramp); g.ellipse(32, 11, 14, 8, ramp); g.rect(18, 14, 46, 17, banda)
        elif gorro[0] == 'capucha':
            _, ramp, orejas, manchas = gorro
            g.ellipse(32, 15, 21, 8, ramp); g.rect(12, 15, 18, 46, ramp[1]); g.rect(46, 15, 52, 46, ramp[0])
            if orejas == 'gato':
                for x in (13, 51): g.ellipse(x, 8, 6, 6, ramp); g.ellipse(x, 9, 3, 3, ('vino', 'buganvilia', 'buganvilia'))
            elif orejas == 'venado':
                g.poly([(2, 14), (16, 10), (14, 18)], ramp); g.poly([(62, 14), (48, 10), (50, 18)], ramp)
            if manchas:
                for (x, y) in [(20, 12), (30, 9), (42, 12), (14, 30), (50, 26), (36, 16)]: g.ellipse(x, y, 2, 1.5, manchas)
        elif gorro[0] == 'panoleta':
            ramp = gorro[1]
            g.ellipse(32, 18, 22, 11, ramp); g.rect(10, 18, 16, 40, ramp[1]); g.rect(48, 18, 54, 40, ramp[0])
            for x in range(14, 52, 6):
                for y in range(10, 40, 6):
                    if g.on(x, y): g.rect(x, y, x + 1, y + 1, gorro[2])
        elif gorro[0] == 'mantilla':
            g.ellipse(32, 16, 20, 8, ('lila_claro', 'cal', 'luna'))
            for x in range(14, 52, 3): g.set(x, 21, 'lila_claro')
            g.ellipse(32, 8, 7, 4, ('negro', 'cafe_negro', 'cafe'))
        capas.append((g, 'negro'))
    if aretes:
        a = Layer(S, S)
        for x in (18, 46): a.ellipse(x, 40, 2, 2.4, ('naranja', 'oro', 'oro_claro'))
        capas.append((a, 'negro'))
    if extra: capas.append((extra(), 'negro'))
    return compose(S, S, capas)

def enmascarado(mascara, ropa, patron=None, fondo_c=('violeta', ('noche', 'morado')), seed=9):
    back = fondo(seed, fondo_c[0], fondo_c[1])
    cuerpo = Layer(S, S); hombros(cuerpo, ropa, 50)
    if patron == 'venado':
        for (x, y) in [(12, 58), (20, 55), (44, 56), (52, 60), (30, 61), (38, 59)]: cuerpo.ellipse(x, y, 1.8, 1.4, 'piel_clara')
    if patron == 'saco':
        cuerpo.poly([(26, 50), (38, 50), (32, 64)], ('piedra_clara', 'cal', 'luna')); cuerpo.poly([(30, 52), (34, 52), (32, 62)], 'rojo')
    m = Layer(S, S); DIBUJOS[mascara](Esc(m, 1.0, 0, -2))
    return compose(S, S, [(back, None), (cuerpo, 'negro'), (m, 'negro')])

def sombra_ret():
    """Guiño: Mar recoloreada como la sombra de la historia anterior."""
    base_ = mar()
    swap = {'piel': 'violeta', 'piel_sombra': 'noche', 'piel_clara': 'morado', 'cafe_negro': 'negro', 'cafe': 'noche',
            'turquesa': 'violeta', 'petroleo': 'noche', 'turq_claro': 'morado', 'rojo': 'morado', 'vino': 'violeta',
            'luna': 'oro', 'naranja': 'lila', 'buganvilia': 'lila', 'verde_osc': 'noche', 'verde': 'violeta', 'cal': 'lila'}
    from pal import RGB
    inv = {RGB[k] + (255,): RGB[v] + (255,) for k, v in swap.items()}
    for y in range(S):
        for x in range(S):
            c = base_.p[x, y]
            if c in inv: base_.p[x, y] = inv[c]
    return base_

MORENA = ('cafe', 'piel_sombra', 'piel')
RETRATOS2 = {
    'tigre_sin': lambda: persona(skin=MORENA, pelo=('corto', ('negro', 'cafe_negro', 'cafe')), ropa=('naranja', 'oro', 'oro_claro'), patron='tigre',
                                 gorro=('capucha', ('naranja', 'oro', 'oro_claro'), 'gato', 'negro'), bigote='cafe_negro', boca_t='abierta', fondo_c=('violeta', ('noche', 'morado')), seed=21),
    'venado_sin': lambda: persona(pelo=('corto', ('negro', 'cafe_negro', 'cafe')), ropa=('cafe', 'madera', 'piel'), patron='venado',
                                  gorro=('capucha', ('cafe', 'madera', 'piel'), 'venado', None), boca_t='sonrisa', mirada=0, seed=22),
    'viejo_sin': lambda: persona(skin=MORENA, pelo=('corto', ('negro', 'cafe_negro', 'cafe')), ropa=('negro', 'noche', 'violeta'), patron='saco',
                                 gorro=('sombrero', ('piedra_clara', 'cal', 'luna'), 'negro'), bigote='cafe_negro', boca_t='picara', seed=23),
    'vieja_sin': lambda: persona(pelo=('corto', ('negro', 'cafe_negro', 'cafe')), ropa=('vino', 'rojo', 'buganvilia'), patron='bordado',
                                 gorro=('panoleta', ('vino', 'rojo', 'buganvilia'), 'oro'), bigote='cafe_negro', aretes=True, boca_t='abierta', seed=24),
    'talaxte_sin': lambda: persona(skin=MORENA, pelo=('corto', ('negro', 'cafe_negro', 'cafe')), ropa=('cafe', 'madera', 'piel'),
                                   gorro=('capucha', ('cafe', 'madera', 'piel'), 'perro', None), boca_t='abierta', mirada=2, seed=25),
    'maldiorin_sin': lambda: persona(pelo=('corto', ('negro', 'cafe_negro', 'cafe')), ropa=('piedra_clara', 'cal', 'luna'),
                                     gorro=('capucha', ('piedra_clara', 'cal', 'luna'), 'perro', 'negro'), boca_t='picara', mirada=0, seed=26),
    'tamborero': lambda: persona(skin=MORENA, pelo=('corto', ('negro', 'cafe_negro', 'cafe')), ropa=('lila_claro', 'cal', 'luna'), panuelo=('vino', 'rojo', 'rojo'),
                                 gorro=('sombrero', ('piedra_clara', 'cal', 'luna'), 'negro'), bigote='negro', boca_t='sonrisa', seed=27),
    'abuelito': lambda: persona(pelo=('corto', ('piedra_clara', 'cal', 'luna')), ropa=('lila_claro', 'cal', 'luna'), patron='guayabera', viejo=True, cejas='luna',
                                gorro=('sombrero', ('madera', 'oro_claro', 'cal'), 'cafe'), bigote='luna', boca_t='sonrisa', seed=28),
    'mayordoma': lambda: persona(skin=MORENA, pelo=('mono', ('negro', 'cafe_negro', 'cafe')), ropa=('violeta', 'lavanda', 'lila_claro'),
                                 gorro=('mantilla',), aretes=True, boca_t='sonrisa', mirada=1, fondo_c=('petroleo', ('verde_osc', 'azul')), seed=29),
    'venado': lambda: enmascarado('mascara_venado', ('cafe', 'madera', 'piel'), 'venado'),
    'viejo': lambda: enmascarado('mascara_viejo', ('negro', 'noche', 'violeta'), 'saco'),
    'vieja': lambda: enmascarado('mascara_vieja', ('vino', 'rojo', 'buganvilia')),
    'talaxte': lambda: enmascarado('mascara_talaxte', ('cafe', 'madera', 'piel')),
    'maldiorin': lambda: enmascarado('mascara_maldiorin', ('piedra_clara', 'cal', 'luna')),
    'sombra': sombra_ret,
}

def generar_paso2(out):
    import os
    for n, fn in RETRATOS2.items():
        fn().im.save(os.path.join(out, 'ret_%s.png' % n))
    for n in DIBUJOS:
        ic = mascaras.icono(n, 32)
        ic.im.save(os.path.join(out, 'pieza_%s.png' % n))
        mascaras.silueta(ic).im.save(os.path.join(out, 'sil_%s.png' % n))
