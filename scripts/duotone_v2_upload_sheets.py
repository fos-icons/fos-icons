"""Pack duotone-v2 results into upload sheets: sheets.py data.json size outdir chunk [names...]"""
import sys, json
from pathlib import Path
data = json.load(open(sys.argv[1])); size = int(sys.argv[2]); out = Path(sys.argv[3]); chunk = int(sys.argv[4])
names = sys.argv[5:] or list(data)
out.mkdir(parents=True, exist_ok=True)
COLS = 20; pitch = size + 8
for f in range(0, len(names), chunk):
    part = names[f:f + chunk]; rows = (len(part) + COLS - 1) // COLS
    els = []
    for i, n in enumerate(part):
        v = data[n]; cx, cy = (i % COLS) * pitch, (i // COLS) * pitch
        kids = []
        for nm, d, r in (('Body', v['b'], v['br']), ('Details', v['d'], v['dr'])):
            if d:
                fr = ' fill-rule="evenodd"' if r == 'EVENODD' else ''
                kids.append(f'<path id="{nm}" fill="#000"{fr} transform="translate({cx} {cy})" d="{d}"/>')
        els.append(f'<g id="dv2|{n}|{size}|{cx}|{cy}">' + ''.join(kids) + '</g>')
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{COLS * pitch}" height="{rows * pitch}" '
           f'viewBox="0 0 {COLS * pitch} {rows * pitch}" fill="none">' + ''.join(els) + '</svg>')
    p = out / f'dv2-{size}-{f // chunk:02d}.svg'; p.write_text(svg); print(p, len(svg))
