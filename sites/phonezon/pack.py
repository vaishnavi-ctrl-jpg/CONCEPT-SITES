"""Export the static Phonezon storefront and its handset as a single HTML file."""

import base64
import html
from pathlib import Path
import re
import zipfile

ROOT = Path(__file__).resolve().parent
HANDSET = ROOT / "handset"
ASSETS = ROOT / "assets"
DIST = ROOT / "dist"
MIME = {
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".png": "image/png",
    ".ttf": "font/ttf",
}


def data_uri(path):
    payload = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{MIME[path.suffix]};base64,{payload}"


def inline_page(folder):
    """Inline the local script and stylesheet tags used in both entry pages."""
    doc = (folder / "index.html").read_text(encoding="utf-8")

    def script(match):
        code = (folder / match[1]).read_text(encoding="utf-8")
        code = code.replace("</script>", r"<\/script>")
        return f"<script>\n{code}\n</script>"

    def style(match):
        css = (folder / match[1]).read_text(encoding="utf-8")
        return f"<style>\n{css}\n</style>"

    doc = re.sub(r'<script src="([^"]+)"></script>', script, doc)
    doc = re.sub(r'<link rel="stylesheet" href="([^"]+)">', style, doc)

    # The handset also loads its texture sheets from JavaScript strings.
    if folder == HANDSET:
        for path in [*sorted(HANDSET.glob("*.png")), HANDSET / "type.ttf"]:
            doc = doc.replace(path.name, data_uri(path))

    prefix = "../assets/" if folder == HANDSET else "assets/"
    for path in sorted(ASSETS.iterdir()):
        ref = prefix + path.name
        if path.suffix in MIME and ref in doc:
            doc = doc.replace(ref, data_uri(path))
    return doc


def build():
    page = inline_page(ROOT)
    phone = inline_page(HANDSET)
    frame = 'src="handset/index.html"'
    if page.count(frame) != 1:
        raise ValueError("Expected one handset iframe in index.html")
    page = page.replace(frame, f'srcdoc="{html.escape(phone, quote=True)}"')

    notices = [
        HANDSET / "three-license.txt",
        HANDSET / "type-license.txt",
        *sorted(ASSETS.glob("*-OFL.txt")),
    ]
    licenses = "\n".join(p.read_text(encoding="utf-8") for p in notices)
    comment = "<!--\n" + licenses.replace("--", "—") + "\n-->\n"
    page = page.replace("</head>", comment + "</head>", 1)

    DIST.mkdir(exist_ok=True)
    standalone = DIST / "Phonezon.html"
    standalone.write_text(page, encoding="utf-8")
    archive = DIST / "Phonezon-demo.zip"
    with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as output:
        output.write(standalone, standalone.name)
    print(f"Created {standalone} and {archive}")


if __name__ == "__main__":
    build()
