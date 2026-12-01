"""Duotone v2 generator: solid light body (primary @40%) + solid dark details (primary).

Geometry derives from the Filled style; Regular/Duotone-tint/Duocolor guide which
regions become dark details. See duotone-v2-solid memory for the rules.
"""
import json, math, re, sys, xml.etree.ElementTree as ET
from pathlib import Path
import numpy as np
import skia

ROOT = Path('/Users/joelm4/Sandbox/fos-icons')
NS = '{http://www.w3.org/2000/svg}'
INHERIT = ('fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'fill-rule', 'stroke-miterlimit')

# ---------------------------------------------------------------- svg flatten
def parse_transform(t):
    m = skia.Matrix()
    if not t:
        return m
    for name, args in re.findall(r'(\w+)\s*\(([^)]*)\)', t):
        a = [float(x) for x in re.split(r'[\s,]+', args.strip()) if x]
        n = skia.Matrix()
        if name == 'translate':
            n.setTranslate(a[0], a[1] if len(a) > 1 else 0)
        elif name == 'scale':
            n.setScale(a[0], a[1] if len(a) > 1 else a[0])
        elif name == 'rotate':
            if len(a) == 3:
                n.setRotate(a[0], a[1], a[2])
            else:
                n.setRotate(a[0])
        elif name == 'matrix':
            n.setAll(a[0], a[2], a[4], a[1], a[3], a[5], 0, 0, 1)
        else:
            raise ValueError('transform ' + name)
        m = skia.Matrix.Concat(m, n)
    return m

def num(v, d=0.0):
    if v is None:
        return d
    return float(re.sub(r'px$', '', v))

TOK = re.compile(r'[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?')

def parse_d(d):
    toks = TOK.findall(d)
    p = skia.Path()
    i, cmd = 0, None
    x = y = sx = sy = 0.0
    lc = None  # last control point for S/T
    lcmd = ''
    def nxt():
        nonlocal i
        v = float(toks[i]); i += 1; return v
    def flag():
        # arc flags may be packed like "01" -> tokens already split as numbers
        nonlocal i
        t = toks[i]
        if len(t) > 1 and t[0] in '01' and not t.startswith(('0.', '1.')):
            toks[i] = t[1:]
            return int(t[0])
        i += 1
        return int(float(t))
    while i < len(toks):
        t = toks[i]
        if t.isalpha():
            cmd = t; i += 1
            if cmd in 'Zz':
                p.close(); x, y = sx, sy; lc = None; lcmd = cmd
                continue
        rel = cmd.islower(); C = cmd.upper()
        ox, oy = (x, y) if rel else (0.0, 0.0)
        if C == 'M':
            x, y = ox + nxt(), oy + nxt(); p.moveTo(x, y); sx, sy = x, y
            cmd = 'l' if rel else 'L'; lc = None
        elif C == 'L':
            x, y = ox + nxt(), oy + nxt(); p.lineTo(x, y); lc = None
        elif C == 'H':
            x = ox + nxt(); p.lineTo(x, y); lc = None
        elif C == 'V':
            y = (y if rel else 0) + nxt(); p.lineTo(x, y); lc = None
        elif C == 'C':
            x1, y1, x2, y2, x3, y3 = ox + nxt(), oy + nxt(), ox + nxt(), oy + nxt(), ox + nxt(), oy + nxt()
            p.cubicTo(x1, y1, x2, y2, x3, y3); lc = (x2, y2, 'C'); x, y = x3, y3
        elif C == 'S':
            x1, y1 = (2 * x - lc[0], 2 * y - lc[1]) if lc and lc[2] == 'C' else (x, y)
            x2, y2, x3, y3 = ox + nxt(), oy + nxt(), ox + nxt(), oy + nxt()
            p.cubicTo(x1, y1, x2, y2, x3, y3); lc = (x2, y2, 'C'); x, y = x3, y3
        elif C == 'Q':
            x1, y1, x2, y2 = ox + nxt(), oy + nxt(), ox + nxt(), oy + nxt()
            p.quadTo(x1, y1, x2, y2); lc = (x1, y1, 'Q'); x, y = x2, y2
        elif C == 'T':
            x1, y1 = (2 * x - lc[0], 2 * y - lc[1]) if lc and lc[2] == 'Q' else (x, y)
            x2, y2 = ox + nxt(), oy + nxt()
            p.quadTo(x1, y1, x2, y2); lc = (x1, y1, 'Q'); x, y = x2, y2
        elif C == 'A':
            rx, ry, rot = nxt(), nxt(), nxt()
            la, sw = flag(), flag()
            x2, y2 = ox + nxt(), oy + nxt()
            if rx == 0 or ry == 0:
                p.lineTo(x2, y2)
            else:
                p.arcTo(rx, ry, rot, skia.Path.ArcSize.kLarge_ArcSize if la else skia.Path.ArcSize.kSmall_ArcSize,
                        skia.PathDirection.kCW if sw else skia.PathDirection.kCCW, x2, y2)
            x, y = x2, y2; lc = None
        else:
            raise ValueError('path cmd ' + cmd)
    return p

def elem_path(el):
    tag = el.tag.replace(NS, '')
    p = None
    if tag == 'path':
        p = parse_d(el.get('d', ''))
    elif tag == 'rect':
        x, y, w, h = (num(el.get(k)) for k in ('x', 'y', 'width', 'height'))
        rx = el.get('rx'); ry = el.get('ry')
        rx = num(rx if rx is not None else ry); ry = num(ry if ry is not None else el.get('rx'))
        p = skia.Path()
        if rx or ry:
            p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), rx, ry))
        else:
            p.addRect(skia.Rect.MakeXYWH(x, y, w, h))
    elif tag == 'circle':
        p = skia.Path(); p.addCircle(num(el.get('cx')), num(el.get('cy')), num(el.get('r')))
    elif tag == 'ellipse':
        cx, cy, rx, ry = (num(el.get(k)) for k in ('cx', 'cy', 'rx', 'ry'))
        p = skia.Path(); p.addOval(skia.Rect.MakeLTRB(cx - rx, cy - ry, cx + rx, cy + ry))
    elif tag == 'line':
        p = skia.Path(); p.moveTo(num(el.get('x1')), num(el.get('y1'))); p.lineTo(num(el.get('x2')), num(el.get('y2')))
    elif tag in ('polyline', 'polygon'):
        pts = [float(x) for x in re.split(r'[\s,]+', el.get('points', '').strip()) if x]
        p = skia.Path(); p.moveTo(pts[0], pts[1])
        for i in range(2, len(pts), 2):
            p.lineTo(pts[i], pts[i + 1])
        if tag == 'polygon':
            p.close()
    return p

