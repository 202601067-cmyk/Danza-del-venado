# Genera js/manifiesto.js con la lista de imágenes, su peso real en bytes y los grupos de carga.
# El peso permite que la barra de carga refleje el avance real.
import os, json, glob
BASE = os.path.join(os.path.dirname(__file__), '..')
arch = {}
for p in sorted(glob.glob(os.path.join(BASE, 'assets', 'img', '*.png')) + glob.glob(os.path.join(BASE, 'assets', 'img', '*.jpg'))):
    k = os.path.splitext(os.path.basename(p))[0]
    arch[k] = ['assets/img/' + os.path.basename(p), os.path.getsize(p)]
objs = [k for k in arch if k.startswith('obj_')]
pers = [k for k in arch if k.split('_')[0] in ('spr', 'ret', 'pieza', 'sil', 'obj2', 'jefe')]
grupos = {
    'nucleo': ['logo_inicio', 'logo_titulo', 'portada', 'icono_tigre', 'icono_venado', 'icono_tambor'],
    'pueblo': ['tiles_pueblo', 'fondo_plaza', 'int_abuela', 'int_tamborero', 'int_viejos', 'int_iglesia', 'int_semillero'] + objs + pers,
    'finca': ['fondo_finca', 'obj_carreta'] + pers,
    'taller': ['fondo_taller'] + pers,
    'funcion': ['fondo_funcion'] + pers,
    'azotea': ['fondo_azotea'] + pers,
    'quebrada': ['fondo_quebrada'] + pers,
    'cueva': ['fondo_cueva'] + pers,
    'bosque': ['fondo_bosque'] + pers,
    'final': ['fondo_plaza', 'victoria_4tonos', 'logo_creditos'] + pers,
    'museo': ['fondo_museo', 'sala_2', 'sala_3', 'sala_4'] + [k for k in arch if k.startswith('mini_')] + pers,
}
for g, ks in grupos.items():
    for k in ks: assert k in arch, (g, k)
with open(os.path.join(BASE, 'js', 'manifiesto.js'), 'w', encoding='utf-8') as f:
    f.write('// Generado por herramientas/manifiesto.py: [ruta, bytes] y grupos de carga.\n')
    f.write('window.MANIFIESTO = ' + json.dumps({'archivos': arch, 'grupos': grupos}, ensure_ascii=False) + ';\n')
print(len(arch), 'archivos')
