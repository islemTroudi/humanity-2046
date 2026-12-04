#!/usr/bin/env python3
"""Génère les illustrations WebP du musée (800x450, < 80 Ko).

Oeuvre originale produite par le projet : aucune licence tierce requise.
Relancer : python scripts/generate-images.py
"""
import json
import math
import os
import random
import textwrap

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "src", "data", "achievements.json")
OUT = os.path.join(ROOT, "public", "images")

W, H = 800, 450

PALETTES = {
    "sciences-technologies": ((26, 27, 61), (88, 60, 160), (168, 85, 247)),
    "medecine-sante": ((8, 47, 55), (13, 116, 110), (45, 212, 191)),
    "environnement": ((6, 44, 24), (21, 87, 42), (74, 222, 128)),
    "exploration-spatiale": ((5, 10, 30), (30, 41, 82), (129, 140, 248)),
    "societe-culture-education": ((51, 24, 12), (154, 52, 18), (251, 191, 36)),
}

LABELS = {
    "sciences-technologies": "Sciences & technologies",
    "medecine-sante": "Médecine & santé",
    "environnement": "Environnement",
    "exploration-spatiale": "Exploration spatiale",
    "societe-culture-education": "Société, culture & éducation",
}

FONT_DIR = r"C:\Windows\Fonts"
F_TITLE = os.path.join(FONT_DIR, "arialbd.ttf")
F_LABEL = os.path.join(FONT_DIR, "arialbd.ttf")
F_YEAR = os.path.join(FONT_DIR, "arialbd.ttf")


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient(size, top, bottom):
    img = Image.new("RGB", size)
    px = img.load()
    for y in range(size[1]):
        t = y / max(size[1] - 1, 1)
        c = lerp(top, bottom, t)
        for x in range(size[0]):
            px[x, y] = c
    return img


def draw_motif(draw, category, accent, cx, cy, scale=1.0):
    """Motif géométrique simple et abstrait par catégorie."""
    if category == "sciences-technologies":
        # atome stylisé
        for angle in (0, 60, 120):
            rx, ry = 150 * scale, 55 * scale
            a = math.radians(angle)
            pts = [
                (cx + rx * math.cos(t) * math.cos(a) - ry * math.sin(t) * math.sin(a),
                 cy + rx * math.cos(t) * math.sin(a) + ry * math.sin(t) * math.cos(a))
                for t in [i * 0.1 for i in range(63)]
            ]
            draw.line(pts, fill=accent, width=4)
        draw.ellipse([cx - 14 * scale, cy - 14 * scale, cx + 14 * scale, cy + 14 * scale],
                     fill=accent)
    elif category == "medecine-sante":
        # croix médicale stylisée dans un cercle
        r = 90 * scale
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=accent, width=6)
        w = 26 * scale
        l = 52 * scale
        draw.rectangle([cx - w / 2, cy - l, cx + w / 2, cy + l], fill=accent)
        draw.rectangle([cx - l, cy - w / 2, cx + l, cy + w / 2], fill=accent)
    elif category == "environnement":
        # feuilles / ondulation
        for i in range(3):
            r = (55 + i * 30) * scale
            draw.arc([cx - r, cy - r * 0.7, cx + r, cy + r * 0.7],
                     start=200, end=340, fill=accent, width=5)
        draw.ellipse([cx - 10 * scale, cy - 10 * scale, cx + 10 * scale, cy + 10 * scale],
                     fill=accent)
    elif category == "exploration-spatiale":
        # planète + anneau + étoiles
        r = 70 * scale
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=accent)
        inner = Image.new("RGBA", (int(r * 2 + 40), int(r * 2 + 40)), (0, 0, 0, 0))
        # anneau
        draw.ellipse([cx - r * 1.5, cy - r * 0.45, cx + r * 1.5, cy + r * 0.45],
                     outline=accent, width=4)
        for dx, dy in [(-180, -60), (200, 40), (-140, 90), (160, -100), (90, -140)]:
            draw.ellipse([cx + dx * scale - 4, cy + dy * scale - 4,
                          cx + dx * scale + 4, cy + dy * scale + 4], fill=accent)
    else:
        # livre ouvert stylisé
        w = 110 * scale
        h = 75 * scale
        draw.polygon([(cx - w, cy - h), (cx, cy - h * 0.7), (cx, cy + h * 0.7), (cx - w, cy + h)],
                     outline=accent, width=5)
        draw.polygon([(cx + w, cy - h), (cx, cy - h * 0.7), (cx, cy + h * 0.7), (cx + w, cy + h)],
                     outline=accent, width=5)
        draw.line([cx, cy - h * 0.7, cx, cy + h * 0.7], fill=accent, width=4)


