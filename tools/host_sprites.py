"""Cut the host character's poses out of a character-sheet image into transparent PNGs.

    python tools/host_sprites.py path/to/character_sheet.jpg      # writes engine2d/host/*.png

The sheet must have a plain, even background (e.g. the Google Flow sheet in
assets/brand/host_sheet.jpg). Each pose is cropped from a box (in sheet pixels), the
background colour is made transparent, separate decorations (icons, labels) are dropped by
keeping only the largest connected shape, and the result is trimmed and upscaled 2x.
Edit BOXES if you use a sheet with a different layout.
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "engine2d" / "host"

# name: (left, top, right, bottom) in the 768x1376 sheet
BOXES = {
    "front": (78, 68, 430, 618),
    "threequarter": (462, 68, 712, 618),
    "explaining": (22, 680, 392, 1062),
    "demo": (405, 680, 718, 1062),
    "face_cheerful": (95, 1128, 240, 1325),
    "face_excited": (315, 1128, 460, 1325),
    "face_thoughtful": (535, 1128, 690, 1325),
}


def cut(sheet: Image.Image, box: tuple[int, int, int, int]) -> Image.Image:
    rgb = np.asarray(sheet.crop(box).convert("RGB")).astype(np.float32)
    h, w, _ = rgb.shape
    edge = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bg = np.median(edge, axis=0)
    dist = np.sqrt(((rgb - bg) ** 2).sum(-1))
    fg = dist > 26
    # floor shadow (a darker shade of the background) in the bottom part of full-body poses
    ratio = rgb / np.maximum(bg, 1)
    shade = (ratio.std(-1) < 0.035) & (ratio.mean(-1) > 0.72) & (ratio.mean(-1) < 1.0)
    shade[: int(h * 0.88)] = False
    fg &= ~shade
    # thin sheet guide lines (1-3 px) disappear with a small opening
    fg = ndimage.binary_opening(fg, structure=np.ones((5, 5)))
    # keep the largest connected shape (the character); drops floating icons and labels
    lab, n = ndimage.label(fg)
    if n == 0:
        raise SystemExit(f"nothing found in box {box}")
    sizes = ndimage.sum(fg, lab, range(1, n + 1))
    keep = lab == (int(np.argmax(sizes)) + 1)
    keep = ndimage.binary_fill_holes(keep)
    # small enclosed background pockets (between arm and body) become transparent again
    pockets, m = ndimage.label(keep & (dist <= 18))
    if m:
        psz = ndimage.sum(np.ones_like(dist), pockets, range(1, m + 1))
        for i, sz in enumerate(psz, start=1):
            if sz > 120:
                keep[pockets == i] = False
    # soft edge: alpha ramps with colour distance at the boundary
    alpha = np.where(keep, np.clip((dist - 10) / 22, 0, 1), 0)
    inner = ndimage.binary_erosion(keep, iterations=2)
    alpha[inner] = 1.0
    rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    img = Image.fromarray(rgba, "RGBA")
    img = img.crop(img.getbbox())
    img = img.resize((img.width * 2, img.height * 2), Image.LANCZOS)
    return img.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print(__doc__)
        return 2
    sheet = Image.open(argv[1])
    if sheet.size != (768, 1376):
        sheet = sheet.resize((768, 1376), Image.LANCZOS)
    OUT.mkdir(parents=True, exist_ok=True)
    for name, box in BOXES.items():
        img = cut(sheet, box)
        img.save(OUT / f"{name}.png", optimize=True)
        print(f"{name}: {img.size}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
