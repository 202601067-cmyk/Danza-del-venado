# Utilidades de pixel art con la paleta fija. Todo se dibuja a 1x y se exporta en PNG.
from PIL import Image
from pal import RGB
import math

def C(name):
    return RGB[name] + (255,)

class Layer:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.p = self.im.load()
    def set(self, x, y, col):
        x, y = int(x), int(y)
        if 0 <= x < self.w and 0 <= y < self.h and col:
            self.p[x, y] = C(col) if isinstance(col, str) else col
    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h: return self.p[x, y]
        return (0, 0, 0, 0)
    def on(self, x, y):
        return self.get(x, y)[3] > 0
    def rect(self, x0, y0, x1, y1, col):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1):
                self.set(x, y, col)
    def hline(self, x0, x1, y, col):
        self.rect(x0, y, x1, y, col)
    def vline(self, x, y0, y1, col):
        self.rect(x, y0, x, y1, col)
    def ellipse(self, cx, cy, rx, ry, ramp, light=(-0.55, -0.75), hi=0.42, lo=-0.30):
        """Elipse sombreada: ramp = (sombra, base, luz). Luz desde arriba-izquierda."""
        for y in range(int(cy - ry - 1), int(cy + ry + 2)):
            for x in range(int(cx - rx - 1), int(cx + rx + 2)):
                nx = (x + 0.5 - cx) / rx; ny = (y + 0.5 - cy) / ry
                r2 = nx * nx + ny * ny
                if r2 <= 1.0:
                    v = nx * light[0] + ny * light[1]
                    if isinstance(ramp, str): col = ramp
                    elif v > hi and len(ramp) > 2 and r2 < 0.75: col = ramp[2]
                    elif v < lo: col = ramp[0]
                    else: col = ramp[1]
                    self.set(x, y, col)
    def poly(self, pts, ramp, light=(-0.55, -0.75), hi=0.45, lo=-0.35):
        """Polígono relleno con sombreado simple por posición relativa."""
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        rx, ry = max(1, (x1 - x0) / 2), max(1, (y1 - y0) / 2)
        for y in range(int(math.floor(y0)), int(math.ceil(y1)) + 1):
            for x in range(int(math.floor(x0)), int(math.ceil(x1)) + 1):
                if point_in_poly(x + 0.5, y + 0.5, pts):
                    nx = (x + 0.5 - cx) / rx; ny = (y + 0.5 - cy) / ry
                    v = nx * light[0] + ny * light[1]
                    if isinstance(ramp, str): col = ramp
                    elif v > hi and len(ramp) > 2: col = ramp[2]
                    elif v < lo: col = ramp[0]
                    else: col = ramp[1]
                    self.set(x, y, col)
    def paste(self, other, dx=0, dy=0, mirror=False):
        for y in range(other.h):
            for x in range(other.w):
                c = other.p[x, y]
                if c[3]:
                    xx = (other.w - 1 - x) if mirror else x
                    self.set(xx + dx, y + dy, c)
    def outline(self, col='negro', diag=False):
        """Contorno exterior de 1 px."""
        src = [[self.on(x, y) for x in range(self.w)] for y in range(self.h)]
        nb = [(1, 0), (-1, 0), (0, 1), (0, -1)]
        if diag: nb += [(1, 1), (-1, -1), (1, -1), (-1, 1)]
        out = []
        for y in range(self.h):
            for x in range(self.w):
                if not src[y][x]:
                    for dx, dy in nb:
                        xx, yy = x + dx, y + dy
                        if 0 <= xx < self.w and 0 <= yy < self.h and src[yy][xx]:
                            out.append((x, y)); break
        for x, y in out: self.set(x, y, col)
    def mask(self):
        return [[self.on(x, y) for x in range(self.w)] for y in range(self.h)]
    def flipped(self):
        L = Layer(self.w, self.h); L.paste(self, mirror=True); return L

def point_in_poly(x, y, pts):
    inside = False; n = len(pts); j = n - 1
    for i in range(n):
        xi, yi = pts[i]; xj, yj = pts[j]
        if ((yi > y) != (yj > y)) and (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi):
            inside = not inside
        j = i
    return inside

def compose(w, h, parts, inner=True):
    """parts: lista de (Layer, color_de_linea_interior). Cada capa nueva traza una
    línea de separación sobre lo que ya hay debajo (estilo 'selout')."""
    res = Layer(w, h)
    for L, line in parts:
        if L is None: continue
        if inner and line:
            m = L.mask()
            for y in range(h):
                for x in range(w):
                    if not m[y][x] and res.on(x, y):
                        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                            xx, yy = x + dx, y + dy
                            if 0 <= xx < w and 0 <= yy < h and m[yy][xx]:
                                res.set(x, y, line); break
        res.paste(L)
    return res

def scale(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)
