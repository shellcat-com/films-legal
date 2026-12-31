#!/usr/bin/env python3
"""Pictures of the homepage, cut from the app's own store pictures (our renders and our photos).
Usage: python3 scripts/home-art.py <folder>, with final/ and photos/ from AppStore/v5 of the app repo
and AppStore/icon/appicon-1024.png as icon.png"""
import sys
from pathlib import Path
from PIL import Image

src = Path(sys.argv[1])
root = Path(__file__).resolve().parent.parent
out = root / "assets/home"
out.mkdir(parents=True, exist_ok=True)


def save(im, name, width, q=80):
    im = im.convert("RGB")
    im.resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(out / f"{name}.webp", quality=q, method=6)


final = src / "final"
# Below the headline and its line, always the same window.
for name, file, top in (("name", "09", 640), ("guest", "02", 640), ("lens", "03", 640), ("album", "04", 640), ("looks", "08", 720)):
    im = Image.open(final / f"{file}.png")
    # The looks need the full width, or the last name loses a letter.
    box = (0, top, 1320, top + 1650) if name == "looks" else (60, top, 1260, top + 1500)
    save(im.crop(box), name, 720)
for name in ("wedding-dance", "crowd-lights", "birthday-girl", "friends-hug", "champagne", "confetti", "wedding-steps", "friends-toast"):
    im = Image.open(src / "photos" / f"{name}.png").convert("RGB")
    w, h = im.size
    cw = min(w, round(h * .8)); ch = min(h, round(cw / .8))
    x = (w - cw) // 2; y = (h - ch) // 3
    save(im.crop((x, y, x + cw, y + ch)), f"photo-{name}", 480, 76)
wide = Image.open(final / "header.png").convert("RGB")
save(wide, "header", 1920, 78)
# Link preview, 1200 x 630, 256 colours: some chat apps skip pictures over 600 KB.
h = wide.height; w = round(h * 1200 / 630); x = (wide.width - w) // 2
wide.crop((max(0, x), 0, min(wide.width, x + w), h)).resize((1200, 630), Image.LANCZOS).quantize(256, dither=Image.Dither.FLOYDSTEINBERG).save(root / "shots/filmsera-social.png", optimize=True)
Image.open(src / "icon.png").convert("RGB").resize((160, 160), Image.LANCZOS).save(out / "icon.webp", quality=88)
