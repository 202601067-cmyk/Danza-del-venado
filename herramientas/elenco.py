# Elenco completo (paso 2): danzantes sin y con máscara, vecinos, mayordoma, abuelito, sombra.
# Usa el mismo generador y estilo que Mar y la abuela (personajes.py).
from personajes import *
from px import Layer
import os, sys

def cyv(bob): return 14 + bob

# ------------------------------------------------------------ pelo corto (hombres)
def hair_corto(spec, d, f, bob, front):
    r = spec['hair']['ramp']; L = Layer(W, H); cy = cyv(bob)
    if not front:
        if d == 'up': L.ellipse(15.5, cy - 1, 8.4, 8.0, r)
        return L
    if d == 'down':
        L.ellipse(15.5, cy - 5, 8.2, 3.8, r)
        L.rect(7, cy - 5, 8, cy, r[1]); L.rect(23, cy - 5, 24, cy, r[0])
        L.hline(11, 14, cy - 7, r[2])
    elif d == 'up':
        L.ellipse(15.5, cy - 2, 8.4, 7.6, r); L.hline(12, 16, cy - 7, r[2])
    else:
        L.ellipse(17, cy - 5, 7.6, 3.6, r); L.rect(17, cy - 4, 23, cy + 3, r[1]); L.hline(12, 16, cy - 7, r[2])
    return L
HAIRS['corto'] = hair_corto

# ------------------------------------------------------------ sombrero, pañoleta, mantilla
def sombrero(ramp=('piedra_clara', 'cal', 'luna'), banda='negro'):
    def fn(spec, d, f, bob):
        L = Layer(W, H); cy = cyv(bob)
        if d in ('down', 'up'):
            L.ellipse(15.5, cy - 6, 12.4, 3.0, ramp)
            L.ellipse(15.5, cy - 9.5, 6.4, 4.2, ramp)
            L.hline(10, 21, cy - 7, banda)
        else:
            L.ellipse(15.5, cy - 6, 11.6, 2.6, ramp)
            L.ellipse(16.5, cy - 9.5, 6, 4, ramp)
            L.hline(11, 22, cy - 7, banda)
        return L
    return fn

def panoleta(ramp=('vino', 'rojo', 'buganvilia'), puntos='oro'):
    def fn(spec, d, f, bob):
        L = Layer(W, H); cy = cyv(bob)
        if d == 'down':
            L.ellipse(15.5, cy - 4, 9.2, 5.4, ramp)
            for y in range(cy - 1, cy + 3):
                for x in range(0, W): 
                    if L.on(x, y) and 9 < x < 22: L.p[x, y] = (0, 0, 0, 0)
            L.rect(6, cy - 3, 8, cy + 3, ramp[1]); L.rect(23, cy - 3, 25, cy + 3, ramp[0])
        elif d == 'up':
            L.ellipse(15.5, cy - 2, 9.2, 8.4, ramp)
            L.poly([(13, cy + 5), (18, cy + 5), (15.5, cy + 10)], ramp)
        else:
            L.ellipse(16.5, cy - 4, 8.8, 5.2, ramp); L.rect(17, cy - 3, 24, cy + 4, ramp[1])
            L.poly([(21, cy + 3), (26, cy + 4), (23, cy + 8)], ramp)
        for x in range(8, 24, 3):
            for y in range(cy - 8, cy + 3, 3):
                if L.on(x, y): L.set(x, y, puntos)
        return L
    return fn

