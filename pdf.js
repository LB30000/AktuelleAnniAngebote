// Macht aus Rezepten und Einkaufsliste ein PDF im Hochformat, ein Rezept je Seite (gut lesbar auf dem Handy, druckbar).
// KochPDF({rezepte:[{n,meta,preis,fuer,bild,angebot:[[text,klein,preis]],sonst:[],schritte:[],tipp,werte}], liste:{unter,gruppen:[[name,[[text,klein,preis]]]]}, stand}) liefert einen Blob.
window.KochPDF=async({rezepte=[],liste,stand})=>{
 if(!window.jspdf)await new Promise((ok,nein)=>{const s=document.createElement('script');s.src='jspdf.js';s.onload=ok;s.onerror=()=>{s.remove();nein(Error('pdf'))};document.head.append(s)});
 const W=420,H=790,R=30,B=W-2*R,INK='#1f3a26',DIM='#566a58',GR='#2f7d3a',LIN='#dce8cf',d=new window.jspdf.jsPDF({unit:'pt',format:[W,H],compress:true});
 let y=0,erste=true;
 // Die eingebaute Schrift kennt nur westeuropäische Zeichen
 const s=t=>String(t).replace(/[\u00a0\u202f\u2009]/g,' ').replace(/[„“”]/g,'"').replace(/[‚’]/g,"'").replace(/[‐‑]/g,'-');
 const stil=(g,f,c)=>{d.setFont('helvetica',f);d.setFontSize(g);d.setTextColor(c)};
 const neu=()=>{if(!erste)d.addPage([W,H]);erste=false;d.setFillColor('#fffef9');d.rect(0,0,W,H,'F');y=R+8};
 const platz=h=>{if(y+h>H-42)neu()};
 const absatz=(t,g,f='normal',c=INK,x=R,b=B)=>{stil(g,f,c);for(const z of d.splitTextToSize(s(t),b)){platz(g*1.35);stil(g,f,c);d.text(z,x,y+g*.8);y+=g*1.35}};
 const kopf=t=>{y+=10;platz(46);stil(14,'bold',GR);d.text(s(t),R,y+11);y+=21};
 const reihe=([t,k,p],kasten)=>{const x=R+(kasten?20:0),b=B-(kasten?20:0)-(p?52:0);stil(11,'bold',INK);const a=d.splitTextToSize(s(t),b);stil(9,'normal',DIM);const u=k?d.splitTextToSize(s(k),b):[];const h=a.length*14+u.length*11.5+9;platz(h);
  if(kasten){d.setDrawColor(GR);d.setLineWidth(1.1);d.roundedRect(R,y+3,11,11,2.5,2.5,'S')}
  stil(11,'bold',INK);a.forEach((z,i)=>d.text(z,x,y+12+i*14));stil(9,'normal',DIM);u.forEach((z,i)=>d.text(z,x,y+10+a.length*14+i*11.5));
  if(p){stil(11,'normal',INK);d.text(s(p),W-R,y+12,{align:'right'})}
  y+=h;d.setDrawColor(LIN);d.setLineWidth(.7);d.line(R,y-3,W-R,y-3)};
 if(liste){neu();d.setFillColor('#bfe596');d.rect(0,0,W,76,'F');stil(26,'bold',INK);d.text('Einkaufsliste',R,42);stil(10.5,'normal',INK);d.text(s(liste.unter),R,60);y=84;
  for(const[n,l]of liste.gruppen){kopf(n);l.forEach(r=>reihe(r,true))}}
 for(const r of rezepte){neu();
  if(r.bild){d.addImage(r.bild,'JPEG',0,0,W,210);y=222}
  absatz(r.n,21,'bold');y+=2;absatz(r.meta,10.5,'normal',DIM);absatz(r.preis,10.5,'bold',GR);
  kopf(`Zutaten für ${r.fuer}`);r.angebot.forEach(z=>reihe(z));if(r.sonst.length){y+=5;absatz('Außerdem: '+r.sonst.join(', '),10.5)}
  kopf('Zubereitung');r.schritte.forEach((t,i)=>{stil(11.5,'normal',INK);const z=d.splitTextToSize(s(t),B-22);platz(Math.min(z.length,4)*15.5+6);stil(12,'bold',GR);d.text(String(i+1),R,y+10);absatz(t,11.5,'normal',INK,R+22,B-22);y+=6});
  if(r.tipp){y+=4;absatz('Tipp: '+r.tipp,10.5,'normal',DIM)}
  if(r.werte){y+=6;absatz(r.werte,9,'normal',DIM)}}
 const n=d.getNumberOfPages();for(let i=1;i<=n;i++){d.setPage(i);stil(8,'normal',DIM);d.text(s(stand),R,H-18);d.text(`${i} / ${n}`,W-R,H-18,{align:'right'})}
 return d.output('blob')};
