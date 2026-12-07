# -*- coding: utf-8 -*-
"""make_icon.py -- dessine l'icône de l'app (style du site : contours noirs épais, ombre dure, mur orange) et
fabrique AppIcon.icns.   Usage : python3 make_icon.py <dossier de sortie>"""
import math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

S = 1024
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
FONT = "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf"
ORANGE, VIOLET, BLEU, VERT, PAPIER, ENCRE, JAUNE = "#f3670e", "#8b3fd9", "#1f78d1", "#0f9e6b", "#eeede6", "#121212", "#f6c026"


def rrect(d, box, r, fill, outline=None, width=0):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
m, R = 64, 210                                   # marge (gabarit macOS) et rayon des coins
box = (m, m, S - m, S - m)
rrect(d, (m + 16, m + 22, S - m + 16, S - m + 22), R, ENCRE)          # ombre dure
rrect(d, box, R, ORANGE)

# mur ondulé : bandes d'ondes plus sombres, découpées dans le carré
mask = Image.new("L", (S, S), 0)
ImageDraw.Draw(mask).rounded_rectangle(box, radius=R, fill=255)
vagues = Image.new("RGBA", (S, S), (0, 0, 0, 0))
dv = ImageDraw.Draw(vagues)
for k in range(-2, 14):
    y0 = m + k * 92
    pts = [(x, y0 + 28 * math.sin((x / 130.0) + k * 0.7)) for x in range(0, S + 12, 12)]
    dv.line(pts, fill=(120, 40, 0, 70), width=26)
img.paste(vagues, (0, 0), Image.composite(vagues.split()[3], Image.new("L", (S, S), 0), mask))
rrect(d, box, R, None, ENCRE, 22)                                     # contour épais

# la « feuille » de cours au centre
fx0, fy0, fx1, fy1 = 214, 196, 810, 828
rrect(d, (fx0 + 14, fy0 + 18, fx1 + 14, fy1 + 18), 54, ENCRE)
rrect(d, (fx0, fy0, fx1, fy1), 54, PAPIER, ENCRE, 16)
f_big, f_mid, f_small = (ImageFont.truetype(FONT, s) for s in (270, 128, 64))
d.text(((fx0 + fx1) / 2, 330), "M1", font=f_big, fill=ENCRE, anchor="mm")
# pastilles des 4 cours
cols = [ORANGE, VIOLET, BLEU, VERT]
for i, c in enumerate(cols):
    cx = fx0 + 92 + i * 140
    d.ellipse((cx - 44, 510, cx + 44, 598), fill=c, outline=ENCRE, width=12)
d.text(((fx0 + fx1) / 2, 710), "CHPS", font=f_mid, fill=ENCRE, anchor="mm")
# formule en filigrane : « ∇u »
rrect(d, (fx0 + 120, 770, fx1 - 120, 790), 10, JAUNE, ENCRE, 6)

img.save(os.path.join(out, "icone_1024.png"))

iconset = os.path.join(out, "AppIcon.iconset")
os.makedirs(iconset, exist_ok=True)
for base in (16, 32, 128, 256, 512):
    for fac in (1, 2):
        px = base * fac
        img.resize((px, px), Image.LANCZOS).save(os.path.join(iconset, "icon_%dx%d%s.png" % (base, base, "@2x" if fac == 2 else "")))
subprocess.run(["iconutil", "-c", "icns", iconset, "-o", os.path.join(out, "AppIcon.icns")], check=True)
print("icône :", os.path.join(out, "AppIcon.icns"))
