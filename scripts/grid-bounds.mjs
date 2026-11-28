// Report each icon's drawn bounds on the 24px grid, per style, and flag any
// that reach into the 2px padding (OUT). Usage:
//   npm run grid -- icons save edit
// (the icons folder, then icon names).
import {Resvg} from '@resvg/resvg-js'; import fs from 'fs';
const root=process.argv[2]; const names=process.argv.slice(3);
for (const n of names) for (const st of ['regular','filled','duotone','duocolor']) {
  const f=`${root}/${st}/${n}.svg`; if(!fs.existsSync(f)) continue;
  const s=fs.readFileSync(f,'utf8').replace(/var\(--[\w-]+,\s*(#[0-9a-fA-F]+)\)/g,'$1');
  const img=new Resvg(s,{fitTo:{mode:'width',value:480}}).render(); const px=img.pixels, W=img.width, k=W/24;
  let x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(let y=0;y<img.height;y++)for(let x=0;x<W;x++) if(px[(y*W+x)*4+3]>40){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  const b=[x0/k,y0/k,(x1+1)/k,(y1+1)/k].map(v=>+v.toFixed(2));
  const out=b[0]<1.95||b[1]<1.95||b[2]>22.05||b[3]>22.05;
  console.log(`${out?'OUT ':'ok  '}${n.padEnd(24)} ${st.padEnd(9)} x ${b[0]}–${b[2]} y ${b[1]}–${b[3]}  cx ${((b[0]+b[2])/2).toFixed(2)} cy ${((b[1]+b[3])/2).toFixed(2)}`);
}
