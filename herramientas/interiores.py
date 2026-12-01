# Interiores 480x270 (vista frontal, estilo de las escenas pintadas) + utilería suelta del paso 2.
from px import Layer, scale
from fuente import draw_text, text_width
from pal import RGB
from PIL import Image
import random, os, sys, math
Wd, Hd = 480, 270

def textura(L, x0, y0, x1, y1, cols, n, seed):
    r = random.Random(seed)
    for _ in range(n): L.set(r.randrange(x0, x1), r.randrange(y0, y1), r.choice(cols))

def cuarto(pared=('piedra_clara', 'cal', 'luna'), zocalo=('vino', 'rojo'), piso='barro', seed=1):
    L = Layer(Wd, Hd)
    L.rect(0, 0, Wd - 1, 119, pared[1]); textura(L, 0, 12, Wd, 104, [pared[0], pared[2]], 900, seed)
    L.rect(0, 104, Wd - 1, 119, zocalo[1]); L.hline(0, Wd - 1, 104, zocalo[0]); L.hline(0, Wd - 1, 119, 'cafe_negro')
    L.rect(0, 0, Wd - 1, 9, 'cafe')
    for x in range(10, Wd, 56): L.rect(x, 0, x + 9, 14, 'madera'); L.hline(x, x + 9, 14, 'cafe_negro'); L.vline(x, 0, 13, 'oro')
    if piso == 'barro':
        for y in range(120, Hd, 16):
            off = 12 if (y // 16) % 2 else 0
            for x in range(-off, Wd, 24):
                L.rect(x, y, x + 23, y + 15, 'teja' if ((x + off) // 24 + y // 16) % 3 else 'madera')
                L.hline(x, x + 23, y, 'naranja'); L.hline(x, x + 23, y + 15, 'cafe'); L.vline(x + 23, y, y + 15, 'cafe')
    elif piso == 'baldosa':
        for y in range(120, Hd, 20):
            for x in range(0, Wd, 20):
                L.rect(x, y, x + 19, y + 19, 'piel_clara' if ((x // 20) + (y // 20)) % 2 else 'piel')
                L.hline(x, x + 19, y, 'cal')
    # paredes laterales en perspectiva
    L.poly([(0, 0), (20, 14), (20, 122), (0, 140)], (pared[0], pared[0], pared[0]))
    L.poly([(Wd, 0), (Wd - 20, 14), (Wd - 20, 122), (Wd, 140)], (pared[0], pared[0], pared[0]))
    L.vline(20, 14, 122, 'cafe'); L.vline(Wd - 21, 14, 122, 'cafe')
    # umbral de salida abajo + petate
    L.rect(204, 246, 276, 262, 'oro'); 
    for x in range(204, 277, 4): L.vline(x, 246, 262, 'madera')
    for y in range(246, 263, 4): L.hline(204, 276, y, 'oro_claro')
    L.rect(212, 263, 268, 269, 'cafe_negro')
    return L

def ventana(L, x, y, w=44, h=48):
    L.rect(x - 3, y - 3, x + w + 2, y + h + 2, 'cafe'); L.rect(x, y, x + w - 1, y + h - 1, 'naranja')
    for yy in range(y, y + h // 2): L.hline(x, x + w - 1, yy, 'oro' if yy < y + 8 else 'naranja')
    L.rect(x, y + h // 2, x + w - 1, y + h - 1, 'teja')
    L.ellipse(x + w * 0.7, y + h * 0.75, w * 0.25, h * 0.2, ('lavanda', 'azul', 'azul'))  # volcán
    for xx in range(x + 4, x + w, 7): L.vline(xx, y, y + h - 1, 'cafe_negro')
    L.rect(x - 5, y + h + 2, x + w + 4, y + h + 5, 'madera')

def cuadro(L, x, y, w, h, fondo='madera'):
    L.rect(x - 2, y - 2, x + w + 1, y + h + 1, 'oro'); L.rect(x - 1, y - 1, x + w, y + h, 'cafe'); L.rect(x, y, x + w - 1, y + h - 1, fondo)

def mesa(L, x, y, w, h=28, mantel='cal', borde='rojo'):
    L.rect(x, y, x + w, y + 8, mantel); L.hline(x, x + w, y + 8, borde)
    for xx in range(x, x + w, 4): L.set(xx, y + 9, borde)
    L.rect(x + 4, y + 9, x + 7, y + h, 'cafe'); L.rect(x + w - 7, y + 9, x + w - 4, y + h, 'cafe')
    L.rect(x + 2, y + 9, x + w - 2, y + 11, 'madera')

def cantaro(L, x, y, k=1.0, tapa_torcida=False):
    L.ellipse(x, y, 13 * k, 15 * k, ('cafe', 'teja', 'naranja'))
    L.rect(x - 6 * k, y - 21 * k, x + 6 * k, y - 13 * k, 'teja'); L.hline(int(x - 7 * k), int(x + 7 * k), int(y - 21 * k), 'madera')
    L.hline(int(x - 12 * k), int(x + 12 * k), int(y - 2), 'cal'); L.hline(int(x - 12 * k), int(x + 12 * k), int(y + 2), 'cal')
    if tapa_torcida:
        L.poly([(x - 10 * k, y - 25 * k), (x + 8 * k, y - 29 * k), (x + 9 * k, y - 25 * k), (x - 9 * k, y - 21 * k)], ('cafe', 'madera', 'oro'))
    else:
        L.ellipse(x, y - 23 * k, 8 * k, 2.5 * k, ('cafe', 'madera', 'oro'))

def silla(L, x, y):
    L.rect(x, y - 22, x + 3, y + 12, 'madera'); L.rect(x + 14, y - 22, x + 17, y + 12, 'madera')
    for yy in (y - 20, y - 14, y - 8): L.hline(x, x + 17, yy, 'oro')
    L.rect(x, y, x + 17, y + 3, 'oro'); L.rect(x + 14, y, x + 17, y + 12, 'cafe')

def flores(L, x, y, cols=('buganvilia', 'cal', 'oro', 'rojo'), n=14, seed=3):
    r = random.Random(seed)
    for _ in range(n):
        xx, yy = x + r.randrange(-8, 9), y + r.randrange(-8, 3)
        L.rect(xx, yy, xx + 1, yy + 1, r.choice(cols))
    L.vline(x, y + 2, y + 6, 'verde')

# ---------------------------------------------------------------- casa de la abuela
def int_abuela():
    L = cuarto(('piedra_clara', 'cal', 'luna'), ('vino', 'rojo'), seed=2)
    # patio a la derecha
    L.rect(300, 0, Wd - 1, 119, 'oro')
    for y in range(0, 60): L.hline(300, Wd - 1, y, ['naranja', 'oro', 'oro_claro', 'piel_clara'][min(3, y // 15)])
    L.ellipse(420, 52, 30, 10, ('lavanda', 'azul', 'azul')); L.rect(390, 52, 450, 60, 'azul')
    L.rect(300, 58, Wd - 1, 119, 'piel'); textura(L, 300, 60, Wd, 118, ['teja', 'piel_clara', 'madera'], 400, 5)
    L.hline(300, Wd - 1, 58, 'cafe')
    for i in range(160):
        r = random.Random(i)
        x, y = 300 + r.randrange(0, 60), 60 + r.randrange(0, 50)
        L.set(x, y, r.choice(['verde_osc', 'verde', 'buganvilia', 'magenta', 'buganvilia']))
    L.rect(300, 120, Wd - 1, Hd - 1, 'madera'); textura(L, 300, 120, Wd, Hd, ['teja', 'cafe', 'piel'], 700, 6)
    L.rect(296, 0, 303, 125, 'madera'); L.vline(296, 0, 125, 'cafe_negro'); L.vline(303, 0, 125, 'cafe')
    for x in range(0, 300, 8):  # alero de teja sobre la sala
        L.rect(x, 10, x + 7, 16, 'teja'); L.set(x, 16, 'naranja')
    L.poly([(Wd, 0), (Wd - 20, 14), (Wd - 20, 122), (Wd, 140)], ('teja', 'teja', 'teja'))
    # tendedero (postes + cuerda + ropa)
    for px_ in (318, 466): L.rect(px_, 48, px_ + 3, 132, 'madera')
    for x in range(320, 466):
        t = (x - 320) / 146; y = int(56 + 14 * math.sin(t * math.pi))
        L.set(x, y, 'cafe_negro')
    ropa = [(330, 'turquesa', 'petroleo'), (352, 'buganvilia', 'magenta'), (412, 'oro', 'naranja'), (436, 'lila', 'morado')]
    for x, c1, c2 in ropa:
        t = (x + 8 - 320) / 146; y = int(57 + 14 * math.sin(t * math.pi))
        L.rect(x, y, x + 16, y + 20, c1); L.rect(x - 3, y, x + 19, y + 6, c1); L.vline(x + 16, y, y + 20, c2); L.hline(x, x + 16, y + 20, c2)
    # pila de lavar
    L.rect(410, 128, 470, 150, 'piedra'); L.rect(412, 128, 468, 133, 'piedra_clara'); L.rect(416, 133, 464, 138, 'petroleo')
    # sala: altar casero
    mesa(L, 32, 78, 70, 40, 'cal', 'buganvilia')
    L.rect(62, 46, 64, 76, 'madera'); L.rect(54, 54, 72, 56, 'madera')   # cruz
    for x in (40, 92): L.rect(x, 66, x + 2, 77, 'luna'); L.set(x + 1, 64, 'oro_claro'); L.set(x + 1, 65, 'oro')
    flores(L, 48, 74, seed=7); flores(L, 80, 74, seed=8)
    # foto antigua en la pared
    cuadro(L, 126, 40, 30, 22, 'piel_clara')
    L.rect(130, 44, 152, 58, 'madera'); L.ellipse(141, 50, 5, 5, ('cafe', 'madera', 'piel')); L.rect(137, 50, 145, 57, 'cafe')
    ventana(L, 180, 28)
    # mesa con tamales y café
    mesa(L, 110, 150, 92, 30, 'cal', 'rojo')
    for x in (124, 138, 152): L.ellipse(x, 148, 6, 3, ('verde', 'pasto', 'pasto')); L.hline(x - 3, x + 3, 148, 'oro_claro')
    L.rect(172, 138, 184, 150, 'negro'); L.rect(173, 139, 183, 149, 'cafe_negro'); L.rect(184, 141, 187, 145, 'negro')
    silla(L, 86, 160); silla(L, 210, 160)
    cantaro(L, 262, 104, 0.9)
    L.outline('negro') if False else None
    return L

# ---------------------------------------------------------------- casa del tamborero
def int_tamborero():
    L = cuarto(('turquesa', 'turq_claro', 'luna'), ('petroleo', 'azul'), seed=3)
    # cartel de la fiesta
    cuadro(L, 34, 26, 72, 52, 'oro_claro')
    L.rect(34, 26, 105, 34, 'buganvilia')
    draw_text(L.im, 37, 24, 'FIESTAS', RGB['cal'] + (255,))
    draw_text(L.im, 36, 36, 'Señor de la', RGB['vino'] + (255,)); draw_text(L.im, 44, 48, 'Caridad', RGB['vino'] + (255,))
    draw_text(L.im, 44, 62, '30/4-3/5', RGB['cafe'] + (255,)); L.p = L.im.load()
    # sombreros en la pared
    for x in (140, 170):
        L.ellipse(x, 40, 13, 3, ('piedra_clara', 'cal', 'luna')); L.ellipse(x, 35, 6, 5, ('piedra_clara', 'cal', 'luna')); L.hline(x - 6, x + 6, 37, 'negro')
    # estante con tambores pequeños
    L.rect(120, 70, 210, 73, 'madera'); L.rect(120, 74, 210, 76, 'cafe')
    for x in (132, 160, 190):
        L.rect(x - 8, 56, x + 8, 69, 'vino'); L.ellipse(x, 56, 8, 2.4, ('piedra_clara', 'cal', 'luna'))
        for xx in range(x - 6, x + 8, 4): L.vline(xx, 58, 69, 'oro')
    # mesa con radio
    mesa(L, 40, 138, 70, 30, 'turq_claro', 'azul')
    L.rect(58, 122, 92, 137, 'cafe'); L.rect(61, 125, 74, 134, 'piedra'); L.ellipse(84, 129, 4, 4, ('negro', 'piedra', 'piedra_clara')); L.vline(90, 110, 122, 'piedra')
    cantaro(L, 440, 120, 0.9); cantaro(L, 412, 128, 0.7)
    # hamaca entre dos postes
    for px_ in (236, 396): L.rect(px_, 30, px_ + 5, 140, 'madera'); L.vline(px_, 30, 140, 'cafe')
    colores = ['rojo', 'oro', 'turquesa', 'pasto', 'buganvilia', 'naranja']
    for x in range(242, 396):
        t = (x - 242) / 154
        y0 = int(84 + 36 * math.sin(t * math.pi))
        for k in range(10):
            L.set(x, y0 + k - 4, colores[(k // 2 + (x // 12)) % len(colores)])
        L.set(x, y0 + 6, 'cafe_negro')
    for x in (242, 244, 246): L.vline(x, 60, 84, 'cal')
    for x in (390, 392, 394): L.vline(x, 60, 84, 'cal')
    return L

# ---------------------------------------------------------------- casa del Viejo y la Vieja
def int_viejos():
    L = cuarto(('naranja', 'oro_claro', 'cal'), ('cafe', 'teja'), seed=4)
    # cama con cobija
    L.rect(30, 70, 34, 132, 'madera'); L.rect(130, 70, 134, 132, 'madera')
    L.rect(30, 62, 134, 72, 'madera'); L.hline(30, 134, 62, 'oro')
    L.rect(34, 80, 130, 124, 'rojo')
    for y in range(84, 124, 8):
        for x in range(36, 130, 8): L.rect(x, y, x + 3, y + 3, ['oro', 'turquesa', 'cal', 'buganvilia'][(x // 8 + y // 8) % 4])
    L.rect(40, 74, 72, 84, 'cal'); L.rect(92, 74, 124, 84, 'cal')
    # ropero
    L.rect(150, 26, 206, 118, 'madera'); L.vline(178, 28, 116, 'cafe_negro'); L.rect(150, 26, 206, 30, 'cafe')
    L.set(174, 70, 'oro'); L.set(182, 70, 'oro')
    # foto de boda y espejo
    cuadro(L, 222, 34, 26, 32, 'cal'); L.ellipse(231, 46, 4, 4, ('piel_sombra', 'piel', 'piel')); L.ellipse(240, 46, 4, 4, ('piel_sombra', 'piel', 'piel'))
    L.rect(228, 52, 234, 64, 'noche'); L.rect(237, 52, 243, 64, 'luna')
    L.ellipse(276, 52, 12, 16, ('oro', 'oro_claro', 'oro_claro')); L.ellipse(276, 52, 9, 13, ('azul', 'lavanda', 'turq_claro'))
    # perchero del fusil (vacío): pista
    L.rect(304, 48, 356, 51, 'madera'); L.rect(310, 51, 313, 58, 'cafe'); L.rect(347, 51, 350, 58, 'cafe')
    draw_text(L.im, 306, 58, '(vacío)', RGB['cafe'] + (255,)); L.p = L.im.load()
    # sombrero colgado
    L.ellipse(380, 40, 13, 3, ('piedra_clara', 'cal', 'luna')); L.ellipse(380, 35, 6, 5, ('piedra_clara', 'cal', 'luna')); L.hline(374, 386, 37, 'negro')
    # mesa de costura con la blusa roja
    mesa(L, 300, 136, 80, 28, 'piedra_clara', 'piedra')
    L.rect(310, 126, 340, 136, 'rojo'); L.rect(306, 128, 344, 131, 'rojo'); L.hline(310, 340, 130, 'oro_claro')
    L.ellipse(360, 132, 6, 4, ('noche', 'violeta', 'lila'))
    # cántaro grande con la tapadera torcida (aquí está la máscara de la Vieja)
    cantaro(L, 430, 116, 1.25, tapa_torcida=True)
    return L

# ---------------------------------------------------------------- iglesia
def int_iglesia():
    L = cuarto(('lila', 'lila_claro', 'luna'), ('vino', 'rojo'), piso='baldosa', seed=5)
    # arcos en la pared
    for cx in (60, 420):
        L.rect(cx - 22, 30, cx + 22, 100, 'lila')
        L.ellipse(cx, 30, 22, 14, ('lila', 'lila', 'lila'))
        # vitral
        L.rect(cx - 12, 30, cx + 12, 90, 'azul'); L.ellipse(cx, 30, 12, 9, ('azul', 'azul', 'azul'))
        for y in range(28, 90, 8):
            for x in range(cx - 12, cx + 13, 6): L.rect(x, y, x + 2, y + 3, ['oro', 'buganvilia', 'turquesa', 'lila_claro'][(x + y) // 6 % 4])
        L.vline(cx, 22, 90, 'negro'); L.hline(cx - 12, cx + 12, 60, 'negro')
    # retablo dorado
    L.rect(150, 14, 330, 118, 'vino'); L.rect(156, 18, 324, 118, 'oro')
    for x in range(160, 324, 20):
        L.rect(x, 22, x + 6, 116, 'oro_claro'); L.vline(x + 6, 22, 116, 'naranja')
    L.rect(196, 20, 284, 112, 'noche'); L.ellipse(240, 22, 44, 14, ('noche', 'noche', 'noche'))
    L.ellipse(240, 60, 36, 44, ('violeta', 'violeta', 'morado'))
    # cruz con paño blanco (Señor de la Caridad)
    L.rect(237, 24, 243, 108, 'madera'); L.rect(214, 42, 266, 48, 'madera'); L.vline(237, 24, 108, 'oro')
    L.poly([(222, 48), (258, 48), (252, 62), (240, 56), (228, 62)], ('lila_claro', 'cal', 'luna'))
    for k in range(8): L.set(240 + int(16 * math.cos(k * 0.785)), 34 + int(16 * math.sin(k * 0.785)), 'oro_claro')
    # velas y floreros
    for x in (172, 186, 294, 308):
        L.rect(x, 80, x + 3, 112, 'luna'); L.set(x + 1, 77, 'oro_claro'); L.set(x + 1, 78, 'oro'); L.set(x + 1, 76, 'cal')
    flores(L, 210, 104, ('cal', 'luna', 'buganvilia'), 18, 11); flores(L, 270, 104, ('cal', 'luna', 'buganvilia'), 18, 12)
    # mesa larga de las piezas
    L.rect(70, 128, 410, 140, 'cal'); L.hline(70, 410, 140, 'lila_claro')
    for x in range(70, 411, 4): L.set(x, 141, 'lila_claro')
    L.rect(76, 142, 80, 160, 'cafe'); L.rect(400, 142, 404, 160, 'cafe'); L.rect(236, 142, 244, 160, 'cafe')
    draw_text(L.im, 110, 142, 'Mesa de las piezas', RGB['cafe'] + (255,)); L.p = L.im.load()
    # alfombra del pasillo
    L.rect(214, 166, 266, 245, 'vino'); L.vline(214, 166, 245, 'oro'); L.vline(266, 166, 245, 'oro')
    # bancas
    for y in range(200, 252, 22):
        for (x0, x1) in ((36, 198), (282, 444)):
            L.rect(x0, y - 10, x1, y - 6, 'madera'); L.hline(x0, x1, y - 10, 'oro')
            L.rect(x0, y, x1, y + 5, 'madera'); L.hline(x0, x1, y, 'naranja'); L.rect(x0, y + 6, x1, y + 8, 'cafe')
            L.rect(x0, y - 10, x0 + 3, y + 10, 'cafe'); L.rect(x1 - 3, y - 10, x1, y + 10, 'cafe')
    return L

# ---------------------------------------------------------------- utilería suelta
def foto_antigua():
    """Foto vieja (sepia): un tigre de la danza chineando a un bebé. Tradición oral, Anexo 13."""
    W, H = 150, 118
    L = Layer(W, H)
    L.rect(0, 0, W - 1, H - 1, 'cal'); L.rect(6, 6, W - 7, H - 21, 'piel_clara')
    textura(L, 6, 6, W - 6, H - 21, ['piel', 'cal'], 500, 9)
    r = random.Random(2)
    for i in range(14):  # gente al fondo
        x = 10 + i * 10 + r.randrange(-2, 3); y = 40 + r.randrange(-4, 5)
        L.ellipse(x, y, 4, 4, ('madera', 'madera', 'piel')); L.rect(x - 4, y + 4, x + 4, H - 22, 'madera')
    tig = Image.open(os.path.join(os.path.dirname(__file__), '..', 'assets', 'img', 'spr_tigre.png')).crop((0, 0, 32, 48)).resize((64, 96), Image.NEAREST)
    sep = {}
    def sepia(c):
        l = (c[0] * 3 + c[1] * 5 + c[2] * 2) / 10
        return RGB[['cafe_negro', 'cafe', 'madera', 'piel', 'piel_clara', 'cal'][min(5, int(l / 44))]] + (255,)
    tp = tig.load()
    for y in range(min(96, H - 8)):
        for x in range(64):
            c = tp[x, y]
            if c[3] and 2 + y < H - 21: L.p[44 + x, 2 + y] = sepia(c)
    L.ellipse(76, 64, 12, 8, ('piel', 'cal', 'cal')); L.ellipse(70, 61, 5, 5, ('piel', 'piel_clara', 'piel_clara'))
    L.set(68, 61, 'cafe_negro'); L.set(71, 61, 'cafe_negro')
    L.rect(0, 0, W - 1, 5, 'cal'); L.rect(0, H - 20, W - 1, H - 1, 'cal')
    draw_text(L.im, 10, H - 17, 'San Juan Nonualco, mayo', RGB['cafe'] + (255,)); L.p = L.im.load()
    L.outline('cafe_negro')
    return L

def carrizal():
    L = Layer(48, 52); r = random.Random(4)
    for i in range(16):
        x = 4 + i * 2.6 + r.randrange(-1, 2); h = r.randrange(26, 48)
        for y in range(52 - h, 52):
            L.set(x, y, 'oro_claro' if i % 3 else 'pasto')
            if y % 9 == 0: L.set(x, y, 'madera')
        L.poly([(x, 52 - h + 10), (x + 8 * (1 if i % 2 else -1), 52 - h + 4), (x + 1, 52 - h + 14)], ('verde', 'pasto', 'pasto'))
    L.outline('negro')
    return L

def fusil_parado():
    L = Layer(12, 50)
    L.rect(5, 0, 6, 8, 'piedra'); L.rect(4, 8, 7, 38, 'madera'); L.vline(7, 8, 38, 'cafe'); L.vline(4, 8, 38, 'oro')
    L.rect(2, 36, 9, 49, 'madera'); L.vline(9, 36, 49, 'cafe'); L.rect(6, 20, 8, 23, 'piedra')
    L.outline('negro')
    return L

def arco_tendedero():
    L = Layer(28, 66)
    for i in range(61):
        t = i / 60; x = 4 + math.sin(t * math.pi) * 14; y = 2 + i
        L.rect(int(x), y, int(x) + 2, y, 'madera')
    L.vline(5, 2, 62, 'cal')
    L.outline('negro')
    return L

if __name__ == '__main__':
    out = sys.argv[1]; prev = sys.argv[2] if len(sys.argv) > 2 else None
    for n, fn in (('int_abuela', int_abuela), ('int_tamborero', int_tamborero), ('int_viejos', int_viejos), ('int_iglesia', int_iglesia)):
        L = fn(); L.im.save(os.path.join(out, n + '.png'), optimize=True)
    for n, fn in (('foto_antigua', foto_antigua), ('carrizal', carrizal), ('fusil_parado', fusil_parado), ('arco_tendedero', arco_tendedero)):
        fn().im.save(os.path.join(out, 'obj2_' + n + '.png'))
    print('ok')
