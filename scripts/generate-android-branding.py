"""Generate Android and Play artwork from the existing Rylestate favicon.

Requires Pillow. Run from the repository root.
"""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
resources = root / "android/app/src/main/res"
mark = Image.open(root / "public/favicon.png").convert("RGBA")
pixels = mark.load()
for y in range(mark.height):
    for x in range(mark.width):
        r, g, b, _ = pixels[x, y]
        if min(r, g, b) > 235:
            pixels[x, y] = (r, g, b, 0)

def artwork(size, fraction=0.62, transparent=False, rounded=False):
    canvas = Image.new("RGBA", (size, size), (255, 255, 255, 0 if transparent else 255))
    width = round(size * fraction)
    icon = mark.resize((width, width), Image.Resampling.LANCZOS)
    canvas.alpha_composite(icon, ((size - width) // 2, (size - width) // 2))
    if rounded:
        mask = Image.new("L", canvas.size)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=size // 5, fill=255)
        canvas.putalpha(mask)
    return canvas

artwork(512, 0.76).convert("RGB").save(root / "mobile-web/play-icon-512.png")
artwork(512, 0.76).convert("RGB").save(root / "mobile-web/icon.png")
for folder in resources.glob("mipmap-*dpi"):
    for name in ("ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"):
        path = folder / name
        if not path.exists():
            continue
        size = Image.open(path).width
        foreground = name == "ic_launcher_foreground.png"
        artwork(size, 0.58 if foreground else 0.76, foreground, not foreground).save(path)

for path in resources.glob("drawable*/splash.png"):
    width, height = Image.open(path).size
    canvas = Image.new("RGB", (width, height), "white")
    size = round(min(width, height) * 0.30)
    icon = artwork(size, 0.9, True)
    canvas.paste(icon, ((width - size) // 2, (height - size) // 2), icon)
    canvas.save(path)
