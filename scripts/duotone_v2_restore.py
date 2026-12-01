import sys, re, json, skia, urllib.request
sys.path.insert(0, '.')
from duotone_v2 import Flat, files, union_all, figma_d, rule, SZ
R = '/Users/joelm4/Sandbox/fos-icons'
name, template = sys.argv[1], sys.argv[2]
m = json.load(open(f'{R}/manifest.json')); icon = next(i for i in m['icons'] if i['name'] == name)
tpl = next(i for i in m['icons'] if i['name'] == template)['componentSet']
SW = {16: 1, 24: 1.25, 32: 1.5, 48: 2, 64: 2.5}
spec = {}
for z in (16, 24, 32, 48, 64):
    for st in ('regular', 'filled', 'duocolor'):
        f = f'{R}/icons/{st}/{name}.svg' if z == 24 else f'{R}/icons/{z}/{st}/{name}.svg'
        s = open(f).read()
        s = re.sub(r'var\(--fos-secondary,\s*#[0-9A-Fa-f]+\)', '#654321', s)
        s = re.sub(r'var\(--fos-primary,\s*#[0-9A-Fa-f]+\)', '#123456', s)
        s = s.replace('currentColor', '#123456')
        s = re.sub(r'<svg([^>]*?) color="[^"]*"', r'<svg\1', s)
        spec[f'{st}|{z}'] = s
    SZ[0] = z
    if name == template:  # in-place redraw: tint = new filled silhouette
        T = union_all([p for p, paint, o in Flat(files(name, z)['filled']).shapes if o > 0])
    else:
        T = union_all([p for p, paint, o in Flat(files(name, z)['duotone']).shapes if 0 < o < 1])
    spec[f'tint|{z}'] = [figma_d(T), rule(T)]
code = f"""
const SPEC={json.dumps(spec)};
const NAME={json.dumps(name)}, CAT={json.dumps(icon['category'])};
const MONO=await figma.variables.getVariableByIdAsync('VariableID:1:1429');
const PRI=await figma.variables.getVariableByIdAsync('VariableID:48:36636');
const SEC=await figma.variables.getVariableByIdAsync('VariableID:48:36637');
const SWV=await figma.variables.getVariableByIdAsync('VariableID:54:75989');
const TINT=await figma.variables.getVariableByIdAsync('VariableID:344:64685');
const tpl=await figma.getNodeByIdAsync('{tpl}');
const INPLACE=NAME===tpl.name; const set=INPLACE?tpl:tpl.clone(); if(!INPLACE){{ set.name=NAME; tpl.parent.appendChild(set); }}
if(!INPLACE) for(const k of set.getPluginDataKeys()) set.setPluginData(k,'');
set.setPluginData('canonicalName',NAME); set.setPluginData('category',CAT);
if(!INPLACE) set.description='';
const bind=(p,v)=>figma.variables.setBoundVariableForPaint(p,'color',v);
const hex=c=>Math.round(c.r*255)*65536+Math.round(c.g*255)*256+Math.round(c.b*255);
const out={{}};
for(const v of set.children){{
  const mm=v.name.match(/Style=(\\w+), Size=(\\d+)/); const st=mm[1].toLowerCase(), z=+mm[2];
  v.setPluginData('dv2',''); v.setPluginData('dv2tint','');
  for(const c of [...v.children]) c.remove();
  if(st==='duotone'){{ out[v.name]=v.id; continue; }}
  const imp=figma.createNodeFromSvg(SPEC[st+'|'+z]);
  const sc=z/imp.width; if(Math.abs(sc-1)>1e-3) imp.rescale(sc);
  for(const c of [...imp.children]) v.appendChild(c);
  imp.remove();
  for(const n of v.findAll(n=>'fills' in n)){{
    const main = st==='duocolor'?PRI:MONO;
    if(Array.isArray(n.fills)&&n.fills.length) n.fills=n.fills.map(p=>p.type==='SOLID'?bind(p,hex(p.color)===0x654321?SEC:main):p);
    if(Array.isArray(n.strokes)&&n.strokes.length){{
      n.strokes=n.strokes.map(p=>p.type==='SOLID'?bind(p,hex(p.color)===0x654321?SEC:main):p);
      try{{ n.setBoundVariable('strokeWeight',SWV); }}catch(e){{}}
    }}
  }}
  if(st==='duocolor'){{
    const [d,r]=SPEC['tint|'+z];
    const fr=figma.createFrame(); fr.name='Tint'; fr.fills=[]; fr.resize(z,z); fr.clipsContent=false; v.insertChild(0,fr); fr.x=0; fr.y=0;
    if(d){{ const t=figma.createVector(); fr.appendChild(t); t.vectorPaths=[{{windingRule:r,data:d}}]; t.strokes=[]; t.fills=[bind({{type:'SOLID',color:{{r:0,g:0,b:0}}}},PRI)];
      const bb=t.absoluteBoundingBox, fb=fr.absoluteBoundingBox; }}
    fr.setBoundVariable('opacity',TINT); v.setPluginData('dv2tint','1');
  }}
  out[v.name]=v.id;
}}
if(INPLACE) return {{set:set.id,vars:out}};
// place at next free slot in the category frame
const par=set.parent; const sib=par.children.filter(c=>c.type==='COMPONENT_SET'&&c!==set);
const last=sib.reduce((a,b)=>(b.y>a.y||(b.y===a.y&&b.x>a.x))?b:a);
const xs=[...new Set(sib.map(c=>Math.round(c.x)))].sort((a,b)=>a-b); const step=xs.length>1?xs[1]-xs[0]:128;
let nx=last.x+step, ny=last.y; if(nx+set.width>par.width){{nx=xs[0]; ny=last.y+(sib.find(c=>c.y>last.y-1)?step*0+ (last.height+16):0);}}
set.x=nx; set.y=ny; if(set.y+set.height>par.height) par.resize(par.width,set.y+set.height+24);
return {{set:set.id,parent:par.name,x:set.x,y:set.y,vars:out}};
"""
r = urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:9231/run?timeout=60000', data=code.encode(), method='POST'))
res = json.load(r)['result']; print(json.dumps(res)[:1500])
json.dump(res, open(f'restore-{name}.json', 'w'))