def mantilla():
    def fn(spec, d, f, bob):
        L = Layer(W, H); cy = cyv(bob)
        r = ('lila_claro', 'cal', 'luna')
        if d == 'down':
            L.ellipse(15.5, cy - 5, 9.4, 4.4, r)
            L.rect(6, cy - 4, 8, cy + 9, r[1]); L.rect(23, cy - 4, 25, cy + 9, r[0])
            for y in range(cy - 2, cy + 9, 2): L.set(6, y, 'lila_claro'); L.set(25, y, 'lila_claro')
        elif d == 'up':
            L.poly([(6, cy - 7), (25, cy - 7), (26, cy + 10), (5, cy + 10)], r)
            for y in range(cy - 4, cy + 10, 3):
                for x in range(6, 26, 2): L.set(x, y, 'lila_claro')
        else:
            L.ellipse(16.5, cy - 5, 9, 4.2, r); L.poly([(16, cy - 3), (25, cy - 3), (26, cy + 10), (19, cy + 10)], r)
        return L
    return fn

# ------------------------------------------------------------ capuchas del traje (sin máscara)
def capucha(ramp, orejas, manchas=None):
    def atras(spec, d, f, bob):
        L = Layer(W, H); cy = cyv(bob)
        if d in ('down', 'up'): L.ellipse(15.5, cy, 9.6, 9.0, ramp)
        else: L.ellipse(17, cy, 9.2, 8.8, ramp)
        if orejas == 'perro':
            if d in ('down', 'up'):
                for x0 in (4, 24): L.ellipse(x0 + 1.5, cy + 1, 2.4, 5, ramp)
            else: L.ellipse(22, cy + 1, 2.6, 5.2, ramp)
        return L
    def frente(spec, d, f, bob):
        L = Layer(W, H); cy = cyv(bob)
        if d == 'down':
            L.ellipse(15.5, cy - 6.5, 8.8, 3.4, ramp)
            L.rect(7, cy - 6, 8, cy + 6, ramp[1]); L.rect(23, cy - 6, 24, cy + 6, ramp[0])
        elif d == 'up':
            L.ellipse(15.5, cy, 9.4, 8.8, ramp)
        else:
            L.ellipse(16.5, cy - 6.5, 8.4, 3.2, ramp); L.rect(17, cy - 5, 24, cy + 6, ramp[1])
        if orejas == 'gato':
            pts = [(9, cy - 9), (22, cy - 9)] if d != 'left' else [(18, cy - 9)]
            for (x, y) in pts:
                L.ellipse(x + .5, y, 2.6, 2.4, ramp); L.set(x, y, 'vino'); L.set(x + 1, y, 'vino')
        elif orejas == 'venado':
            if d in ('down', 'up'):
                L.poly([(3, cy - 7), (8, cy - 8), (8, cy - 5)], ramp); L.poly([(28, cy - 7), (23, cy - 8), (23, cy - 5)], ramp)
            else: L.poly([(19, cy - 9), (25, cy - 11), (22, cy - 6)], ramp)
        if manchas:
            for (x, y) in [(10, cy - 7), (20, cy - 6), (15, cy - 8), (23, cy - 1), (7, cy + 2)]:
                if L.on(x, y): L.set(x, y, manchas)
        return L
    return atras, frente

