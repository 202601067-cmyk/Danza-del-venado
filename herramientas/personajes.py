# Generador de sprites de personajes (32x48, 4 direcciones x 3 cuadros: quieto, paso A, paso B).
# Estilo común para todos: contorno oscuro, sombreado con luz desde arriba-izquierda,
# cabeza grande (chibi) y colores SOLO de la paleta del juego.
from px import Layer, compose, scale
from PIL import Image
W, H = 32, 48
DIRS = ['down', 'left', 'right', 'up']

def skin_ramp(spec): return spec.get('skin', ('piel_sombra', 'piel', 'piel_clara'))

# ------------------------------------------------------------------ piezas
def draw_legs(spec, d, f):
    L = Layer(W, H)
    pants = spec['bottom']['kind'] == 'pants'
    legc = spec['bottom']['ramp'] if pants else skin_ramp(spec)
    shoe = spec.get('shoes', ('cafe_negro', 'cafe', 'madera'))
    if spec.get('legs'):  # piernas personalizadas (p. ej. traje de tigre)
        legc = spec['legs']
    if d in ('down', 'up'):
        # (x izq, y_fin) por pierna
        lx, rx = 12, 17
        ly, ry = 42, 42
        if f == 1: ly, ry = 43, 41
        if f == 2: ly, ry = 41, 43
        top = 37 if pants else 39
        for x0, y1 in ((lx, ly), (rx, ry)):
            L.rect(x0, top, x0 + 2, y1, legc[1])
            L.vline(x0 + 2, top, y1, legc[0])
            L.rect(x0 - (1 if x0 == lx else 0), y1 + 1, x0 + 2 + (1 if x0 == rx else 0), y1 + 2, shoe[1])
            L.hline(x0 - (1 if x0 == lx else 0), x0 + 2 + (1 if x0 == rx else 0), y1 + 2, shoe[0])
            if d == 'down': L.set(x0 + (0 if x0 == lx else 1), y1 + 1, shoe[2])
    else:
        # perfil mirando a la izquierda (la derecha se espeja)
        top = 37 if pants else 39
        if f == 0: legs = [(14, 42, 0), (16, 42, 0)]
        elif f == 1: legs = [(11, 42, -1), (18, 41, 1)]
        else: legs = [(18, 42, 1), (11, 41, -1)]
        for i, (x0, y1, lean) in enumerate(legs):
            dark = i == 1
            for y in range(top, y1 + 1):
                t = (y - top) / max(1, (y1 - top))
                xx = x0 + round(lean * t * 1.0)
                L.rect(xx, y, xx + 2, y, legc[0] if dark else legc[1])
            xx = x0 + lean
            L.rect(xx - 1, y1 + 1, xx + 2, y1 + 2, shoe[0] if dark else shoe[1])
            if not dark: L.set(xx - 1, y1 + 1, shoe[2])
    return L

def draw_bottom(spec, d, f, bob):
    b = spec['bottom']
    if b['kind'] == 'pants':
        L = Layer(W, H)
        r = b['ramp']
        if d in ('down', 'up'):
            L.poly([(10, 30 + bob), (22, 30 + bob), (22, 38), (10, 38)], r)
            L.vline(16, 33 + bob, 38, r[0])
        else:
            L.poly([(11, 30 + bob), (21, 30 + bob), (21, 38), (11, 38)], r)
        return L
    L = Layer(W, H)
    r = b['ramp']
    long_ = b['kind'] == 'long_skirt'
    y1 = 42 if long_ else 39
    sw = 1 if f else 0
    if d in ('down', 'up'):
        pts = [(10, 30 + bob), (22, 30 + bob), (24 + (sw if f == 2 else 0), y1 + 1), (8 - (sw if f == 1 else 0), y1 + 1)]
    else:
        pts = [(11, 30 + bob), (21, 30 + bob), (23, y1 + 1), (9, y1 + 1)]
    L.poly(pts, r)
    # pliegues
    xs = [12, 16, 20] if d in ('down', 'up') else [13, 18]
    for x in xs:
        L.vline(x + (1 if x > 16 else 0), 34 + bob, y1, r[0])
    # bastilla bordada
    hem = b.get('hem')
    if hem:
        col, pat = hem
        for x in range(0, W):
            for y in (y1 - 2, y1 - 1):
                if L.on(x, y) and L.on(x, y + 1 if y < y1 else y):
                    if pat == 'dots' and (x + y) % 3 == 0: L.set(x, y, col)
                    elif pat == 'band' and y == y1 - 1: L.set(x, y, col)
                    elif pat == 'zigzag' and ((x % 4 == 0 and y == y1 - 1) or (x % 4 == 2 and y == y1 - 2)): L.set(x, y, col)
    stripes = b.get('stripes')
    if stripes:
        for x in range(W):
            if x % 3 == 0:
                for y in range(31 + bob, y1 - 2):
                    if L.on(x, y): L.set(x, y, stripes)
    return L

