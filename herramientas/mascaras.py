# Máscaras e íconos de piezas, dibujados con primitivas escalables (s=1 -> 64 px, s=0.5 -> 32 px).
from px import Layer
import math

class Esc:
    """Lienzo con escala: las coordenadas se dan en un espacio de 64x64."""
    def __init__(self, L, s, ox=0, oy=0): self.L, self.s, self.ox, self.oy = L, s, ox, oy
    def X(self, v): return self.ox + v * self.s
    def Y(self, v): return self.oy + v * self.s
    def e(self, cx, cy, rx, ry, ramp, **kw):
        self.L.ellipse(self.X(cx), self.Y(cy), max(0.8, rx * self.s), max(0.8, ry * self.s), ramp, **kw)
    def p(self, pts, ramp, **kw):
        self.L.poly([(self.X(x), self.Y(y)) for x, y in pts], ramp, **kw)
    def r(self, x0, y0, x1, y1, c):
        self.L.rect(round(self.X(x0)), round(self.Y(y0)), max(round(self.X(x0)), round(self.X(x1)) - 1), max(round(self.Y(y0)), round(self.Y(y1)) - 1), c)
    def linea(self, pts, c, grosor=1):
        for (a, b) in zip(pts, pts[1:]):
            n = int(max(abs(b[0] - a[0]), abs(b[1] - a[1])) * self.s) + 1
            for i in range(n + 1):
                t = i / max(1, n)
                x = self.X(a[0] + (b[0] - a[0]) * t); y = self.Y(a[1] + (b[1] - a[1]) * t)
                for g in range(grosor):
                    self.L.set(round(x + g), round(y), c)

def venado(E):
    G = ('piedra', 'piedra_clara', 'cal')
    ast = 'cal'
    for side in (-1, 1):
        x0 = 32 + side * 9
        E.linea([(x0, 20), (x0 + side * 6, 10), (x0 + side * 10, 2)], ast, 2)
        E.linea([(x0 + side * 6, 10), (x0 + side * 14, 8)], ast, 2)
        E.linea([(x0 + side * 3, 15), (x0 - side * 1, 6)], ast, 2)
    E.p([(3, 22), (19, 23), (17, 30), (6, 28)], G); E.p([(61, 22), (45, 23), (47, 30), (58, 28)], G)
    E.e(32, 30, 15, 13, G)
    E.p([(20, 34), (44, 34), (40, 58), (24, 58)], G)
    E.e(32, 56, 8, 5, ('piedra', 'piedra', 'piedra_clara'))
    E.r(28, 56, 37, 60, 'negro')
    E.r(30, 18, 34, 52, 'madera')
    for ex in (23, 41):
        E.e(ex, 31, 4, 3, ('petroleo', 'turquesa', 'turq_claro')); E.e(ex + 1, 31, 1.6, 2, 'negro')
    E.linea([(14, 40), (20, 42)], 'rojo'); E.linea([(50, 40), (44, 42)], 'rojo')

def viejo(E, sombrero=True):
    P = ('piel', 'piel_clara', 'cal')
    E.e(32, 36, 19, 21, P)
    E.linea([(16, 27), (21, 24), (27, 26)], 'negro', 2); E.linea([(37, 26), (43, 24), (48, 27)], 'negro', 2)
    for ex in (22, 42): E.e(ex, 32, 3, 2.6, 'luna'); E.e(ex, 32.5, 1.6, 2, 'negro')
    E.e(32, 40, 4.5, 4.5, ('vino', 'rojo', 'buganvilia'))
    E.e(22, 48, 10, 4, 'negro'); E.e(42, 48, 10, 4, 'negro')
    E.e(11, 45, 3, 3, 'negro'); E.e(53, 45, 3, 3, 'negro')
    E.e(17, 42, 3, 2, 'buganvilia'); E.e(47, 42, 3, 2, 'buganvilia')
    E.r(27, 53, 37, 55, 'vino')
    if sombrero:
        E.e(32, 16, 31, 6, ('piedra_clara', 'cal', 'luna'))
        E.e(32, 9, 14, 8, ('piedra_clara', 'cal', 'luna'))
        E.r(18, 12, 46, 15, 'negro')

def vieja(E):
    E.e(32, 32, 26, 25, ('vino', 'rojo', 'buganvilia'))
    for x in range(10, 56, 6):
        for y in range(10, 56, 6):
            E.r(x, y, x + 2, y + 2, 'oro')
    E.e(32, 36, 17, 20, ('piel', 'piel_clara', 'cal'))
    for ex in (24, 40):
        E.e(ex, 33, 3.4, 2.4, 'luna'); E.e(ex, 33.5, 1.6, 2, 'negro')
        E.linea([(ex - 4, 30), (ex + 4, 29)], 'negro', 1)
        for k in (-3, 0, 3): E.linea([(ex + k, 30), (ex + k, 27)], 'negro')
    E.r(31, 35, 34, 41, 'piel')
    E.e(20, 43, 4, 3, 'buganvilia'); E.e(44, 43, 4, 3, 'buganvilia')
    E.e(32, 48, 5, 2.4, ('vino', 'rojo', 'rojo'))
    for ex in (11, 53): E.e(ex, 46, 2.4, 3, ('naranja', 'oro', 'oro_claro'))

