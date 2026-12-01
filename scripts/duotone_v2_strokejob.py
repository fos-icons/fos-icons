"""strokejob.py name style -> push repo paths into Figma variant vectors (matched by bbox centre), keep paints/bindings."""
import sys, re, json, skia, urllib.request
sys.path.insert(0, '.')
from duotone_v2 import parse_d, figma_d
name, style = sys.argv[1], sys.argv[2]
R = '/Users/joelm4/Sandbox/fos-icons'
m = json.load(open(f'{R}/manifest.json')); set_id = next(i for i in m['icons'] if i['name'] == name)['componentSet']
D = {}
for z in (16, 24, 32, 48, 64):
    s = open(f'{R}/icons/{style}/{name}.svg' if z == 24 else f'{R}/icons/{z}/{style}/{name}.svg').read()
    tr = re.search(r'translate\((-?[\d.]+)[ ,](-?[\d.]+)\)', s); tx, ty = (float(tr.group(1)), float(tr.group(2))) if tr else (0, 0)
    out = []
    for tag in re.findall(r'<path[^>]*>', s):
        d = re.search(r' d="([^"]+)"', tag).group(1)
        p = parse_d(d); mt = skia.Matrix(); mt.setTranslate(tx, ty); p.transform(mt)
        b = p.computeTightBounds()
        out.append([figma_d(p), 'EVENODD' if 'evenodd' in tag else 'NONZERO', (b.left() + b.right()) / 2, (b.top() + b.bottom()) / 2, b.left(), b.top()])
    D[z] = out
title = style.capitalize()
code = f"""const D={json.dumps(D)};const set=await figma.getNodeByIdAsync('{set_id}');const out=[];
for(const z of [16,24,32,48,64]){{const v=set.children.find(c=>c.name==='Style={title}, Size='+z);
 const vecs=v.findAll(n=>n.type==='VECTOR'&&!/tint/i.test(n.parent.name));
 const used=new Set();
 for(const n of vecs){{const bb=n.absoluteBoundingBox, vb=v.absoluteBoundingBox; const cx=bb.x-vb.x+bb.width/2, cy=bb.y-vb.y+bb.height/2;
  let best=-1,bd=1e9; D[z].forEach((p,i)=>{{if(used.has(i))return; const dd=Math.hypot(p[2]-cx,p[3]-cy); if(dd<bd){{bd=dd;best=i;}}}});
  if(best<0) continue; used.add(best);
  const cap=n.strokeCap, join=n.strokeJoin;
  // origin of n's parent relative to variant
  let ox=0,oy=0,q=n.parent; while(q&&q!==v){{ox+=q.x;oy+=q.y;q=q.parent;}}
  n.relativeTransform=[[1,0,-ox],[0,1,-oy]];
  n.vectorPaths=[{{windingRule:D[z][best][1],data:D[z][best][0]}}];
  {{const bb2=n.absoluteBoundingBox, vb2=v.absoluteBoundingBox; n.x+=D[z][best][4]-(bb2.x-vb2.x); n.y+=D[z][best][5]-(bb2.y-vb2.y);}}
  if(n.strokes.length){{n.strokeCap=cap==='NONE'?'ROUND':cap; n.strokeJoin=join==='MITER'?'ROUND':join;}}
  out.push([z,n.name,best,bd.toFixed(2)]);}}
 if(used.size!==D[z].length) out.push([z,'UNMATCHED',D[z].length-used.size]);}}
return out;"""
r = urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:9231/run?timeout=30000', data=code.encode(), method='POST'))
print(json.dumps(json.load(r)['result'].get('result')))