def draw_torso(spec, d, f, bob):
    t = spec['top']; r = t['ramp']
    L = Layer(W, H)
    y0 = 22 + bob
    if d in ('down', 'up'):
        L.poly([(10, y0), (22, y0), (22, 31 + bob), (10, 31 + bob)], r)
    else:
        L.poly([(12, y0), (21, y0), (21, 31 + bob), (12, 31 + bob)], r)
    if t.get('embroidery') and d == 'down':
        col = t['embroidery']
        for i, x in enumerate(range(11, 22, 2)):
            L.set(x, y0 + 2 + (i % 2), col)
        if t.get('embroidery2'):
            for x in (12, 16, 20): L.set(x, y0 + 3, t['embroidery2'])
    if t.get('belt'):
        L.hline(10 if d in ('down', 'up') else 12, 22 if d in ('down', 'up') else 21, 30 + bob, t['belt'])
    if t.get('spots'):
        for (x, y) in [(12, 24), (18, 25), (15, 28), (20, 29), (11, 29), (17, 23)]:
            if d in ('left', 'right') and not (12 <= x <= 21): continue
            L.set(x, y + bob, t['spots']); L.set(x + 1, y + bob, t['spots'])
    return L

def draw_arm(spec, d, f, bob, side):
    """side: 'L' o 'R' en vista frontal; en perfil sólo 'near'."""
    t = spec['top']; r = t['ramp']; sk = skin_ramp(spec)
    hand = spec.get('hands', sk)
    L = Layer(W, H)
    sleeve = t.get('sleeves', 'short')
    if d in ('down', 'up'):
        x0 = 7 if side == 'L' else 22
        swing = 0
        if f == 1: swing = 1 if side == 'L' else -1
        if f == 2: swing = -1 if side == 'L' else 1
        if spec.get('arms_clasped') and d == 'down':
            # manos juntas al frente (la abuela)
            L.rect(x0 + (1 if side == 'L' else -1), 23 + bob, x0 + (3 if side == 'L' else 1), 28 + bob, r[1])
            L.rect(13, 28 + bob, 18, 30 + bob, hand[1]); L.hline(13, 18, 30 + bob, hand[0])
            return L
        ylen = 31 + bob + swing
        sl_end = 25 + bob if sleeve == 'short' else (27 + bob if sleeve == 'puff' else ylen - 1)
        L.rect(x0, 23 + bob, x0 + 2, sl_end, r[1])
        if sleeve == 'puff': L.rect(x0 - (1 if side == 'L' else 0), 23 + bob, x0 + 2 + (1 if side == 'R' else 0), 25 + bob, r[2] if side == 'L' else r[1])
        L.vline(x0 + (2 if side == 'L' else 0), 23 + bob, sl_end, r[0])
        if sl_end < ylen:
            L.rect(x0, sl_end + 1, x0 + 2, ylen, sk[1])
            L.vline(x0 + (2 if side == 'L' else 0), sl_end + 1, ylen, sk[0])
        L.rect(x0, ylen + 1, x0 + 2, ylen + 2, hand[1]); L.set(x0 + (2 if side == 'L' else 0), ylen + 2, hand[0])
    else:
        swing = {0: 0, 1: -2, 2: 2}[f]
        x0 = 15
        pts = [(x0, 23 + bob), (x0 + 3, 23 + bob), (x0 + 3 + swing * 0.6, 31 + bob), (x0 + swing * 0.6, 31 + bob)]
        sl_end = 26 + bob if sleeve in ('short', 'puff') else 31 + bob
        for y in range(23 + bob, 32 + bob):
            tt = (y - 23 - bob) / 8
            xx = round(x0 + swing * tt)
            col = r[1] if y <= sl_end else sk[1]
            colD = r[0] if y <= sl_end else sk[0]
            L.rect(xx, y, xx + 2, y, col); L.set(xx + 2, y, colD)
        if sleeve == 'puff': L.rect(x0 - 1, 23 + bob, x0 + 3, 25 + bob, r[1]); L.hline(x0 - 1, x0 + 2, 23 + bob, r[2])
        xx = round(x0 + swing)
        L.rect(xx, 32 + bob, xx + 2, 33 + bob, hand[1]); L.set(xx + 2, 33 + bob, hand[0])
    return L

