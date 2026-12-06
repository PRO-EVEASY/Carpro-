"""Build single-file previews: embeds img/ and video/ (lite versions) as data URIs.

Usage: python3 build_standalone.py index.html site2.html app.html
Output goes to standalone/<name>.html
"""
import base64, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
MIME = {"webp": "image/webp", "jpg": "image/jpeg", "png": "image/png", "mp4": "video/mp4"}


def data_uri(rel):
    if rel.startswith("video/") and not rel.startswith("video/lite/"):
        lite = "video/lite/" + rel.split("/", 1)[1]
        if os.path.exists(os.path.join(HERE, lite)):
            rel = lite
    with open(os.path.join(HERE, rel), "rb") as f:
        b = base64.b64encode(f.read()).decode()
    return f"data:{MIME[rel.rsplit('.', 1)[1]]};base64,{b}"


def build(name):
    with open(os.path.join(HERE, name), encoding="utf-8") as f:
        s = f.read()
    cache = {}

    def sub(m):
        rel = m.group(2)
        if rel not in cache:
            cache[rel] = data_uri(rel)
        return f'{m.group(1)}"{cache[rel]}"'

    s = re.sub(r'(src=|poster=|href=)"((?:img|video)/[^"]+)"', sub, s)
    # JS string references like "video/x.mp4" or 'img/x.jpg'
    s = re.sub(r'(["\'])((?:img|video)/[\w./-]+\.(?:mp4|jpg|webp|png))\1',
               lambda m: m.group(1) + (cache.setdefault(m.group(2), data_uri(m.group(2)))) + m.group(1), s)
    os.makedirs(os.path.join(HERE, "standalone"), exist_ok=True)
    out = os.path.join(HERE, "standalone", name)
    with open(out, "w", encoding="utf-8") as f:
        f.write(s)
    print(out, round(os.path.getsize(out) / 1e6, 2), "MB")


for n in sys.argv[1:] or ["index.html"]:
    build(n)
