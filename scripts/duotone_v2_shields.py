import sys, skia
sys.path.insert(0, '.')
from duotone_v2 import op, figma_d, parse_d, union_all, dilate
R = '/Users/joelm4/Sandbox/fos-icons/icons'
SW = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}
SHIELD_L = 'M12 3.62C14.863 5.06 17.44 5.92 19.731 6.2V10.93C19.731 16.08 16.295 18.66 12 20.37C7.705 18.66 4.269 16.08 4.269 10.93V6.2C6.56 5.92 9.137 5.06 12 3.62Z'
BODY = 'M10.361 10.87H13.639C14.242 10.87 14.732 11.36 14.732 11.97V14.79C14.732 15.39 14.242 15.88 13.639 15.88H10.361C9.758 15.88 9.269 15.39 9.269 14.79V11.97C9.269 11.36 9.758 10.87 10.361 10.87Z'
SHACKLE = 'M10.179 10.87V9.28C10.179 7.01 13.821 7.01 13.821 9.28V10.87'
KEY = 'M12 12.7V14.06'
SHIELD_O = 'M12 4.04C14.792 5.44 17.304 6.28 19.537 6.56V11.16C19.537 16.19 16.187 18.7 12 20.37C7.812 18.7 4.462 16.19 4.462 11.16V6.56C6.696 6.28 9.208 5.44 12 4.04Z'
SLASH = 'M3.625 3.62L20.375 20.38'
def P(d, k): p = parse_d(d); p.transform(skia.Matrix.Scale(k, k)); return p
def st(p, w): o = skia.Path(); skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeJoin=skia.Paint.kRound_Join, StrokeCap=skia.Paint.kRound_Cap).getFillPath(p, o); return o
def outer(p, w): return op(p, st(p, w), skia.PathOp.kUnion_PathOp)
def lock(z):
    k = z / 24; sw = SW[z]
    shield = outer(P(SHIELD_L, k), sw)
    cut = union_all([outer(P(BODY, k), sw), st(P(SHACKLE, k), sw)])
    key = st(P(KEY, k), sw)
    F = op(op(shield, cut, skia.PathOp.kDifference_PathOp), key, skia.PathOp.kUnion_PathOp)
    D = op(cut, dilate(key, 0.02 * k), skia.PathOp.kDifference_PathOp)
    return F, D
def off(z):
    k = z / 24; sw = SW[z]
    shield = outer(P(SHIELD_O, k), sw); slash = st(P(SLASH, k), sw * 1.3)
    F = op(op(shield, dilate(slash, 0.9 * k), skia.PathOp.kDifference_PathOp), slash, skia.PathOp.kUnion_PathOp)
    return F, slash
FN = {'shield-lock': lock, 'shield-off': off}
if __name__ == '__main__':
    C = 110; surf = skia.Surface(C * 10, C * 2); c = surf.getCanvas(); c.clear(skia.ColorWHITE)
    for r, n in enumerate(FN):
        for i, z in enumerate((24, 16, 32, 48, 64)):
            F, D = FN[n](z)
            c.save(); c.translate(i * 2 * C + 5, r * C + 5); c.scale(100 / z, 100 / z); c.drawPath(F, skia.Paint(Color=skia.Color(30, 30, 30), AntiAlias=True)); c.restore()
            c.save(); c.translate((i * 2 + 1) * C + 5, r * C + 5); c.scale(100 / z, 100 / z)
            c.drawPath(F, skia.Paint(Color=skia.Color(36, 91, 158, 102), AntiAlias=True)); c.drawPath(D, skia.Paint(Color=skia.Color(36, 91, 158), AntiAlias=True)); c.restore()
            if 'write' in sys.argv:
                f = f'{R}/filled/{n}.svg' if z == 24 else f'{R}/{z}/filled/{n}.svg'
                open(f, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{z}" height="{z}" fill="none" viewBox="0 0 {z} {z}"><path fill="currentColor" d="{figma_d(F)}"/></svg>\n')
    surf.makeImageSnapshot().save('shields.png')