def draw_head_human(spec, d, f, bob):
    sk = skin_ramp(spec)
    L = Layer(W, H)
    cy = 14 + bob
    if d in ('down', 'up'):
        L.ellipse(15.5, cy, 7.6, 7.4, sk)
        # orejas
        L.rect(7, cy - 1, 7, cy + 1, sk[1]); L.rect(24, cy - 1, 24, cy + 1, sk[0])
        # cuello
        L.rect(14, cy + 7, 17, cy + 8, sk[0])
    else:
        L.ellipse(15.5, cy, 7.4, 7.4, sk)
        L.set(7, cy + 2, sk[1]); L.set(7, cy + 1, sk[1])  # nariz
        L.rect(15, cy + 7, 18, cy + 8, sk[0])
        L.rect(18, cy - 1, 19, cy + 1, sk[0])  # oreja
    return L

def draw_face(spec, d, f, bob):
    L = Layer(W, H)
    if d == 'up': return L
    cy = 14 + bob
    eye = spec.get('eye', 'cafe_negro')
    old = spec.get('old')
    if d == 'down':
        for ex in (11, 19):
            L.rect(ex, cy, ex + 1, cy + 2, eye)
            L.set(ex, cy, 'luna')
        if old:
            L.hline(10, 12, cy - 1, 'piel_sombra'); L.hline(19, 21, cy - 1, 'piel_sombra')
            L.set(10, cy + 4, 'piel_sombra'); L.set(21, cy + 4, 'piel_sombra')
        brow = spec.get('brow')
        if brow:
            L.hline(10, 12, cy - 2, brow); L.hline(19, 21, cy - 2, brow)
            if spec.get('brow_angry'): L.set(12, cy - 1, brow); L.set(19, cy - 1, brow)
        L.set(9, cy + 3, spec.get('blush', 'piel_clara')); L.set(22, cy + 3, spec.get('blush', 'piel_clara'))
        if spec.get('freckles'):
            L.set(10, cy + 3, 'piel_sombra'); L.set(21, cy + 3, 'piel_sombra')
        L.set(15, cy + 3, 'piel_sombra'); L.set(16, cy + 3, 'piel_sombra')  # nariz
        L.hline(14, 17, cy + 5, spec.get('mouth', 'vino'))
        L.set(13, cy + 4, spec.get('mouth', 'vino')); L.set(18, cy + 4, spec.get('mouth', 'vino'))
        if spec.get('bigote'):
            b = spec['bigote']; L.hline(12, 19, cy + 4, b); L.hline(13, 18, cy + 5, b); L.set(11, cy + 5, b); L.set(20, cy + 5, b)
    else:
        L.rect(10, cy, 11, cy + 2, eye); L.set(10, cy, 'luna')
        if spec.get('brow'): L.hline(9, 12, cy - 2, spec['brow'])
        L.set(9, cy + 3, spec.get('blush', 'piel_clara'))
        L.hline(9, 11, cy + 5, spec.get('mouth', 'vino'))
        if spec.get('bigote'): L.hline(7, 12, cy + 4, spec['bigote']); L.set(12, cy + 5, spec['bigote'])
        if spec.get('old'): L.set(11, cy - 1, 'piel_sombra'); L.set(12, cy + 4, 'piel_sombra')
    return L

