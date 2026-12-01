import re, sys, skia
sys.path.insert(0, '.')
from duotone_v2 import op, figma_d, parse_d, dilate, SZ
R = '/Users/joelm4/Sandbox/fos-icons/icons'
SW = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}
S = float(sys.argv[1]) if len(sys.argv) > 1 else 0.9
WRITE = 'write' in sys.argv
def fp(st, z): return f'{R}/{st}/printer.svg' if z == 24 else f'{R}/{z}/{st}/printer.svg'
y0, y1, xa, xb = 13.99, 20.38, 7.214, 16.786
xl = xa - S * (17.18 - y0) / (y1 - y0); xr = xb + S * (17.18 - y0) / (y1 - y0)
BODY = (f'M{xl} 17.18H7.214C5.893 17.18 4.821 16.11 4.821 14.79V11.6C4.821 10.28 5.893 9.21 7.214 9.21H16.786'
        f'C18.107 9.21 19.178 10.28 19.178 11.6V14.79C19.178 16.11 18.107 17.18 16.786 17.18H{xr}')
TOP = 'M7.214 9.21V3.9C7.214 3.75 7.339 3.62 7.494 3.62H16.507C16.661 3.62 16.786 3.75 16.786 3.9V9.21'
LED = 'M15.988 11.6H16.786'
def paper():
    V = [(xa, y0), (xb, y0), (xb + S, y1), (xa - S, y1)]
    p = skia.Path(); p.moveTo((V[3][0] + V[0][0]) / 2, (V[3][1] + V[0][1]) / 2)
    for i in range(4): p.arcTo(V[i][0], V[i][1], V[(i + 1) % 4][0], V[(i + 1) % 4][1], 0.3)
    p.close(); return p
def sc(p, k): q = skia.Path(p); q.transform(skia.Matrix.Scale(k, k)); return q
prev = {}
for z in (16, 24, 32, 48, 64):
    k = z / 24; SZ[0] = z
    body, top, led, pap = sc(parse_d(BODY), k), sc(parse_d(TOP), k), sc(parse_d(LED), k), sc(paper(), k)
    combo = skia.Path(top); combo.addPath(led); combo.addPath(pap)
    st_ = skia.Path(); skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=SW[z], StrokeJoin=skia.Paint.kRound_Join).getFillPath(pap, st_)
    pout = op(pap, st_, skia.PathOp.kUnion_PathOp)
    f = open(fp('filled', z)).read(); Fo = parse_d(re.search(r' d="([^"]+)"', f).group(1)); Fo.setFillType(skia.PathFillType.kEvenOdd)
    vis = op(pout, skia.Path.Rect(skia.Rect.MakeLTRB(0, 15.2 * k, z, z)), skia.PathOp.kIntersect_PathOp)
    NF = op(op(Fo, dilate(vis, 0.9 * k), skia.PathOp.kDifference_PathOp), vis, skia.PathOp.kUnion_PathOp)
    prev[z] = (body, combo, NF)
    if WRITE:
        r = open(fp('regular', z)).read(); ds = re.findall(r' d="([^"]+)"', r)
        r = r.replace(ds[0], figma_d(body)).replace(ds[1], figma_d(combo)); open(fp('regular', z), 'w').write(r)
        d = open(fp('duocolor', z)).read(); ds = re.findall(r' d="([^"]+)"', d)
        d = d.replace(ds[0], figma_d(body)).replace(ds[3], figma_d(pap)); open(fp('duocolor', z), 'w').write(d)
        f = re.sub(r' d="[^"]+"', f' d="{figma_d(NF)}"', f, count=1); open(fp('filled', z), 'w').write(f)
C = 110; surf = skia.Surface(C * 5, C * 2); c = surf.getCanvas(); c.clear(skia.ColorWHITE)
for i, z in enumerate((24, 16, 32, 48, 64)):
    body, combo, NF = prev[z]
    pt = skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=SW[z], StrokeJoin=skia.Paint.kRound_Join, StrokeCap=skia.Paint.kRound_Cap, Color=skia.Color(30, 30, 30), AntiAlias=True)
    c.save(); c.translate(i * C + 5, 5); c.scale(100 / z, 100 / z); c.drawPath(body, pt); c.drawPath(combo, pt); c.restore()
    c.save(); c.translate(i * C + 5, C + 5); c.scale(100 / z, 100 / z); c.drawPath(NF, skia.Paint(Color=skia.Color(30, 30, 30), AntiAlias=True)); c.restore()
surf.makeImageSnapshot().save('printer.png')