def wrap_title(draw, title, font, max_w):
    words = title.split()
    lines, cur = [], ""
    for word in words:
        test = (cur + " " + word).strip()
        if draw.textlength(test, font=font) <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def render(entry):
    cat = entry["category"]
    top, mid, accent = PALETTES[cat]
    rng = random.Random(entry["id"])

    img = gradient((W, H), top, mid).convert("RGBA")
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)

    # halos décoratifs
    for _ in range(7):
        x, y = rng.randint(-60, W + 60), rng.randint(-60, H + 60)
        r = rng.randint(60, 200)
        shade = lerp(mid, (255, 255, 255), 0.06)
        od.ellipse([x - r, y - r, x + r, y + r], fill=shade + (28,))
    img = Image.alpha_composite(img, overlay)

    draw = ImageDraw.Draw(img)

    # badge catégorie
    label = LABELS[cat]
    font_label = ImageFont.truetype(F_LABEL, 22)
    pad = 14
    lw = draw.textlength(label, font=font_label)
    draw.rounded_rectangle([48, 42, 48 + lw + pad * 2, 42 + 44],
                           radius=22, fill=accent + (220,), outline=(255, 255, 255, 90), width=2)
    draw.text((48 + pad, 52), label, font=font_label, fill=(15, 15, 30, 235))

    # badge type
    type_label = "PROJECTION" if entry["type"] == "projection" else "RÉALISATION"
    font_type = ImageFont.truetype(F_LABEL, 18)
    tw = draw.textlength(type_label, font=font_type)
    tx = W - 48 - tw - pad * 2
    tcol = (251, 191, 36, 230) if entry["type"] == "projection" else (255, 255, 255, 160)
    draw.rounded_rectangle([tx, 46, tx + tw + pad * 2, 88], radius=21,
                           outline=tcol, width=2)
    draw.text((tx + pad, 55), type_label, font=font_type, fill=tcol)

    # motif décoratif (dessiné avant le texte : il reste en arrière-plan)
    draw_motif(draw, cat, (255, 255, 255, 190), W - 170, 245, 0.62)

    # titre
    font_title = ImageFont.truetype(F_TITLE, 38)
    max_w = W - 160
    lines = wrap_title(draw, entry["title"], font_title, max_w)
    while len(lines) > 2 and font_title.size > 26:
        font_title = ImageFont.truetype(F_TITLE, font_title.size - 2)
        lines = wrap_title(draw, entry["title"], font_title, max_w)
    y = 120
    for ln in lines[:2]:
        draw.text((70, y), ln, font=font_title, fill=(255, 255, 255, 245))
        y += font_title.size + 8

    # séparateur
    draw.line([70, y + 14, 300, y + 14], fill=accent + (255,), width=4)

    # année
    font_year = ImageFont.truetype(F_YEAR, 96)
    draw.text((W - 210, H - 150), str(entry["year"]), font=font_year, fill=accent + (235,))

    # sous-titre "HUMANITY 2046"
    font_sub = ImageFont.truetype(F_LABEL, 20)
    draw.text((70, H - 70), "HUMANITY 2046 — Le Musée du Futur", font=font_sub,
              fill=(255, 255, 255, 140))

    path = os.path.join(OUT, entry["id"] + ".webp")
    img.convert("RGB").save(path, "WEBP", quality=72, method=6)
    return path


def main():
    os.makedirs(OUT, exist_ok=True)
    with open(DATA, encoding="utf-8") as f:
        entries = json.load(f)
    for e in entries:
        p = render(e)
        print(f"{e['id']}: {os.path.getsize(p) // 1024} Ko")


if __name__ == "__main__":
    main()