def _nudge(p, e):
    q = skia.Path(p); m = skia.Matrix(); m.setTranslate(e, e * 0.7); q.transform(m); return q

def simplify(p):
    for e in (0, 1e-4, -2e-4, 5e-4):
        try:
            r = skia.Simplify(_nudge(p, e) if e else p)
            if r is not None:
                return r
        except RuntimeError:
            pass
    return skia.Path(p)

def op(a, b, o):
    for e in (0, 1e-4, -2e-4, 5e-4):
        try:
            r = skia.Op(a, _nudge(b, e) if e else b, o)
            if r is not None:
                return r
        except RuntimeError:
            pass
    for aa, bb in ((simplify(a), simplify(b)), (_nudge(a, 2e-4), _nudge(b, -3e-4))):
        try:
            r = skia.Op(aa, bb, o)
            if r is not None:
                return r
        except RuntimeError:
            pass
    # last resort: degrade gracefully instead of failing the icon
    if o == skia.PathOp.kUnion_PathOp:
        r = skia.Path(a); r.setFillType(skia.PathFillType.kWinding); r.addPath(b); return r
    if o == skia.PathOp.kDifference_PathOp:
        return skia.Path(a)
    return skia.Path()

def union_all(paths):
    out = skia.Path()
    for p in paths:
        out = op(out, p, skia.PathOp.kUnion_PathOp)
    return out

def stroke_outline(path, width, cap='butt', join='miter', miter=4.0):
    paint = skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=width, StrokeMiter=miter)
    paint.setStrokeCap({'round': skia.Paint.kRound_Cap, 'square': skia.Paint.kSquare_Cap}.get(cap, skia.Paint.kButt_Cap))
    paint.setStrokeJoin({'round': skia.Paint.kRound_Join, 'bevel': skia.Paint.kBevel_Join}.get(join, skia.Paint.kMiter_Join))
    dst = skia.Path()
    paint.getFillPath(path, dst)
    return simplify(dst)

class Flat:
    """Flattens an SVG file into painted shapes: (path in user space, paint, opacity)."""
    def __init__(self, file):
        self.root = ET.parse(file).getroot()
        self.ids = {el.get('id'): el for el in self.root.iter() if el.get('id')}
        self.shapes = []
        vb = [float(x) for x in self.root.get('viewBox').split()]
        self.size = vb[2]
        self.badge = skia.Path()
        self.walk(self.root, skia.Matrix(), {}, 1.0, None)

    def region(self, el, m, kind):
        """Geometry of a clipPath (union) or luminance mask (white adds, black subtracts)."""
        out = skia.Path()
        sub = Flat.__new__(Flat); sub.ids = self.ids; sub.shapes = []
        for c in el:
            sub.walk(c, m, {'fill': 'black' if kind == 'clip' else None}, 1.0, None)
        for path, paint, opac in sub.shapes:
            if kind == 'clip' or paint not in ('black', '#000', '#000000'):
                out = op(out, path, skia.PathOp.kUnion_PathOp)
            else:
                out = op(out, path, skia.PathOp.kDifference_PathOp)
        return out

    def walk(self, el, m, inh, opac, clip):
        tag = el.tag.replace(NS, '')
        if tag in ('defs', 'clipPath', 'mask', 'title', 'desc', 'linearGradient', 'radialGradient'):
            return
        st = dict(inh)
        for k in INHERIT:
            if el.get(k) is not None:
                st[k] = el.get(k)
        style = el.get('style')
        if style:
            for kv in style.split(';'):
                if ':' in kv:
                    k, v = (s.strip() for s in kv.split(':', 1))
                    if k in INHERIT:
                        st[k] = v
        m = skia.Matrix.Concat(m, parse_transform(el.get('transform')))
        opac = opac * float(el.get('opacity', 1))
        if tag == 'svg' and el is not getattr(self, 'root', None):
            x, y = num(el.get('x')), num(el.get('y'))
            w, h = num(el.get('width')), num(el.get('height'))
            vb = [float(v) for v in el.get('viewBox', f'0 0 {w} {h}').split()]
            t = skia.Matrix(); t.setTranslate(x, y)
            s = skia.Matrix(); s.setScale(w / vb[2], h / vb[3])
            t2 = skia.Matrix(); t2.setTranslate(-vb[0], -vb[1])
            vp = skia.Path(); vp.addRect(skia.Rect.MakeXYWH(x, y, w, h)); vp.transform(m)
            clip = vp if clip is None else op(clip, vp, skia.PathOp.kIntersect_PathOp)
            m = skia.Matrix.Concat(skia.Matrix.Concat(skia.Matrix.Concat(m, t), s), t2)
            if hasattr(self, 'badge') and w <= 0.6 * self.size:
                self.badge = op(self.badge, vp, skia.PathOp.kUnion_PathOp)
        for attr, kind in (('clip-path', 'clip'), ('mask', 'mask')):
            ref = el.get(attr)
            if ref:
                rid = re.search(r'#([^)]+)', ref).group(1)
                reg = self.region(self.ids[rid], m if kind == 'clip' else m, kind)
                clip = reg if clip is None else op(clip, reg, skia.PathOp.kIntersect_PathOp)
        p = elem_path(el)
        if p is not None:
            self.paint(p, st, m, opac, clip, el)
        for c in el:
            self.walk(c, m, st, opac, clip)

    def paint(self, p, st, m, opac, clip, el):
        fill = st.get('fill', 'black')
        stroke = st.get('stroke', 'none')
        if fill and fill != 'none':
            q = skia.Path(p)
            q.setFillType(skia.PathFillType.kEvenOdd if st.get('fill-rule') == 'evenodd' else skia.PathFillType.kWinding)
            q.transform(m)
            q = simplify(q)
            if clip is not None:
                q = op(q, clip, skia.PathOp.kIntersect_PathOp)
            self.shapes.append((q, fill, opac * float(el.get('fill-opacity', 1))))
        if stroke and stroke != 'none':
            w = num(st.get('stroke-width'), 1.0)
            q = stroke_outline(p, w, st.get('stroke-linecap', 'butt'), st.get('stroke-linejoin', 'miter'), num(st.get('stroke-miterlimit'), 4))
            q.transform(m)
            q = simplify(q)
            if clip is not None:
                q = op(q, clip, skia.PathOp.kIntersect_PathOp)
            self.shapes.append((q, stroke, opac * float(el.get('stroke-opacity', 1))))

