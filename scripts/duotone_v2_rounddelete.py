import re, sys, skia
sys.path.insert(0, '.')
from duotone_v2 import op, figma_d, parse_d, fill_holes, Flat, SZ
R = '/Users/joelm4/Sandbox/fos-icons/icons'
SW = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}
RADII = [float(x) for x in sys.argv[1].split(',')]  # A(top-left join), B(TR), C(BR), D(bottom-left join), P(point)
WRITE = len(sys.argv) > 2 and sys.argv[2] == 'write'
def fp(st, z): return f'{R}/{st}/delete.svg' if z == 24 else f'{R}/{z}/{st}/delete.svg'
def tr(s):
    m = re.search(r'translate\((-?[\d.]+)[ ,]?\s*(-?[\d.]+)?\)', s); return (float(m.group(1)), float(m.group(2) or 0)) if m else (0, 0)
POLY = re.compile(r' d="(M[^"]*?L[^"]*?L[^"]*?Z)"')
out = {}
for z in (16, 24, 32, 48, 64):
    k = z / 24
    s = open(fp('regular', z)).read(); t = tr(s); d = POLY.search(s).group(1)
    p = parse_d(d); V = [(pt.x() + t[0], pt.y() + t[1]) for pt in p.getPoints(p.countPoints())]
    # unique vertices in order
    U = []
    for v in V:
        if not U or abs(U[-1][0] - v[0]) + abs(U[-1][1] - v[1]) > 1e-3: U.append(v)
    if abs(U[0][0] - U[-1][0]) + abs(U[0][1] - U[-1][1]) < 1e-3: U.pop()
    assert len(U) == 5, U
    rp = skia.Path(); m0 = ((U[-1][0] + U[0][0]) / 2, (U[-1][1] + U[0][1]) / 2); rp.moveTo(*m0)
    for i in range(5):
        rp.arcTo(U[i][0], U[i][1], U[(i + 1) % 5][0], U[(i + 1) % 5][1], RADII[i] * k)
    rp.close()
    stroke = skia.Path(); skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=SW[z], StrokeJoin=skia.Paint.kRound_Join).getFillPath(rp, stroke)
    outer = op(rp, stroke, skia.PathOp.kUnion_PathOp)
    f = open(fp('filled', z)).read(); tf = tr(f); fd = re.search(r' d="([^"]+)"', f).group(1)
    Fo = parse_d(fd); Fo.setFillType(skia.PathFillType.kEvenOdd); Fo.transform(skia.Matrix.Translate(*tf))
    holes = op(fill_holes(Fo), Fo, skia.PathOp.kDifference_PathOp)
    NF = op(outer, holes, skia.PathOp.kDifference_PathOp)
    out[z] = (rp, NF)
    if WRITE:
        for st in ('regular', 'duocolor'):
            g = open(fp(st, z)).read(); t2 = tr(g); m = POLY.search(g)
            q = skia.Path(rp); q.transform(skia.Matrix.Translate(-t2[0], -t2[1]))
            open(fp(st, z), 'w').write(g.replace(m.group(0), f' d="{figma_d(q)}"'))
        q = skia.Path(NF); q.transform(skia.Matrix.Translate(-tf[0], -tf[1]))
        f2 = re.sub(r' d="[^"]+"', f' d="{figma_d(q)}"', f, count=1)
        f2 = f2.replace(' fill-rule="evenodd"', '').replace(' clip-rule="evenodd"', '')
        open(fp('filled', z), 'w').write(f2)
# preview
C = 110; surf = skia.Surface(C * 5, C * 2); c = surf.getCanvas(); c.clear(skia.ColorWHITE)
for i, z in enumerate((24, 16, 32, 48, 64)):
    rp, NF = out[z]
    c.save(); c.translate(i * C + 5, 5); c.scale(100 / z, 100 / z)
    c.drawPath(rp, skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=SW[z], StrokeJoin=skia.Paint.kRound_Join, Color=skia.Color(30, 30, 30), AntiAlias=True)); c.restore()
    c.save(); c.translate(i * C + 5, C + 5); c.scale(100 / z, 100 / z); c.drawPath(NF, skia.Paint(Color=skia.Color(30, 30, 30), AntiAlias=True)); c.restore()
surf.makeImageSnapshot().save('delete.png')
