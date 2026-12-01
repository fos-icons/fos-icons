"""filledjob.py name : replace Filled variants with repo SVG (normalised) as one vector; paint copied from any existing Filled vector."""
import sys, re, json, skia, urllib.request
sys.path.insert(0, '.')
from duotone_v2 import parse_d, figma_d
name = sys.argv[1]; R = '/Users/joelm4/Sandbox/fos-icons'
m = json.load(open(f'{R}/manifest.json')); set_id = next(i for i in m['icons'] if i['name'] == name)['componentSet']
D = {}
for z in (16, 24, 32, 48, 64):
    s = open(f'{R}/icons/filled/{name}.svg' if z == 24 else f'{R}/icons/{z}/filled/{name}.svg').read()
    out = []
    for tag in re.findall(r'<path[^>]*>', s):
        tr = re.search(r'translate\((-?[\d.]+)[ ,](-?[\d.]+)\)', tag) or re.search(r'<g transform="translate\((-?[\d.]+)[ ,](-?[\d.]+)\)', s)
        p = parse_d(re.search(r' d="([^"]+)"', tag).group(1))
        if tr: mt = skia.Matrix(); mt.setTranslate(float(tr.group(1)), float(tr.group(2))); p.transform(mt)
        b = p.computeTightBounds(); out.append([figma_d(p), 'EVENODD' if 'evenodd' in tag else 'NONZERO', b.left(), b.top()])
    D[z] = out
code = f"""const D={json.dumps(D)};const set=await figma.getNodeByIdAsync('{set_id}');const out=[];
let paint=null; for(const v of set.children.filter(c=>/Style=Filled/.test(c.name))){{const x=v.findOne(n=>n.type==='VECTOR'&&n.fills.length); if(x){{paint=x.fills;break;}}}}
for(const z of [16,24,32,48,64]){{const v=set.children.find(c=>c.name==='Style=Filled, Size='+z);
 const vec=figma.createVector(); vec.vectorPaths=D[z].map(([data,r,_x,_y])=>({{windingRule:r,data}}));
 for(const c of [...v.children]) c.remove(); v.appendChild(vec); vec.name='Vector';
 vec.strokes=[]; vec.fills=paint; vec.constraints={{horizontal:'SCALE',vertical:'SCALE'}};
 {{const L=Math.min(...D[z].map(p=>p[2])),T=Math.min(...D[z].map(p=>p[3])); const bb=vec.absoluteBoundingBox, vb=v.absoluteBoundingBox; vec.x+=L-(bb.x-vb.x); vec.y+=T-(bb.y-vb.y);}}
 out.push([z,vec.x.toFixed(2),vec.y.toFixed(2),vec.width.toFixed(2)]);}}
return out;"""
r = urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:9231/run?timeout=30000', data=code.encode(), method='POST'))
print(json.dumps(json.load(r)['result']))