# ---------------------------------------------------------------- geometry helpers
SS = 32  # raster supersample per px for areas
SZ = [24]

def area(path, size):
    if path.isEmpty():
        return 0.0
    n = int(size * SS)
    surf = skia.Surface(n, n)
    c = surf.getCanvas(); c.clear(skia.ColorTRANSPARENT); c.scale(SS, SS)
    c.drawPath(path, skia.Paint(Color=skia.ColorBLACK, AntiAlias=False))
    a = surf.makeImageSnapshot().toarray()[..., 3]
    return float((a > 127).sum()) / (SS * SS)

def _mask(path, size):
    n = int(size * SS)
    surf = skia.Surface(n, n)
    c = surf.getCanvas(); c.clear(skia.ColorTRANSPARENT); c.scale(SS, SS)
    c.drawPath(path, skia.Paint(Color=skia.ColorBLACK, AntiAlias=False))
    return surf.makeImageSnapshot().toarray()[..., 3] > 127

def overlap(a, b, size):
    """Area of a∩b via raster (robust to coincident edges, where PathOps can return empty)."""
    if a.isEmpty() or b.isEmpty():
        return 0.0
    return float((_mask(a, size) & _mask(b, size)).sum()) / (SS * SS)

def contours(path):
    """Split a simplified path into contours (each a closed skia.Path)."""
    out, cur = [], None
    it = skia.Path.Iter(path, False)
    while True:
        verb, pts = it.next()
        if verb == skia.Path.kDone_Verb:
            break
        if verb == skia.Path.kMove_Verb:
            if cur is not None and cur.countPoints() > 2:
                cur.close(); out.append(cur)
            cur = skia.Path(); cur.moveTo(pts[0])
        elif verb == skia.Path.kLine_Verb:
            cur.lineTo(pts[1])
        elif verb == skia.Path.kQuad_Verb:
            cur.quadTo(pts[1], pts[2])
        elif verb == skia.Path.kConic_Verb:
            cur.conicTo(pts[1], pts[2], it.conicWeight())
        elif verb == skia.Path.kCubic_Verb:
            cur.cubicTo(pts[1], pts[2], pts[3])
    if cur is not None and cur.countPoints() > 2:
        cur.close(); out.append(cur)
    return out

def components(path):
    """Connected components: each outer contour with its direct holes."""
    cs = contours(path)
    fills = []
    for c in cs:
        f = skia.Path(c); f.setFillType(skia.PathFillType.kWinding)
        fills.append(f)
    def inside(i, j):  # contour i inside contour j
        if i == j:
            return False
        bi, bj = fills[i].getBounds(), fills[j].getBounds()
        if not bj.contains(bi):
            return False
        inter = op(fills[i], fills[j], skia.PathOp.kDifference_PathOp)
        if inter.isEmpty():
            return True
        ai = area(fills[i], SZ[0])
        return ai > 0 and area(inter, SZ[0]) < 0.02 * ai
    n = len(cs)
    parents = [[j for j in range(n) if inside(i, j)] for i in range(n)]
    depth = [len(p) for p in parents]
    comps = []
    for i in range(n):
        if depth[i] % 2 == 0:
            holes = [k for k in range(n) if depth[k] == depth[i] + 1 and i in parents[k]]
            shape = fills[i]
            for k in holes:
                shape = op(shape, fills[k], skia.PathOp.kDifference_PathOp)
            comps.append(shape)
    return comps

def fill_holes(path):
    return union_all([f for f in (skia.Path(c) for c in contours(path))])

def _morph(path, r, o):
    err = None
    for f in (1, 1.003, 0.997, 1.011, 0.989):
        for base in (path, simplify(path), _nudge(path, 3e-4)):
            try:
                return op(base, stroke_outline(base, 2 * r * f, 'round', 'round'), o)
            except RuntimeError as e:
                err = e
    raise err

def dilate(path, r):
    return _morph(path, r, skia.PathOp.kUnion_PathOp)