def hair_bob(spec, d, f, bob, front):
    r = spec['hair']['ramp']
    L = Layer(W, H)
    cy = 14 + bob
    if not front:
        # melena por detrás de la cabeza (llega a la mandíbula, ondulada)
        if d in ('down', 'up'):
            L.ellipse(15.5, cy - 1, 9.4, 8.6, r)
            L.rect(6, cy, 25, cy + 7, r[1])
            for x in range(6, 26, 3): L.set(x, cy + 8, r[1]); L.set(x + 1, cy + 8, r[0])
            L.vline(6, cy, cy + 7, r[0]); L.vline(25, cy, cy + 7, r[0])
        else:
            L.ellipse(16.5, cy - 1, 8.6, 8.4, r)
            L.rect(14, cy, 25, cy + 7, r[1])
            for x in range(14, 26, 3): L.set(x, cy + 8, r[1])
            L.vline(25, cy, cy + 7, r[0])
        return L
    # flequillo / parte frontal
    if d == 'down':
        L.ellipse(15.5, cy - 4.5, 8.8, 4.6, r)
        fr = [3, 3, 2, 2, 1, 2, 3, 2, 1, 1, 2, 3, 2, 2, 3, 3]
        for i, x in enumerate(range(8, 24)):
            L.vline(x, cy - 5, cy - 4 + fr[i], r[1])
        L.rect(7, cy - 5, 8, cy + 6, r[1]); L.rect(23, cy - 5, 24, cy + 6, r[0])
        L.set(9, cy + 1, r[1]); L.set(22, cy + 1, r[1])
        L.hline(10, 13, cy - 7, r[2]); L.hline(14, 15, cy - 8, r[2]); L.set(11, cy - 6, r[2])
        L.set(12, cy - 2, r[0]); L.set(19, cy - 2, r[0])
    elif d == 'up':
        L.ellipse(15.5, cy - 1, 9.2, 8.4, r)
        L.rect(7, cy, 24, cy + 7, r[1])
        for x in (10, 14, 18, 22): L.vline(x, cy - 2, cy + 7, r[0])
        L.hline(11, 15, cy - 7, r[2])
    else:
        L.ellipse(16.5, cy - 4.5, 8.4, 4.4, r)
        fr = [2, 1, 2, 3, 2, 1, 2, 2, 3, 2, 2, 2]
        for i, x in enumerate(range(8, 20)):
            L.vline(x, cy - 5, cy - 4 + fr[i], r[1])
        L.rect(18, cy - 3, 24, cy + 6, r[1]); L.vline(24, cy - 3, cy + 6, r[0])
        L.hline(11, 15, cy - 7, r[2]); L.set(20, cy + 2, r[0]); L.set(22, cy, r[0])
    return L

def hair_bun(spec, d, f, bob, front):
    """Pelo canoso recogido con trenza en corona (la abuela)."""
    r = spec['hair']['ramp']
    L = Layer(W, H)
    cy = 14 + bob
    if not front:
        if d == 'up':
            L.ellipse(15.5, cy - 1, 8.6, 8.2, r)
        return L
    if d == 'down':
        L.ellipse(15.5, cy - 5.5, 8.6, 4.0, r)
        L.rect(7, cy - 5, 8, cy + 1, r[1]); L.rect(23, cy - 5, 24, cy + 1, r[0])
        L.vline(15, cy - 9, cy - 3, r[0])
        for x in (10, 12, 19, 21): L.set(x, cy - 4, r[0])
        L.hline(10, 13, cy - 8, r[2])
        # trenza en corona
        L.ellipse(15.5, cy - 10, 5.6, 2.6, r)
        for x in range(11, 21, 2): L.set(x, cy - 10, r[0]); L.set(x + 1, cy - 11, r[2])
    elif d == 'up':
        L.ellipse(15.5, cy - 2, 8.6, 8.0, r)
        L.ellipse(15.5, cy - 9, 5.2, 2.8, r)
        L.ellipse(15.5, cy + 1, 3.6, 3.2, r)  # moño
        for y in range(cy - 2, cy + 4, 2): L.hline(14, 17, y, r[0])
    else:
        L.ellipse(17.5, cy - 5, 7.8, 4.2, r)
        L.ellipse(15.5, cy - 10, 4.6, 2.4, r)
        L.ellipse(22, cy, 3.2, 3.4, r)  # moño atrás
        for y in range(cy - 2, cy + 3, 2): L.hline(21, 23, y, r[0])
        L.rect(19, cy - 4, 23, cy + 1, r[1])
    return L

