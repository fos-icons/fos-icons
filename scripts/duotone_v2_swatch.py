import sys, math, skia, json
sys.path.insert(0, '.')
from duotone_v2 import op, figma_d, union_all, dilate
SW = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}
# 24px design
PIV = (7.6, 17.2); W, H, R = 5.6, 15.4, 1.9
ANG = [0, 28, 56]
def card(angle, k):
    p = skia.Path(); rr = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH((PIV[0] - W / 2) * k, (PIV[1] - H + 2.6) * k, W * k, H * k), R * k, R * k); p.addRRect(rr)
    m = skia.Matrix(); m.setRotate(angle, PIV[0] * k, PIV[1] * k); p.transform(m); return p
def stroke(p, w, cap=skia.Paint.kRound_Cap):
    o = skia.Path(); skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeJoin=skia.Paint.kRound_Join, StrokeCap=cap).getFillPath(p, o); return o
def line(a, b, k):
    p = skia.Path(); p.moveTo(a[0] * k, a[1] * k); p.lineTo(b[0] * k, b[1] * k); return p
def geo(z):
    k = z / 24; sw = SW[z]
    cards = [card(a, k) for a in ANG]
    top = PIV[1] - H + 2.6
    divs = [line((PIV[0] - W / 2, y), (PIV[0] + W / 2, y), k) for y in (top + 4.6, top + 8.6)]
    piv = skia.Path(); piv.addCircle(PIV[0] * k, PIV[1] * k, 0.85 * k)
    return k, sw, cards, divs, piv
def outer(p, sw): return op(p, stroke(p, sw), skia.PathOp.kUnion_PathOp)
def regular(z):
    k, sw, cards, divs, piv = geo(z)
    # back-to-front: each card's outline clipped by the cards in front (+ clearance)
    out = []
    for i in range(3):
        o = stroke(cards[i], sw)
        front = union_all([outer(c, sw) for c in cards[:i]]) if i else skia.Path()
        if i: o = op(o, dilate(front, 0.9 * k), skia.PathOp.kDifference_PathOp)
        out.append(o)
    det = union_all([stroke(d, sw) for d in divs] + [stroke(piv, sw)])
    return out, det
def filled(z):
    k, sw, cards, divs, piv = geo(z)
    pieces = []
    for i in range(3):
        o = outer(cards[i], sw)
        if i:
            front = union_all([outer(c, sw) for c in cards[:i]])
            o = op(o, dilate(front, 0.9 * k), skia.PathOp.kDifference_PathOp)
        pieces.append(o)
    cut = union_all([stroke(d, sw * 1.13, skia.Paint.kButt_Cap) for d in [line((PIV[0] - W / 2 - 1.5, y / k), (PIV[0] + W / 2 + 1.5, y / k), k) for y in [d.getPoint(0).y() for d in divs]]])
    front = op(op(pieces[0], cut, skia.PathOp.kDifference_PathOp), outer(piv, 0), skia.PathOp.kDifference_PathOp)
    hole = skia.Path(); hole.addCircle(PIV[0] * k, PIV[1] * k, 1.1 * k)
    front = op(pieces[0], union_all([cut, hole]), skia.PathOp.kDifference_PathOp)
    return [front, pieces[1], pieces[2]]
if __name__ == '__main__':
    C = 130; surf = skia.Surface(C * 3, C * 2); c = surf.getCanvas(); c.clear(skia.ColorWHITE)
    for i, z in enumerate((24, 16, 64)):
        out, det = regular(z)
        c.save(); c.translate(i * C + 5, 5); c.scale(120 / z, 120 / z)
        for p in out + [det]: c.drawPath(p, skia.Paint(Color=skia.Color(30, 30, 30), AntiAlias=True))
        c.restore()
        c.save(); c.translate(i * C + 5, C + 5); c.scale(120 / z, 120 / z)
        for p in filled(z): c.drawPath(p, skia.Paint(Color=skia.Color(30, 30, 30), AntiAlias=True))
        c.restore()
    surf.makeImageSnapshot().save('swatch.png')
    k = 1
    b = union_all(filled(24)).computeTightBounds(); print('bounds24', b)

