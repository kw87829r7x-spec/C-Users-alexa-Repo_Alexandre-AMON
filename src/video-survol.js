// Survol dynamique : caméra libre, lissée dans le temps.
// node src/video-survol.js <page.html> <dossier images> <cache tuiles> [images/s] [part i/n] [t seul, ...]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFile}=require('child_process');
const [,,html,out,cache,fps='30',part='0/1',only]=process.argv;const [pi,pn]=part.split('/').map(Number);
for(const d of[out,cache])fs.mkdirSync(d,{recursive:true});
const dl=(u,f)=>new Promise((ok,ko)=>{const t=f+'.'+process.pid+Math.random();execFile('curl',['-sSf','--retry','6','--retry-all-errors','-m','30','-o',t,u],e=>{if(e)return ko(e);fs.renameSync(t,f);ok()})});
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
p.on('pageerror',e=>console.log('ERR',e.message));let bad=0;
await p.route(/^https:/,async r=>{const u=r.request().url(),f=path.join(cache,crypto.createHash('md5').update(u).digest('hex'));
 try{if(!fs.existsSync(f))await dl(u,f);await r.fulfill({body:fs.readFileSync(f),contentType:/png/.test(u)?'image/png':'image/jpeg',headers:{'access-control-allow-origin':'*'}})}catch(e){bad++;console.log('TUILE',u.slice(-60));await r.abort()}});
