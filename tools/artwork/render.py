"""Execute na raiz da landing com Python 3.13, bpy 5.3 e npm ci.

python tools/artwork/render.py --preview --out /tmp/previa
python tools/artwork/render.py [stall-on stall-off f-acai ...]
"""
import argparse
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import bpy
from bpy_extras.object_utils import world_to_camera_view
import food
from studio import frame, studio

# Azimute, elevação, rotação da câmera e dimensões finais.
views = {
    'f-espetinho': (12, 12, 26, 570, 900),
    'f-coxinha': (0, 12, -9, 744, 868),
    'f-pastel': (-18, 44, -4, 900, 650),
    'f-milho': (0, 14, -24, 704, 900),
    'f-acai': (0, 23, 7, 664, 900),
    'stall-on': (25, 13, 0, 1253, 1081),
    'stall-off': (25, 13, 0, 1253, 1081),
}


def render(name, logo, args):
    stall = name.startswith('stall')
    scene = studio(stall, name == 'stall-on')
    if stall:
        from cart import cart
        lamps = cart(logo, name == 'stall-on')
    else:
        getattr(food, name[2:])(logo)
    frame(scene, *views[name])
    if stall:
        coords = [world_to_camera_view(scene, scene.camera, point) for point in lamps]
        print('BULBS', [(round(100*p.x, 2), round(100*(1-p.y), 2)) for p in coords])
    scene.render.resolution_percentage = 52 if args.preview else 100
    scene.cycles.samples = 7 if args.preview else 36
    scene.render.image_settings.file_format = 'PNG' if args.preview else 'WEBP'
    scene.render.image_settings.quality = 88
    scene.render.filepath = str(args.out.resolve()/name)
    if args.blend:
        args.blend.mkdir(parents=True, exist_ok=True)
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=str(args.blend.resolve()/(name+'.blend')), compress=True)
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('items', nargs='*')
    parser.add_argument('--preview', action='store_true')
    parser.add_argument('--out', type=Path, default=Path('public/app'))
    parser.add_argument('--blend', type=Path, help='Salvar também as cenas editáveis nesta pasta')
    args = parser.parse_args()
    with TemporaryDirectory() as tmp:
        logo = Path(tmp)/'marca.png'
        subprocess.run(['node', '--input-type=module', '-e', """
            import { Resvg } from '@resvg/resvg-js';
            import fs from 'node:fs';
            const svg = fs.readFileSync('src/components/fluid/barrakinha-logo.svg');
            fs.writeFileSync(process.argv[1], new Resvg(svg).render().asPng());
        """, str(logo)], check=True)
        for item in args.items or views:
            render(item, logo, args)
