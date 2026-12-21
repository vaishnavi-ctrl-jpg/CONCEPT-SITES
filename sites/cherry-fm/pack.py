"""Make an offline Cherry FM page and its portable ZIP using Python 3."""
import base64
from pathlib import Path
import re
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / 'assets'
DIST = ROOT / 'dist'
TYPES = {'.ttf': 'font/ttf', '.webp': 'image/webp',
         '.png': 'image/png', '.svg': 'image/svg+xml'}


def build():
    page = (ROOT / 'index.html').read_text(encoding='utf-8')
    # Inline the two scripts after the DOM. They normally run with defer.
    scripts = re.findall(r'<script defer src="(.*?)"></script>', page)
    page = re.sub(r'<script defer src="(.*?)"></script>', '', page)
    code = [(ROOT / name).read_text(encoding='utf-8') for name in scripts]
    inline = ''.join('<script>\n' + js + '\n</script>\n' for js in code)
    page = page.replace('</body>', inline + '</body>')
    css = (ROOT / 'style.css').read_text(encoding='utf-8')
    page = page.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + css + '</style>')
    page = re.sub(r'<link rel="preload" [^>]*>', '', page)
    for path in sorted(ASSETS.iterdir()):
        if path.suffix in TYPES:
            binary = base64.b64encode(path.read_bytes()).decode('ascii')
            url = 'data:' + TYPES[path.suffix] + ';base64,' + binary
            page = page.replace('assets/' + path.name, url)
    notices = '\n'.join(p.read_text(encoding='utf-8') for p in sorted(ASSETS.glob('*-OFL.txt')))
    page = page.replace('</head>', '<!--\n' + notices.replace('--', '—') + '\n-->\n</head>')
    if 'assets/' in page or not scripts:
        raise ValueError('Check the asset paths and script tags in index.html')
    DIST.mkdir(exist_ok=True)
    html = DIST / 'Cherry-FM.html'
    html.write_text(page, encoding='utf-8')
    with ZipFile(DIST / 'Cherry-FM-demo.zip', 'w', ZIP_DEFLATED) as archive:
        archive.write(html, html.name)
    print('Offline page and demo archive saved in', DIST)


if __name__ == '__main__':
    build()
