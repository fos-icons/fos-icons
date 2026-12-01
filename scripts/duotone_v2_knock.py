"""knock.py name [write]: Filled = (closed shapes filled+stroked) ∪ (solid open strokes) − (cut lines, extended through the outline). 24px geometry, scaled per size."""
import sys, math, skia
sys.path.insert(0, '.')
from duotone_v2 import op, figma_d, parse_d, union_all
R = '/Users/joelm4/Sandbox/fos-icons/icons'
SW = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}
SPECS = {
    'cryptocurrency': dict(
        closed=['M12 3.62L19.253 7.81V16.19L12 20.38L4.747 16.19V7.81L12 3.62Z'],
        cutclosed=['M12 8.28L15.722 12L12 15.72L8.278 12L12 8.28Z'],
        cuts=[((12, 3.62), (12, 8.28)), ((12, 15.72), (12, 20.38)), ((3.625, 12), (8.278, 12)), ((15.722, 12), (20.375, 12))],
        solid=[]),
    'codepen': dict(
        closed=['M12.0000 3.6250L19.2530 7.8125L19.2530 16.1875L12.0000 20.3750L4.7470 16.1875L4.7470 7.8125Z'],
        cutclosed=['M12.0000 9.9062L15.6265 12.0000L12.0000 14.0938L8.3735 12.0000Z'],
        cuts=[],
        cuts_out=[((12, 9.90625), (12, 3.625)), ((12, 14.09375), (12, 20.375)), ((15.6265, 12), (19.2530, 7.8125)), ((15.6265, 12), (19.2530, 16.1875)), ((8.3735, 12), (4.7470, 7.8125)), ((8.3735, 12), (4.7470, 16.1875))],
        solid=[]),
    'chart-bar-stacked': dict(
        closed=['M7.054 7.8125H9.967C10.319 7.8125 10.604 8.098 10.604 8.45V16.946C10.604 17.298 10.319 17.583 9.967 17.583H7.054C6.702 17.583 6.417 17.298 6.417 16.946V8.45C6.417 8.098 6.702 7.8125 7.054 7.8125Z',
                'M16.127 3.625H19.04C19.392 3.625 19.677 3.91 19.677 4.262V16.946C19.677 17.298 19.392 17.583 19.04 17.583H16.127C15.775 17.583 15.49 17.298 15.49 16.946V4.262C15.49 3.91 15.775 3.625 16.127 3.625Z'],
        cutclosed=[],
        cuts=[((6.417, 13.396), (10.604, 13.396)), ((15.49, 9.906), (19.677, 9.906))],
        solid=['M3.625 3.625V19.738C3.625 20.09 3.91 20.375 4.262 20.375H20.375']),
    'film': dict(
        closed=['M7.8618 3.625H16.1382C18.4782 3.625 20.375 5.5219 20.375 7.8618V16.1382C20.375 18.4782 18.4782 20.375 16.1382 20.375H7.8618C5.5219 20.375 3.625 18.4782 3.625 16.1382V7.8618C3.625 5.5219 5.5219 3.625 7.8618 3.625Z'],
        cutclosed=[],
        cuts=[((3.625, 7.812), (20.375, 7.812)), ((3.625, 16.188), (20.375, 16.188))],
        cuts_out=[((7.812, 7.812), (7.812, 3.625)), ((12, 7.812), (12, 3.625)), ((16.188, 7.812), (16.188, 3.625)),
                  ((7.812, 16.188), (7.812, 20.375)), ((12, 16.188), (12, 20.375)), ((16.188, 16.188), (16.188, 20.375))],
        solid=[]),
    'pie-clock': dict(
        closed=['M20.375 12C20.375 16.63 16.6254 20.375 12 20.375C7.37463 20.375 3.625 16.63 3.625 12C3.625 7.37 7.37463 3.625 12 3.625C16.6254 3.625 20.375 7.37 20.375 12Z'],
        cutclosed=[],
        cuts=[],
        cuts_out=[((12, 12), (16.6525, 4.56)), ((12, 12), (20.3748, 12)), ((12, 12), (5.951, 18.05))],
        solid=[]),
    'underline-pen': dict(
        closed=['M12.783 5.92L14.422 4.28C15.297 3.41 16.171 3.41 17.045 4.28C17.919 5.15 17.919 6.03 17.045 6.9L15.406 8.54L9.309 14.64L6.068 15.61C5.855 15.67 5.656 15.47 5.72 15.26L6.686 12.02L12.783 5.92Z'],
        cutclosed=[],
        cuts=[((12.783, 5.92), (15.406, 8.54)), ((6.686, 12.02), (9.309, 14.64))],
        solid=['M4.404 20.38H19.595']),
}
def ext(a, b, e):
    dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L
    return (a[0] - ux * e, a[1] - uy * e), (b[0] + ux * e, b[1] + uy * e)
def build(name, z):
    S = SPECS[name]; k = z / 24; sw = SW[z]; m = skia.Matrix.Scale(k, k)
    stroke = lambda p, w, cap=skia.Paint.kRound_Cap: (lambda o: (skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeJoin=skia.Paint.kRound_Join, StrokeCap=cap).getFillPath(p, o), o)[1])(skia.Path())
    parts = []
    for d in S['closed']:
        p = parse_d(d); p.transform(m); parts.append(op(p, stroke(p, sw), skia.PathOp.kUnion_PathOp))
    body = union_all(parts)
    cut = skia.Path()
    for d in S['cutclosed']:
        p = parse_d(d); p.transform(m); cut = op(cut, stroke(p, sw * 1.13), skia.PathOp.kUnion_PathOp)
    for a, b in S['cuts']:
        a2, b2 = ext(a, b, 1.5); p = skia.Path(); p.moveTo(a2[0] * k, a2[1] * k); p.lineTo(b2[0] * k, b2[1] * k)
        cut = op(cut, stroke(p, sw * 1.13, skia.Paint.kButt_Cap), skia.PathOp.kUnion_PathOp)
    for a, b in S.get('cuts_out', []):
        _, b2 = ext(a, b, 1.5); p = skia.Path(); p.moveTo(a[0] * k, a[1] * k); p.lineTo(b2[0] * k, b2[1] * k)
        cut = op(cut, stroke(p, sw * 1.13, skia.Paint.kRound_Cap), skia.PathOp.kUnion_PathOp)
    F = op(body, cut, skia.PathOp.kDifference_PathOp)
    for d in S['solid']:
        p = parse_d(d); p.transform(m); F = op(F, stroke(p, sw * 1.5), skia.PathOp.kUnion_PathOp)
    return F
name = sys.argv[1]
C = 110; surf = skia.Surface(C * 5, C); c = surf.getCanvas(); c.clear(skia.ColorWHITE)
for i, z in enumerate((24, 16, 32, 48, 64)):
    F = build(name, z)
    c.save(); c.translate(i * C + 5, 5); c.scale(100 / z, 100 / z); c.drawPath(F, skia.Paint(Color=skia.Color(30, 30, 30), AntiAlias=True)); c.restore()
    if 'write' in sys.argv:
        f = f'{R}/filled/{name}.svg' if z == 24 else f'{R}/{z}/filled/{name}.svg'
        open(f, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{z}" height="{z}" fill="none" viewBox="0 0 {z} {z}"><path fill="currentColor" d="{figma_d(F)}"/></svg>\n')
surf.makeImageSnapshot().save(f'knock-{name}.png')