def scarf_layer(spec, d, f, bob):
    s = spec.get('scarf')
    if not s: return None
    L = Layer(W, H)
    y = 21 + bob
    if d == 'down':
        L.rect(11, y, 20, y + 1, s[1])
        L.poly([(12, y + 1), (20, y + 1), (16, y + 6)], (s[0], s[1], s[1]))
        L.set(15, y + 1, s[0]); L.set(16, y + 1, s[0])
        L.set(13, y + 2, s[0])
    elif d == 'up':
        L.rect(11, y, 20, y + 1, s[1]); L.hline(11, 20, y + 1, s[0])
    else:
        L.rect(12, y, 19, y + 1, s[1])
        L.poly([(10, y + 1), (14, y + 1), (11, y + 5)], (s[0], s[1], s[1]))
    return L

def bag_layer(spec, d, f, bob):
    """Morral bordado cruzado (Mar guarda ahí lo que encuentra)."""
    b = spec.get('bag')
    if not b: return None
    L = Layer(W, H)
    if d == 'down':
        for i in range(9):
            L.set(20 - i, 23 + bob + i, b[1])
        L.rect(9, 30 + bob, 13, 34 + bob, b[1]); L.hline(9, 13, 34 + bob, b[0])
        L.set(10, 32 + bob, b[2]); L.set(12, 32 + bob, b[2]); L.set(11, 31 + bob, 'rojo')
    elif d == 'up':
        for i in range(9):
            L.set(11 + i, 23 + bob + i, b[1])
    elif d == 'left':
        L.rect(17, 29 + bob, 21, 34 + bob, b[1]); L.hline(17, 21, 34 + bob, b[0])
        L.set(18, 31 + bob, b[2]); L.set(20, 31 + bob, b[2]); L.set(19, 32 + bob, 'rojo')
        L.vline(16, 23 + bob, 29 + bob, b[1])
    return L

def shawl_layer(spec, d, f, bob):
    """Rebozo rayado sobre hombros y brazos."""
    s = spec.get('shawl')
    if not s: return None
    L = Layer(W, H)
    a, b2, c = s
    if d == 'down':
        L.rect(9, 22 + bob, 22, 23 + bob, b2)
        L.poly([(7, 22 + bob), (13, 22 + bob), (12, 35 + bob), (7, 35 + bob)], (a, b2, b2))
        L.poly([(19, 22 + bob), (25, 22 + bob), (25, 35 + bob), (20, 35 + bob)], (a, b2, b2))
    elif d == 'up':
        L.poly([(7, 22 + bob), (25, 22 + bob), (24, 35 + bob), (8, 35 + bob)], (a, b2, b2))
    if d in ('down', 'up'):
        for y in range(24 + bob, 35 + bob, 3):
            for x in range(W):
                if L.on(x, y): L.set(x, y, a)
        for y in range(25 + bob, 35 + bob, 6):
            for x in range(W):
                if L.on(x, y): L.set(x, y, c)
        for x in range(7, 26, 2):
            if L.on(x, 34 + bob): L.set(x, 35 + bob, a)
    else:
        L.poly([(12, 22 + bob), (22, 22 + bob), (22, 33 + bob), (13, 33 + bob), (11, 27 + bob)], (a, b2, b2))
        for y in range(24 + bob, 34 + bob, 3):
            for x in range(W):
                if L.on(x, y): L.set(x, y, a)
        for y in range(25 + bob, 34 + bob, 6):
            for x in range(W):
                if L.on(x, y): L.set(x, y, c)
    return L

def hands_front(spec, d, f, bob):
    if d != 'down': return None
    L = Layer(W, H); sk = skin_ramp(spec)
    L.rect(13, 29 + bob, 18, 31 + bob, sk[1]); L.hline(13, 18, 31 + bob, sk[0]); L.set(15, 30 + bob, sk[0]); L.set(14, 29 + bob, sk[2])
    return L

def earrings_layer(spec, d, f, bob):
    e = spec.get('earrings')
    if not e or d == 'up': return None
    L = Layer(W, H); cy = 14 + bob
    if d == 'down':
        L.set(7, cy + 3, e); L.set(24, cy + 3, e)
    else:
        L.set(18, cy + 3, e)
    return L

