"""Render paper-textured illustrations using the browser canvas."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, base64, shutil

SRC = Path(__file__).resolve().parent

def draw(numbers, web_dir=None):
    src=(SRC / "illustrate.js").read_text(encoding='utf-8')
    src=src.replace('// Railway viaduct',(SRC / 'urban.js').read_text(encoding='utf-8')+'\n'+(SRC / 'season.js').read_text(encoding='utf-8')+'\n// Railway viaduct')
    (web_dir or SRC / 'covers').mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
        pg=b.new_page()
        for n in numbers:
            assert n in range(1,7)
            if web_dir:
                sizes=[(web_dir / f'unit{n}.webp', 1920, .77),
                       (web_dir / f'thumb{n}.webp', 840, .7)]
            else:
                sizes=[(SRC / 'covers' / f'unit{n}.webp', None, None)]
            for path,width,quality in sizes:
                raw=pg.evaluate('('+src+')',dict(unit=n,width=width,quality=quality))
                path.write_bytes(base64.b64decode(raw))
                print(path,path.stat().st_size)
        b.close()

if __name__=='__main__':
    numbers = list(map(int,sys.argv[1:])) or range(1,7)
    draw(numbers)
    draw(numbers, SRC.parent / "art")
