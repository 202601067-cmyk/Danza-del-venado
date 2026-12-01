# Genera las vistas previas del kit de arte (escaladas sin suavizado) y el mapa anotado del pueblo.
import os, sys, json
from PIL import Image, ImageDraw
from pal import PAL, RGB
from fuente import draw_text, text_width
from px import scale
BASE = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(BASE, 'assets', 'img'); OUT = os.path.join(BASE, 'arte_kit')
os.makedirs(OUT, exist_ok=True)
def A(n): return Image.open(os.path.join(IMG, n)).convert('RGBA')
# paleta
cw, ch = 60, 34
im = Image.new('RGBA', (cw * 8 + 8, ch * 4 + 24), RGB['noche'] + (255,))
draw_text(im, 4, 2, 'Paleta del juego: 32 colores extraídos del arte original', RGB['oro_claro'] + (255,))
d = ImageDraw.Draw(im)
for i, (n, h) in enumerate(PAL):
    x, y = 4 + (i % 8) * cw, 18 + (i // 8) * ch
    d.rectangle([x, y, x + cw - 3, y + ch - 3], fill=RGB[n] + (255,))
    light = sum(RGB[n]) > 380
    col = RGB['negro'] if light else RGB['cal']
    draw_text(im, x + 2, y + 1, n[:10], col + (255,))
    draw_text(im, x + 2, y + 15, h, col + (255,))
scale(im, 3).save(os.path.join(OUT, 'paleta_x3.png'))
# sprites
fondo = RGB['pasto'] + (255,)
sp = [A('spr_%s.png' % n) for n in ('mar', 'abuela', 'tigre')]
im = Image.new('RGBA', (96 * 3 + 40, 192 + 16), fondo)
for i, s in enumerate(sp):
    im.alpha_composite(s, (8 + i * 112, 14))
for i, n in enumerate(('Mar', 'Abuela', 'Tigre (Juanchi)')):
    draw_text(im, 8 + i * 112, 0, n, RGB['cal'] + (255,))
scale(im, 4).save(os.path.join(OUT, 'sprites_32x48_x4.png'))
# retratos
rt = [A('ret_%s.png' % n) for n in ('mar', 'abuela', 'tigre')]
im = Image.new('RGBA', (64 * 3 + 16, 64), RGB['negro'] + (255,))
for i, r in enumerate(rt): im.alpha_composite(r, (i * 72, 0))
scale(im, 4).save(os.path.join(OUT, 'retratos_64x64_x4.png'))
# tiles y edificios
scale(A('tiles_pueblo.png'), 4).save(os.path.join(OUT, 'tiles_pueblo_x4.png'))
eds = ['casa_abuela', 'casa_tamborero', 'casa_viejos', 'casa_lila', 'casa_rosa', 'casa_verde', 'casa_cal', 'iglesia', 'museo']
ims = [A('obj_%s.png' % e) for e in eds]
W = sum(i.width for i in ims) + 8 * len(ims); H = max(i.height for i in ims)
im = Image.new('RGBA', (W, H), fondo); x = 0
for i in ims: im.alpha_composite(i, (x, H - i.height)); x += i.width + 8
scale(im, 2).save(os.path.join(OUT, 'edificios_x2.png'))
props = ['arbol0', 'maquilishuat', 'platanera', 'izote', 'farol', 'banca', 'maceta0', 'cantaro', 'carpa', 'mototaxi', 'carreta', 'escalera', 'puesto_a', 'rotulo_der', 'mosaico']
ims = [A('obj_%s.png' % e) for e in props]
W = sum(i.width for i in ims) + 6 * len(ims); H = max(i.height for i in ims)
im = Image.new('RGBA', (W, H), fondo); x = 0
for i in ims: im.alpha_composite(i, (x, H - i.height)); x += i.width + 6
scale(im, 3).save(os.path.join(OUT, 'props_x3.png'))
# mapa anotado
src = open(os.path.join(BASE, 'js', 'datos_pueblo.js'), encoding='utf-8').read()
D = json.loads(src[src.index('=') + 1:].strip().rstrip(';'))
mapa = Image.open(sys.argv[1]).convert('RGBA')
mapa.save(os.path.join(OUT, 'mapa_pueblo.png'))
an = mapa.copy()
def etiqueta(x, y, txt, fondo='vino', tinta='oro_claro'):
    w = text_width(txt) + 8
    dd = ImageDraw.Draw(an)
    dd.rectangle([x - w // 2 - 1, y - 1, x + w // 2 + 1, y + 14], fill=RGB['negro'] + (255,))
    dd.rectangle([x - w // 2, y, x + w // 2, y + 13], fill=RGB[fondo] + (255,))
    draw_text(an, x - w // 2 + 4, y, txt, RGB[tinta] + (255,))
T = 16
etiqueta(30 * T, 23 * T, '1 Plaza (inicio, abuela)')
etiqueta(29 * T + 8, 9 * T, '2 Iglesia: aquí se entregan las piezas', 'magenta')
etiqueta(15 * T + 8, 17 * T + 4, 'Casa de la abuela (interior)', 'petroleo')
etiqueta(6 * T + 8, 11 * T + 4, 'Casa del tamborero (interior)', 'petroleo')
etiqueta(47 * T + 8, 11 * T + 4, 'Casa del Viejo y la Vieja (interior)', 'petroleo')
etiqueta(48 * T + 8, 2 * T, 'Museo (cerrado hasta el final)', 'violeta')
etiqueta(20 * T, 12 * T + 4, 'Escalera → Azotea', 'teja')
etiqueta(4 * T + 4, 20 * T + 8, '← Quebrada → Cueva', 'azul')
etiqueta(54 * T, 20 * T + 8, 'Taller del mascarero →', 'azul')
etiqueta(41 * T + 8, 1 * T, '↑ Bosque de flores lunares', 'azul')
etiqueta(30 * T, 38 * T, '↓ Escenario de la función', 'azul')
etiqueta(35 * T + 8, 27 * T + 6, 'Mototaxi: viaje rápido', 'cafe')
etiqueta(23 * T + 8, 27 * T + 6, 'Carreta (guiño)', 'cafe')
etiqueta(272, 18, 'Escuela: semillero (interior)', 'petroleo')
etiqueta(70, 512, '← Finca Escuintla', 'azul')
an.save(os.path.join(OUT, 'mapa_pueblo_anotado.png'))
print('kit ok')

# ---------------- paso 2-3: elenco completo, retratos, piezas, interiores
import glob as _g
cast = ['mar', 'abuela', 'tigre_sin', 'tigre', 'venado_sin', 'venado', 'viejo_sin', 'viejo', 'vieja_sin', 'vieja',
        'talaxte_sin', 'talaxte', 'maldiorin_sin', 'maldiorin', 'tamborero_sin', 'tamborero', 'abuelito', 'mayordoma',
        'vecino1', 'vecina2', 'vecina3', 'vecino4', 'vecina5', 'vecina6', 'sombra']
im = Image.new('RGBA', (len(cast) * 36, 52), RGB['pasto'] + (255,))
for i, n in enumerate(cast):
    s = A('spr_%s.png' % n).crop((0, 0, 32, 48)); im.alpha_composite(s, (i * 36 + 2, 2))
scale(im, 3).save(os.path.join(OUT, 'elenco_completo_x3.png'))
rets = sorted(os.path.basename(f)[:-4] for f in _g.glob(os.path.join(IMG, 'ret_*.png')))
cols = 7; im = Image.new('RGBA', (cols * 68, ((len(rets) + cols - 1) // cols) * 68), RGB['negro'] + (255,))
for i, n in enumerate(rets): im.alpha_composite(A(n + '.png'), ((i % cols) * 68 + 2, (i // cols) * 68 + 2))
scale(im, 3).save(os.path.join(OUT, 'retratos_todos_x3.png'))
pz = ['mascara_tigre', 'mascara_venado', 'mascara_viejo', 'mascara_vieja', 'mascara_talaxte', 'mascara_maldiorin', 'tambor', 'fusil', 'arco', 'pito']
im = Image.new('RGBA', (len(pz) * 36, 72), RGB['noche'] + (255,))
for i, n in enumerate(pz):
    im.alpha_composite(A('pieza_%s.png' % n), (i * 36 + 2, 2)); im.alpha_composite(A('sil_%s.png' % n), (i * 36 + 2, 38))
scale(im, 4).save(os.path.join(OUT, 'piezas_y_siluetas_x4.png'))
im = Image.new('RGB', (960, 540))
for i, n in enumerate(['int_abuela', 'int_tamborero', 'int_viejos', 'int_iglesia']):
    im.paste(A(n + '.png').convert('RGB'), ((i % 2) * 480, (i // 2) * 270))
im.save(os.path.join(OUT, 'interiores.png'))
A('victoria_4tonos.png').save(os.path.join(OUT, 'victoria_4tonos.png'))
print('kit paso 2-3 ok')

# ---------------- jefes de leyenda e invitados especiales
im = Image.new('RGBA', (300, 70), RGB['noche'] + (255,))
im.alpha_composite(A('jefe_siguanaba.png').crop((0, 0, 48, 64)), (4, 3))
im.alpha_composite(A('spr_cipitio.png').crop((0, 0, 32, 48)), (64, 18))
im.alpha_composite(A('jefe_cadejo.png').crop((0, 0, 64, 40)), (104, 26))
im.alpha_composite(A('obj2_honda.png'), (176, 40))
for i, n in enumerate(['siguanaba', 'cipitio', 'cadejo']): pass
scale(im, 3).save(os.path.join(OUT, 'jefes_x3.png'))
im = Image.new('RGBA', (3 * 68, 66), RGB['negro'] + (255,))
for i, n in enumerate(['siguanaba', 'cipitio', 'cadejo']): im.alpha_composite(A('ret_%s.png' % n), (i * 68 + 1, 1))
scale(im, 3).save(os.path.join(OUT, 'retratos_jefes_x3.png'))
cams = ['driver', 'nucatron', 'hno_fausto', 'rene', 'yeik', 'fernanfloo', 'cocolito', 'techis', 'komanche', 'wichito', 'choli', 'bukele']
im = Image.new('RGBA', (len(cams) * 36, 52), RGB['pasto'] + (255,))
for i, n in enumerate(cams): im.alpha_composite(A('spr_cam_%s.png' % n).crop((0, 0, 32, 48)), (i * 36 + 2, 2))
scale(im, 3).save(os.path.join(OUT, 'invitados_x3.png'))
print('kit jefes e invitados ok')

# ---------------- expansión: finca, semillero, piezas nuevas, medalla
im = Image.new('RGB', (960, 270))
im.paste(A('fondo_finca.png').convert('RGB'), (0, 0)); im.paste(A('int_semillero.png').convert('RGB'), (480, 0))
im.save(os.path.join(OUT, 'finca_y_semillero.png'))
im = Image.new('RGBA', (300, 60), RGB['noche'] + (255,))
x = 4
for n in ['pieza_cuchillo', 'pieza_cola', 'obj2_medalla', 'obj2_kiosko', 'obj2_rueda']:
    a = A(n + '.png'); im.alpha_composite(a, (x, 2)); x += a.width + 8
b = A('obj2_buey.png').crop((0, 0, 52, 38)); im.alpha_composite(b, (x, 10))
scale(im, 3).save(os.path.join(OUT, 'expansion_objetos_x3.png'))
print('kit expansión ok')
