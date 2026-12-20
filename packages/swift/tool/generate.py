#!/usr/bin/env python3
"""Generate Swift catalog and drawing data from the free, canonical SVGs."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import re
import xml.etree.ElementTree as ET

PACKAGE = Path(__file__).resolve().parents[1]
ROOT = PACKAGE.parents[1]
SOURCE = PACKAGE / 'Sources/FosIcons'
STYLES = ('regular', 'filled')
NUMBER = r'[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?'
TOKEN = re.compile(r'[AaCcHhLlMmQqSsTtVvZz]|' + NUMBER)
ATTRIBUTES = {
    'svg': {'width', 'height', 'fill', 'viewBox', 'color', 'x', 'y'},
    'defs': set(),
    'g': {'transform', 'clip-path', 'mask'},
    'mask': {'id', 'width', 'height', 'x', 'y', 'mask-type', 'maskUnits', 'maskContentUnits'},
    'clipPath': {'id', 'clipPathUnits'},
    'path': {'d', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'fill-rule', 'clip-rule', 'transform'},
    'rect': {'x', 'y', 'width', 'height', 'rx', 'fill', 'stroke', 'stroke-width'},
    'circle': {'cx', 'cy', 'r', 'fill', 'stroke', 'stroke-width'},
}
COLORS = {'none', 'currentColor', 'white', 'black', '#FFFFFF', '#000000'}
ARITY = {'M': 2, 'L': 2, 'H': 1, 'V': 1, 'C': 6, 'S': 4, 'Q': 4, 'T': 2, 'A': 7}


def arc(start, end, rx, ry, rotation, large, sweep):
    """Convert SVG elliptical arcs to cubic Bézier segments."""
    if start == end:
        return []
    rx, ry = abs(rx), abs(ry)
    if not rx or not ry:
        return [[1, *end]]
    phi = math.radians(rotation % 360)
    cos, sin = math.cos(phi), math.sin(phi)
    dx, dy = (start[0] - end[0]) / 2, (start[1] - end[1]) / 2
    x, y = cos * dx + sin * dy, -sin * dx + cos * dy
    scale = max(1, math.sqrt((x / rx) ** 2 + (y / ry) ** 2))
    rx, ry = rx * scale, ry * scale
    ratio = (rx * y) ** 2 + (ry * x) ** 2
    factor = math.sqrt(max(0, ((rx * ry) ** 2 - ratio) / ratio))
    if large == sweep:
        factor = -factor
    cx, cy = factor * rx * y / ry, -factor * ry * x / rx
    center = (cos * cx - sin * cy + (start[0] + end[0]) / 2,
              sin * cx + cos * cy + (start[1] + end[1]) / 2)
    a = math.atan2((y - cy) / ry, (x - cx) / rx)
    b = math.atan2((-y - cy) / ry, (-x - cx) / rx)
    delta = (b - a) % (2 * math.pi)
    if not sweep:
        delta -= 2 * math.pi
    count = max(1, math.ceil(abs(delta) / (math.pi / 2)))
    step = delta / count

    def point(u, v):
        return [center[0] + cos * rx * u - sin * ry * v,
                center[1] + sin * rx * u + cos * ry * v]

    result = []
    for i in range(count):
        t, next_t = a + i * step, a + (i + 1) * step
        k = 4 / 3 * math.tan(step / 4)
        u, v = math.cos(t), math.sin(t)
        w, z = math.cos(next_t), math.sin(next_t)
        result.append([2, *point(u - k * v, v + k * u),
                       *point(w + k * z, z - k * w), *point(w, z)])
    result[-1][-2:] = end
    return result


def path_data(data):
    tokens = TOKEN.findall(data)
    if TOKEN.sub('', data).strip(' ,\t\n\r'):
        raise ValueError(f'Unsupported path: {data}')
    result = []
    i = 0
    current = origin = (0, 0)
    previous = None
    control = None
    command = None
    while i < len(tokens):
        if tokens[i].isalpha():
            command = tokens[i]
            i += 1
        op = command.upper()
        if op == 'Z':
            result.append([4])
            current = origin
            previous, command = op, None
            continue
        arity = ARITY[op]
        values = []
        for index in range(arity):
            # Arc flags can be adjacent to each other and to the next number.
            if op == 'A' and index in (3, 4):
                flag = tokens[i][0]
                if flag not in '01':
                    raise ValueError('Invalid arc flag')
                values.append(int(flag))
                tokens[i] = tokens[i][1:]
                if not tokens[i]:
                    i += 1
            else:
                values.append(float(tokens[i]))
                i += 1

        def coordinate(x, y):
            return (x + current[0], y + current[1]) if command.islower() else (x, y)

        if op in ('M', 'L'):
            end = coordinate(*values)
            result.append([0 if op == 'M' else 1, *end])
            if op == 'M':
                origin = end
                command = 'l' if command.islower() else 'L'
        elif op in ('H', 'V'):
            x, y = current
            value = values[0]
            end = (value + x if command.islower() else value, y) if op == 'H' else (x, value + y if command.islower() else value)
            result.append([1, *end])
        elif op in ('C', 'S'):
            if op == 'C':
                first = coordinate(*values[:2])
            else:
                first = tuple(2 * a - b for a, b in zip(current, control)) if previous in ('C', 'S') else current
            control = coordinate(*values[-4:-2])
            end = coordinate(*values[-2:])
            result.append([2, *first, *control, *end])
        elif op in ('Q', 'T'):
            control = coordinate(*values[:2]) if op == 'Q' else (tuple(2 * a - b for a, b in zip(current, control)) if previous in ('Q', 'T') else current)
            end = coordinate(*values[-2:])
            result.append([3, *control, *end])
        elif op == 'A':
            end = coordinate(*values[-2:])
            result.extend(arc(current, end, *values[:5]))
        current, previous = end, op
    return result


def validate_svg(root):
    for node in root.iter():
        tag = node.tag.split('}')[-1]
        if node.tag != '{http://www.w3.org/2000/svg}' + tag or tag not in ATTRIBUTES or set(node.attrib) - ATTRIBUTES[tag]:
            raise ValueError(f'Unsupported SVG element or attributes: {node.tag}, {node.attrib}')
        for key in ('fill', 'stroke'):
            if key in node.attrib and node.get(key) not in COLORS:
                raise ValueError(f'Unsupported {key}: {node.get(key)}')
        for key, expected in (
            ('color', 'currentColor'), ('mask-type', 'luminance'),
            ('maskUnits', 'userSpaceOnUse'), ('maskContentUnits', 'userSpaceOnUse'),
            ('clipPathUnits', 'userSpaceOnUse'), ('stroke-linecap', 'round'),
            ('stroke-linejoin', 'round'),
        ):
            if key in node.attrib and node.get(key) != expected:
                raise ValueError(f'Unsupported {key}: {node.get(key)}')
        for key in ('fill-rule', 'clip-rule'):
            if key in node.attrib and node.get(key) not in ('nonzero', 'evenodd'):
                raise ValueError(f'Unsupported {key}: {node.get(key)}')


def drawing(node, definitions, inherited_fill='black', inherited_stroke='none'):
    tag = node.tag.split('}')[-1]
    attrs = node.attrib.copy()
    fill = attrs.get('fill', inherited_fill)
    stroke = attrs.get('stroke', inherited_stroke)
    result = {}
    if 'transform' in attrs:
        match = re.fullmatch(r'translate\((' + NUMBER + r')(?:[ ,]+(' + NUMBER + r'))?\)', attrs['transform'])
        if not match:
            raise ValueError(f'Unsupported transform: {attrs["transform"]}')
        result['transform'] = [float(match[1]), float(match[2] or 0)]
    for key in ('mask', 'clip-path'):
        if key in attrs:
            definition = definitions[attrs[key][5:-1]]
            result['mask' if key == 'mask' else 'clip'] = drawing(definition, definitions)
    if tag in ('svg', 'g', 'mask', 'clipPath'):
        if tag == 'svg':
            box = list(map(float, attrs['viewBox'].split()))
            if box[:2] != [0, 0]:
                raise ValueError('Unsupported viewBox')
            result['viewport'] = [float(attrs.get('x', 0)), float(attrs.get('y', 0)), float(attrs['width']), float(attrs['height']), *box[2:]]
        if tag == 'mask':
            result['bounds'] = [float(attrs[k]) for k in ('x', 'y', 'width', 'height')]
        result['children'] = [drawing(child, definitions, fill, stroke) for child in node if child.tag.split('}')[-1] not in ('defs', 'mask', 'clipPath')]
    else:
        if tag == 'path':
            result['path'] = path_data(attrs['d'])
        elif tag == 'rect':
            result['rect'] = [float(attrs.get(k, 0)) for k in ('x', 'y', 'width', 'height', 'rx')]
        elif tag == 'circle':
            result['circle'] = [float(attrs[k]) for k in ('cx', 'cy', 'r')]
        else:
            raise ValueError(f'Unsupported SVG element: {tag}')
        result['fill'] = fill
        if stroke != 'none':
            result['stroke'] = stroke
            result['width'] = float(attrs.get('stroke-width', 1))
            result['roundCap'] = attrs.get('stroke-linecap') == 'round'
            result['roundJoin'] = attrs.get('stroke-linejoin') == 'round'
        if attrs.get('fill-rule') == 'evenodd' or attrs.get('clip-rule') == 'evenodd':
            result['evenOdd'] = True
    return result


def symbol(name):
    first, *rest = name.split('-')
    stem = first + ''.join(part[0].upper() + part[1:] for part in rest)
    return '`' + ('icon' + stem if stem[0].isdigit() else stem) + '`'


def generate():
    manifest = json.loads((ROOT / 'manifest.json').read_text())
    if manifest['license'] != 'MIT' or tuple(manifest['styles']) != STYLES or manifest['grid'] != 24 or manifest['iconCount'] != len(manifest['icons']):
        raise ValueError('Expected the free 24-unit manifest')
    names = set()
    symbols = set()
    catalog = ['// Generated by tool/generate.py. Do not edit.', '', 'public extension FosIcons {']
    for icon in sorted(manifest['icons'], key=lambda entry: entry['name']):
        name = icon['name']
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', name) or name in names or name in manifest['source']['excludedBrands'] or symbol(name) in symbols:
            raise ValueError(f'Invalid or duplicate icon: {name}')
        names.add(name)
        symbols.add(symbol(name))
        if set(icon['files']) != set(STYLES) or set(icon['sha256']) != set(STYLES):
            raise ValueError(f'Unexpected styles: {name}')
        catalog.append(f'    static let {symbol(name)} = FosIcons(name: "{name}")')
        for style in STYLES:
            relative = f'icons/{style}/{name}.svg'
            raw = (ROOT / relative).read_bytes()
            if icon['files'][style] != relative or hashlib.sha256(raw).hexdigest() != icon['sha256'][style]:
                raise ValueError(f'Manifest mismatch: {relative}')
            root = ET.fromstring(raw)
            if root.get('viewBox') != '0 0 24 24':
                raise ValueError(f'Invalid grid: {relative}')
            definitions = {node.get('id'): node for node in root.iter() if node.get('id')}
            try:
                validate_svg(root)
                data = drawing(root, definitions)
            except Exception as error:
                raise ValueError(relative) from error
            yield SOURCE / 'Artwork' / style / f'{name}.json', json.dumps(data, separators=(',', ':'), allow_nan=False) + '\n'
    for alias, target in sorted(manifest.get('iconAliases', {}).items()):
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', alias) or symbol(alias) in symbols or target not in names or alias in manifest['source']['excludedBrands']:
            raise ValueError(f'Invalid alias: {alias}')
        symbols.add(symbol(alias))
        catalog.append(f'    static let {symbol(alias)} = {symbol(target)}')
    yield SOURCE / 'Catalog.swift', '\n'.join(catalog + ['}', ''])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    expected = set()
    for path, content in generate():
        expected.add(path)
        if args.check:
            if not path.exists() or path.read_text() != content:
                parser.exit(1, f'Stale generated file: {path}\n')
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content)
    for path in (SOURCE / 'Artwork').rglob('*'):
        if path.is_file() and path not in expected:
            if args.check:
                parser.exit(1, f'Unexpected artwork: {path}\n')
            path.unlink()


if __name__ == '__main__':
    main()