def perro(E, base, oscuro, mancha=None):
    R = (oscuro, base, base)
    E.e(11, 36, 6, 13, (oscuro, oscuro, oscuro)); E.e(53, 36, 6, 13, (oscuro, oscuro, oscuro))
    E.e(32, 32, 19, 18, R)
    if mancha: E.e(40, 27, 7, 6, (mancha, mancha, mancha))
    E.e(32, 45, 11, 8, ('piedra_clara', 'cal', 'luna'))
    E.e(32, 40, 4, 3, 'negro')
    E.e(32, 54, 3, 4, ('magenta', 'buganvilia', 'buganvilia'))
    E.linea([(32, 43), (32, 47), (27, 49)], 'negro'); E.linea([(32, 47), (37, 49)], 'negro')
    for ex in (24, 40): E.e(ex, 28, 3, 3.4, 'negro'); E.r(ex - 2, 26, ex, 28, 'luna')
    E.linea([(19, 22), (27, 21)], oscuro, 2); E.linea([(37, 21), (45, 22)], oscuro, 2)

def tigre(E):
    Y = ('naranja', 'oro', 'oro_claro')
    for x in (13, 51): E.e(x, 12, 6, 6, Y); E.e(x, 13, 3, 3, ('vino', 'buganvilia', 'buganvilia'))
    E.e(32, 32, 22, 20, Y)
    for (x, y) in [(20, 18), (30, 13), (40, 17), (14, 30), (50, 30), (24, 22), (44, 23), (35, 20)]:
        E.e(x, y, 2.2, 1.6, 'negro')
    for x in (23, 41):
        E.e(x, 29, 5, 4.4, ('lila_claro', 'luna', 'luna')); E.e(x + 1, 29.5, 2.4, 2.8, 'negro')
    E.e(32, 39, 10, 5, ('oro', 'oro_claro', 'cal'))
    E.r(29, 34, 36, 37, 'cafe_negro')
    E.e(32, 47, 11, 6.5, ('negro', 'vino', 'vino'))
    E.e(32, 50, 6, 3.5, ('magenta', 'buganvilia', 'buganvilia'))
    for x in (23, 26, 38, 41): E.r(x, 41, x + 2, 45, 'cal')

def tambor(E):
    E.r(8, 20, 57, 54, 'vino')
    E.e(32, 54, 24.5, 6, ('vino', 'vino', 'rojo'))
    E.r(8, 22, 57, 54, 'rojo'); E.r(8, 22, 14, 54, 'buganvilia'); E.r(50, 22, 57, 54, 'vino')
    for i, x in enumerate(range(12, 56, 8)):
        E.linea([(x, 24 + (i % 2) * 4), (x + 4, 52)], 'oro', 2)
    E.r(8, 26, 57, 28, 'oro'); E.r(8, 48, 57, 50, 'oro')
    E.e(32, 20, 24.5, 7, ('piedra_clara', 'cal', 'luna'))
    E.linea([(44, 2), (40, 18)], 'madera', 3); E.linea([(54, 4), (48, 18)], 'madera', 3)

def fusil(E):
    E.linea([(6, 54), (50, 10)], 'madera', 4)
    E.linea([(48, 12), (58, 2)], 'piedra', 2)
    E.p([(2, 50), (14, 46), (18, 56), (8, 62)], ('cafe', 'madera', 'oro'))
    E.linea([(9, 55), (46, 18)], 'oro', 1)
    E.r(26, 30, 32, 36, 'piedra')

def arco(E):
    for i in range(41):
        t = i / 40
        x = 14 + math.sin(t * math.pi) * 14; y = 6 + t * 52
        E.r(x, y, x + 3, y + 2, 'madera')
    E.linea([(15, 6), (15, 58)], 'cal')
    E.linea([(8, 32), (56, 32)], 'cafe', 2)
    E.p([(56, 28), (63, 32), (56, 36)], ('piedra', 'piedra_clara', 'piedra_clara'))
    E.p([(6, 28), (12, 32), (6, 36)], ('vino', 'rojo', 'rojo'))

def pito(E):
    E.linea([(8, 56), (54, 8)], 'oro_claro', 5)
    E.linea([(10, 57), (56, 9)], 'madera', 1)
    for k in range(7):
        t = 0.25 + k * 0.08
        E.e(8 + (54 - 8) * t + 1, 56 + (8 - 56) * t + 1, 1.2, 1.2, 'cafe_negro')
    for t in (0.12, 0.85): E.linea([(8 + 46 * t - 2, 56 - 48 * t - 2), (8 + 46 * t + 3, 56 - 48 * t + 3)], 'madera', 1)

DIBUJOS = {'mascara_tigre': tigre, 'mascara_venado': venado, 'mascara_viejo': viejo, 'mascara_vieja': vieja,
           'mascara_talaxte': lambda E: perro(E, 'madera', 'cafe'),
           'mascara_maldiorin': lambda E: perro(E, 'cal', 'negro', mancha='negro'),
           'tambor': tambor, 'fusil': fusil, 'arco': arco, 'pito': pito}

def icono(nombre, tam=32):
    L = Layer(tam, tam)
    DIBUJOS[nombre](Esc(L, tam / 64.0))
    L.outline('negro')
    return L

def silueta(L):
    S = Layer(L.w, L.h)
    for y in range(L.h):
        for x in range(L.w):
            if L.on(x, y): S.set(x, y, 'violeta')
    S.outline('noche')
    return S
