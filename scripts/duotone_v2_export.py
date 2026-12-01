"""Write Duotone v2 SVGs (light body + diagonal shade + dark details) from generator data.

usage: python3 scripts/duotone_v2_export.py <data-dir-pattern e.g. /tmp/out{z}/data-{z}.json> [names...]
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SIZES = (16, 24, 32, 48, 64)
BODY, SHADE = 0.35, 0.2


def rule(r):
    return 'evenodd' if r == 'EVENODD' else 'nonzero'


def svg(name, z, row):
    gid = f"fos-{name}-duotone{'' if z == 24 else f'-{z}'}-shade"
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{z}" height="{z}" fill="none" color="var(--fos-primary, #245B9E)" viewBox="0 0 {z} {z}">',
           f'<defs><linearGradient id="{gid}" x1="0" y1="0" x2="{z}" y2="{z}" gradientUnits="userSpaceOnUse">'
           f'<stop stop-color="currentColor" stop-opacity="0"/><stop offset="1" stop-color="currentColor" stop-opacity="{SHADE}"/></linearGradient></defs>']
    if row.get('b'):
        out.append(f'<path fill="currentColor" fill-rule="{rule(row["br"])}" d="{row["b"]}" opacity="{BODY}"/>')
        out.append(f'<path fill="url(#{gid})" fill-rule="{rule(row["br"])}" d="{row["b"]}"/>')
    if row.get('d'):
        out.append(f'<path fill="currentColor" fill-rule="{rule(row["dr"])}" d="{row["d"]}"/>')
    return ''.join(out) + '</svg>\n'


if __name__ == '__main__':
    pattern, names = sys.argv[1], set(sys.argv[2:])
    n = 0
    for z in SIZES:
        data = json.loads(Path(pattern.format(z=z)).read_text())
        for name, row in data.items():
            if names and name not in names:
                continue
            path = ROOT / ('icons/duotone' if z == 24 else f'icons/{z}/duotone') / f'{name}.svg'
            if not path.exists():
                raise SystemExit(f'unknown icon {name}')
            path.write_text(svg(name, z, row), encoding='utf-8'); n += 1
    print(n, 'written')
