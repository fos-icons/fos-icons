import sys, skia
sys.path.insert(0, sys.argv[1])
from duotone_v2 import *
names = sys.argv[3:]; size = 24; Z = 6
W = 4 * (size + 4) * Z; H = len(names) * (size + 4) * Z
surf = skia.Surface(W, H); c = surf.getCanvas(); c.clear(skia.ColorWHITE)
def draw(p, col, ox, oy, a=255):
    c.save(); c.translate(ox, oy); c.scale(Z, Z)
    c.drawPath(p, skia.Paint(Color=skia.Color(*col, a), AntiAlias=True)); c.restore()
for r, n in enumerate(names):
    fs = files(n, size)
    F = union_all([p for p, paint, o in Flat(fs['filled']).shapes if o > 0])
    R = union_all([p for p, paint, o in Flat(fs['regular']).shapes if o > 0])
    T = union_all([p for p, paint, o in Flat(fs['duotone']).shapes if 0 < o < 1])
    S2 = union_all([p for p, paint, o in Flat(fs['duocolor']).shapes if 'secondary' in (paint or '')])
    B, D, log = build(n, size)
    y = r * (size + 4) * Z + 2 * Z
    x = lambda i: i * (size + 4) * Z + 2 * Z
    draw(F, (30, 30, 30), x(0), y)
    draw(T, (255, 180, 0), x(1), y, 120); draw(R, (36, 91, 158), x(1), y, 200)
    draw(S2, (220, 40, 40), x(2), y)
    draw(B, (36, 91, 158), x(3), y, 102); draw(D, (36, 91, 158), x(3), y)
surf.makeImageSnapshot().save(sys.argv[2])
