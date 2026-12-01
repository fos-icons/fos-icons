import re, math, sys, skia
sys.path.insert(0, '.')
from duotone_v2 import op, figma_d
R = '/Users/joelm4/Sandbox/fos-icons/icons'
SW = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}
POLY = re.compile(r' d="(M\s*[-\d.]+[ ,][-\d.]+(?:\s*L\s*[-\d.]+[ ,][-\d.]+){4}\s*Z)"')
def fp(n, st, z): return f'{R}/{st}/{n}.svg' if z == 24 else f'{R}/{z}/{st}/{n}.svg'
def tr(s):
    m = re.search(r'translate\((-?[\d.]+)[ ,]?\s*(-?[\d.]+)?\)', s); return (float(m.group(1)), float(m.group(2) or 0)) if m else (0, 0)
def pts(d): return [tuple(map(float, re.split(r'[ ,]+', q.strip()))) for q in re.findall(r'[ML]\s*([-\d.]+[ ,][-\d.]+)', d)][:4]
def rounded(V, k):
    p = skia.Path(); n = len(V)
    def ang(i):
        a, b, c = V[i - 1], V[i], V[(i + 1) % n]
        u = (a[0] - b[0], a[1] - b[1]); w = (c[0] - b[0], c[1] - b[1])
        return math.degrees(math.acos((u[0] * w[0] + u[1] * w[1]) / math.hypot(*u) / math.hypot(*w)))
    m0 = ((V[-1][0] + V[0][0]) / 2, (V[-1][1] + V[0][1]) / 2); p.moveTo(*m0)
    for i in range(n):
        r = (0.5 if ang(i) > 90 else 1.1) * k
        p.arcTo(V[i][0], V[i][1], V[(i + 1) % n][0], V[(i + 1) % n][1], r)
    p.close(); return p
for name in sys.argv[1:]:
    for z in (16, 24, 32, 48, 64):
        k = z / 24
        s = open(fp(name, 'regular', z)).read(); t = tr(s)
        d = POLY.search(s).group(1); V = [(x + t[0], y + t[1]) for x, y in pts(d)]
        Rr = rounded(V, k)
        for st in ('regular', 'duocolor'):
            f = open(fp(name, st, z)).read(); t2 = tr(f); m = POLY.search(f)
            q = Rr.makeTransform(skia.Matrix.Translate(-t2[0], -t2[1])) if hasattr(Rr, 'makeTransform') else None
            q = skia.Path(Rr); q.transform(skia.Matrix.Translate(-t2[0], -t2[1]))
            open(fp(name, st, z), 'w').write(f.replace(m.group(0), f' d="{figma_d(q)}"'))
        f = open(fp(name, 'filled', z)).read(); t3 = tr(f); m = POLY.search(f)
        out = skia.Path(); skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=SW[z], StrokeJoin=skia.Paint.kRound_Join).getFillPath(Rr, out)
        F = op(Rr, out, skia.PathOp.kUnion_PathOp); F.transform(skia.Matrix.Translate(-t3[0], -t3[1]))
        open(fp(name, 'filled', z), 'w').write(f.replace(m.group(0), f' d="{figma_d(F)}"'))
        print(name, z, 'ok')
