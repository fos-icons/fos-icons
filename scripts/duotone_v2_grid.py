import sys, json, skia
sys.path.insert(0, sys.argv[1]); from duotone_v2 import parse_d
data = json.load(open(sys.argv[2])); size = int(sys.argv[3]); prefix = sys.argv[4]
names = list(data); COLS, ROWS, CELL = 25, 30, 48
font = skia.Font(None, 7)
for page in range(0, len(names), COLS * ROWS):
    chunk = names[page:page + COLS * ROWS]
    surf = skia.Surface(COLS * CELL, ((len(chunk) + COLS - 1) // COLS) * CELL); c = surf.getCanvas(); c.clear(skia.ColorWHITE)
    for i, n in enumerate(chunk):
        v = data[n]; x, y = (i % COLS) * CELL, (i // COLS) * CELL
        c.save(); c.translate(x + 6, y + 2); c.scale(36 / size, 36 / size)
        for d, r, a in ((v['b'], v['br'], 102), (v['d'], v['dr'], 255)):
            if d:
                p = parse_d(d); p.setFillType(skia.PathFillType.kEvenOdd if r == 'EVENODD' else skia.PathFillType.kWinding)
                c.drawPath(p, skia.Paint(Color=skia.Color(36, 91, 158, a), AntiAlias=True))
        c.restore()
        c.drawString(str(page + i), x + 2, y + 46, font, skia.Paint(Color=skia.ColorGRAY))
    surf.makeImageSnapshot().save(f'{prefix}-{page // (COLS * ROWS)}.png')
json.dump(names, open(prefix + '-names.json', 'w'))
