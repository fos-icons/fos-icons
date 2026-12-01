import sys, json, re, skia, urllib.request
sys.path.insert(0, '.')
from duotone_v2 import Flat, files, union_all, SZ
R = '/Users/joelm4/Sandbox/fos-icons'
name = sys.argv[1]; res = json.load(open(f'restore-{name}.json'))['result']
# manifest
mp = f'{R}/manifest.json'; txt = open(mp).read(); m = json.loads(txt)
icon = next(i for i in m['icons'] if i['name'] == name)
icon['componentSet'] = res['set']
for st in ('regular', 'filled', 'duocolor', 'duotone'):
    icon['source'][st] = res['vars'][f'Style={st.capitalize()}, Size=24']
open(mp, 'w').write(json.dumps(m, indent=2, ensure_ascii=False) + ('\n' if txt.endswith('\n') else ''))
# tint positions
fix = {}
for z in (16, 24, 32, 48, 64):
    SZ[0] = z
    T = union_all([p for p, paint, o in Flat(files(name, z)['duotone']).shapes if 0 < o < 1])
    b = T.computeTightBounds(); fix[res['vars'][f'Style=Duocolor, Size={z}']] = [b.left(), b.top()]
code = f"""const F={json.dumps(fix)};const out=[];for(const [id,[x,y]] of Object.entries(F)){{const v=await figma.getNodeByIdAsync(id);const fr=v.children.find(c=>c.name==='Tint');const t=fr&&fr.children[0];if(!t)continue;
const bb=t.absoluteBoundingBox, vb=v.absoluteBoundingBox; t.x+=x-(bb.x-vb.x); t.y+=y-(bb.y-vb.y); out.push([id,t.x.toFixed(2),t.y.toFixed(2)]);}}return out;"""
r = urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:9231/run?timeout=30000', data=code.encode(), method='POST'))
print(json.load(r)['result'].get('result'))