await p.goto('file://'+path.resolve(html));
await p.waitForFunction(()=>days.length>0&&map.getLayer('done'));
await p.addStyleTag({content:`#info,#bar,.maplibregl-control-container{display:none}
#v{position:fixed;inset:0;pointer-events:none;color:#1d2a26}#v>div{position:absolute;left:28px;right:28px;background:#fffffff2;border-radius:10px;padding:14px 18px}
#v1{top:64px;padding:10px 16px!important}#v1 b{display:block;font-size:26px;line-height:1.15}#v1 span{font-size:19px;font-variant-numeric:tabular-nums}
#v2{bottom:120px;height:84px;padding:10px 16px!important}#v2 canvas{width:100%;height:64px;display:block}
#v3{top:64px;text-align:center;font-size:21px;padding:24px!important}#v3 b{display:block;font-size:34px;line-height:1.15;margin-bottom:8px}
#v i{position:absolute;bottom:100px;left:28px;font:11px system-ui;color:#1d2a26;text-shadow:0 0 3px #fff,0 0 3px #fff}
.maplibregl-marker{opacity:1!important}.lab{transform-origin:50% 100%;background:#1d2a26;color:#fff;font:600 15px system-ui;padding:4px 9px;border-radius:5px;white-space:nowrap}`});
await p.evaluate(()=>{window.EX=1.75;const COR=[5.5269,45.0318];
 const v=document.createElement('div');v.id='v';v.innerHTML='<div id="v1"><b></b><span></span></div><div id="v2"></div><div id="v3"></div><i>© IGN TOP25 · Relief : Mapzen / AWS Terrain Tiles</i>';document.body.append(v);const cv=$('prof');$('v2').append(cv);
 // tuiles un niveau plus fin : texte net en 1080 px de large
 map.addSource('scan2',{type:'raster',tiles:[B.scan[0]],tileSize:128,maxzoom:16});map.addLayer({id:'scan2',type:'raster',source:'scan2',paint:{'raster-fade-duration':0}},'shade');map.setLayoutProperty('scan','visibility','none');map.setPaintProperty('shade','hillshade-exaggeration',.22);
 // en vue rapprochée, même échelle (1:25 000) jusqu'à l'horizon
 const TP=Object.getPrototypeOf(map.transform),ct=TP.coveringTiles;TP.coveringTiles=function(o){const base=ct.call(this,o);if(o.tileSize!=128||this.zoom<=12.5||!base.length)return base;
  // sélection propre au survol : 1:25 000 partout dans le champ, jusqu'à 22 km
  const Id=base[0].constructor,rad=Math.PI/180,la=this.center.lat,c=Math.cos(la*rad),mp=78271.5*c/2**this.zoom,tv=Math.tan(36.87/2*rad),D=this.height/2/tv*mp,th=this.width/this.height*tv,p=this.pitch*rad,b=this.bearing*rad,ez=this.elevation;
  const mx=l=>(l+180)/360,my=l=>(1-Math.asinh(Math.tan(l*rad))/Math.PI)/2,W=40075016*c,X0=mx(this.center.lng),Y0=my(la),out=[];
  const see=(z,x,y)=>{const n=2**z,sz=W/n*.75,dx=((x+.5)/n-X0)*W,dn=-((y+.5)/n-Y0)*W,sx=dx*Math.cos(b)-dn*Math.sin(b),fy=dx*Math.sin(b)+dn*Math.cos(b);let lo=9,hi=-9,ok=false,dep=1e9;
   for(const h of[200,2400]){const up=h*EX-ez,d=Math.max(300,D+fy*Math.sin(p)-up*Math.cos(p)),ys=fy*Math.cos(p)+up*Math.sin(p);if(D+fy*Math.sin(p)-up*Math.cos(p)<-sz)continue;lo=Math.min(lo,(ys-sz)/d/tv);hi=Math.max(hi,(ys+sz)/d/tv);if(Math.abs(sx)-sz<d*th)ok=true;dep=Math.min(dep,d)}
   return ok&&lo<1.05&&hi>-1.05?dep:0};
  const n=2**15,r=Math.ceil(24000/(W/n)),tx=Math.floor(X0*n),ty=Math.floor(Y0*n);
  for(let x=tx-r;x<=tx+r;x++)for(let y=ty-r;y<=ty+r;y++){const d=see(15,x,y);if(!d||d>22000)continue;
   if(this.zoom+2-Math.log2(d/D)>15.4){for(let i=0;i<4;i++){const u=x*2+(i&1),v=y*2+(i>>1);if(see(16,u,v))out.push([d,new Id(16,0,16,u,v)])}}else out.push([d,new Id(15,0,15,x,y)])}
  window.NT=out.length;return out.sort((a,b)=>a[0]-b[0]).map(q=>q[1])};
 const T=P[P.length-1][3],top=P.reduce((a,q)=>q[2]>a[2]?q:a);

 ends.forEach(m=>m.remove());map.setTerrain({source:'dem',exaggeration:EX});for(const l of['all','allc'])map.setPaintProperty(l,'line-opacity',.3);
 map.setLayoutProperty('scan','visibility','visible');map.setSky({'sky-color':'#7fb2e0','horizon-color':'#e3eef5','fog-color':'#e3eef5','fog-ground-blend':.75,'horizon-fog-blend':.6,'sky-horizon-blend':.7});
 const near=(x,y)=>P.reduce((a,q)=>Math.hypot((q[0]-x)*.71,q[1]-y)<Math.hypot((a[0]-x)*.71,a[1]-y)?q:a);
 const cor=near(COR[0],COR[1]),k1=days[0].b,k2=days[1].b;
 // points forts : km, nom, temps d'arrêt (s), ralenti, zoom en plus, rotation (degrés)
 const W=[[0,'Die',.3,1.2,.3,20],[k1,'Cabane de Pré Peyret',2.2,2,.75,75],[top[3],'Grand Veymont · 2 341 m',1.2,3.2,.55,-95],[k2,'Bivouac',2.2,2,.75,70],[cor[3],'Corrençon-en-Vercors',0,1,.25,-35],[T,'Villard-de-Lans',.6,1.5,.5,45]];
 const labs=W.map(w=>{const e=document.createElement('div'),i=document.createElement('div');i.className='lab';i.textContent=w[1];e.append(i);const q=at(w[0]);new maplibregl.Marker({element:e,anchor:'bottom',offset:[0,-16]}).setLngLat([q[0],q[1]]).addTo(map);return i});
 const ease=x=>x*x*x*(x*(6*x-15)+10),cl=x=>Math.min(1,Math.max(0,x)),F=60,ti=2.2,tz=2.8,TRAJ=42;
 // temps passé par km : la vitesse tombe près des points forts et remonte entre eux
 const dk=.02,n=Math.round(T/dk),tau=[0];for(let i=1;i<=n;i++){const k=i*dk;tau.push(tau[i-1]+1+W.reduce((s,w)=>s+w[3]*Math.exp(-(((k-w[0])/.9)**2)/2),0))}
 const f=TRAJ/tau[n];const stops=W.map(w=>({k:w[0],t:tau[Math.min(n,Math.round(w[0]/dk))]*f,h:w[2]}));
 let ac=0;for(const s of stops){s.a=s.t+ac;ac+=s.h;s.b=s.t+ac}
 const dur=TRAJ+ac,kt=t=>{let h=0;for(const s of stops){if(t>=s.b)h+=s.h;else if(t>s.a)return s.k;else break}const x=cl((t-h)/TRAJ)*tau[n];let a=0,b=n;while(a<b){const m=(a+b)>>1;tau[m]<x?a=m+1:b=m}const i=Math.max(1,a);return Math.min(T,(i-1+(x-tau[i-1])/(tau[i]-tau[i-1]))*dk)};
 // caméra calculée image par image puis lissée dans le temps : elle coupe les virages
 const M=Math.ceil(dur*F),pad=0,K=[],X=[],Y=[],E=[],H=[],Z=[],R=[],V=[];
 // plongées au ras du relief : km, largeur, force
 const DIVE=[[14.6,2,1],[33.3,1.9,1.1],[37,1,.55],[51,1.4,.45]];let pv=null;
 for(let i=0;i<=M;i++){const t=i/F,k=kt(t);K.push(k);const p=at(k);X.push(p[0]);Y.push(p[1]);E.push(p[2]);
  const a=at(Math.max(0,k-2.5)),b=at(Math.min(T,k+3.5));let h=Math.atan2((b[0]-a[0])*Math.cos(a[1]*Math.PI/180),b[1]-a[1])*180/Math.PI;h=pv==null?h:pv+((h-pv+540)%360+360)%360-180;pv=h;H.push(h);
  let z=0,o=0;stops.forEach((s,j)=>{const m=(s.a+s.b)/2,d=(t-m)/(1.5+s.h/2);z+=W[j][4]*Math.exp(-d*d/2);o+=W[j][5]*(1/(1+Math.exp(-(t-m)/(.75+s.h/4)))-.5)*Math.exp(-(((t-m)/4.5)**2)/2)*1.6});
  const v=Math.min(1,DIVE.reduce((s,d)=>s+d[2]*Math.exp(-(((k-d[0])/d[1])**4)/2),0));V.push(v);Z.push(z*(1-.35*v)+.85*v);R.push(o+9*Math.sin(t*.55))}
 const sm=(A,sec)=>{let B=A;const w=Math.round(sec*F);for(let r=0;r<3;r++){const S=[0];for(let i=-w;i<=M+w;i++)S.push(S[S.length-1]+B[Math.min(M,Math.max(0,i))]);B=B.map((_,i)=>(S[i+2*w+1]-S[i])/(2*w+1))}return B};
 const cx=sm(X,.75),cy=sm(Y,.75),ce=sm(E,.9),ch=sm(H,1.3),cz=sm(Z,.4),cr=sm(R,.4),cd=sm(V,.7),pk=(A,t)=>{const x=Math.min(M-1e-6,Math.max(0,t*F)),i=Math.floor(x);return A[i]+(A[i+1]-A[i])*(x-i)};
 const bb=new maplibregl.LngLatBounds();P.forEach(q=>bb.extend([q[0],q[1]]));const o=map.cameraForBounds(bb,{padding:{top:270,bottom:270,left:50,right:50}});
 const ov=(t,s)=>({c:[o.center.lng,o.center.lat],z:o.zoom-.05,p:32,b:s+t*5,e:1200});
 const fol=t=>({c:[pk(cx,t),pk(cy,t)],z:12.95+pk(cz,t),p:56+15.5*pk(cd,t),b:pk(ch,t)+pk(cr,t),e:pk(ce,t)});
 const wrap=d=>((d+540)%360+360)%360-180;
 const mix=(a,b,f)=>{const S=2**(f*(b.z-a.z)),u=(1-1/S)/(1-2**(a.z-b.z)),m=(x,y,g)=>x+(y-x)*g;return{c:[m(a.c[0],b.c[0],u),m(a.c[1],b.c[1],u)],z:m(a.z,b.z,f),p:m(a.p,b.p,f),b:a.b+wrap(b.b-a.b)*f,e:m(a.e,b.e,f)}};
 const t0=ti+tz,t5=t0+dur,t6=t5+3,t7=t6+3;window.DUR=t7;
 const LIEU=['Die','Pré Peyret','Tête de Cognaux','Villard-de-Lans'],DATE=['lundi 24 août','mardi 25 août','mercredi 26 août'];
 const CAM=window.CAM=t=>{const tr=Math.min(dur,Math.max(0,t-t0));
  if(t<t0){const g=ease(cl((t-ti)/tz));return g?mix(ov(t,-14),fol(0),g):ov(t,-14)}
  if(t>t5){const g=ease(cl((t-t5)/3));return mix(fol(dur),ov(t-t5,-20),g)}return fol(tr)};
 window.KT=t=>kt(Math.min(dur,Math.max(0,t-t0)));window.INFO={dur:DUR,stops:stops.map(s=>[+(s.a+t0).toFixed(1),+(s.b+t0).toFixed(1)])};
 let fresh=true;map.on('data',e=>{if(e.dataType=='source'&&e.tile&&/scan|dem|hill/.test(e.sourceId))fresh=true});
 const g=days.map(d=>gain(d.ia,d.ib));
 window.VF=t=>{const c=CAM(t),k=KT(t),tr=t-t0;let card='';
  if(t<ti+.6)card=`<b>Traversée du Vercors</b>Die → Villard-de-Lans<br>${fmt(T)} km en ${days.length} jours<br>24 – 26 août 2026`;
  else if(t>=t6-.4)card=`<b>Arrivée à Villard-de-Lans</b>${fmt(T)} km · +2 967 m · −2 475 m`;
  else for(const [i,x] of [[1,'<b>Nuit à Pré Peyret</b>Cabane · 16 h 00 → 8 h 11'],[3,'<b>Bivouac</b>Tête de Cognaux · 18 h 37 → 6 h 02']])if(tr>=stops[i].a&&tr<stops[i].b)card=x;
  // l'étape suivante commence en quittant la nuit
  const j=tr<stops[1].b?0:tr<stops[3].b?1:2,d=days[j];pos=Math.min(Math.max(k,d.a+(j?1e-6:0)),d.b-(j<2?1e-6:0));draw();
  const wide=Math.max(1-ease(cl((t-ti)/tz)),t>t5?ease(cl((t-t5)/3)):0);
  labs.forEach((e,i)=>{const s=stops[i],q=Math.max(i==4?0:wide,ease(cl((tr-s.a+1.6)/.5))*(1-ease(cl((tr-s.b-1.6)/.5))));e.style.transform=`scale(${q})`});
  $('v1').innerHTML=`<b>Jour ${j+1} · ${DATE[j]}</b><span>${LIEU[j]} → ${LIEU[j+1]}<br>${(pos-d.a).toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1})} / ${fmt(d.b-d.a)} km · ${Math.round(at(pos)[2]).toLocaleString('fr-FR')} m</span>`;
  $('v1').style.visibility=t<t0-.4||t>=t5+.6||card?'hidden':'visible';$('v3').innerHTML=card;$('v3').style.display=card?'block':'none';
  map.jumpTo({center:c.c,zoom:c.z,pitch:c.p,bearing:c.b});map._elevationFreeze=true;map.transform.elevation=c.e*EX;
  const idle=()=>new Promise(r=>{map.once('idle',r);map.triggerRepaint()});
  // second passage : on redessine la carte drapée une fois toutes les tuiles arrivées, puis on recale les repères
  return idle().then(()=>{if(!fresh||!window.TWICE)return;map.terrain.sourceCache.freeRtt();return idle().then(()=>{fresh=false})}).then(()=>{map.fire('move');return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})};
 console.log(g);
});
console.log(JSON.stringify(await p.evaluate(()=>INFO)));
if(process.env.CHECK){fs.writeFileSync(process.env.CHECK,JSON.stringify(await p.evaluate(()=>{const o=[];for(let t=0;t<DUR;t+=.1){const c=CAM(t),m=at(KT(t));o.push([t,c.c[0],c.c[1],c.z,c.p,c.b,c.e,m[0],m[1],KT(t)])}return o})));console.log(await p.evaluate(()=>{let o='',mx=0,far=0;const q=t=>CAM(t),R=Math.PI/180;for(let t=0;t<DUR-.04;t+=1/30){const a=q(t),b=q(t+1/30);const rate=Math.abs(((b.b-a.b+540)%360+360)%360-180)*30;mx=Math.max(mx,rate);const m=at(KT(t)),mp=78271.5*Math.cos(45*R)/2**a.z,dx=(m[0]-a.c[0])*111320*Math.cos(45*R)/mp,dy=(m[1]-a.c[1])*111320/mp,th=a.b*R;const sx=dx*Math.cos(th)-dy*Math.sin(th),sy=(dx*Math.sin(th)+dy*Math.cos(th));if(a.z>12.5)far=Math.max(far,Math.abs(sx),Math.abs(sy));if(Math.round(t*30)%60==0)o+=[t.toFixed(0),'km'+KT(t).toFixed(1),'z'+a.z.toFixed(2),'p'+a.p.toFixed(0),'b'+a.b.toFixed(0),'rot'+rate.toFixed(0)+'°/s','marq '+sx.toFixed(0)+','+sy.toFixed(0)].join(' ')+'\n'}return o+'rot max '+mx.toFixed(0)+' écart max px '+far.toFixed(0)}));await b.close();return}
if(process.env.TWICE)await p.evaluate(()=>{window.TWICE=1});
const dur=await p.evaluate(()=>DUR),n=Math.round(dur*fps);
const L=only?only.split(',').map(x=>Math.round(x*fps)):[...Array(n).keys()].slice(Math.floor(n*pi/pn),Math.floor(n*(pi+1)/pn));
if(!only)console.log('durée',dur,'images',L.length);
const t0=Date.now();for(const i of L){const f=path.join(out,String(i).padStart(5,'0')+'.jpg');if(!only&&fs.existsSync(f))continue;const a=Date.now();await p.evaluate(t=>VF(t),i/fps);const c=Date.now();await p.screenshot({path:f+'.tmp',type:'jpeg',quality:93});fs.renameSync(f+'.tmp',f);if(only)console.log(i,c-a,Date.now()-c,await p.evaluate(()=>window.NT))}
console.log(part,'fini',((Date.now()-t0)/L.length).toFixed(0),'ms/image, tuiles en échec',bad);await b.close()})();
