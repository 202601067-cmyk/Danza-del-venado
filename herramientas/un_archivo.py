# Arma una versión del juego en UN SOLO index.html (estilos, código, imágenes y fotos del museo adentro).
# Sirve para publicar donde solo se puede subir un archivo (por ejemplo, Netlify Drop desde el celular).
# Uso:  python3 herramientas/un_archivo.py  [carpeta_de_salida]
import os, re, sys, base64, json
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SALIDA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(BASE, '..', 'TigreVenado_un_archivo')

def leer(r): return open(os.path.join(BASE, r), encoding='utf-8').read()
def datos(r):
    ext = os.path.splitext(r)[1].lower()
    tipo = {'.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg'}[ext]
    return 'data:%s;base64,%s' % (tipo, base64.b64encode(open(os.path.join(BASE, r), 'rb').read()).decode())

html = leer('index.html')
# estilos
html = html.replace('<link rel="stylesheet" href="estilo.css">', '<style>\n' + leer('estilo.css') + '\n</style>')
# scripts: cada <script src="js/x.js"> pasa a ir adentro; el manifiesto apunta a imágenes incrustadas
def script(m):
    r = m.group(1)
    code = leer(r)
    if r == 'js/manifiesto.js':
        code = re.sub(r'"(assets/img/[^"]+)"', lambda q: '"' + datos(q.group(1)) + '"', code)
    if r == 'js/museo.js':
        fotos = {}
        for f in sorted(os.listdir(os.path.join(BASE, 'assets', 'museo'))):
            mm = re.match(r'foto_(\w+)\.jpg$', f)
            if mm: fotos[mm.group(1)] = datos('assets/museo/' + f)
        code = 'window.FOTOS_MUSEO = ' + json.dumps(fotos) + ';\n' + code
    assert '</script' not in code.lower(), r
    return '<script>\n' + code + '\n</script>'
html = re.sub(r'<script src="([^"]+)"></script>', script, html)
assert 'src="js/' not in html and 'href="estilo.css"' not in html
os.makedirs(SALIDA, exist_ok=True)
destino = os.path.join(SALIDA, 'index.html')
open(destino, 'w', encoding='utf-8').write(html)
print('Listo:', os.path.normpath(destino), '(%.1f MB)' % (os.path.getsize(destino) / 1048576))