def erode(path, r):
    return _morph(path, r, skia.PathOp.kDifference_PathOp)

# ---------------------------------------------------------------- the rules
def files(name, size):
    base = ROOT / 'icons' if size == 24 else ROOT / 'icons' / str(size)
    return {s: base / s / f'{name}.svg' for s in ('regular', 'filled', 'duotone', 'duocolor')}

# ---------------------------------------------------------------- hand overrides (24px coords, scaled by k)
def _circle(cx, cy, r, k):
    p = skia.Path(); p.addCircle(cx * k, cy * k, r * k); return p

def _rect(x0, y0, x1, y1, k):
    p = skia.Path(); p.addRect(skia.Rect.MakeLTRB(x0 * k, y0 * k, x1 * k, y1 * k)); return p

def _venn_center(k):
    a = op(_circle(8.645, 9.484, 5.645, k), _circle(15.355, 9.484, 5.645, k), skia.PathOp.kIntersect_PathOp)
    return op(a, _circle(12, 14.516, 5.645, k), skia.PathOp.kIntersect_PathOp)

def _hole_at(x, y):
    def f(k, F):
        for h in components(op(fill_holes(F), F, skia.PathOp.kDifference_PathOp)):
            if h.contains(x * k, y * k):
                return h
        return skia.Path()
    return f

def _filled_in(*rects):
    def f(k, F):
        return op(F, union_all([_rect(*r, k) for r in rects]), skia.PathOp.kIntersect_PathOp)
    return f

def _clock12(k, F):
    ff = Flat(files('clock-12', round(24 * k))['filled'])
    bb = ff.badge.computeTightBounds()
    badge = union_all([p for p, paint, o in ff.shapes if o > 0 and bb.contains(p.computeTightBounds())])
    clear = dilate(fill_holes(badge), 1.0 * k)
    hp = skia.Path(); hp.moveTo(12 * k, 5.75 * k); hp.lineTo(12 * k, 11.775 * k); hp.lineTo(16.167 * k, 14.083 * k)
    sw = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}.get(round(24 * k), 1.25 * k)
    hands = skia.Path(); skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=sw, StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join).getFillPath(hp, hands)
    hands = op(hands, clear, skia.PathOp.kDifference_PathOp)
    return op(badge, hands, skia.PathOp.kUnion_PathOp)

def _pieces_in(*rects):
    # whole Filled pieces whose bounds sit inside the given rects
    def f(k, F):
        box = union_all([_rect(*r, k) for r in rects]).computeTightBounds()
        ps = [p for p in components(F) if box.contains(p.computeTightBounds())]
        return union_all(ps) if ps else skia.Path()
    return f

def _mail_paper(k, F):
    sw = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}.get(round(24 * k), 1.25 * k)
    paper = op(fill_holes(F), _rect(6.846 - sw / 2, 3.625 - sw / 2, 17.154 + sw / 2, 9.42, k), skia.PathOp.kIntersect_PathOp)
    line = skia.Path(); line.moveTo(9.423 * k, 6.85 * k); line.lineTo(14.577 * k, 6.85 * k)
    gap = skia.Path(); skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=sw * 2.2, StrokeCap=skia.Paint.kRound_Cap).getFillPath(line, gap)
    return op(paper, gap, skia.PathOp.kDifference_PathOp)

def _holes_in(*rects):
    def f(k, F):
        box = union_all([_rect(*r, k) for r in rects])
        hs = [h for h in components(op(fill_holes(F), F, skia.PathOp.kDifference_PathOp))
              if box.computeTightBounds().contains(h.computeTightBounds())]
        return union_all(hs) if hs else skia.Path()
    return f

def _knock(closed_d, extra=None):
    def f(k, F):
        sw = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}.get(round(24 * k), 1.25 * k)
        p = parse_d(closed_d); p.transform(skia.Matrix.Scale(k, k))
        st = skia.Path(); skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=sw, StrokeJoin=skia.Paint.kRound_Join).getFillPath(p, st)
        outer = op(p, st, skia.PathOp.kUnion_PathOp)
        D = op(outer, dilate(F, 0.02 * k), skia.PathOp.kDifference_PathOp)
        if extra:
            D = op(D, extra(k, F), skia.PathOp.kUnion_PathOp)
        return D
    return f

def _ext(mod, fn):
    def f(k, F):
        import importlib; m = importlib.import_module(mod)
        return getattr(m, fn)(round(24 * k))[1]
    return f

def _firewall(k, F):
    mortar = _knock('M5.125 13.125H18.875C19.703 13.125 20.375 13.797 20.375 14.625V18.875C20.375 19.703 19.703 20.375 18.875 20.375H5.125C4.297 20.375 3.625 19.703 3.625 18.875V14.625C3.625 13.797 4.297 13.125 5.125 13.125Z')(k, F)
    mortar = dilate(erode(mortar, 0.3 * k), 0.3 * k)
    flame = op(F, _rect(0, 0, 24, 12.5, k), skia.PathOp.kIntersect_PathOp)
    return op(mortar, flame, skia.PathOp.kUnion_PathOp)

def _sand(name):
    def f(k, F):
        S = union_all([p for p, paint, o in Flat(files(name, round(24 * k))['duocolor']).shapes if 'secondary' in (paint or '')])
        if S.isEmpty():
            return skia.Path()
        return op(F, dilate(fill_holes(S), 0.1 * k), skia.PathOp.kIntersect_PathOp)
    return f

def _glass(k, F):
    return fill_holes(F)

