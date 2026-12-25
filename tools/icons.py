# Draws the app icons: the submarine from game.js on dark water. Usage: py tools/icons.py
from PIL import Image, ImageDraw
SUB = [("#c9962e",-9,-5,18,11),("#c9962e",-11,-3,22,7),("#ffd76a",-9,-5,18,3),("#ffd76a",-11,-3,22,2),("#8f6618",-9,4,18,2),("#c9962e",-3,-9,7,4),("#ffd76a",-3,-9,7,1),("#3d5a66",2,-13,1,4),("#3d5a66",2,-13,4,1),("#24404c",2,-3,7,6),("#a8ecec",3,-2,5,4),("#ffffff",4,-2,2,1),("#24404c",-6,-1,3,3),("#a8ecec",-5,0,1,1),("#6d4c10",-14,-1,3,2),("#e8f4ee",-15,-3,1,7),("#ff7a5c",-11,6,5,2),("#ff7a5c",5,6,5,2)]
def icon(size, grid, name):
    im = Image.new("RGB", (grid, grid)); d = ImageDraw.Draw(im)
    for y in range(grid):
        k = y / (grid - 1); d.line([(0, y), (grid, y)], fill=tuple(int(a + (b - a) * k) for a, b in zip((20, 110, 134), (6, 26, 46))))
    cx, cy = grid // 2 + 2, grid // 2 + 3
    for c, x, y, w, h in SUB: d.rectangle([cx + x, cy + y, cx + x + w - 1, cy + y + h - 1], fill=c)
    im.resize((size, size), Image.NEAREST).save(name, optimize=True)
for s in (192, 512):
    icon(s, 36, f"icon-{s}.png"); icon(s, 48, f"icon-maskable-{s}.png")
