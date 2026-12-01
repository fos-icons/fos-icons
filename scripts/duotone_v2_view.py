"""Render result columns from data-N.json files: view.py out.png cols(per row) name... --data a.json:24 b.json:16"""
import sys, json, skia
sys.path.insert(0, sys.argv[1]); from duotone_v2 import parse_d
out = sys.argv[2]; args = sys.argv[3:]
i = args.index('--data'); names = args[:i]; datas = [(json.load(open(x.split(':')[0])), int(x.split(':')[1])) for x in args[i+1:]]
CELL = 120
surf = skia.Surface(CELL * len(datas), CELL * len(names)); c = surf.getCanvas(); c.clear(skia.ColorWHITE)
def P(d, r):
    p = parse_d(d) if d else skia.Path()
    p.setFillType(skia.PathFillType.kEvenOdd if r == 'EVENODD' else skia.PathFillType.kWinding); return p
for row, n in enumerate(names):
    for col, (data, size) in enumerate(datas):
        v = data.get(n)
        if not v: continue
        c.save(); c.translate(col * CELL + 10, row * CELL + 10); c.scale(100 / size, 100 / size)
        c.drawPath(P(v['b'], v['br']), skia.Paint(Color=skia.Color(36, 91, 158, 102), AntiAlias=True))
        c.drawPath(P(v['d'], v['dr']), skia.Paint(Color=skia.Color(36, 91, 158, 255), AntiAlias=True))
        c.restore()
surf.makeImageSnapshot().save(out)
