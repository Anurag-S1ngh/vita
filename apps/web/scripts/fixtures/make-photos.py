"""Make phone-photo-like versions of the sample sheets: paper on a desk, tilt,
perspective, uneven light, shadow, blur, noise, JPEG. Usage: degrade.py SRC_DIR OUT_DIR"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)

LEVELS = {
    # name: (rotate deg, perspective skew, blur radius, noise sigma, light falloff, jpeg quality, shadow)
    "mild": (2.5, 0.03, 0.8, 6, 0.25, 70, False),
    "hard": (-6, 0.08, 1.6, 12, 0.45, 45, True),
}


def find_coeffs(src, dst):
    a = []
    for (x, y), (u, v) in zip(dst, src):
        a.append([x, y, 1, 0, 0, 0, -u * x, -u * y])
        a.append([0, 0, 0, x, y, 1, -v * x, -v * y])
    return np.linalg.solve(np.array(a, float), np.array(src, float).reshape(8)).tolist()


for png in sorted(SRC.glob("*.png")):
    page = Image.open(png).convert("RGB")
    # crop blank bottom so the sheet fills the frame like a real photo
    arr = np.asarray(page.convert("L"))
    rows = np.where(arr.min(axis=1) < 200)[0]
    page = page.crop((0, 0, page.width, min(page.height, rows.max() + 60)))
    for name, (rot, skew, blur, noise, falloff, quality, shadow) in LEVELS.items():
        w, h = page.size
        desk = Image.new("RGB", (int(w * 1.25), int(h * 1.25)), (92, 74, 58))
        desk.paste(page, ((desk.width - w) // 2, (desk.height - h) // 2))
        img = desk.rotate(rot, resample=Image.BICUBIC, fillcolor=(92, 74, 58))
        W, H = img.size
        d = skew * W
        coeffs = find_coeffs(
            [(0, 0), (W, 0), (W, H), (0, H)],
            [(d, 0), (W - d * 0.4, d * 0.6), (W, H), (0, H - d * 0.5)],
        )
        img = img.transform((W, H), Image.PERSPECTIVE, coeffs, Image.BICUBIC)
        a = np.asarray(img).astype(float)
        yy, xx = np.mgrid[0:H, 0:W]
        light = 1 - falloff * (((xx - W * 0.3) / W) ** 2 + ((yy - H * 0.2) / H) ** 2)
        a *= light[..., None]
        a *= np.array([1.0, 0.97, 0.9])  # warm indoor light
        if shadow:
            m = Image.new("L", (W, H), 0)
            ImageDraw.Draw(m).ellipse((W * 0.55, H * 0.55, W * 1.3, H * 1.4), fill=110)
            a *= 1 - np.asarray(m.filter(ImageFilter.GaussianBlur(80)))[..., None] / 255
        a += rng.normal(0, noise, a.shape)
        img = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(blur))
        img.thumbnail((1600, 1600))
        img.save(OUT / f"{png.stem}-{name}.jpg", quality=quality)
        print(OUT / f"{png.stem}-{name}.jpg")
