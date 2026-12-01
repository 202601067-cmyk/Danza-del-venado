# Arte del paso 3: victoria en 4 tonos, logo de créditos, salas del museo y miniaturas de fotos.
from px import Layer, scale
from fuente import draw_text, text_width
from pal import RGB
from PIL import Image
from logos import text_layer, grueso, papel_tira, mascara_tigre_icono, mascara_venado_icono, tambor_icono
from interiores import cuarto, textura
import os, sys, random, math
IMG = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img')
MUS = os.path.join(os.path.dirname(__file__), '..', 'assets', 'museo')
TONOS = ['noche', 'morado', 'lila', 'lila_claro']   # paleta de 4 tonos (de la paleta del juego)

def a4tonos(im, umbrales=(40, 105, 170)):
    """Reduce cualquier imagen a los 4 tonos según su luminosidad."""
    im = im.convert('RGBA'); p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            c = p[x, y]
            if c[3] == 0: continue
            l = (c[0] * 3 + c[1] * 6 + c[2]) / 10
            k = 0 if l < umbrales[0] else (1 if l < umbrales[1] else (2 if l < umbrales[2] else 3))
            p[x, y] = RGB[TONOS[k]] + (255,)
    return im

def victoria():
    """Ilustración de la pantalla de felicitación (zona superior; la caja de texto se dibuja en el juego)."""
    W, H = 480, 184
    T = [RGB[t] + (255,) for t in TONOS]
    fondo = Layer(W, H); fondo.rect(0, 0, W - 1, H - 1, 'noche')
    for k in range(0, 28, 2):
        a0 = k * math.pi * 2 / 28
        fondo.poly([(240, 92), (240 + 420 * math.cos(a0), 92 + 420 * math.sin(a0)), (240 + 420 * math.cos(a0 + 0.11), 92 + 420 * math.sin(a0 + 0.11))], 'morado')
    fondo.ellipse(240, 96, 70, 70, 'lila'); fondo.ellipse(240, 96, 62, 62, 'lila_claro')
    for (cx, cy) in ((106, 82), (374, 82)): fondo.ellipse(cx, cy, 40, 40, 'lila')
    base = fondo.im.copy()
    def spr(n, fx=0, fila=0, k=3):
        im = Image.open(os.path.join(IMG, 'spr_%s.png' % n)).crop((fx * 32, fila * 48, fx * 32 + 32, fila * 48 + 48))
        return a4tonos(im.resize((32 * k, 48 * k), Image.NEAREST))
    def ico(n, k=2):
        im = Image.open(os.path.join(IMG, 'pieza_%s.png' % n))
        return a4tonos(im.resize((32 * k, 32 * k), Image.NEAREST))
    base.alpha_composite(spr('mar', 0, 0, 3), (192, 22))
    base.alpha_composite(ico('mascara_tigre'), (74, 50)); base.alpha_composite(ico('mascara_venado'), (342, 50))
    piezas = ['mascara_viejo', 'mascara_vieja', 'mascara_talaxte', 'mascara_maldiorin', 'tambor', 'fusil', 'arco']
    for i, n in enumerate(piezas):
        x = 8 if i < 4 else W - 40; y = 8 + (i % 4) * 42
        base.alpha_composite(ico(n, 1), (x, y))
    conf = Layer(W, H); r = random.Random(3)
    for _ in range(70):
        x, y = r.randrange(50, W - 50), r.randrange(0, H)
        if abs(x - 240) > 70 or y > 170: conf.rect(x, y, x + 1, y + 2, 'lila_claro')
    base.alpha_composite(conf.im)
    return base

