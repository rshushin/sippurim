"""Lists wording on the home page and in projects/ that breaks the voice rules in CLAUDE.md:
headings of 8 words or more, sentences of 20 or more, "we", and words on the avoid list.
It only lists. The owner's own wording stands, so some lines will always show.
Run: python tools/check-copy.py"""
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AVOID = re.compile(r"transform|revolution|cutting-edge|state-of-the-art|seamless|unlock|leverage|AI-powered|end-to-end|10x|game-changing|synerg|"
                   r"best-in-class|use cases?\b|efficiency gain|empower|robust|world-class|innovative|solutions?\b|anthropic", re.I)
DRAWINGS = re.compile(r'<svg.*?</svg>|<script.*?</script>|<!--.*?-->|<div class="stack".*?<!-- /stack -->', re.S)


def plain(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def show(page, why, text):
    print(f"{page}: {why} | {text}".encode("ascii", "replace").decode())


for path in [ROOT / "index.html", *sorted((ROOT / "projects").glob("*.html"))]:
    page = path.read_text(encoding="utf-8")
    if "<main" not in page:  # a forwarding page
        continue
    name = path.relative_to(ROOT).as_posix()
    main = DRAWINGS.sub("", page[page.index("<main"):])
    for _, heading in re.findall(r"<(h[1-3])[^>]*>(.*?)</\1>", main, re.S):
        if len(plain(heading).split()) >= 8:
            show(name, f"heading of {len(plain(heading).split())} words", plain(heading))
    for block in re.findall(r"<(?:p|li|span|summary)[^>]*>(.*?)</(?:p|li|span|summary)>", main, re.S):
        for sentence in re.split(r"(?<=[.?!])\s+", plain(block)):
            if len(sentence.split()) >= 20:
                show(name, f"sentence of {len(sentence.split())} words", sentence)
            if re.search(r"\b(we|our|us)\b", sentence, re.I):
                show(name, "we", sentence)
    text = plain(main)
    for m in AVOID.finditer(text):
        show(name, "word to avoid", text[max(0, m.start() - 30):m.end() + 30])