def _spokes(n, hub):
    # alternate arms dark (even arms); open hub when every arm meets in the middle
    def f(k, F):
        import math
        sw = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}.get(round(24 * k), 1.25 * k)
        W = skia.Path(); h = math.pi / n
        for i in range(0, n, 2):
            a = math.radians(i * 360 / n - 90)
            W.moveTo(12 * k, 12 * k)
            W.lineTo((12 + 14 * math.cos(a - h)) * k, (12 + 14 * math.sin(a - h)) * k)
            W.lineTo((12 + 14 * math.cos(a + h)) * k, (12 + 14 * math.sin(a + h)) * k); W.close()
        D = op(F, W, skia.PathOp.kIntersect_PathOp)
        if hub:
            c = skia.Path(); c.addCircle(12 * k, 12 * k, sw * 1.51 * 0.9); D = op(D, c, skia.PathOp.kDifference_PathOp)
        return D
    return f

def _letters_open(name, *rects):
    # dark letter holes, but the letters' own counters (from Regular) stay open
    def f(k, F):
        D = _holes_in(*rects)(k, F)
        Rr = union_all([p for p, paint, o in Flat(files(name, round(24 * k))['regular']).shapes if o > 0])
        box = union_all([_rect(*r, k) for r in rects]).computeTightBounds()
        cnt = [h for h in components(op(fill_holes(Rr), Rr, skia.PathOp.kDifference_PathOp)) if box.contains(h.computeTightBounds())]
        return op(D, union_all(cnt), skia.PathOp.kDifference_PathOp) if cnt else D
    return f

def _pie_radii(k, F):
    sw = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}.get(round(24 * k), 1.25 * k)
    p = skia.Path()
    for b in ((16.6525, 4.56), (20.3748, 12), (5.951, 18.05)):
        p.moveTo(12 * k, 12 * k); p.lineTo(b[0] * k, b[1] * k)
    st = skia.Path(); skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=sw * 1.13, StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join).getFillPath(p, st)
    return op(op(st, _circle(12, 12, 8.375 + 0.625, k), skia.PathOp.kIntersect_PathOp), dilate(F, 0.02 * k), skia.PathOp.kDifference_PathOp)

def _radar_body(k, F):
    sw = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}.get(round(24 * k), 1.25 * k)
    p = skia.Path(); pts = [(12, 3.625), (20.375, 9.906), (16.885, 20.375), (7.115, 20.375), (3.625, 9.906)]
    p.moveTo(pts[0][0] * k, pts[0][1] * k); [p.lineTo(x * k, y * k) for x, y in pts[1:]]; p.close()
    st = skia.Path(); skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=sw, StrokeJoin=skia.Paint.kRound_Join).getFillPath(p, st)
    return op(p, st, skia.PathOp.kUnion_PathOp)

def _radar(k, F):
    sw = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}.get(round(24 * k), 1.25 * k)
    S = lambda w, p, cap=skia.Paint.kRound_Cap: (lambda o: (skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeJoin=skia.Paint.kRound_Join, StrokeCap=cap).getFillPath(p, o), o)[1])(skia.Path())
    poly = lambda pts, close: (lambda p: ([p.moveTo(pts[0][0] * k, pts[0][1] * k)] + [p.lineTo(x * k, y * k) for x, y in pts[1:]] + ([p.close()] if close else []), p)[1])(skia.Path())
    data = [(12, 7.812), (16.885, 11.302), (14.792, 16.188), (8.51, 16.885), (7.812, 11.302)]
    outer = [(12, 3.625), (20.375, 9.906), (16.885, 20.375), (7.115, 20.375), (3.625, 9.906)]
    dp = poly(data, True)
    D = op(dp, S(sw, dp), skia.PathOp.kUnion_PathOp)
    for a, b in zip(data, outer):
        D = op(D, S(sw, poly([a, b], False)), skia.PathOp.kUnion_PathOp)
    op_ = poly(outer, True)
    inner = op(op_, S(sw * 2.2, op_), skia.PathOp.kDifference_PathOp)  # keep spokes off the frame
    return op(D, inner, skia.PathOp.kIntersect_PathOp)

IMG_FRAME = 'M12 4.46265C19.2025 4.46265 20.375 5.5179 20.375 12.0001C20.375 18.4824 19.2025 19.5376 12 19.5376C4.7975 19.5376 3.625 18.4824 3.625 12.0001C3.625 5.5179 4.7975 4.46265 12 4.46265Z'

def _clearance(name, z):
    import re as _re
    f = f'/Users/joelm4/Sandbox/fos-icons/icons/regular/{name}.svg' if z == 24 else f'/Users/joelm4/Sandbox/fos-icons/icons/{z}/regular/{name}.svg'
    src = open(f).read(); C = skia.Path()
    for blk in _re.findall(r'<(?:mask|clipPath)[^>]*>(.*?)</(?:mask|clipPath)>', src, _re.S):
        for d in _re.findall(r' d="([^"]+)"', blk):
            for c in contours(parse_d(d)):
                b = c.computeTightBounds()
                if b.width() >= z - 0.01 and b.height() >= z - 0.01:
                    continue
                c = skia.Path(c); c.setFillType(skia.PathFillType.kWinding)
                C = op(C, c, skia.PathOp.kUnion_PathOp)
    return C

def _image_family(name):
    def f(k, F):
        z = round(24 * k)
        C = _clearance(name, z)
        badge = op(F, C, skia.PathOp.kIntersect_PathOp)
        inner = _knock(IMG_FRAME)(k, F)
        if not C.isEmpty():
            inner = op(inner, dilate(C, 0.15 * k), skia.PathOp.kDifference_PathOp)
        return op(inner, badge, skia.PathOp.kUnion_PathOp)
    return f

