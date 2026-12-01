# Arte de la expansión: finca Escuintla, semillero, piezas nuevas, bueyes, carreta con la imagen,
# kiosco de trivia y medalla. Mismo estilo y paleta.
from px import Layer, compose, scale
from fuente import draw_text, text_width
from pal import RGB
from interiores import cuarto, textura, mesa, cuadro, flores
from mascaras import Esc, DIBUJOS, icono, silueta
import mascaras
import os, sys, random, math

# ------------------------------------------------------------ piezas nuevas
def cuchillo(E):
    E.p([(10, 54), (16, 48), (54, 10), (58, 14), (22, 52)], ('piedra', 'piedra_clara', 'luna'))
    E.linea([(16, 48), (54, 12)], 'luna', 1)
    E.p([(2, 58), (8, 48), (18, 56), (10, 63)], ('cafe', 'madera', 'oro'))
    E.r(12, 44, 22, 48, 'cafe_negro')
def cola(E):
    for i in range(30):
        t = i / 29.0
        x = 8 + t * 46; y = 50 - math.sin(t * math.pi * 1.2) * 34 + t * 6
        col = 'negro' if (i // 3) % 2 else 'oro'
        E.e(x, y, 4.2 - t * 1.5, 4.2 - t * 1.5, (col, col, 'oro_claro' if col == 'oro' else col))
DIBUJOS['cuchillo'] = cuchillo
DIBUJOS['cola'] = cola

# ------------------------------------------------------------ finca Escuintla (exterior 480x270)
def fondo_finca():
    W, H = 480, 270
    L = Layer(W, H); r = random.Random(5)
    cols = ['naranja', 'oro', 'oro_claro', 'piel_clara', 'lila_claro']
    for y in range(0, 92):
        L.hline(0, W - 1, y, cols[min(4, y // 19)])
    L.ellipse(380, 30, 14, 14, ('oro', 'oro_claro', 'cal'))
    for x in range(W):      # volcanes y cerros
        h1 = 62 + 26 * math.exp(-((x - 120) / 70) ** 2) * 1.0
        L.vline(x, int(92 - (h1 - 62) - 4), 96, 'lavanda')
        h2 = 82 + 10 * math.sin(x / 37) + 6 * math.sin(x / 13)
        L.vline(x, int(h2), 110, 'verde_osc')
    for y in range(96, 130):  # cafetal
        L.hline(0, W - 1, y, 'verde')
    for row in range(6):
        y = 100 + row * 6
        for x in range((row % 2) * 6, W, 12):
            L.ellipse(x, y, 5, 3, ('verde_osc', 'verde', 'pasto'))
            if r.random() < 0.5: L.set(x + r.randrange(-2, 3), y, 'rojo')
    L.rect(0, 130, W - 1, H - 1, 'madera')       # patio de tierra
    textura(L, 0, 130, W, H, ['teja', 'cafe', 'piel', 'teja'], 1800, 7)
    for y in range(150, 170):  # camino más claro
        L.hline(0, W - 1, y + int(4 * math.sin(y / 5)), 'piel')
    # casco de la finca (derecha)
    L.rect(300, 76, 470, 134, 'cal'); textura(L, 300, 80, 470, 132, ['piedra_clara', 'luna'], 300, 3)
    for y in range(58, 80):
        inset = max(0, (80 - y) // 2)
        for x in range(296 + inset, 474 - inset):
            L.set(x, y, 'teja' if (x + y // 4) % 6 else 'naranja')
    L.hline(296, 474, 80, 'cafe')
    for ax in (316, 356, 396, 436):
        L.rect(ax, 96, ax + 22, 134, 'noche'); L.ellipse(ax + 11, 96, 11, 8, ('noche', 'noche', 'noche'))
        L.rect(ax - 3, 88, ax - 1, 134, 'cal')
    L.rect(300, 130, 470, 134, 'piedra')
    # ceiba (izquierda)
    L.rect(52, 70, 70, 150, 'piedra'); L.vline(53, 70, 150, 'piedra_clara'); L.vline(69, 70, 150, 'cafe')
    L.poly([(40, 150), (52, 120), (52, 150)], ('cafe', 'piedra', 'piedra')); L.poly([(82, 150), (70, 120), (70, 150)], ('cafe', 'piedra', 'piedra'))
    for (cx, cy, rx, ry) in [(61, 46, 58, 22), (26, 58, 26, 14), (100, 56, 30, 14), (61, 30, 40, 14)]:
        L.ellipse(cx, cy, rx, ry, ('verde_osc', 'verde', 'pasto'))
    for _ in range(240):
        x, y = r.randrange(0, 160), r.randrange(10, 76)
        if L.get(x, y)[:3] in (RGB['verde'], RGB['pasto']): L.set(x, y, r.choice(['verde_osc', 'pasto']))
    # cerco de piedra al fondo
    for x in range(150, 296, 10):
        L.rect(x, 124, x + 8, 132, 'piedra'); L.hline(x, x + 8, 124, 'piedra_clara')
    # matas de primer plano
    for (x, y) in [(10, 250), (470, 252), (440, 262)]:
        for k in range(18):
            a = -1.4 + k * 0.17
            for t in range(16): L.set(x + math.sin(a) * t, y - math.cos(a) * t, 'verde' if k % 2 else 'pasto')
    return L

def buey(f):
    L = Layer(52, 38); N = ('cafe_negro', 'cafe', 'madera')
    L.ellipse(28, 18, 18, 9, ('piedra', 'piedra_clara', 'luna'))
    L.ellipse(9, 14, 7, 6, ('piedra', 'piedra_clara', 'luna'))
    L.poly([(4, 8), (0, 4), (6, 7)], 'cal'); L.poly([(12, 8), (16, 3), (13, 9)], 'cal')
    L.set(6, 13, 'negro'); L.rect(2, 16, 5, 18, 'piel_sombra')
    st = [0, 2, -2][f]
    for (x, d) in ((14, st), (20, -st), (36, -st), (42, st)):
        L.rect(x + d, 24, x + d + 3, 34, 'piedra'); L.rect(x + d, 34, x + d + 3, 36, 'cafe_negro')
    L.poly([(46, 14), (51, 22), (48, 24)], 'piedra')
    L.outline('negro')
    return L

def carreta_imagen():
    L = Layer(72, 52)
    L.rect(6, 24, 62, 34, 'madera'); L.hline(6, 62, 24, 'oro'); L.rect(0, 30, 8, 31, 'cafe')
    for x in range(10, 62, 8): L.vline(x, 24, 34, 'cafe')
    # la imagen (cruz cubierta con paño)
    L.rect(33, 0, 37, 24, 'madera'); L.rect(24, 6, 46, 10, 'madera'); L.vline(33, 0, 24, 'oro')
    L.poly([(26, 10), (44, 10), (40, 20), (35, 15), (30, 20)], ('lila_claro', 'cal', 'luna'))
    for k in range(8): L.set(35 + int(12 * math.cos(k * 0.785)), 6 + int(10 * math.sin(k * 0.785)), 'oro_claro')
    L.outline('negro')
    return L

def rueda():
    L = Layer(20, 20)
    L.ellipse(10, 10, 9, 9, ('cafe', 'madera', 'oro')); L.ellipse(10, 10, 6, 6, ('cafe', 'madera', 'oro'))
    for a in range(6):
        for t in range(9): L.set(10 + math.cos(a * 1.047) * t, 10 + math.sin(a * 1.047) * t, 'cafe')
    L.ellipse(10, 10, 2, 2, 'cafe_negro')
    L.outline('negro')
    return L

# ------------------------------------------------------------ semillero (interior 480x270)
def int_semillero():
    L = cuarto(('verde', 'pasto', 'oro_claro'), ('verde_osc', 'verde'), piso='baldosa', seed=12)
    # mural del semillero
    L.rect(150, 22, 330, 66, 'cal'); L.rect(152, 24, 328, 64, 'oro_claro')
    tw = text_width('SEMILLERO DE LA DANZA', 1)
    draw_text(L.im, 240 - tw // 2, 26, 'SEMILLERO DE LA DANZA', RGB['vino'] + (255,)); L.p = L.im.load()
    for i, n in enumerate(['mascara_tigre', 'mascara_venado', 'mascara_viejo', 'mascara_vieja']):
        ic = icono(n, 24); L.paste(ic, 176 + i * 34, 40)
    # papel picado
    cols = ['buganvilia', 'oro', 'turquesa', 'lila', 'naranja', 'rojo']
    L.hline(24, 456, 16, 'cafe_negro')
    for i, x in enumerate(range(26, 452, 12)):
        L.rect(x, 17, x + 8, 26, cols[i % 6]); L.p[x + 4, 21] = (0, 0, 0, 0)
    # pizarrón con pasos
    L.rect(30, 30, 130, 92, 'cafe'); L.rect(33, 33, 127, 89, 'verde_osc')
    for i, s in enumerate(['← → ↑ ↓', 'paso, giro,', '¡sin pena!']):
        draw_text(L.im, 38, 36 + i * 16, s, RGB['cal'] + (255,))
    L.p = L.im.load()
    # mesa con réplicas
    mesa(L, 340, 128, 100, 28, 'cal', 'turquesa')
    for i, n in enumerate(['mascara_tigre', 'mascara_venado', 'mascara_talaxte']):
        ic = icono(n, 24); L.paste(ic, 348 + i * 30, 104)
    # baúl de réplicas (aquí está la cola del Tigre)
    L.rect(60, 132, 120, 162, 'madera'); L.rect(58, 124, 122, 134, 'cafe'); L.hline(58, 122, 124, 'oro')
    for x in (60, 88, 118): L.vline(x, 124, 162, 'cafe_negro')
    L.rect(86, 138, 92, 144, 'oro')
    return L

def kiosko():
    L = Layer(28, 46)
    L.rect(12, 18, 15, 44, 'cafe'); L.rect(6, 42, 21, 45, 'cafe')
    L.rect(1, 1, 26, 20, 'vino'); L.rect(3, 3, 24, 18, 'oro_claro')
    draw_text(L.im, 9, 3, '?', RGB['vino'] + (255,)); L.p = L.im.load()
    L.outline('negro')
    return L

def medalla():
    L = Layer(48, 56)
    L.poly([(14, 0), (22, 0), (26, 22), (18, 22)], ('petroleo', 'turquesa', 'turq_claro'))
    L.poly([(34, 0), (26, 0), (22, 22), (30, 22)], ('vino', 'rojo', 'buganvilia'))
    L.ellipse(24, 36, 17, 17, ('naranja', 'oro', 'oro_claro'))
    L.ellipse(24, 36, 12, 12, ('oro', 'oro_claro', 'cal'))
    for k in range(10):
        a = -math.pi / 2 + k * math.pi / 5; rr = 9 if k % 2 == 0 else 4
        L.set(24 + math.cos(a) * rr, 36 + math.sin(a) * rr, 'vino')
    L.poly([(24, 27), (27, 34), (34, 35), (29, 40), (30, 47), (24, 43), (18, 47), (19, 40), (14, 35), (21, 34)], ('vino', 'rojo', 'rojo'))
    L.outline('negro')
    return L

if __name__ == '__main__':
    out = sys.argv[1]
    for n in ('cuchillo', 'cola'):
        ic = icono(n, 32); ic.im.save(os.path.join(out, 'pieza_%s.png' % n)); silueta(ic).im.save(os.path.join(out, 'sil_%s.png' % n))
    fondo_finca().im.save(os.path.join(out, 'fondo_finca.png'), optimize=True)
    int_semillero().im.save(os.path.join(out, 'int_semillero.png'), optimize=True)
    from PIL import Image
    sh = Image.new('RGBA', (52 * 3, 38))
    for f in range(3): sh.paste(buey(f).im, (f * 52, 0))
    sh.save(os.path.join(out, 'obj2_buey.png'))
    carreta_imagen().im.save(os.path.join(out, 'obj2_carreta_imagen.png'))
    rueda().im.save(os.path.join(out, 'obj2_rueda.png'))
    kiosko().im.save(os.path.join(out, 'obj2_kiosko.png'))
    medalla().im.save(os.path.join(out, 'obj2_medalla.png'))
    print('ok')