# ---- full style set ----
REPO = '/Users/joelm4/Sandbox/fos-icons/icons'
def visible_segments(path, keep_out):
    """Open sub-paths of `path`'s centre line lying outside `keep_out` (exact curve pieces)."""
    out = skia.Path(); cm = skia.PathMeasure(path, False)
    while True:
        L = cm.getLength(); n = 1600; step = L / n
        def inside(d):
            p = cm.getPosTan(d)[0]; return keep_out.contains(p.x(), p.y())
        runs = []; start = None
        for i in range(n + 1):
            d = min(i * step, L)
            if not inside(d):
                if start is None: start = d
            elif start is not None:
                runs.append([start, d - step]); start = None
        if start is not None: runs.append([start, L])
        if len(runs) > 1 and runs[0][0] == 0 and runs[-1][1] == L:  # join across the contour start
            first = runs.pop(0); last = runs.pop()
            seg = skia.Path(); cm.getSegment(last[0], L, seg, True); cm.getSegment(0, first[1], seg, False); out.addPath(seg)
        for s0, e in runs:
            if e - s0 > 0.05: seg = skia.Path(); cm.getSegment(s0, e, seg, True); out.addPath(seg)
        if not cm.nextContour(): break
    return out
def strokes(z):
    """(front card, back cards, dividers, pivot) as centre-line paths."""
    k, sw, cards, divs, piv = geo(z)
    backs = skia.Path()
    for i in (1, 2):
        front = union_all([outer(c, sw) for c in cards[:i]])
        backs.addPath(visible_segments(cards[i], dilate(front, 0.9 * k + sw / 2)))
    d = skia.Path(); [d.addPath(x) for x in divs]
    return cards[0], backs, d, piv
def duotone_parts(z):
    k, sw, cards, divs, piv = geo(z)
    pcs = filled(z)
    F = union_all(pcs)
    front_o = outer(cards[0], sw)
    hole = skia.Path(); hole.addCircle(PIV[0] * k, PIV[1] * k, 1.1 * k)
    D = union_all([pcs[1], pcs[2], op(op(front_o, dilate(pcs[0], 0.02 * k), skia.PathOp.kDifference_PathOp), hole, skia.PathOp.kDifference_PathOp)])
    return F, D
def duo(z): return duotone_parts(z)
def write():
    A = 'stroke-linecap="round" stroke-linejoin="round"'
    for z in (16, 24, 32, 48, 64):
        sw = SW[z]; fr, bk, dv, pv = strokes(z)
        sp = lambda p, col: f'<path stroke="{col}" {A} stroke-width="{sw:g}" d="{figma_d(p)}"/>'
        head = f'<svg xmlns="http://www.w3.org/2000/svg" width="{z}" height="{z}" fill="none" viewBox="0 0 {z} {z}">'
        reg = head + ''.join(sp(p, 'currentColor') for p in (bk, fr, dv, pv)) + '</svg>\n'
        dc = head.replace('fill="none"', 'fill="none" color="var(--fos-primary, #245B9E)"') + sp(bk, 'var(--fos-secondary, #5B87B7)') + sp(fr, 'currentColor') + sp(dv, 'var(--fos-secondary, #5B87B7)') + sp(pv, 'currentColor') + '</svg>\n'
        fl = head + f'<path fill="currentColor" fill-rule="evenodd" d="{figma_d(union_all(filled(z)))}"/></svg>\n'
        for st, s in (('regular', reg), ('duocolor', dc), ('filled', fl)):
            open(f'{REPO}/{st}/swatchbook.svg' if z == 24 else f'{REPO}/{z}/{st}/swatchbook.svg', 'w').write(s)
if 'write' in sys.argv: write()