OVERRIDES = {
    'asterisk-8': {'only': _spokes(8, True)},
    'asterisk-12': {'only': _spokes(12, False)},
    # lighthouse: dark light (rays + lantern glass ring), light tower/dome
    'lighthouse': {'only': _pieces_in((0, 2, 8.4, 11), (15.6, 2, 24, 11))},
    # pencil dark like edit-circle, frame light
    'edit-square': {'only': _pieces_in((7.0, 4.5, 22.0, 19.5))},
    # letter paper dark, envelope light
    'mail-letter': {'only': _mail_paper},
    # sound waves dark, handset light (64px master bled the waves into the handset)
    'phone-ringing': {'only': _filled_in((0, 0, 24, 11.0)), 'sizes': (64,)},
    # colour venn: dark overlap lenses on light discs
    'colors': {'only': _ext('duotone_v2_colors', 'duo')},
    # film: knocked-out frame lines dark on a light strip
    'film': {'only': _knock('M7.8618 3.625H16.1382C18.4782 3.625 20.375 5.5219 20.375 7.8618V16.1382C20.375 18.4782 18.4782 20.375 16.1382 20.375H7.8618C5.5219 20.375 3.625 18.4782 3.625 16.1382V7.8618C3.625 5.5219 5.5219 3.625 7.8618 3.625Z')},
    # image family: light frame, dark sun + horizon, dark badge
    **{n: {'only': _image_family(n)} for n in ('image', 'image-4k', 'image-4k-sparkles', 'image-check', 'image-down', 'image-hd', 'image-hd-sparkles',
        'image-indent-left', 'image-indent-right', 'image-left', 'image-plus', 'image-right', 'image-sparkles', 'image-up', 'image-user',
        'image-user-check', 'image-user-down', 'image-user-left', 'image-user-plus', 'image-user-right', 'image-user-sparkles', 'image-user-up',
        'image-user-x', 'image-x')},
    # stacked bars: lower series dark, upper series + axes light
    'chart-bar-stacked': {'only': _filled_in((5, 13.4, 12, 19), (14, 9.9, 21, 19))},
    # charts: light axes (and bars), dark data line
    'chart-line': {'only': _filled_in((5.2, 0, 24, 18.6))},
    'chart-line-smooth': {'only': _filled_in((5.2, 0, 24, 18.6))},
    'chart-combo': {'only': _filled_in((5.2, 0, 11.5, 11.5), (11.5, 0, 24, 8.6))},
    # dark data polygon + spokes, light frame
    'chart-radar': {'only': _radar, 'body_only': _radar_body},
    # knocked-out cube lines dark, faces + centre diamond light
    'codepen': {'only': _knock('M12.0000 3.6250L19.2530 7.8125L19.2530 16.1875L12.0000 20.3750L4.7470 16.1875L4.7470 7.8125Z')},
    # swatch fan: back cards + divider bands dark, front card light, pivot hole open
    'swatchbook': {'only': _ext('duotone_v2_swatch', 'duo')},
    # dark radii knocked into a light disc
    'pie-clock': {'only': lambda k, F: _pie_radii(k, F)},
    # calendar glyphs: dark glyphs + footer line, counters of 0/4/6/8/9/O stay open
    **{n: {'only': _letters_open(n, (5, 5, 19, 19))} for n in [f'number-{i}' for i in range(1, 21)]},
    **{n: {'only': _letters_open(n, (3, 7, 21, 21))} for n in ('calendar-month-go', 'calendar-month-1', 'calendar-month-5', 'calendar-month-7',
        'calendar-month-25', 'calendar-month-28', 'calendar-month-29', 'calendar-month-30', 'calendar-month-31')},
    # dark gear knocked into a light calendar, gear centre stays light
    'calendar-settings': {'only': lambda k, F: op(_holes_in((6.5, 7.5, 17.5, 19))(k, F), _circle(12, 13.3, 1.9, k), skia.PathOp.kDifference_PathOp)},
    # hourglasses: light glass silhouette, dark sand only
    **{n: {'only': _sand(n)} for n in ('hourglass', 'hourglass-start', 'hourglass-half', 'hourglass-end', 'hourglass-horizontal', 'hourglass-horizontal-sand')},
    # light bricks, dark mortar and flame
    'firewall': {'only': _firewall},
    # dark lock knocked into a light shield, light keyhole
    'shield-lock': {'only': _ext('duotone_v2_shields', 'lock')},
    # dark slash over a light shield
    'shield-off': {'only': _ext('duotone_v2_shields', 'off')},
    # dark robot face (eyes open), light loop arrows
    'agent-loop': {'only': _filled_in((7.3, 7.3, 16.7, 16.7))},
    # dark knock lines inside the hexagon
    'cryptocurrency': {'only': _knock('M12 3.62L19.253 7.81V16.19L12 20.38L4.747 16.19V7.81L12 3.62Z')},
    # light pen with dark ferrule/tip cuts, dark underline
    'underline-pen': {'only': _knock('M12.783 5.92L14.422 4.28C15.297 3.41 16.171 3.41 17.045 4.28C17.919 5.15 17.919 6.03 17.045 6.9L15.406 8.54L9.309 14.64L6.068 15.61C5.855 15.67 5.656 15.47 5.72 15.26L6.686 12.02L12.783 5.92Z',
                                     lambda k, F: op(F, _rect(0, 18.8, 24, 24, k), skia.PathOp.kIntersect_PathOp))},
    # light bold B (counters open), dark ticks
    'currency-bitcoin': {'only': _filled_in((0, 0, 24, 4.5), (0, 19.5, 24, 24))},
    # dark B knocked into the light circle, counters stay light
    'currency-bitcoin-circle': {'only': _holes_in((5, 3, 19, 21))},
    # dark "12" badge and clock hands
    'clock-12': {'only': _clock12},
    # only the four click rays are dark (no gap fill between ray and arrow at 64)
    'cursor-click': {'only': _filled_in((2, 2, 8.0, 17), (8.0, 2, 11.5, 6.6))},
    # keep the dark lines inside the disc
    'contrast': {'clip': lambda k, F: _circle(12, 12, 9, k)},
    # letter counters stay open: all-light B
    'bold': {'only': lambda k, F: skia.Path()},
    # dark B inside a light frame, counters open
    'bold-square': {'only': _filled_in((7.0, 6.0, 17.0, 18.0))},
    # the three node squares
    'bezier-curve': {'only': _filled_in((1.9, 14.3, 6.75, 19.2), (17.25, 14.3, 22.1, 19.2), (9.6, 4.9, 14.4, 9.8))},
    # liquid below the fill line
    'beaker': {'add': _hole_at(12, 16.5)},
    # bow: keep the space between the loops and the lid light (only lid band, ribbon and loops dark)
    'gift': {'erase': lambda k, F: op(_rect(0, 0, 24, 7.97, k), F, skia.PathOp.kDifference_PathOp)},
    # dark centre where all three circles meet
    'chart-venn': {'only': lambda k, F: _venn_center(k)},
}