def logo_creditos():
    W, H = 300, 84
    L = Layer(W, H)
    L.paste(papel_tira(W - 40, 2), 20, 0)
    t = text_layer('CRÉDITOS', 3, ['oro_claro', 'oro_claro', 'oro', 'oro', 'naranja', 'naranja', 'teja'], W)
    s = Layer(W, H); s.paste(t, 0, 3); grueso(s, 'vino', 2)
    for y in range(H):
        for x in range(W):
            if s.on(x, y): s.set(x, y, 'vino')
    o = Layer(W, H); o.paste(t); grueso(o, 'cafe_negro', 1); o.outline('negro')
    L.paste(s, 0, 20); L.paste(o, 0, 20)
    L.paste(mascara_tigre_icono(), 4, 34); L.paste(mascara_venado_icono(), W - 40, 28)
    return L

def sala(pared, zocalo, piso, marcos, seed, titulo):
    L = cuarto(pared, zocalo, piso, seed)
    for (x, y, w, h) in marcos:
        L.rect(x - 4, y - 4, x + w + 3, y + h + 3, 'oro'); L.rect(x - 3, y - 3, x + w + 2, y + h + 2, 'cafe'); L.rect(x - 1, y - 1, x + w, y + h, 'negro')
        L.rect(x + w // 2 - 6, y + h + 8, x + w // 2 + 6, y + h + 14, 'cal')   # cédula
    tw = text_width(titulo)
    L.rect(240 - tw // 2 - 8, 16, 240 + tw // 2 + 8, 30, 'cafe'); L.rect(240 - tw // 2 - 7, 17, 240 + tw // 2 + 7, 29, 'oro_claro')
    draw_text(L.im, 240 - tw // 2, 16, titulo, RGB['cafe'] + (255,)); L.p = L.im.load()
    # bancas para mirar
    for x0 in (100, 300):
        L.rect(x0, 200, x0 + 80, 205, 'madera'); L.hline(x0, x0 + 80, 200, 'oro'); L.rect(x0 + 4, 206, x0 + 7, 216, 'cafe'); L.rect(x0 + 73, 206, x0 + 76, 216, 'cafe')
    return L

MARCOS = [(46, 40, 96, 62), (192, 40, 96, 62), (338, 40, 96, 62)]

def miniaturas():
    out = {}
    for f in sorted(os.listdir(MUS)):
        if not f.startswith('foto_'): continue
        im = Image.open(os.path.join(MUS, f)).convert('RGB')
        # recorte centrado 96x62
        tw, th = 96, 62
        r = max(tw / im.width, th / im.height)
        im2 = im.resize((max(tw, int(im.width * r)), max(th, int(im.height * r))), Image.LANCZOS)
        x0 = (im2.width - tw) // 2; y0 = (im2.height - th) // 2
        im2 = im2.crop((x0, y0, x0 + tw, y0 + th))
        n = f.replace('foto_', 'mini_').replace('.jpg', '.png')
        im2.quantize(64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(os.path.join(IMG, n), optimize=True)
    print('miniaturas ok')

if __name__ == '__main__':
    victoria().save(os.path.join(IMG, 'victoria_4tonos.png'), optimize=True)
    logo_creditos().im.save(os.path.join(IMG, 'logo_creditos.png'), optimize=True)
    scale(logo_creditos().im, 4).save(os.path.join(os.path.dirname(__file__), '..', 'arte_kit', 'logo_creditos_x4.png'))
    sala(('teja', 'piel', 'piel_clara'), ('cafe', 'madera'), 'barro', MARCOS, 31, 'Sala 2 · Personajes y máscaras').im.save(os.path.join(IMG, 'sala_2.png'), optimize=True)
    sala(('petroleo', 'turquesa', 'turq_claro'), ('noche', 'azul'), 'baldosa', MARCOS, 32, 'Sala 3 · La fiesta y el pueblo').im.save(os.path.join(IMG, 'sala_3.png'), optimize=True)
    sala(('violeta', 'morado', 'lila'), ('noche', 'violeta'), 'barro', MARCOS, 33, 'Sala 4 · Memoria en riesgo').im.save(os.path.join(IMG, 'sala_4.png'), optimize=True)
    miniaturas()
    print('ok')