# ----------------------------------------------------------- máscaras
def mask_tigre(spec, d, f, bob):
    """Cabeza-máscara del Tigre: amarilla con manchas, hocico abierto, lengua rosada."""
    L = Layer(W, H); cy = 13 + bob
    Y = ('naranja', 'oro', 'oro_claro')
    if d in ('down', 'up'):
        L.ellipse(15.5, cy, 9.2, 8.6, Y)
        for ex in (8, 21):  # orejas
            L.ellipse(ex + 1.5, cy - 7, 2.6, 2.6, Y); L.set(ex + 1, cy - 7, 'piel_sombra'); L.set(ex + 2, cy - 7, 'piel_sombra')
        spots = [(10, cy - 4), (20, cy - 4), (15, cy - 7), (8, cy + 1), (23, cy + 1), (12, cy - 6), (19, cy - 6)]
        if d == 'up': spots += [(13, cy - 1), (18, cy), (15, cy + 3), (11, cy + 4), (20, cy + 4)]
        for (x, y) in spots:
            L.set(x, y, 'negro'); L.set(x + 1, y, 'cafe_negro')
        if d == 'down':
            for ex in (10, 19):
                L.rect(ex, cy - 2, ex + 2, cy, 'luna'); L.rect(ex + 1, cy - 1, ex + 2, cy, 'negro')
            L.rect(14, cy + 1, 17, cy + 2, 'piel_sombra')  # nariz
            # hocico abierto
            L.rect(11, cy + 3, 20, cy + 7, 'vino')
            L.rect(13, cy + 5, 18, cy + 7, 'buganvilia')
            for x in (11, 13, 18, 20): L.set(x, cy + 3, 'cal'); L.set(x, cy + 4, 'cal')
            L.hline(11, 20, cy + 8, 'naranja')
            L.set(9, cy + 3, 'cal'); L.set(22, cy + 3, 'cal')  # bigotes
    else:
        L.ellipse(16, cy, 8.6, 8.4, Y)
        L.ellipse(18, cy - 7, 2.6, 2.6, Y); L.set(18, cy - 7, 'piel_sombra')
        L.poly([(6, cy + 1), (11, cy + 1), (11, cy + 7), (7, cy + 7)], Y)  # hocico
        L.rect(6, cy + 4, 11, cy + 6, 'vino'); L.rect(7, cy + 5, 10, cy + 6, 'buganvilia')
        L.set(7, cy + 4, 'cal'); L.set(9, cy + 4, 'cal')
        L.rect(9, cy - 2, 11, cy, 'luna'); L.rect(9, cy - 1, 10, cy, 'negro')
        for (x, y) in [(15, cy - 5), (19, cy - 2), (22, cy + 2), (17, cy + 4), (13, cy - 7)]:
            L.set(x, y, 'negro'); L.set(x + 1, y, 'cafe_negro')
        L.set(6, cy + 1, 'piel_sombra')
    return L

def tail_layer(spec, d, f, bob):
    if not spec.get('tail'): return None
    L = Layer(W, H)
    sway = {0: 0, 1: 1, 2: -1}[f]
    if d == 'up':
        pts = [(16, 33), (17, 36), (19 + sway, 39), (21 + sway, 42), (23 + sway, 43)]
    elif d == 'down':
        pts = [(24, 37), (26, 38 + sway), (27, 40 + sway)]
    else:
        pts = [(21, 33), (24, 34), (26, 36 + sway), (27, 39 + sway), (28, 41 + sway)]
    cols = spec['tail'] if isinstance(spec['tail'], tuple) else ('oro', 'negro')
    for i, (x, y) in enumerate(pts):
        L.rect(x, y, x + 1, y + 1, cols[i % 2])
    return L

HAIRS = {'bob': hair_bob, 'bun': hair_bun}