def build(name, size=24, master=None):
    B, D, log = _build(name, size, master)
    o = OVERRIDES.get(name)
    if o and 'sizes' in o and size not in o['sizes']:
        o = None
    if o:
        k = size / 24
        F = union_all([p for p, paint, op_ in Flat(files(name, size)['filled']).shapes if op_ > 0])
        if 'erase' in o:
            D = op(D, o['erase'](k, F), skia.PathOp.kDifference_PathOp); log.append('override-erase')
        if 'clip' in o:
            D = op(D, o['clip'](k, F), skia.PathOp.kIntersect_PathOp); log.append('override-clip')
        if 'only' in o:
            D = o['only'](k, F); log.append('override-only')
        if 'add' in o:
            D = op(D, o['add'](k, F), skia.PathOp.kUnion_PathOp); log.append('override-add')
        B = op(F, D, skia.PathOp.kUnion_PathOp)
        if 'body' in o:
            B = op(B, o['body'](k, F), skia.PathOp.kUnion_PathOp); log.append('override-body')
        if 'body_only' in o:
            B = op(o['body_only'](k, F), D, skia.PathOp.kUnion_PathOp); log.append('override-body-only')
    return B, D, log

def _build(name, size=24, master=None):
    """master: 24px details path scaled to this size; when given it decides every candidate."""
    k = size / 24
    def mratio(c, a):
        return overlap(c, master, size) / a if a > 0 else 0
    fs = files(name, size)
    SZ[0] = size
    ff = Flat(fs['filled'])
    F = union_all([p for p, paint, o in ff.shapes if o > 0])
    BADGE = ff.badge
    R = union_all([p for p, paint, o in Flat(fs['regular']).shapes if o > 0])
    T = union_all([p for p, paint, o in Flat(fs['duotone']).shapes if 0 < o < 1])
    dc = Flat(fs['duocolor']).shapes
    S = union_all([p for p, paint, o in dc if 'secondary' in (paint or '')])
    P = union_all([p for p, paint, o in dc if o > 0 and 'secondary' not in (paint or '')])
    G = op(R, T, skia.PathOp.kUnion_PathOp)
    aF = area(F, size)
    # gap 1 + 2: holes and narrow gap cuts of Filled
    fh = fill_holes(F)
    cr = 1.0 * k if master is None else 1.5 * k + 0.5
    closed = erode(dilate(F, cr), cr)
    pieces = components(F)
    holes = op(fh, F, skia.PathOp.kDifference_PathOp)
    gaps = op(closed, op(fh, F, skia.PathOp.kUnion_PathOp), skia.PathOp.kDifference_PathOp)
    details, log = [], []
    for kind, cand in (('hole', holes), ('gap', gaps)):
        for c in components(cand):
            a = area(c, size)
            if a < 0.35 * k * k:
                continue
            if area(erode(c, 0.2 * k), size) < 0.08 * k * k:
                continue
            ratio = overlap(c, G, size) / a
            if kind == 'hole' and not BADGE.isEmpty():
                ratio = max(ratio, overlap(c, BADGE, size) / a)
            if master is not None:
                if mratio(c, a) >= 0.5:
                    details.append(c); log.append(f'{kind} {a:.1f} m')
                continue
            need = 0.55
            if kind == 'gap':
                need = 0.8
                cd = dilate(c, 0.3 * k)
                touching = sum(1 for p in pieces if overlap(p, cd, size) > 0.02 * k * k)
                if touching < 2:
                    log.append(f'gap1piece {a:.1f}'); continue
            if ratio >= need:
                details.append(c); log.append(f'{kind} {a:.1f} r{ratio:.2f}')
            else:
                log.append(f'skip-{kind} {a:.1f} r{ratio:.2f}')
    # gap 3: Filled pieces that Duocolor paints secondary
    sec = []
    if not S.isEmpty() or master is not None:
        Sd = dilate(S, 0.35 * k)
        Pc = dilate(fill_holes(P), 0.4 * k) if not P.isEmpty() else skia.Path()
        # closed secondary shapes (slider knobs) win over primary strokes passing through them
        Shole = op(fill_holes(S), S, skia.PathOp.kDifference_PathOp)
        if not Shole.isEmpty():
            Pc = op(Pc, dilate(Shole, 1.0 * k), skia.PathOp.kDifference_PathOp)
        Sw = dilate(fill_holes(S), 0.6 * k)
        for piece in pieces:
            a = area(piece, size)
            if a <= 0:
                continue
            if master is not None:
                if mratio(piece, a) >= 0.85:
                    sec.append(piece); log.append(f'sec-piece {a:.1f} m'); continue
                if S.isEmpty():
                    continue
            elif overlap(piece, Sd, size) / a >= 0.5:
                sec.append(piece); log.append(f'sec-piece {a:.1f}'); continue
            part = op(op(piece, Pc, skia.PathOp.kDifference_PathOp), Sw, skia.PathOp.kIntersect_PathOp)
            for c in components(part):
                ca = area(c, size)
                if master is not None:
                    if ca >= 0.3 * k * k and mratio(c, ca) >= 0.5:
                        sec.append(c); log.append(f'sec-part {ca:.1f} m')
                    continue
                if area(fill_holes(c), size) > 1.5 * ca:
                    log.append(f'sec-ring {ca:.1f}'); continue
                if ca >= 0.5 * k * k and area(erode(c, 0.25 * k), size) >= 0.1 * k * k:
                    sec.append(c); log.append(f'sec-part {ca:.1f}')
        if master is None and sum(area(p, size) for p in sec) > 0.6 * aF:
            log.append('secondary>60% skipped'); sec = []
    D = union_all(details + sec)
    if not D.isEmpty():
        # pinholes where gap cuts cross (basketball seams, gift ribbon knot)
        FD = op(F, D, skia.PathOp.kUnion_PathOp)
        for h in components(op(fill_holes(FD), FD, skia.PathOp.kDifference_PathOp)):
            ha = area(h, size)
            if 0 < ha < 0.8 * k * k and overlap(dilate(h, 0.3 * k), D, size) > 0.5 * ha:
                D = op(D, dilate(h, 0.05 * k), skia.PathOp.kUnion_PathOp); log.append(f'pinhole {ha:.2f}')
    B = op(F, D, skia.PathOp.kUnion_PathOp)
    return B, D, log

