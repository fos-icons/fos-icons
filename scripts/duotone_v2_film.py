import sys, skia
sys.path.insert(0, '.')
from duotone_v2 import figma_d, parse_d
REPO = '/Users/joelm4/Sandbox/fos-icons/icons'
SW = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}
FRAME = 'M7.8618 3.625H16.1382C18.4782 3.625 20.375 5.5219 20.375 7.8618V16.1382C20.375 18.4782 18.4782 20.375 16.1382 20.375H7.8618C5.5219 20.375 3.625 18.4782 3.625 16.1382V7.8618C3.625 5.5219 5.5219 3.625 7.8618 3.625Z'
RAILS = 'M3.625 7.812H20.375M3.625 16.188H20.375'
TICKS = 'M7.812 3.625V7.812M12 3.625V7.812M16.188 3.625V7.812M7.812 16.188V20.375M12 16.188V20.375M16.188 16.188V20.375'
if __name__ == '__main__':
    A = 'stroke-linecap="round" stroke-linejoin="round"'
    for z in (16, 24, 32, 48, 64):
        k = z / 24; sw = SW[z]
        def sc(d):
            p = parse_d(d); p.transform(skia.Matrix.Scale(k, k)); return figma_d(p)
        sp = lambda d, col: f'<path stroke="{col}" {A} stroke-width="{sw:g}" d="{sc(d)}"/>'
        head = f'<svg xmlns="http://www.w3.org/2000/svg" width="{z}" height="{z}" fill="none" viewBox="0 0 {z} {z}">'
        reg = head + sp(FRAME, 'currentColor') + sp(RAILS + TICKS, 'currentColor') + '</svg>\n'
        dc = head.replace('fill="none"', 'fill="none" color="var(--fos-primary, #245B9E)"') + sp(FRAME, 'currentColor') + sp(RAILS + TICKS, 'var(--fos-secondary, #5B87B7)') + '</svg>\n'
        for st, s in (('regular', reg), ('duocolor', dc)):
            open(f'{REPO}/{st}/film.svg' if z == 24 else f'{REPO}/{z}/{st}/film.svg', 'w').write(s)