def build_frame(spec, d, f):
    mirror = d == 'right'
    dd = 'left' if mirror else d
    bob = -1 if f in (1, 2) else 0
    hairf = HAIRS.get(spec.get('hair', {}).get('style'))
    head_custom = spec.get('head_fn')
    parts = []
    for fn in spec.get('extras_atras', []):
        parts.append((fn(spec, dd, f, bob), None))
    if hairf: parts.append((hairf(spec, dd, f, bob, False), None))
    if dd == 'up':
        parts.append((tail_layer(spec, dd, f, bob), None))
    parts.append((draw_legs(spec, dd, f), 'negro'))
    parts.append((draw_bottom(spec, dd, f, bob), 'negro'))
    if dd == 'left':
        parts.append((tail_layer(spec, dd, f, bob), 'negro'))
    if dd in ('down', 'up'):
        parts.append((draw_arm(spec, dd, f, bob, 'L'), None))
        parts.append((draw_arm(spec, dd, f, bob, 'R'), None))
    parts.append((draw_torso(spec, dd, f, bob), 'negro'))
    if dd in ('down', 'up') and not spec.get('arms_clasped'):
        # brazos delante del torso en los bordes: redibujar para que se vean separados
        parts.append((draw_arm(spec, dd, f, bob, 'L'), spec['top']['ramp'][0]))
        parts.append((draw_arm(spec, dd, f, bob, 'R'), spec['top']['ramp'][0]))
    parts.append((shawl_layer(spec, dd, f, bob), 'negro'))
    if spec.get('arms_clasped'): parts.append((hands_front(spec, dd, f, bob), 'negro'))
    parts.append((bag_layer(spec, dd, f, bob), None))
    if dd == 'left':
        parts.append((draw_arm(spec, dd, f, bob, 'near'), 'negro'))
    if dd == 'down':
        parts.append((tail_layer(spec, dd, f, bob), 'negro'))
    if head_custom:
        parts.append((head_custom(spec, dd, f, bob), 'negro'))
    else:
        parts.append((draw_head_human(spec, dd, f, bob), 'negro'))
        parts.append((draw_face(spec, dd, f, bob), None))
    parts.append((scarf_layer(spec, dd, f, bob), 'negro'))
    if hairf: parts.append((hairf(spec, dd, f, bob, True), None))
    parts.append((earrings_layer(spec, dd, f, bob), None))
    for fn in spec.get('extras', []):
        parts.append((fn(spec, dd, f, bob), 'negro'))
    img = compose(W, H, parts)
    if spec.get('rosettes'):
        base = img.get(0, 0)
        from px import C
        oro = C('oro'); clar = C('oro_claro')
        for y in range(22, 46):
            for x in range(W):
                c = img.get(x, y)
                if c in (oro, clar) and (x * 7 + y * 11) % 13 == 0:
                    img.set(x, y, 'negro')
                    if img.get(x + 1, y) in (oro, clar): img.set(x + 1, y, 'cafe_negro')
    img.outline('negro')
    if mirror: img = img.flipped()
    return img

def build_sheet(spec):
    sheet = Image.new('RGBA', (W * 3, H * 4), (0, 0, 0, 0))
    for r, d in enumerate(DIRS):
        for f in range(3):
            fr = build_frame(spec, d, f)
            sheet.paste(fr.im, (f * W, r * H), fr.im)
    return sheet

# ------------------------------------------------------------ elenco
MAR = dict(
    name='mar',
    hair=dict(style='bob', ramp=('cafe_negro', 'cafe_negro', 'cafe')),
    top=dict(ramp=('petroleo', 'turquesa', 'turq_claro'), sleeves='puff', embroidery='turq_claro', belt='vino'),
    scarf=('vino', 'rojo'),
    bottom=dict(kind='skirt', ramp=('noche', 'violeta', 'morado'), hem=('lila_claro', 'zigzag')),
    shoes=('cafe_negro', 'cafe', 'madera'),
    brow='cafe_negro', freckles=True,
    bag=('cafe', 'oro', 'cal'),
)
ABUELA = dict(
    name='abuela',
    hair=dict(style='bun', ramp=('piedra_clara', 'lila_claro', 'luna')),
    top=dict(ramp=('violeta', 'morado', 'lila'), sleeves='long', embroidery='rojo', embroidery2='naranja'),
    bottom=dict(kind='long_skirt', ramp=('noche', 'violeta', 'morado'), stripes='vino'),
    shoes=('cafe_negro', 'cafe', 'madera'),
    shawl=('magenta', 'morado', 'buganvilia'),
    earrings='oro', old=True, arms_clasped=True, brow='piedra_clara',
)
TIGRE = dict(
    name='tigre',
    head_fn=mask_tigre,
    top=dict(ramp=('naranja', 'oro', 'oro_claro'), sleeves='long'),
    bottom=dict(kind='pants', ramp=('naranja', 'oro', 'oro_claro')),
    legs=('naranja', 'oro', 'oro_claro'),
    hands=('naranja', 'oro', 'oro_claro'),
    shoes=('cafe_negro', 'cafe', 'madera'),
    tail=True, rosettes=True,
)

if __name__ == '__main__':
    import sys, os
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    for spec in (MAR, ABUELA, TIGRE):
        sh = build_sheet(spec)
        sh.save(os.path.join(out, 'spr_%s.png' % spec['name']))
        print('ok', spec['name'])