# ---------------------------------------------------------------- output
def fmt(v):
    s = f'{v:.3f}'.rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s

def figma_d(path):
    """Absolute M/L/Q/C/Z path data (conics converted to quads)."""
    out = []
    it = skia.Path.Iter(path, False)
    P = lambda p: f'{fmt(p.x())} {fmt(p.y())}'
    while True:
        verb, pts = it.next()
        if verb == skia.Path.kDone_Verb:
            break
        if verb == skia.Path.kMove_Verb:
            out.append('M ' + P(pts[0]))
        elif verb == skia.Path.kLine_Verb:
            out.append('L ' + P(pts[1]))
        elif verb == skia.Path.kQuad_Verb:
            out.append(f'Q {P(pts[1])} {P(pts[2])}')
        elif verb == skia.Path.kConic_Verb:
            quads = skia.Path.ConvertConicToQuads(pts[0], pts[1], pts[2], it.conicWeight(), 2)
            for i in range(1, len(quads) - 1, 2):
                out.append(f'Q {P(quads[i])} {P(quads[i + 1])}')
        elif verb == skia.Path.kCubic_Verb:
            out.append(f'C {P(pts[1])} {P(pts[2])} {P(pts[3])}')
        elif verb == skia.Path.kClose_Verb:
            out.append('Z')
    return ' '.join(out)

def rule(path):
    return 'EVENODD' if path.getFillType() in (skia.PathFillType.kEvenOdd, skia.PathFillType.kInverseEvenOdd) else 'NONZERO'

def svg(name, size, B, D):
    rb = ' fill-rule="evenodd"' if rule(B) == 'EVENODD' else ''
    rd = ' fill-rule="evenodd"' if rule(D) == 'EVENODD' else ''
    parts = [f'<path fill="currentColor"{rb} d="{figma_d(B)}" opacity="0.4"/>']
    if not D.isEmpty():
        parts.append(f'<path fill="currentColor"{rd} d="{figma_d(D)}"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" fill="none" '
            f'color="var(--fos-primary, #245B9E)" viewBox="0 0 {size} {size}">' + ''.join(parts) + '</svg>\n')

if __name__ == '__main__':
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('names', nargs='*')
    ap.add_argument('--size', type=int, default=24)
    ap.add_argument('--out', required=True)
    ap.add_argument('--all', action='store_true')
    ap.add_argument('--master', help='data-24.json to drive decisions at other sizes')
    a = ap.parse_args()
    names = a.names
    if a.all:
        names = [i['name'] for i in json.loads((ROOT / 'manifest.json').read_text())['icons']]
    out = Path(a.out); (out / 'svg').mkdir(parents=True, exist_ok=True)
    MASTER = json.loads(Path(a.master).read_text()) if a.master else {}
    data, errs = {}, []
    for n in names:
        try:
            M = None
            if a.master:
                MD = MASTER.get(n)
                if MD and MD['d']:
                    M = parse_d(MD['d']); M.setFillType(skia.PathFillType.kEvenOdd if MD['dr'] == 'EVENODD' else skia.PathFillType.kWinding)
                    sc = skia.Matrix(); sc.setScale(a.size / 24, a.size / 24); M.transform(sc)
                else:
                    M = skia.Path()
            B, D, log = build(n, a.size, M)
            data[n] = {'b': figma_d(B), 'br': rule(B), 'd': figma_d(D), 'dr': rule(D), 'log': log}
            (out / 'svg' / f'{n}.svg').write_text(svg(n, a.size, B, D))
        except Exception as e:
            errs.append((n, repr(e)))
            print('ERR', n, repr(e), file=sys.stderr)
    (out / f'data-{a.size}.json').write_text(json.dumps(data))
    print(len(data), 'ok', len(errs), 'errors')
