import sys, skia
sys.path.insert(0, '.')
from duotone_v2 import figma_d, op, union_all, dilate
REPO = '/Users/joelm4/Sandbox/fos-icons/icons'
SW = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}
C = [(9.2, 9.583), (14.8, 9.583), (12, 14.433)]; R = 5.2
def circ(c, k): p = skia.Path(); p.addCircle(c[0] * k, c[1] * k, R * k); return p
def st(p, w): o = skia.Path(); skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=w).getFillPath(p, o); return o
def ring(c, k, w):
    a = skia.Path(); a.addCircle(c[0] * k, c[1] * k, R * k + w / 2)
    b = skia.Path(); b.addCircle(c[0] * k, c[1] * k, R * k - w / 2)
    return op(a, b, skia.PathOp.kDifference_PathOp)
def parts(z):
    k = z / 24; sw = SW[z]
    cs = [circ(c, k) for c in C]
    discs = [op(c, ring(cc, k, sw), skia.PathOp.kUnion_PathOp) for c, cc in zip(cs, C)]
    body = union_all(discs)
    cut = skia.Path()
    for i, c in enumerate(cs):
        others = union_all([cs[j] for j in range(3) if j != i])
        cut = op(cut, op(ring(C[i], k, sw * 1.13), dilate(others, sw * 0.5), skia.PathOp.kIntersect_PathOp), skia.PathOp.kUnion_PathOp)
    F = op(body, cut, skia.PathOp.kDifference_PathOp)
    F.setFillType(skia.PathFillType.kWinding)
    F = skia.Simplify(F)
    lens = union_all([op(cs[i], cs[j], skia.PathOp.kIntersect_PathOp) for i, j in ((0, 1), (1, 2), (0, 2))])
    D = op(F, lens, skia.PathOp.kIntersect_PathOp)
    return F, D
def duo(z): return parts(z)
if __name__ == '__main__':
    A = 'stroke-linecap="round" stroke-linejoin="round"'
    for z in (16, 24, 32, 48, 64):
        k = z / 24; sw = SW[z]
        sp = lambda c, col: f'<path stroke="{col}" {A} stroke-width="{sw:g}" d="{figma_d(circ(c, k))}"/>'
        head = f'<svg xmlns="http://www.w3.org/2000/svg" width="{z}" height="{z}" fill="none" viewBox="0 0 {z} {z}">'
        reg = head + ''.join(sp(c, 'currentColor') for c in C) + '</svg>\n'
        cols = ['currentColor', 'var(--fos-secondary, #5B87B7)', 'currentColor']
        dc = head.replace('fill="none"', 'fill="none" color="var(--fos-primary, #245B9E)"') + ''.join(sp(c, col) for c, col in zip(C, cols)) + '</svg>\n'
        F = parts(z)[0]; fr = ' fill-rule="evenodd"' if F.getFillType() == skia.PathFillType.kEvenOdd else ''
        fl = head + f'<path fill="currentColor"{fr} d="{figma_d(F)}"/></svg>\n'
        for s_, s in (('regular', reg), ('duocolor', dc), ('filled', fl)):
            open(f'{REPO}/{s_}/colors.svg' if z == 24 else f'{REPO}/{z}/{s_}/colors.svg', 'w').write(s)