# ------------------------------------------------------------ máscaras (cabeza completa)
def mask_venado(spec, d, f, bob):
    L = Layer(W, H); cy = 13 + bob
    G = ('piedra', 'piedra_clara', 'cal')
    ast = ('piedra_clara', 'cal', 'luna')
    def astas(cxs):
        for side, x0 in cxs:
            for t in range(9):
                L.set(x0 + side * (t // 3), cy - 7 - t, ast[1]); L.set(x0 + side * (t // 3) + 1, cy - 7 - t, ast[0])
            L.set(x0 + side * 3, cy - 12, ast[1]); L.set(x0 + side * 4, cy - 13, ast[1])
            L.set(x0 - side * 1, cy - 11, ast[1]); L.set(x0 - side * 2, cy - 12, ast[1])
    if d in ('down', 'up'):
        astas([(-1, 11), (1, 20)])
        L.poly([(2, cy - 5), (8, cy - 6), (8, cy - 3)], G); L.poly([(29, cy - 5), (23, cy - 6), (23, cy - 3)], G)
        L.ellipse(15.5, cy - 1, 7.6, 7, G)
        L.poly([(10, cy + 2), (21, cy + 2), (19, cy + 10), (12, cy + 10)], G)
        if d == 'down':
            L.vline(15, cy - 6, cy + 6, 'madera'); L.vline(16, cy - 6, cy + 6, 'madera')
            for ex in (10, 19): L.rect(ex, cy - 2, ex + 2, cy, 'turquesa'); L.set(ex + 1, cy - 1, 'negro'); L.set(ex + 2, cy - 1, 'negro')
            L.rect(14, cy + 8, 17, cy + 9, 'negro')
    else:
        astas([(1, 16)])
        L.poly([(19, cy - 6), (26, cy - 8), (23, cy - 3)], G)
        L.ellipse(16, cy - 1, 7, 6.6, G)
        L.poly([(4, cy + 1), (12, cy - 2), (14, cy + 6), (6, cy + 7)], G)
        L.rect(10, cy - 2, 12, cy, 'turquesa'); L.set(10, cy - 1, 'negro')
        L.rect(4, cy + 2, 5, cy + 4, 'negro'); L.hline(8, 16, cy - 4, 'madera')
    return L

def mask_viejo(spec, d, f, bob):
    L = Layer(W, H); cy = 13 + bob
    P = ('piel', 'piel_clara', 'cal')
    if d in ('down', 'up'):
        L.ellipse(15.5, cy + 1, 8.6, 8.2, P)
        if d == 'down':
            L.hline(9, 13, cy - 2, 'negro'); L.hline(18, 22, cy - 2, 'negro')
            L.rect(10, cy, 11, cy + 1, 'negro'); L.rect(20, cy, 21, cy + 1, 'negro')
            L.rect(14, cy + 1, 17, cy + 3, 'rojo'); L.set(14, cy + 1, 'buganvilia')
            L.hline(8, 23, cy + 4, 'negro'); L.hline(9, 22, cy + 5, 'negro'); L.set(7, cy + 3, 'negro'); L.set(24, cy + 3, 'negro')
            L.set(9, cy + 2, 'buganvilia'); L.set(22, cy + 2, 'buganvilia')
            L.hline(13, 18, cy + 7, 'vino')
    else:
        L.ellipse(15.5, cy + 1, 8.2, 8, P)
        L.rect(6, cy + 1, 8, cy + 3, 'rojo')
        L.hline(5, 13, cy + 4, 'negro'); L.set(4, cy + 3, 'negro')
        L.hline(8, 12, cy - 2, 'negro'); L.rect(9, cy, 10, cy + 1, 'negro')
    L.paste(sombrero()(spec, d, f, bob - 1))
    return L

def mask_vieja(spec, d, f, bob):
    L = Layer(W, H); cy = 13 + bob
    P = ('piel', 'piel_clara', 'cal')
    if d in ('down', 'up'):
        L.ellipse(15.5, cy + 1, 8.2, 8.2, P)
        if d == 'down':
            for ex in (10, 19):
                L.rect(ex, cy, ex + 2, cy + 1, 'negro'); L.hline(ex - 1, ex + 3, cy - 1, 'negro'); L.set(ex - 1, cy - 2, 'negro'); L.set(ex + 3, cy - 2, 'negro')
            L.set(15, cy + 2, 'piel'); L.set(16, cy + 2, 'piel')
            L.ellipse(9.5, cy + 4, 1.6, 1.2, 'buganvilia'); L.ellipse(21.5, cy + 4, 1.6, 1.2, 'buganvilia')
            L.hline(13, 18, cy + 5, 'rojo'); L.hline(14, 17, cy + 6, 'rojo')
    else:
        L.ellipse(15.5, cy + 1, 8, 8, P)
        L.rect(9, cy, 11, cy + 1, 'negro'); L.hline(8, 12, cy - 1, 'negro')
        L.ellipse(11, cy + 4, 1.4, 1, 'buganvilia'); L.hline(7, 10, cy + 5, 'rojo')
    L.paste(panoleta()(spec, d, f, bob - 1))
    return L

def mask_perro(base, oscuro, manchas=None):
    def fn(spec, d, f, bob):
        L = Layer(W, H); cy = 13 + bob
        R = (oscuro, base, base)
        if d in ('down', 'up'):
            for x0 in (5, 26): L.ellipse(x0, cy + 1, 2.8, 5.6, (oscuro, oscuro, oscuro))
            L.ellipse(15.5, cy, 8.4, 7.8, R)
            if d == 'down':
                L.ellipse(15.5, cy + 4.5, 4.6, 3.2, ('piedra_clara', 'cal', 'luna'))
                L.rect(14, cy + 2, 17, cy + 3, 'negro')
                L.rect(15, cy + 6, 16, cy + 8, 'buganvilia')
                for ex in (10, 19): L.rect(ex, cy - 2, ex + 2, cy, 'negro'); L.set(ex, cy - 2, 'luna')
        else:
            L.ellipse(22, cy + 1, 2.8, 5.6, (oscuro, oscuro, oscuro))
            L.ellipse(16, cy, 8, 7.6, R)
            L.ellipse(8, cy + 3, 4.6, 3, ('piedra_clara', 'cal', 'luna')); L.rect(4, cy + 1, 5, cy + 2, 'negro')
            L.rect(10, cy - 2, 12, cy, 'negro'); L.set(10, cy - 2, 'luna')
        if manchas:
            for (x, y) in [(10, cy - 5), (20, cy - 4), (17, cy - 6), (22, cy + 1)]:
                if L.on(x, y): L.rect(x, y, x + 1, y + 1, manchas)
        return L
    return fn

# ------------------------------------------------------------ utilería en mano
def fusil(spec, d, f, bob):
    L = Layer(W, H)
    if d == 'down':
        for i in range(18): L.set(24, 18 + i + bob, 'madera'); L.set(25, 18 + i + bob, 'cafe')
        L.rect(23, 32 + bob, 26, 36 + bob, 'madera'); L.rect(24, 15 + bob, 25, 18 + bob, 'piedra')
    elif d == 'up':
        for i in range(18): L.set(7, 18 + i + bob, 'madera')
    else:
        L.rect(1, 28 + bob, 18, 29 + bob, 'madera'); L.hline(1, 18, 29 + bob, 'cafe'); L.rect(0, 28 + bob, 2, 28 + bob, 'piedra')
        L.rect(16, 28 + bob, 20, 31 + bob, 'madera')
    return L

def arco(spec, d, f, bob):
    L = Layer(W, H)
    import math
    if d in ('down', 'up'):
        x0 = 5 if d == 'down' else 26
        for i in range(19):
            y = 19 + i + bob; dx = int(round(math.sin(i / 18 * math.pi) * 3))
            L.set(x0 - dx if d == 'down' else x0 + dx, y, 'madera')
        L.vline(x0, 19 + bob, 37 + bob, 'cal')
    else:
        for i in range(19):
            y = 19 + i + bob; dx = int(round(math.sin(i / 18 * math.pi) * 3))
            L.set(8 - dx, y, 'madera')
        L.vline(8, 19 + bob, 37 + bob, 'cal')
    return L

def tambor_mano(spec, d, f, bob):
    L = Layer(W, H)
    if d == 'down':
        L.rect(10, 29 + bob, 21, 37 + bob, 'vino'); L.ellipse(15.5, 29 + bob, 5.8, 2, ('piedra_clara', 'cal', 'luna'))
        for x in (11, 14, 17, 20): L.vline(x, 31 + bob, 37 + bob, 'oro')
        L.rect(22, 24 + bob, 23, 30 + bob, 'madera')
    elif d == 'up':
        L.rect(9, 30 + bob, 22, 36 + bob, 'vino')
    else:
        L.rect(5, 29 + bob, 13, 37 + bob, 'vino'); L.ellipse(9, 29 + bob, 4, 1.6, ('piedra_clara', 'cal', 'luna'))
        for x in (6, 9, 12): L.vline(x, 31 + bob, 37 + bob, 'oro')
    return L

def baston(spec, d, f, bob):
    L = Layer(W, H)
    if d == 'down': L.vline(25, 30 + bob, 45, 'madera'); L.hline(23, 25, 30 + bob, 'madera')
    elif d == 'up': L.vline(6, 30 + bob, 45, 'madera')
    else: L.vline(10, 31 + bob, 45, 'madera'); L.hline(10, 12, 31 + bob, 'madera')
    return L

def rosario(spec, d, f, bob):
    L = Layer(W, H)
    if d == 'down':
        for (x, y) in [(13, 23), (14, 25), (15, 26), (16, 26), (17, 25), (18, 23)]: L.set(x, y + bob, 'oro_claro')
        L.set(15, 28 + bob, 'oro'); L.set(15, 29 + bob, 'oro'); L.set(14, 28 + bob, 'oro'); L.set(16, 28 + bob, 'oro')
    return L

def piel_venado(spec, d, f, bob):
    L = Layer(W, H)
    for (x, y) in [(11, 25), (19, 27), (14, 30), (21, 33), (12, 35), (17, 36)]:
        if d in ('left', 'right') and not (12 <= x <= 21): continue
        L.set(x, y + bob, 'piel_clara'); L.set(x + 1, y + bob, 'piel')
    return L

# ------------------------------------------------------------ especificaciones
PIEL_MORENA = ('cafe', 'piel_sombra', 'piel')
TIGRE_T = dict(ramp=('naranja', 'oro', 'oro_claro'), sleeves='long')
cap_tigre = capucha(('naranja', 'oro', 'oro_claro'), 'gato', manchas='negro')
cap_venado = capucha(('cafe', 'madera', 'piel'), 'venado')
cap_tal = capucha(('cafe', 'madera', 'piel'), 'perro')
cap_mal = capucha(('piedra_clara', 'cal', 'luna'), 'perro', manchas='negro')

def base(**kw):
    d = dict(shoes=('cafe_negro', 'cafe', 'madera'))
    d.update(kw); return d

ESPECS = {
    # --- danzantes SIN máscara (las perdieron)
    'tigre_sin': base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=PIEL_MORENA,
                      top=TIGRE_T, bottom=dict(kind='pants', ramp=('naranja', 'oro', 'oro_claro')),
                      legs=('naranja', 'oro', 'oro_claro'), tail=True, rosettes=True, bigote='cafe_negro', brow='cafe_negro',
                      extras_atras=[cap_tigre[0]], extras=[cap_tigre[1]]),
    'venado_sin': base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')),
                       top=dict(ramp=('cafe', 'madera', 'piel'), sleeves='long'), bottom=dict(kind='pants', ramp=('cafe_negro', 'cafe', 'madera')),
                       brow='cafe_negro', extras_atras=[cap_venado[0]], extras=[cap_venado[1], piel_venado]),
    'viejo_sin': base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=PIEL_MORENA,
                      top=dict(ramp=('negro', 'noche', 'violeta'), sleeves='long', embroidery='cal'), bottom=dict(kind='pants', ramp=('negro', 'noche', 'violeta')),
                      brow='cafe_negro', mouth='piel_sombra', extras=[sombrero()]),
    'vieja_sin': base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')),
                      top=dict(ramp=('vino', 'rojo', 'buganvilia'), sleeves='puff', embroidery='oro_claro'),
                      bottom=dict(kind='long_skirt', ramp=('noche', 'violeta', 'morado'), hem=('buganvilia', 'dots')),
                      bigote='cafe_negro', brow='cafe_negro', earrings='oro', extras=[panoleta()]),
    'talaxte_sin': base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=PIEL_MORENA,
                        top=dict(ramp=('cafe', 'madera', 'piel'), sleeves='short'), bottom=dict(kind='pants', ramp=('cafe_negro', 'cafe', 'madera')),
                        tail=('madera', 'cafe'), extras_atras=[cap_tal[0]], extras=[cap_tal[1]]),
    'maldiorin_sin': base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')),
                          top=dict(ramp=('piedra_clara', 'cal', 'luna'), sleeves='short'), bottom=dict(kind='pants', ramp=('negro', 'noche', 'violeta')),
                          tail=('cal', 'negro'), extras_atras=[cap_mal[0]], extras=[cap_mal[1]]),
    # --- danzantes CON máscara (después de entregar la pieza)
    'tigre': None,  # ya existe en personajes.TIGRE
    'venado': base(head_fn=mask_venado, top=dict(ramp=('cafe', 'madera', 'piel'), sleeves='long'),
                   bottom=dict(kind='pants', ramp=('cafe_negro', 'cafe', 'madera')), hands=('piedra', 'piedra_clara', 'cal'), extras=[piel_venado]),
    'viejo': base(head_fn=mask_viejo, top=dict(ramp=('negro', 'noche', 'violeta'), sleeves='long', embroidery='cal'),
                  bottom=dict(kind='pants', ramp=('negro', 'noche', 'violeta')), extras=[fusil]),
    'vieja': base(head_fn=mask_vieja, top=dict(ramp=('vino', 'rojo', 'buganvilia'), sleeves='puff', embroidery='oro_claro'),
                  bottom=dict(kind='long_skirt', ramp=('noche', 'violeta', 'morado'), hem=('buganvilia', 'dots')), extras=[arco]),
    'viejo_m': base(head_fn=mask_viejo, top=dict(ramp=('negro', 'noche', 'violeta'), sleeves='long', embroidery='cal'),
                    bottom=dict(kind='pants', ramp=('negro', 'noche', 'violeta'))),
    'vieja_m': base(head_fn=mask_vieja, top=dict(ramp=('vino', 'rojo', 'buganvilia'), sleeves='puff', embroidery='oro_claro'),
                    bottom=dict(kind='long_skirt', ramp=('noche', 'violeta', 'morado'), hem=('buganvilia', 'dots'))),
    'talaxte': base(head_fn=mask_perro('madera', 'cafe'), top=dict(ramp=('cafe', 'madera', 'piel'), sleeves='short'),
                    bottom=dict(kind='pants', ramp=('cafe_negro', 'cafe', 'madera')), tail=('madera', 'cafe'), skin=PIEL_MORENA),
    'maldiorin': base(head_fn=mask_perro('cal', 'piedra_clara', manchas='negro'), top=dict(ramp=('piedra_clara', 'cal', 'luna'), sleeves='short'),
                      bottom=dict(kind='pants', ramp=('negro', 'noche', 'violeta')), tail=('cal', 'negro')),
    # --- otros NPC
    'tamborero_sin': base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=PIEL_MORENA,
                          top=dict(ramp=('lila_claro', 'cal', 'luna'), sleeves='long'), scarf=('vino', 'rojo'),
                          bottom=dict(kind='pants', ramp=('noche', 'violeta', 'morado')), bigote='negro', brow='cafe_negro', extras=[sombrero()]),
    'tamborero': base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=PIEL_MORENA,
                      top=dict(ramp=('lila_claro', 'cal', 'luna'), sleeves='long'), scarf=('vino', 'rojo'),
                      bottom=dict(kind='pants', ramp=('noche', 'violeta', 'morado')), bigote='negro', brow='cafe_negro', extras=[sombrero(), tambor_mano]),
    'abuelito': base(hair=dict(style='corto', ramp=('piedra_clara', 'cal', 'luna')), old=True,
                     top=dict(ramp=('lila_claro', 'cal', 'luna'), sleeves='long', embroidery='piedra_clara'),
                     bottom=dict(kind='pants', ramp=('cafe_negro', 'cafe', 'madera')), bigote='luna', brow='luna',
                     extras=[sombrero(('madera', 'oro_claro', 'cal'), 'cafe'), baston]),
    'mayordoma': base(hair=dict(style='bun', ramp=('negro', 'cafe_negro', 'cafe')), skin=PIEL_MORENA,
                      top=dict(ramp=('violeta', 'lavanda', 'lila_claro'), sleeves='long'),
                      bottom=dict(kind='long_skirt', ramp=('noche', 'violeta', 'lavanda')), arms_clasped=True, earrings='oro',
                      extras=[mantilla(), rosario]),
    # --- vecinos para la ronda del final
    'vecino1': base(hair=dict(style='corto', ramp=('negro', 'cafe_negro', 'cafe')), skin=PIEL_MORENA, top=dict(ramp=('petroleo', 'turquesa', 'turq_claro'), sleeves='short'),
                    bottom=dict(kind='pants', ramp=('noche', 'violeta', 'morado')), bigote='negro', extras=[sombrero()]),
    'vecina2': base(hair=dict(style='bun', ramp=('negro', 'cafe_negro', 'cafe')), top=dict(ramp=('magenta', 'buganvilia', 'piel_clara'), sleeves='puff', embroidery='oro_claro'),
                    bottom=dict(kind='long_skirt', ramp=('violeta', 'morado', 'lila'), stripes='lila_claro'), earrings='oro'),
    'vecina3': base(hair=dict(style='bob', ramp=('cafe_negro', 'cafe_negro', 'cafe')), skin=PIEL_MORENA, top=dict(ramp=('naranja', 'oro', 'oro_claro'), sleeves='puff'),
                    bottom=dict(kind='skirt', ramp=('vino', 'rojo', 'buganvilia'), hem=('oro_claro', 'zigzag'))),
    'vecino4': base(hair=dict(style='corto', ramp=('cafe_negro', 'cafe', 'madera')), top=dict(ramp=('verde_osc', 'verde', 'pasto'), sleeves='short'),
                    bottom=dict(kind='pants', ramp=('cafe_negro', 'cafe', 'madera')), brow='cafe'),
    'vecina5': base(hair=dict(style='bob', ramp=('negro', 'cafe_negro', 'cafe')), top=dict(ramp=('lila_claro', 'cal', 'luna'), sleeves='short', embroidery='azul'),
                    bottom=dict(kind='long_skirt', ramp=('verde_osc', 'verde', 'pasto')), extras=[panoleta(('azul', 'lavanda', 'turq_claro'), 'cal')]),
    'vecina6': base(hair=dict(style='bun', ramp=('piedra_clara', 'lila_claro', 'luna')), old=True, skin=PIEL_MORENA,
                    top=dict(ramp=('noche', 'violeta', 'lavanda'), sleeves='long'), shawl=('azul', 'lavanda', 'turq_claro'),
                    bottom=dict(kind='long_skirt', ramp=('cafe_negro', 'cafe', 'madera')), arms_clasped=True),
    # --- guiño: la sombra de la historia anterior
    'sombra': dict(MAR, hair=dict(style='bob', ramp=('negro', 'noche', 'violeta')), skin=('noche', 'violeta', 'morado'),
                   top=dict(ramp=('noche', 'violeta', 'morado'), sleeves='puff'), scarf=('morado', 'lila'),
                   bottom=dict(kind='skirt', ramp=('negro', 'noche', 'violeta'), hem=('morado', 'zigzag')),
                   shoes=('negro', 'noche', 'violeta'), eye='oro', brow='noche', freckles=False, bag=None, blush='violeta', mouth='noche'),
}

if __name__ == '__main__':
    out = sys.argv[1]
    for k, sp in ESPECS.items():
        if sp is None: continue
        sp = dict(sp); sp['name'] = k
        build_sheet(sp).save(os.path.join(out, 'spr_%s.png' % k))
    print('ok', len(ESPECS))
