#!/usr/bin/env python3
"""Combine all rendered preview stills in a directory into a labeled contact sheet PNG."""
import re
import sys
from pathlib import Path
from PIL import Image, ImageDraw

in_dir = Path(sys.argv[1] if len(sys.argv) > 1 else "out/stills")
out_file = Path(sys.argv[2] if len(sys.argv) > 2 else "out/preview_sheet.png")
files = sorted(
    [p for p in in_dir.glob("*.png")] + [p for p in in_dir.glob("*.jpg")],
    key=lambda p: [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", p.name)],
)
if not files:
    raise SystemExit(f"No stills found in {in_dir}")

tw, th = 360, 640
cols = 7
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * th), (16, 18, 28))
draw = ImageDraw.Draw(sheet)

for idx, p in enumerate(files):
    im = Image.open(p).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
    x = (idx % cols) * tw
    y = (idx // cols) * th
    sheet.paste(im, (x, y))
    label = p.stem
    draw.rectangle([x + 6, y + 6, x + 6 + len(label) * 9 + 14, y + 32], fill=(0, 0, 0))
    draw.text((x + 13, y + 12), label, fill=(255, 255, 255))

out_file.parent.mkdir(parents=True, exist_ok=True)
sheet.save(out_file)
print(f"Wrote contact sheet ({len(files)} stills, {cols}x{rows}) -> {out_file}")
