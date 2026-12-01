# Paleta del juego: 32 colores extraídos de las imágenes originales de la autora/autor
# (k-means sobre las 5 ilustraciones + 2a pasada para cal, verdes, turquesas y grises).
# Todo el arte nuevo usa SOLO estos colores.
PAL = [
 ('negro',        '#100b11'), ('noche',        '#24193d'), ('violeta',     '#332052'),
 ('morado',       '#6b2e7a'), ('lila',         '#9d67c4'), ('lila_claro',  '#cbb9db'),
 ('azul',         '#2961ad'), ('lavanda',      '#6a74b6'), ('petroleo',    '#106372'),
 ('turquesa',     '#2b9da3'), ('turq_claro',   '#93ced7'), ('verde_osc',   '#225737'),
 ('verde',        '#337856'), ('pasto',        '#5c8033'), ('magenta',     '#a11272'),
 ('buganvilia',   '#e12a79'), ('vino',         '#9a2033'), ('rojo',        '#cc2d2a'),
 ('cafe_negro',   '#261311'), ('cafe',         '#582a23'), ('madera',      '#9c4f37'),
 ('teja',         '#b0561d'), ('naranja',      '#df7521'), ('oro',         '#f0aa2c'),
 ('oro_claro',    '#f8cc6f'), ('piel_sombra',  '#8a3f1e'), ('piel',        '#c57c5d'),
 ('piel_clara',   '#e59b6b'), ('cal',          '#e7c9c2'), ('luna',        '#cdd6e1'),
 ('piedra',       '#786f71'), ('piedra_clara','#98898e'),
]
NAMES = [n for n, _ in PAL]
HEX = {n: h for n, h in PAL}
def rgb(name):
    h = HEX[name].lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
RGB = {n: rgb(n) for n in NAMES}
