# Tiles del pueblo, edificios y props (16x16 por tile) + datos del mapa para el juego.
from px import Layer, compose, C
from PIL import Image
import random, json, os, sys
from fuente import draw_text, text_width
from pal import RGB

T = 16
rnd = random.Random(42)

# ================================================================ TILES DE SUELO
def tile_pasto(seed, flores=False):
    r = random.Random(seed); L = Layer(T, T)
    L.rect(0, 0, 15, 15, 'pasto')
    for _ in range(14):
        x, y = r.randrange(16), r.randrange(16)
        L.set(x, y, 'verde'); L.set(x, y - 1, 'verde') if r.random() < .5 else None
    for _ in range(5):
        x, y = r.randrange(16), r.randrange(16); L.set(x, y, 'oro_claro' if r.random() < .3 else 'verde_osc')
    if flores:
        for _ in range(3):
            x, y = r.randrange(1, 15), r.randrange(1, 15)
            c = r.choice(['buganvilia', 'oro', 'cal', 'lila'])
            L.set(x, y, c); L.set(x + 1, y, c); L.set(x, y + 1, c); L.set(x + 1, y + 1, 'oro_claro' if c != 'oro' else 'cal')
    return L

def tile_empedrado(seed):
    """Calle empedrada: piedras redondeadas color piedra con juntas violeta."""
    r = random.Random(seed); L = Layer(T, T)
    L.rect(0, 0, 15, 15, 'piedra')
    for gy in range(0, 16, 5):
        off = (gy // 5) % 2 * 3
        for gx in range(-3, 16, 6):
            x0 = gx + off; w = r.choice([4, 5]); h = 3
            for y in range(gy, gy + h + 1):
                for x in range(x0, x0 + w):
                    if 0 <= x < 16 and 0 <= y < 16:
                        edge = (y == gy or x == x0) and not (y == gy and x == x0)
                        c = 'lila_claro' if edge else ('piedra' if (y == gy + h or x == x0 + w - 1) else r.choice(['piedra_clara', 'piedra_clara', 'piedra_clara', 'lila_claro']))
                        if (y == gy and x == x0) or (y == gy + h and x == x0 + w - 1): continue
                        L.set(x, y, c)
    return L

def tile_laja(seed):
    """Piso de la plaza: lajas grandes color barro claro."""
    r = random.Random(seed); L = Layer(T, T)
    L.rect(0, 0, 15, 15, 'piel')
    L.hline(0, 15, 15, 'madera'); L.vline(15, 0, 15, 'madera')
    L.hline(0, 14, 0, 'piel_clara'); L.vline(0, 0, 14, 'piel_clara')
    L.vline(7 + (seed % 2), 0, 7, 'madera'); L.hline(0, 15, 7, 'madera'); L.vline(3 + seed % 5, 8, 15, 'madera')
    for _ in range(6):
        L.set(r.randrange(1, 15), r.randrange(1, 15), r.choice(['piel_sombra', 'piel_clara', 'madera']))
    return L

def tile_tierra(seed):
    r = random.Random(seed); L = Layer(T, T)
    L.rect(0, 0, 15, 15, 'madera')
    for _ in range(18):
        L.set(r.randrange(16), r.randrange(16), r.choice(['teja', 'cafe', 'piel', 'teja']))
    return L

def tile_agua(seed):
    r = random.Random(seed); L = Layer(T, T)
    L.rect(0, 0, 15, 15, 'petroleo')
    for _ in range(6):
        x, y = r.randrange(14), r.randrange(16); L.hline(x, x + 2, y, 'turquesa')
    L.set(r.randrange(16), r.randrange(16), 'turq_claro')
    return L

GROUND = {'G': tile_pasto, 'F': lambda s: tile_pasto(s, True), 'C': tile_empedrado, 'P': tile_laja, 'D': tile_tierra}

def fringe(L, sides, seed):
    """Borde de pasto que invade el piso duro en los lados indicados (N,S,E,W)."""
    r = random.Random(seed)
    for s in sides:
        for i in range(16):
            d = 1 + (r.random() < .45) + (r.random() < .15)
            for k in range(d):
                x, y = {'N': (i, k), 'S': (i, 15 - k), 'W': (k, i), 'E': (15 - k, i)}[s]
                L.set(x, y, 'pasto' if k < d - 1 else 'verde')

# ================================================================ MAPA
MW, MH = 60, 40
grid = [['G'] * MW for _ in range(MH)]
def paint(x0, y0, x1, y1, t):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if 0 <= x < MW and 0 <= y < MH: grid[y][x] = t
# flores sueltas
for _ in range(90):
    grid[rnd.randrange(MH)][rnd.randrange(MW)] = 'F'
paint(21, 15, 38, 28, 'P')            # plaza
paint(0, 20, 20, 22, 'C')             # calle oeste -> quebrada
paint(39, 20, 59, 22, 'C')            # calle este -> taller
paint(40, 0, 42, 19, 'C')             # calle norte -> bosque
paint(28, 29, 31, 39, 'C')            # calle sur -> función
paint(43, 11, 49, 12, 'C')            # entrada del museo
paint(4, 19, 18, 19, 'D')             # aceras de tierra frente a casas
paint(44, 19, 50, 19, 'D')
paint(6, 23, 8, 30, 'D')              # vereda a la casa del sur
paint(0, 30, 27, 31, 'D')            # vereda a la finca Escuintla (salida oeste-sur)
paint(32, 31, 50, 32, 'D')            # vereda de la feria
paint(23, 14, 36, 14, 'P')            # atrio

def solid_ground(t): return False

# ================================================================ OBJETOS
OBJ = []      # dict(img, x, y, base=y de orden, foot=(x,y,w,h) colisión en px)
IMGS = {}

def add_img(name, L):
    IMGS[name] = L.im if isinstance(L, Layer) else L

def place(name, tx, ty, foot=None, layer='obj', **kw):
    """tx,ty en pixeles (esquina sup. izq). foot relativo a la imagen."""
    im = IMGS[name]
    o = dict(img=name, x=tx, y=ty, w=im.width, h=im.height, layer=layer)
    if foot: o['foot'] = [tx + foot[0], ty + foot[1], foot[2], foot[3]]
    o['base'] = ty + im.height
    o.update(kw)
    OBJ.append(o)
    return o

# ---------------------------------------------------------------- casas
def casa(wt, ht, pared, zocalo, ventanas=2, bug='izq', farol=True, letrero=None, seed=1, techo='teja', puerta=True):
    r = random.Random(seed)
    W, H = wt * T, ht * T
    L = Layer(W, H)
    roof_h = int(H * 0.46)
    wall_top = roof_h - 2
    # pared
    L.rect(2, wall_top, W - 3, H - 3, pared[1])
    L.vline(W - 4, wall_top, H - 3, pared[0]); L.vline(W - 5, wall_top, H - 3, pared[0])
    for _ in range(W * H // 60):
        x, y = r.randrange(3, W - 4), r.randrange(wall_top + 2, H - 10)
        L.set(x, y, pared[0] if r.random() < .6 else pared[2])
    L.rect(2, H - 10, W - 3, H - 3, zocalo[1]); L.hline(2, W - 3, H - 10, zocalo[0]); L.hline(2, W - 3, H - 3, zocalo[0])
    # sombra del alero
    L.rect(2, wall_top, W - 3, wall_top + 3, pared[0])
    # techo de teja
    for y in range(0, roof_h + 2):
        inset = max(0, 6 - y // 2) if y < 10 else 0
        for x in range(inset, W - inset):
            course = y // 5
            col = (x + course * 2) % 6
            c = 'teja'
            if col == 0: c = 'oro' if y % 5 == 1 else 'naranja'
            elif col in (4, 5): c = 'madera'
            if y % 5 == 4: c = 'cafe' if col in (3, 4, 5) else 'madera'
            L.set(x, y, c)
    L.rect(6, 0, W - 7, 2, 'madera'); L.hline(6, W - 7, 0, 'naranja')    # cumbrera
    L.hline(0, W - 1, roof_h + 2, 'cafe'); L.hline(0, W - 1, roof_h + 1, 'teja')
    # puerta
    dx = W // 2 - 10
    if puerta:
        L.rect(dx - 2, H - 36, dx + 21, H - 3, 'cafe')
        L.rect(dx, H - 34, dx + 19, H - 3, 'madera')
        for x in range(dx + 3, dx + 19, 4): L.vline(x, H - 33, H - 4, 'cafe')
        L.vline(dx + 9, H - 34, H - 3, 'cafe_negro'); L.vline(dx + 10, H - 34, H - 3, 'cafe_negro')
        L.set(dx + 7, H - 18, 'oro'); L.set(dx + 12, H - 18, 'oro')
        L.hline(dx, dx + 19, H - 34, 'teja')
        L.rect(dx - 3, H - 3, dx + 22, H - 1, 'piedra'); L.hline(dx - 3, dx + 22, H - 3, 'piedra_clara')
    # ventanas
    slots = []
    if ventanas >= 1: slots.append(max(8, dx - 26))
    if ventanas >= 2: slots.append(min(W - 24, dx + 32))
    for wx in slots:
        wy = wall_top + 12
        L.rect(wx - 1, wy - 1, wx + 14, wy + 16, 'cafe')
        L.rect(wx, wy, wx + 13, wy + 15, 'noche')
        L.rect(wx + 1, wy + 1, wx + 6, wy + 7, 'violeta')   # reflejo
        for x in range(wx + 2, wx + 13, 3): L.vline(x, wy, wy + 15, 'cafe_negro')
        L.hline(wx, wx + 13, wy, 'madera')
        L.rect(wx - 2, wy + 16, wx + 15, wy + 17, 'madera')
        # macetera con flores
        L.rect(wx + 1, wy + 18, wx + 12, wy + 21, 'teja'); L.hline(wx + 1, wx + 12, wy + 21, 'cafe')
        for x in range(wx + 1, wx + 13, 2):
            L.set(x, wy + 17, r.choice(['buganvilia', 'rojo', 'oro', 'cal'])); L.set(x + 1, wy + 17, 'verde')
    # farol
    if farol and puerta:
        fx = dx + 26 if dx + 30 < W else dx - 8
        L.rect(fx, H - 38, fx + 4, H - 32, 'cafe_negro'); L.rect(fx + 1, H - 37, fx + 3, H - 33, 'oro_claro')
        L.set(fx + 2, H - 39, 'cafe_negro'); L.set(fx + 2, H - 40, 'cafe_negro')
    # buganvilia
    if bug:
        bx = 2 if bug == 'izq' else W - 20
        for i in range(70):
            x = bx + r.randrange(0, 18); y = roof_h - 10 + int(abs(r.gauss(0, 9)))
            if y < H - 10:
                L.set(x, y, r.choice(['verde_osc', 'verde', 'magenta', 'buganvilia', 'buganvilia']))
        for y in range(roof_h, H - 10):
            L.set(bx + 4 + (y % 3), y, 'cafe')
    if letrero:
        tw = text_width(letrero)
        lx = W // 2 - tw // 2 - 3
        ly = wall_top + 4
        L.rect(lx, ly, lx + tw + 5, ly + 11, 'cafe'); L.rect(lx + 1, ly + 1, lx + tw + 4, ly + 10, 'oro_claro')
        draw_text(L.im, lx + 3, ly - 1, letrero, RGB['cafe'] + (255,))
        L.p = L.im.load()
    L.outline('negro')
    return L

# ---------------------------------------------------------------- iglesia
def iglesia():
    W, H = 224, 200
    L = Layer(W, H)
    r = random.Random(7)
    base = H - 4
    # nave (techo de teja detrás)
    for y in range(40, 78):
        for x in range(24, W - 52):
            col = (x + (y // 5) * 2) % 6
            c = 'teja' if col not in (0, 4, 5) else ('naranja' if col == 0 else 'madera')
            if y % 5 == 4: c = 'cafe'
            L.set(x, y, c)
    # fachada
    L.rect(16, 70, W - 60, base, 'cal')
    for _ in range(500):
        L.set(r.randrange(17, W - 61), r.randrange(72, base - 12), r.choice(['piedra_clara', 'luna', 'cal']))
    L.vline(W - 61, 70, base, 'piedra_clara'); L.vline(W - 62, 70, base, 'piedra_clara')
    # frontón curvo
    cx = (16 + W - 60) // 2
    for x in range(30, W - 74):
        t = (x - cx) / ((W - 104) / 2)
        top = int(44 + 22 * t * t)
        L.vline(x, top, 72, 'cal'); L.set(x, top, 'vino'); L.set(x, top + 1, 'rojo')
    L.rect(16, 68, W - 60, 72, 'vino'); L.hline(16, W - 60, 68, 'rojo')
    # cruz
    L.rect(cx - 1, 26, cx + 1, 44, 'oro'); L.rect(cx - 5, 31, cx + 5, 33, 'oro'); L.vline(cx - 1, 26, 44, 'oro_claro')
    # rosetón
    L.ellipse(cx, 56, 7, 7, ('vino', 'rojo', 'oro')); L.ellipse(cx, 56, 4, 4, ('oro', 'oro_claro', 'cal'))
    for dx, dy in ((0, -6), (6, 0), (0, 6), (-6, 0)): L.set(cx + dx, 56 + dy, 'oro_claro')
    # columnas y pilastras rojas
    for x in (22, 50, W - 110, W - 82):
        L.rect(x, 76, x + 6, base - 2, 'rojo'); L.vline(x, 76, base - 2, 'buganvilia'); L.vline(x + 6, 76, base - 2, 'vino')
        L.rect(x - 2, 74, x + 8, 76, 'vino'); L.rect(x - 2, base - 4, x + 8, base - 2, 'vino')
    # puerta en arco
    dx0, dx1, dy0 = cx - 16, cx + 16, 118
    for x in range(dx0 - 3, dx1 + 4):
        t = (x - cx) / 19
        top = int(dy0 - 14 * (1 - t * t) ** 0.5) if abs(t) <= 1 else dy0
        L.vline(x, top, base, 'vino')
    for x in range(dx0, dx1 + 1):
        t = (x - cx) / 16.5
        top = int(dy0 - 12 * (1 - t * t) ** 0.5) + 2 if abs(t) <= 1 else dy0
        L.vline(x, top, base, 'madera' if x % 4 else 'cafe')
    L.vline(cx, 106, base, 'cafe_negro')
    for y in range(112, base, 10): L.hline(dx0, dx1, y, 'cafe')
    L.set(cx - 3, 150, 'oro'); L.set(cx + 3, 150, 'oro')
    # ventanas altas
    for wx in (34, W - 98):
        L.rect(wx, 92, wx + 9, 118, 'vino'); L.rect(wx + 1, 95, wx + 8, 117, 'noche')
        L.ellipse(wx + 4.5, 95, 4, 3, ('noche', 'violeta', 'lila')); L.vline(wx + 4, 95, 117, 'vino')
        L.rect(wx + 2, 98, wx + 3, 104, 'lila')
    # torre campanario (derecha)
    tx0, tx1 = W - 56, W - 8
    L.rect(tx0, 30, tx1, base, 'cal'); L.vline(tx1, 30, base, 'piedra_clara'); L.vline(tx1 - 1, 30, base, 'piedra_clara')
    for y in (30, 70, 110): L.rect(tx0 - 2, y, tx1 + 2, y + 4, 'vino'); L.hline(tx0 - 2, tx1 + 2, y, 'rojo')
    # campanario con campana
    L.rect(tx0 + 10, 40, tx1 - 10, 66, 'noche')
    for x in range(tx0 + 10, tx1 - 9):
        t = (x - (tx0 + tx1) / 2) / 14
        if abs(t) <= 1: L.vline(x, 36, 40 + int(4 * (1 - (1 - t * t) ** .5)), 'cal')
    L.ellipse((tx0 + tx1) / 2, 56, 7, 8, ('naranja', 'oro', 'oro_claro')); L.hline(tx0 + 16, tx1 - 16, 63, 'naranja')
    L.vline(int((tx0 + tx1) / 2), 44, 48, 'cafe_negro')
    # cúpula de la torre
    for x in range(tx0 + 2, tx1 - 1):
        t = (x - (tx0 + tx1) / 2) / 22
        top = int(30 - 18 * (1 - t * t) ** 0.5)
        L.vline(x, top, 30, 'teja' if x % 3 else 'naranja')
    L.rect(int((tx0 + tx1) / 2) - 1, 2, int((tx0 + tx1) / 2) + 1, 13, 'oro'); L.rect(int((tx0 + tx1) / 2) - 4, 5, int((tx0 + tx1) / 2) + 4, 6, 'oro')
    # ventanitas torre
    for y in (82, 122): L.rect(tx0 + 19, y, tx0 + 28, y + 14, 'noche'); L.hline(tx0 + 19, tx0 + 28, y, 'vino')
    # gradas
    for i, y in enumerate(range(base - 2, H)):
        L.hline(4, W - 4, y, 'piedra_clara' if i % 2 == 0 else 'piedra')
    # macetas a los lados de la puerta
    for x in (cx - 34, cx + 26):
        L.rect(x, base - 12, x + 8, base - 3, 'teja'); L.hline(x, x + 8, base - 3, 'cafe')
        for i in range(14): L.set(x + rnd.randrange(-1, 10), base - 13 - rnd.randrange(0, 7), rnd.choice(['buganvilia', 'rojo', 'verde', 'verde_osc']))
    L.outline('negro')
    return L

def museo(abierto=False):
    L = casa(10, 8, ('piedra_clara', 'oro_claro', 'cal'), ('cafe', 'madera'), ventanas=2, bug='der', letrero='MUSEO', seed=11)
    # arcos coloniales al frente (portal)
    W, H = L.w, L.h
    for ax in (10, W - 30):
        for x in range(ax, ax + 20):
            t = (x - ax - 9.5) / 10
            top = int(H - 40 - 8 * (1 - t * t) ** .5) if abs(t) <= 1 else H - 40
            L.vline(x, top, H - 11, 'noche')
        L.rect(ax - 2, H - 48, ax - 1, H - 11, 'cal'); L.rect(ax + 20, H - 48, ax + 21, H - 11, 'cal')
    # cadena / cartel de cerrado
    cx = W // 2
    letrero, c1, c2 = ('ABIERTO', 'verde', 'turq_claro') if abierto else ('CERRADO', 'rojo', 'cal')
    tw = text_width(letrero)
    if abierto:   # puerta abierta: interior iluminado
        L.rect(cx - 9, H - 33, cx + 8, H - 4, 'oro'); L.rect(cx - 7, H - 31, cx + 6, H - 4, 'oro_claro')
        L.rect(cx - tw // 2 - 4, H - 50, cx + tw // 2 + 4, H - 37, 'cafe'); L.rect(cx - tw // 2 - 3, H - 49, cx + tw // 2 + 3, H - 38, c2)
        draw_text(L.im, cx - tw // 2, H - 51, letrero, RGB[c1] + (255,)); L.p = L.im.load()
    else:
        L.rect(cx - tw // 2 - 4, H - 29, cx + tw // 2 + 4, H - 16, c1); L.rect(cx - tw // 2 - 3, H - 28, cx + tw // 2 + 3, H - 17, c2)
        draw_text(L.im, cx - tw // 2, H - 30, letrero, RGB[c1] + (255,)); L.p = L.im.load()
    L.outline('negro')
    return L

# ---------------------------------------------------------------- vegetación y props
def arbol(seed, flores=None, w=48, h=60):
    r = random.Random(seed); L = Layer(w, h)
    L.rect(w // 2 - 3, h - 22, w // 2 + 2, h - 3, 'cafe'); L.vline(w // 2 - 3, h - 22, h - 3, 'madera')
    L.rect(w // 2 - 6, h - 4, w // 2 + 5, h - 2, 'cafe')
    for (cx, cy, rx, ry) in [(w / 2, h * 0.38, w * 0.46, h * 0.34), (w * 0.3, h * 0.5, w * 0.26, h * 0.2), (w * 0.7, h * 0.48, w * 0.26, h * 0.2)]:
        L.ellipse(cx, cy, rx, ry, ('verde_osc', 'verde', 'pasto'))
    for _ in range(int(w * h / 18)):
        x, y = r.randrange(w), r.randrange(int(h * 0.75))
        if L.on(x, y) and L.get(x, y)[:3] != RGB['cafe']:
            L.set(x, y, r.choice(['verde_osc', 'verde', 'pasto', 'verde']))
    if flores:
        for _ in range(int(w * h / 22)):
            x, y = r.randrange(w), r.randrange(int(h * 0.7))
            if L.on(x, y): L.set(x, y, r.choice(flores))
    L.outline('negro')
    return L

def platanera(seed):
    r = random.Random(seed); L = Layer(32, 44)
    L.rect(14, 22, 17, 42, 'pasto'); L.vline(14, 22, 42, 'verde')
    for ang, ln in [(-1.0, 15), (-0.4, 16), (0.3, 16), (1.0, 15), (-1.6, 12), (1.6, 12)]:
        import math
        for t in range(ln):
            x = 16 + math.sin(ang) * t; y = 22 - math.cos(ang) * t + (t * t) / 40
            for k in (-2, -1, 0, 1, 2):
                L.set(x + k * math.cos(ang) * 0.9, y + k * math.sin(ang) * 0.9, 'verde' if k < 0 else ('pasto' if k < 2 else 'verde_osc'))
    L.outline('negro')
    return L

def izote(seed):
    import math
    L = Layer(28, 40)
    L.rect(12, 24, 15, 38, 'madera')
    for i in range(12):
        a = -1.4 + i * 0.25
        for t in range(10):
            L.set(14 + math.sin(a) * t, 26 - math.cos(a) * t, 'verde' if i % 2 else 'pasto')
    for y in range(3, 14):   # flor del izote (flor nacional)
        for x in range(12 - (y - 3) // 3, 17 + (y - 3) // 3):
            if (x + y) % 2 == 0: L.set(x, y, 'cal' if y % 3 else 'luna')
    L.outline('negro')
    return L

def farol():
    L = Layer(12, 42)
    L.rect(5, 12, 6, 40, 'cafe_negro'); L.rect(3, 38, 8, 41, 'cafe_negro')
    L.rect(2, 3, 9, 11, 'cafe_negro'); L.rect(3, 4, 8, 10, 'oro_claro'); L.rect(4, 5, 5, 8, 'cal')
    L.hline(1, 10, 2, 'cafe_negro'); L.set(5, 0, 'cafe_negro'); L.set(6, 1, 'cafe_negro')
    L.outline('negro')
    return L

def banca():
    L = Layer(32, 18)
    L.rect(1, 2, 30, 5, 'madera'); L.hline(1, 30, 2, 'oro'); L.rect(1, 8, 30, 10, 'madera'); L.hline(1, 30, 8, 'naranja')
    for x in (3, 27): L.rect(x, 6, x + 1, 16, 'cafe_negro')
    L.outline('negro')
    return L

def maceta(seed):
    r = random.Random(seed); L = Layer(16, 18)
    L.rect(3, 9, 12, 16, 'teja'); L.hline(2, 13, 9, 'naranja'); L.vline(12, 9, 16, 'cafe')
    L.ellipse(7.5, 6, 6, 5, ('verde_osc', 'verde', 'pasto'))
    for _ in range(9): L.set(r.randrange(2, 14), r.randrange(1, 10), r.choice(['buganvilia', 'rojo', 'oro', 'cal']))
    L.outline('negro')
    return L

def cantaro():
    L = Layer(14, 16)
    L.ellipse(7, 9.5, 6, 5.5, ('cafe', 'teja', 'naranja')); L.rect(5, 1, 8, 4, 'teja'); L.hline(4, 9, 1, 'madera')
    L.hline(3, 10, 9, 'cal')
    L.outline('negro')
    return L

def mosaico():
    """Medallón de piedra en el centro de la plaza con tigre y venado estilizados."""
    import math
    W, H = 112, 72
    L = Layer(W, H)
    cx, cy = W / 2, H / 2
    for y in range(H):
        for x in range(W):
            nx, ny = (x + .5 - cx) / (W / 2), (y + .5 - cy) / (H / 2)
            d = math.hypot(nx, ny)
            if d <= 1:
                ring = int(d * 7)
                c = ['oro_claro', 'piel', 'teja', 'cal', 'turquesa', 'cal', 'vino'][ring]
                ang = math.atan2(ny, nx)
                if ring == 4 and int((ang + 3.2) * 6) % 2: c = 'petroleo'
                if ring == 6 and int((ang + 3.2) * 9) % 2: c = 'rojo'
                L.set(x, y, c)
    # rombos en cruz
    for (dx, dy) in ((-1, 0), (1, 0)):
        for k in range(6):
            x0 = cx + dx * (W / 2 + 2 + k); 
            L.vline(x0, cy - (5 - k), cy + (5 - k), 'teja')
    # tigre (izq) y venado (der) estilizados en el centro
    for (x, y) in [(46, 32), (47, 31), (48, 31), (49, 32), (45, 33), (50, 33), (46, 34), (47, 35), (48, 35), (49, 34)]:
        L.set(x, y, 'oro')
    for (x, y) in [(47, 33), (48, 33)]: L.set(x, y, 'negro')
    for (x, y) in [(60, 30), (60, 29), (59, 28), (61, 28), (62, 31), (63, 31), (62, 32), (63, 33), (64, 33), (62, 34), (64, 35)]:
        L.set(x, y, 'cafe')
    return L

def papel_picado(n, seed):
    r = random.Random(seed)
    cols = ['buganvilia', 'oro', 'turquesa', 'lila', 'naranja', 'rojo', 'turq_claro']
    W = n * 12 + 4; L = Layer(W, 22)
    for x in range(W):
        y = int(2 + 3 * ((x / W - .5) ** 2) * -4 + 3)
        L.set(x, y, 'cafe_negro')
    for i in range(n):
        x0 = 2 + i * 12; y0 = int(2 + 3 * (((x0 + 4) / W - .5) ** 2) * -4 + 4)
        c = cols[(i + seed) % len(cols)]
        L.rect(x0, y0, x0 + 8, y0 + 11, c)
        for k in range(0, 9, 2): L.set(x0 + k, y0 + 11, None) if False else L.p.__setitem__((x0 + k, y0 + 11), (0, 0, 0, 0))
        # calado
        L.set(x0 + 2, y0 + 3, None) if False else None
        for (dx, dy) in [(2, 3), (6, 3), (4, 5), (3, 7), (5, 7), (4, 8)]:
            L.p[x0 + dx, y0 + dy] = (0, 0, 0, 0)
    return L

def carpa():
    L = Layer(64, 60)
    for y in range(4, 26):
        half = int(4 + (y - 4) * 1.35)
        for x in range(32 - half, 32 + half):
            L.set(x, y, 'rojo' if ((x - 32) // 5) % 2 == 0 else 'cal')
    L.rect(4, 26, 59, 29, 'vino'); 
    for x in range(4, 60, 4): L.set(x + 1, 30, 'oro'); L.set(x + 2, 30, 'oro')
    L.rect(6, 30, 57, 57, 'vino'); L.rect(10, 32, 53, 57, 'noche')
    L.rect(12, 34, 51, 52, 'morado')
    # retablo con volcán (guiño a la carpa de la pintura de la plaza)
    for x in range(14, 50):
        t = abs(x - 32) / 16
        L.vline(x, int(38 + 10 * t), 50, 'azul' if t > .2 else 'lavanda')
    L.rect(12, 50, 51, 52, 'pasto')
    L.vline(31, 2, 4, 'oro'); L.set(32, 1, 'oro')
    L.outline('negro')
    return L

def mototaxi():
    L = Layer(40, 34)
    L.rect(4, 6, 33, 9, 'rojo'); L.hline(4, 33, 6, 'buganvilia')
    L.rect(6, 10, 31, 24, 'oro'); L.rect(8, 11, 29, 18, 'noche'); L.rect(9, 12, 14, 16, 'lavanda')
    L.vline(5, 9, 25, 'cafe_negro'); L.vline(32, 9, 25, 'cafe_negro')
    L.rect(4, 24, 35, 27, 'vino')
    for x in (8, 29): L.ellipse(x, 29, 3.5, 3.5, ('negro', 'cafe_negro', 'piedra')); L.set(x, 29, 'piedra_clara')
    L.ellipse(36, 27, 3, 3, ('negro', 'cafe_negro', 'piedra'))
    L.rect(16, 20, 21, 22, 'cal'); draw_text(L.im, 14, 9, '', (0, 0, 0, 255))
    L.p = L.im.load()
    L.outline('negro')
    return L

def carreta():
    L = Layer(56, 34)
    L.rect(4, 8, 45, 20, 'madera'); L.hline(4, 45, 8, 'oro'); for_ = [L.vline(x, 8, 20, 'cafe') for x in range(8, 45, 6)]
    L.rect(45, 13, 55, 14, 'cafe')
    L.ellipse(14, 24, 8, 8, ('cafe', 'madera', 'oro'))
    for a in range(8):
        import math
        for t in range(8): L.set(14 + math.cos(a * .785) * t, 24 + math.sin(a * .785) * t, 'cafe')
    # rueda quebrada caída
    L.ellipse(38, 28, 7, 4, ('cafe', 'madera', 'oro')); L.ellipse(38, 28, 3, 1.5, 'cafe')
    L.outline('negro')
    return L

def escalera():
    L = Layer(16, 52)
    L.rect(2, 0, 3, 51, 'madera'); L.rect(12, 0, 13, 51, 'madera'); L.vline(3, 0, 51, 'cafe'); L.vline(13, 0, 51, 'cafe')
    for y in range(3, 50, 6): L.rect(3, y, 12, y + 1, 'oro'); L.hline(3, 12, y + 1, 'madera')
    L.outline('negro')
    return L

def rotulo(flecha):
    L = Layer(20, 28)
    L.rect(9, 10, 10, 27, 'cafe')
    L.rect(1, 2, 18, 11, 'madera'); L.hline(1, 18, 2, 'oro'); L.hline(1, 18, 11, 'cafe')
    pts = {'izq': [(3, 6), (8, 3), (8, 9)], 'der': [(16, 6), (11, 3), (11, 9)], 'arr': [(9, 3), (6, 8), (13, 8)], 'aba': [(9, 10), (6, 4), (13, 4)]}[flecha]
    L.poly(pts, 'cal')
    L.outline('negro')
    return L

def puesto(seed, toldo):
    r = random.Random(seed); L = Layer(48, 42)
    for y in range(2, 14):
        for x in range(2 + (13 - y) // 3, 46 - (13 - y) // 3):
            L.set(x, y, toldo if (x // 6) % 2 == 0 else 'cal')
    for x in range(2, 46, 6): L.set(x + 2, 14, toldo); L.set(x + 3, 15, toldo)
    L.rect(4, 14, 5, 40, 'cafe'); L.rect(42, 14, 43, 40, 'cafe')
    L.rect(4, 26, 43, 33, 'madera'); L.hline(4, 43, 26, 'oro'); L.rect(4, 33, 43, 40, 'cafe')
    for i in range(10):
        x = 6 + i * 4
        L.ellipse(x, 24, 1.8, 1.8, r.choice([('vino', 'rojo', 'naranja'), ('naranja', 'oro', 'oro_claro'), ('verde_osc', 'pasto', 'pasto'), ('magenta', 'buganvilia', 'buganvilia')]))
    L.outline('negro')
    return L

def cerco_vara(n):
    L = Layer(n * 16, 20)
    L.hline(0, n * 16 - 1, 7, 'madera'); L.hline(0, n * 16 - 1, 13, 'madera'); L.hline(0, n * 16 - 1, 8, 'cafe')
    for x in range(2, n * 16, 8): L.rect(x, 2, x + 1, 19, 'madera'); L.vline(x + 1, 2, 19, 'cafe')
    L.outline('negro')
    return L

# ================================================================ CONSTRUIR
def build(out_img, out_js):
    os.makedirs(out_img, exist_ok=True)
    # --- edificios
    add_img('casa_abuela', casa(7, 7, ('piedra_clara', 'cal', 'luna'), ('vino', 'rojo'), seed=2, bug='izq'))
    add_img('casa_tamborero', casa(7, 7, ('turquesa', 'turq_claro', 'luna'), ('petroleo', 'azul'), seed=3, bug='der'))
    add_img('casa_viejos', casa(7, 7, ('naranja', 'oro_claro', 'cal'), ('cafe', 'teja'), seed=4, bug='izq'))
    add_img('casa_lila', casa(6, 6, ('lila', 'lila_claro', 'luna'), ('morado', 'lila'), seed=5, ventanas=1, bug='der'))
    add_img('casa_rosa', casa(7, 6, ('piel', 'piel_clara', 'cal'), ('vino', 'rojo'), seed=6, bug=None, letrero='PUPUSERÍA'))
    add_img('casa_verde', casa(6, 6, ('verde', 'pasto', 'oro_claro'), ('verde_osc', 'verde'), seed=8, ventanas=1, bug='izq', letrero='ESCUELA'))
    add_img('casa_cal', casa(6, 6, ('piedra_clara', 'cal', 'luna'), ('azul', 'lavanda'), seed=9, ventanas=1, bug='der'))
    add_img('iglesia', iglesia())
    add_img('museo', museo())
    add_img('museo_abierto', museo(True))
    for i in range(4): add_img('arbol%d' % i, arbol(20 + i))
    add_img('maquilishuat', arbol(31, flores=['buganvilia', 'lila_claro', 'cal', 'buganvilia']))
    add_img('platanera', platanera(1)); add_img('izote', izote(1))
    add_img('farol', farol()); add_img('banca', banca()); add_img('cantaro', cantaro())
    for i in range(3): add_img('maceta%d' % i, maceta(i))
    add_img('mosaico', mosaico()); add_img('carpa', carpa()); add_img('mototaxi', mototaxi())
    add_img('carreta', carreta()); add_img('escalera', escalera())
    for f in ('izq', 'der', 'arr', 'aba'): add_img('rotulo_' + f, rotulo(f))
    add_img('puesto_a', puesto(1, 'rojo')); add_img('puesto_b', puesto(2, 'turquesa'))
    add_img('cerco6', cerco_vara(6))
    add_img('papel1', papel_picado(24, 0)); add_img('papel2', papel_picado(24, 3))

    P = lambda tx: tx * T
    # --- colocación (coordenadas en pixeles)
    place('iglesia', P(23) + 4, P(14) - 200 + 16 + 4, foot=(4, 70, 216, 126), id='iglesia')
    place('museo', P(44), P(3), foot=(0, 52, 160, 74), id='museo')
    place('casa_abuela', P(12), P(12), foot=(0, 40, 112, 70), id='casa_abuela')
    place('casa_tamborero', P(3), P(12), foot=(0, 40, 112, 70), id='casa_tamborero')
    place('casa_viejos', P(44), P(12), foot=(0, 40, 112, 70), id='casa_viejos')
    place('casa_lila', P(5), P(3), foot=(0, 34, 96, 60))
    place('casa_verde', P(14), P(2) + 8, foot=(0, 34, 96, 60))
    place('casa_rosa', P(4), P(24), foot=(0, 34, 112, 60), id='pupuseria')
    place('casa_cal', P(51), P(24), foot=(0, 34, 96, 60))
    place('escalera', P(19), P(13) + 6, foot=(0, 40, 16, 12), id='escalera')
    place('mosaico', P(30) - 56 + 0, P(21) - 36 + 8, layer='suelo')
    place('carpa', P(22), P(16), foot=(4, 30, 56, 28))
    place('mototaxi', P(35), P(25), foot=(2, 18, 36, 14), id='mototaxi')
    place('carreta', P(22) + 2, P(25), foot=(2, 12, 52, 20), id='carreta')
    for (x, y) in [(23, 19), (36, 19)]:
        place('banca', P(x), P(y), foot=(0, 6, 32, 10))
    for (x, y) in [(21, 15), (38, 15), (21, 27), (38, 27), (27, 29), (32, 29)]:
        place('farol', P(x) + 2, P(y) - 26, foot=(2, 36, 8, 6))
    for (x, y, k) in [(26, 15, 0), (33, 15, 1), (25, 28, 2), (34, 28, 0), (39, 18, 1), (20, 18, 2)]:
        place('maceta%d' % k, P(x), P(y), foot=(2, 10, 12, 6))
    # árboles del borde (dejando salidas)
    trees = []
    for x in range(0, MW, 3):
        if not (39 <= x <= 43): trees.append((x, -1))
        if not (27 <= x <= 32): trees.append((x, MH - 3))
    for y in range(2, MH - 3, 3):
        if not (18 <= y <= 23):
            if not (27 <= y <= 33): trees.append((-1, y))
            trees.append((MW - 2, y))
    extra = [(55, 2), (52, 13), (34, 34), (24, 34), (18, 34), (12, 34), (44, 34), (52, 33),
             (19, 25), (14, 24), (1, 25), (56, 15), (24, 0), (31, 0)]
    for i, (x, y) in enumerate(trees + extra):
        nm = 'maquilishuat' if i % 7 == 0 else 'arbol%d' % (i % 4)
        place(nm, P(x) - 8, P(y) - 30, foot=(16, 50, 16, 8))
    for (x, y) in [(10, 18), (52, 18), (21, 30), (37, 30), (2, 10), (57, 10), (11, 26), (48, 26)]:
        place('platanera', P(x), P(y) - 28, foot=(10, 36, 12, 8))
    for (x, y) in [(20, 23), (39, 23), (26, 35), (33, 35)]:
        place('izote', P(x), P(y) - 24, foot=(8, 32, 12, 8))
    place('puesto_a', P(33), P(32) + 4, foot=(2, 26, 44, 14))
    place('puesto_b', P(40), P(32) + 4, foot=(2, 26, 44, 14))
    place('cerco6', P(44), P(36), foot=(0, 6, 96, 10))
    place('cerco6', P(14), P(36), foot=(0, 6, 96, 10))
    for (x, y) in [(18, 18), (50, 18), (9, 18)]:
        place('cantaro', P(x) + 1, P(y), foot=(1, 8, 12, 7))
    # rótulos en las salidas
    place('rotulo_izq', P(1), P(19) - 12, foot=(6, 22, 8, 6), id='rotulo_quebrada', texto='← Quebrada')
    place('rotulo_der', P(57), P(19) - 12, foot=(6, 22, 8, 6), id='rotulo_taller', texto='Taller del mascarero →')
    place('rotulo_arr', P(43), P(2), foot=(6, 22, 8, 6), id='rotulo_bosque', texto='↑ Bosque de flores lunares')
    place('rotulo_aba', P(32), P(36), foot=(6, 22, 8, 6), id='rotulo_funcion', texto='↓ Escenario de la función')
    place('rotulo_izq', P(1), P(28) - 6, foot=(6, 22, 8, 6), id='rotulo_finca', texto='← Finca Escuintla')
    # papel picado (capa superior, sin colisión)
    place('papel1', P(21) + 4, P(16) + 6, layer='arriba')
    place('papel2', P(21) + 4, P(25) + 2, layer='arriba')

    # --- suelo: componer tiles y deduplicar en un tileset
    uniq = {}; tiles = []; mapidx = []
    for y in range(MH):
        for x in range(MW):
            t = grid[y][x]
            seed = (x * 7 + y * 13) % 4
            L = GROUND[t](seed + (100 if t == 'F' else 0))
            if t in 'CPD':
                sides = []
                for s, (dx, dy) in {'N': (0, -1), 'S': (0, 1), 'W': (-1, 0), 'E': (1, 0)}.items():
                    xx, yy = x + dx, y + dy
                    if 0 <= xx < MW and 0 <= yy < MH and grid[yy][xx] in 'GF': sides.append(s)
                if sides: fringe(L, sides, seed)
            key = L.im.tobytes()
            if key not in uniq:
                uniq[key] = len(tiles); tiles.append(L.im)
            mapidx.append(uniq[key])
    cols = 16
    ts = Image.new('RGBA', (cols * T, ((len(tiles) + cols - 1) // cols) * T))
    for i, im in enumerate(tiles): ts.paste(im, ((i % cols) * T, (i // cols) * T))
    ts.save(os.path.join(out_img, 'tiles_pueblo.png'), optimize=True)
    # --- atlas de objetos: un PNG por objeto
    used = sorted(set(o['img'] for o in OBJ) | {'museo_abierto'})
    for n in used: IMGS[n].save(os.path.join(out_img, 'obj_%s.png' % n), optimize=True)
    # --- puertas, salidas y puntos de aparición (px)
    puertas = [
        dict(id='casa_abuela', x=P(12) + 46, y=P(19) - 4, w=20, h=10, nombre='Casa de la abuela'),
        dict(id='casa_tamborero', x=P(3) + 46, y=P(19) - 4, w=20, h=10, nombre='Casa del tamborero'),
        dict(id='casa_viejos', x=P(44) + 46, y=P(19) - 4, w=20, h=10, nombre='Casa del Viejo y la Vieja'),
        dict(id='iglesia', x=P(23) + 4 + 96, y=P(14) + 2, w=32, h=12, nombre='Iglesia del Señor de la Caridad'),
        dict(id='museo', x=P(44) + 66, y=P(11) - 6, w=28, h=10, nombre='Museo'),
        dict(id='pupuseria', x=P(4) + 46, y=P(30) - 4, w=20, h=10, nombre='Pupusería'),
        dict(id='escalera', x=P(19), y=P(16) + 8, w=16, h=12, nombre='Escalera a la azotea'),
        dict(id='semillero', x=P(14) + 38, y=P(2) + 8 + 96 - 8, w=20, h=10, nombre='Escuela: semillero de la danza'),
    ]
    salidas = [
        dict(a='quebrada', x=0, y=P(20), w=6, h=P(3), dir='izq'),
        dict(a='taller', x=MW * T - 6, y=P(20), w=6, h=P(3), dir='der'),
        dict(a='bosque', x=P(40), y=0, w=P(3), h=6, dir='arr'),
        dict(a='funcion', x=P(28), y=MH * T - 6, w=P(4), h=6, dir='aba'),
        dict(a='finca', x=0, y=P(30), w=6, h=P(2), dir='izq'),
    ]
    spawns = dict(
        plaza=[P(30), P(24)], iglesia=[P(29) + 8, P(16)],
        desde_quebrada=[P(1) + 8, P(21) + 8], desde_taller=[P(58), P(21) + 8],
        desde_bosque=[P(41) + 8, P(2)], desde_funcion=[P(29) + 8, P(38)],
        desde_azotea=[P(19) + 8, P(20) + 4], desde_finca=[P(1) + 10, P(31)],
        semillero=[P(14) + 48, P(2) + 8 + 96 + 14],
        casa_abuela=[P(15) + 8, P(20) + 4], casa_tamborero=[P(6) + 8, P(20) + 4], casa_viejos=[P(47) + 8, P(20) + 4],
    )
    npcs = [dict(id='abuela', x=P(27), y=P(22), dir='down')]
    data = dict(w=MW, h=MH, tile=T, cols=cols, map=mapidx, objetos=OBJ, puertas=puertas, salidas=salidas,
                spawns=spawns, npcs=npcs)
    with open(out_js, 'w', encoding='utf-8') as f:
        f.write('// Datos del pueblo (generados por herramientas/pueblo.py). Coordenadas en pixeles.\n')
        f.write('window.DATOS_PUEBLO = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('tiles unicos:', len(tiles), 'objetos:', len(OBJ))
    # vista previa del mapa completo
    prev = Image.new('RGBA', (MW * T, MH * T))
    for i, ti in enumerate(mapidx):
        prev.paste(tiles[ti], ((i % MW) * T, (i // MW) * T))
    for o in sorted([o for o in OBJ if o['layer'] == 'suelo'], key=lambda o: o['base']) + sorted([o for o in OBJ if o['layer'] == 'obj'], key=lambda o: o['base']) + [o for o in OBJ if o['layer'] == 'arriba']:
        im = IMGS[o['img']]; prev.paste(im, (o['x'], o['y']), im)
    return prev

if __name__ == '__main__':
    prev = build(sys.argv[1], sys.argv[2])
    prev.save(sys.argv[3])
