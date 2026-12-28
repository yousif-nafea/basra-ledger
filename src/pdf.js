// التقرير ينرسم صفحات A4 بالمتصفح نفسه (حتى العربي يطلع مضبوط) وينلف بملف PDF
const W=794,H=1123,M=44,S=2,INK='#10211d',SOFT='#5b6f69',LINE='#d5e0dc',DARK='#041d1c',LIME='#b9dc2a';
const F=(w,s)=>`${w} ${s}px Cairo,Tahoma,sans-serif`;
export function draw(r,logo){
 const pages=[];let c,x,y;
 const page=()=>{c=document.createElement('canvas');c.width=W*S;c.height=H*S;x=c.getContext('2d');x.scale(S,S);x.fillStyle='#fff';x.fillRect(0,0,W,H);x.direction='rtl';x.textAlign='right';x.textBaseline='alphabetic';pages.push(c);y=M};
 const put=(t,px,py,font,col,al)=>{x.font=font;x.fillStyle=col;x.textAlign=al||'right';x.fillText(t,px,py)};
 const wrap=(t,w,font)=>{x.font=font;const out=[];for(const part of String(t??'').split('\n')){let l='';for(let word of part.split(/\s+/)){
   while(x.measureText(word).width>w&&word.length>1){let k=word.length;while(k>1&&x.measureText(word.slice(0,k)).width>w)k--;if(l){out.push(l);l=''}out.push(word.slice(0,k));word=word.slice(k)}
   const n=l?l+' '+word:word;if(l&&x.measureText(n).width>w){out.push(l);l=word}else l=n}out.push(l)}return out};
 const need=h=>{if(y+h>H-60){page();return true}};
 page();
 x.fillStyle=DARK;x.fillRect(0,0,W,118);if(logo?.naturalWidth){const h=76;x.drawImage(logo,M,21,logo.naturalWidth*h/logo.naturalHeight,h)}
 put('التقرير الأسبوعي',W-M,56,F(900,28),'#fff');put(r.period,W-M,90,F(400,16),LIME);y=146;
 // الخلاصة
 const bw=(W-2*M-14)/2,box=r.boxes.map(b=>({...b,l:wrap(b.v,bw-28,F(700,19))}));
 for(let i=0;i<box.length;i+=2){const h=46+26*Math.max(...box.slice(i,i+2).map(b=>b.l.length));
  box.slice(i,i+2).forEach((b,k)=>{const rx=W-M-k*(bw+14);x.fillStyle=b.hi?'#eef6cf':'#f2f7f5';x.beginPath();x.rect(rx-bw,y,bw,h);x.fill();put(b.t,rx-14,y+25,F(400,14),SOFT);b.l.forEach((l,j)=>put(l,rx-14,y+53+26*j,F(700,19),b.bad?'#b3261e':INK))});y+=h+12}
 for(const t of r.tables){
  const tw=W-2*M,sum=t.cols.reduce((s,q)=>s+q.w,0),ws=t.cols.map(q=>q.w/sum*tw);
  const head=()=>{x.fillStyle=DARK;x.fillRect(M,y,tw,30);let rx=W-M;t.cols.forEach((q,i)=>{put(q.t,rx-8,y+20,F(700,13),'#fff');rx-=ws[i]});y+=30};
  need(130);y+=16;put(t.title,W-M,y+16,F(900,19),INK);y+=30;
  if(!t.rows.length){put(t.empty,W-M,y+16,F(400,15),SOFT);y+=30;continue}
  head();
  t.rows.forEach((row,n)=>{const f=F(400,13.5),cells=row.map((v,i)=>wrap(v,ws[i]-14,f)),h=12+20*Math.max(...cells.map(q=>q.length));if(need(h))head();
   if(n%2){x.fillStyle='#f6faf8';x.fillRect(M,y,tw,h)}let rx=W-M;cells.forEach((q,i)=>{q.forEach((l,j)=>put(l,rx-8,y+20+20*j,f,/^(خسارة|ما دفع|بعدني)/.test(row[i])?'#b3261e':INK));rx-=ws[i]});
   x.strokeStyle=LINE;x.lineWidth=1;x.beginPath();x.moveTo(M,y+h);x.lineTo(W-M,y+h);x.stroke();y+=h});
  if(t.foot){need(34);y+=24;put(t.foot,W-M,y,F(700,15),INK);y+=6}}
 if(r.note){for(const l of wrap(r.note,W-2*M,F(400,13))){need(22);y+=22;put(l,W-M,y,F(400,13),SOFT)}}
 pages.forEach((q,i)=>{x=q.getContext('2d');put('Basra EV Tech',W-M,H-26,F(700,12),SOFT);put(`صفحة ${i+1} من ${pages.length}`,M,H-26,F(400,12),SOFT,'left')});
 return pages}
export function pdf(pages){
 const enc=new TextEncoder,parts=[],off=[];let len=0;const add=b=>{if(typeof b==='string')b=enc.encode(b);parts.push(b);len+=b.length},obj=(n,f)=>{off[n]=len;add(n+' 0 obj\n');f();add('\nendobj\n')};
 add('%PDF-1.4\n%\u00e2\u00e3\n');const N=pages.length;
 obj(1,()=>add('<</Type/Catalog/Pages 2 0 R/Lang(ar)>>'));obj(2,()=>add(`<</Type/Pages/Count ${N}/Kids[${pages.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`));
 pages.forEach((c,i)=>{const a=3+i*3,jpg=Uint8Array.from(atob(c.toDataURL('image/jpeg',.9).split(',')[1]),q=>q.charCodeAt(0)),s='q 595.28 0 0 841.89 0 0 cm /I Do Q';
  obj(a,()=>add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${a+1} 0 R>>>>/Contents ${a+2} 0 R>>`));
  obj(a+1,()=>{add(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`);add(jpg);add('\nendstream')});
  obj(a+2,()=>add(`<</Length ${s.length}>>\nstream\n${s}\nendstream`))});
 const at=len,n=3+N*3;add(`xref\n0 ${n}\n0000000000 65535 f \n`);for(let i=1;i<n;i++)add(String(off[i]).padStart(10,'0')+' 00000 n \n');add(`trailer\n<</Size ${n}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`);
 return new Blob(parts,{type:'application/pdf'})}
