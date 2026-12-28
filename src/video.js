// node src/video.js <page.html> <dossier images> <cache tuiles> [images/s] [part i/n] [t seul, ...]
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
#v1{top:64px}#v1 b{display:block;font-size:30px;line-height:1.15}#v1 span{font-size:19px;font-variant-numeric:tabular-nums}
#v2{bottom:120px;height:112px}#v2 canvas{width:100%;height:84px;display:block}
#v3{top:64px;text-align:center;font-size:21px;padding:24px!important}#v3 b{display:block;font-size:34px;line-height:1.15;margin-bottom:8px}
#v i{position:absolute;bottom:100px;left:28px;font:11px system-ui;color:#1d2a26;text-shadow:0 0 3px #fff,0 0 3px #fff}
.maplibregl-marker{opacity:1!important}.lab{background:#1d2a26;color:#fff;font:600 15px system-ui;padding:4px 9px;border-radius:5px;white-space:nowrap}`});
await p.evaluate(()=>{
 const v=document.createElement('div');v.id='v';v.innerHTML='<div id="v1"><b></b><span></span></div><div id="v2"></div><div id="v3"></div><i>© IGN TOP25 · Relief : Mapzen / AWS Terrain Tiles</i>';document.body.append(v);const cv=$('prof');$('v2').append(cv);
 // tuiles un niveau plus fin : texte net en 1080 px de large
 map.addSource('scan2',{type:'raster',tiles:[B.scan[0]],tileSize:128,maxzoom:16});map.addLayer({id:'scan2',type:'raster',source:'scan2',paint:{'raster-fade-duration':0}},'shade');map.setLayoutProperty('scan','visibility','none');map.setPaintProperty('shade','hillshade-exaggeration',.22);
 // en vue rapprochée, même échelle (1:25 000) jusqu'à l'horizon
 const TP=Object.getPrototypeOf(map.transform),ct=TP.coveringTiles;TP.coveringTiles=function(o){const a=ct.call(this,o);if(o.tileSize!=128||this.zoom<=13.2)return a;const z=Math.max(...a.map(t=>t.overscaledZ)),far=ct.call(this,{...o,terrain:undefined}),seen=new Set();return[...a.filter(t=>t.overscaledZ==z),...far].filter(t=>!seen.has(t.key)&&seen.add(t.key))};
 const T=P[P.length-1][3],top=P.reduce((a,q)=>q[2]>a[2]?q:a);
 ends.forEach(m=>m.remove());
 for(const [n,q] of[['Die',P[0]],['Cabane de Pré Peyret',at(days[0].b)],['Bivouac',at(days[1].b)],['Grand Veymont',top],['Villard-de-Lans',P[P.length-1]]]){const e=document.createElement('div');e.className='lab';e.textContent=n;new maplibregl.Marker({element:e,anchor:'bottom',offset:[0,-16]}).setLngLat([q[0],q[1]]).addTo(map)}
 // caméra lissée, indépendante des images précédentes
 const N=Math.ceil(T*20),H=[],E=[];let pv=0;for(let i=0;i<=N;i++){const k=i/20,a=at(Math.max(0,k-.5)),c=at(Math.min(T,k+1.5));let h=Math.atan2((c[0]-a[0])*Math.cos(a[1]*Math.PI/180),c[1]-a[1])*180/Math.PI;h=pv+((h-pv+540)%360+360)%360-180;pv=h;H.push(h);E.push(at(k)[2])}
 const sm=(A,s)=>A.map((_,i)=>{let x=0,w=0;for(let j=-3*s;j<=3*s;j++){const g=Math.exp(-j*j/2/s/s);x+=g*A[Math.min(N,Math.max(0,i+j))];w+=g}return x/w});
 const hs=sm(H,36),es=sm(E,10),pk=(A,k)=>{const x=Math.min(N-1e-6,k*20),i=Math.floor(x);return A[i]+(A[i+1]-A[i])*(x-i)};
 const bb=new maplibregl.LngLatBounds();P.forEach(q=>bb.extend([q[0],q[1]]));const o=map.cameraForBounds(bb,{padding:{top:270,bottom:270,left:50,right:50}});
 const ov={c:[o.center.lng,o.center.lat],z:o.zoom,p:25,b:0,e:1200},fol=k=>({c:at(k).slice(0,2),z:14.1,p:50,b:pk(hs,k),e:pk(es,k)});
 const ease=x=>x*x*(3-2*x),cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,f)=>{const S=2**(f*(b.z-a.z)),u=Math.abs(b.z-a.z)<.01?f:(1-1/S)/(1-2**(a.z-b.z)),m=(x,y,g)=>x+(y-x)*g;return{c:[m(a.c[0],b.c[0],u),m(a.c[1],b.c[1],u)],z:m(a.z,b.z,f),p:m(a.p,b.p,f),b:m(a.b,a.b+((b.b-a.b+540)%360+360)%360-180,f),e:m(a.e,b.e,f)}};
 const LIEU=['Die','Pré Peyret','Tête de Cognaux','Villard-de-Lans'],DATE=['lundi 24 août','mardi 25 août','mercredi 26 août'],NUIT=['<b>Nuit à Pré Peyret</b>Cabane','<b>Nuit près de la Tête de Cognaux</b>Bivouac'],HEURE=[['16 h 00','8 h 11'],['18 h 37','6 h 02']];
 const t1=3,t2=6;let tt=t2;const seg=days.map((d,i)=>{const s={a:tt,b:tt+(d.b-d.a)*1.13};tt=s.b+(i<days.length-1?3:0);return s});const t5=tt,t6=t5+3.5,t7=t6+4;window.DUR=t7;
 const ramp=x=>{const r=.04;x=cl(x);const s=x<r?x*x/2/r:x>1-r?1-r-(1-x)**2/2/r:x-r/2;return s/(1-r)};
 let fresh=true;map.on('data',e=>{if(e.dataType=='source'&&e.tile&&/scan|dem|hill/.test(e.sourceId))fresh=true});
 const g=days.map(d=>gain(d.ia,d.ib));
 window.VF=t=>{let k,c,card='',j=0;if(t<t1){k=0;c=ov;card=`<b>Traversée du Vercors</b>Die → Villard-de-Lans<br>${fmt(T)} km en ${days.length} jours<br>24 – 26 août 2026`}
  else if(t<t2){k=0;c=mix(ov,fol(0),ease((t-t1)/(t2-t1)))}
  else if(t<t5){j=seg.findIndex((s,i)=>i==days.length-1||t<seg[i+1].a);const d=days[j];k=d.a+(d.b-d.a)*ramp((t-seg[j].a)/(seg[j].b-seg[j].a));c=fol(k);if(t>=seg[j].b)card=`${NUIT[j]}, ${(Math.round(at(d.b)[2]/10)*10).toLocaleString('fr-FR')} m environ<br>Arrivée ${HEURE[j][0]} · Départ ${HEURE[j][1]}`}
  else{j=days.length-1;k=T;c=mix(fol(T),ov,ease(cl((t-t5)/(t6-t5))));if(t>=t6)card=`<b>Arrivée à Villard-de-Lans</b>${fmt(T)} km · +2 967 m · −2 475 m`}
  const d=days[j];pos=Math.min(Math.max(k,d.a+(j?1e-6:0)),d.b-(j<days.length-1?1e-6:0));draw();
  $('v1').innerHTML=`<b>Jour ${j+1} · ${DATE[j]}</b><span>${LIEU[j]} → ${LIEU[j+1]}<br>${(pos-d.a).toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1})} / ${fmt(d.b-d.a)} km · ${Math.round(at(pos)[2]).toLocaleString('fr-FR')} m</span>`;
  $('v1').style.visibility=t<t2||t>=t5||card?'hidden':'visible';$('v3').innerHTML=card;$('v3').style.display=card?'block':'none';
  map.jumpTo({center:c.c,zoom:c.z,pitch:c.p,bearing:c.b});map._elevationFreeze=true;map.transform.elevation=c.e*1.3;
  const idle=()=>new Promise(r=>{map.once('idle',r);map.triggerRepaint()});
  // second passage : on redessine la carte drapée une fois toutes les tuiles arrivées, puis on recale les repères
  return idle().then(()=>{if(!fresh||!window.TWICE)return;map.terrain.sourceCache.freeRtt();return idle().then(()=>{fresh=false})}).then(()=>{map.fire('move');return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})};
 console.log(g);
});
if(process.env.TWICE)await p.evaluate(()=>{window.TWICE=1});
const dur=await p.evaluate(()=>DUR),n=Math.round(dur*fps);
const L=only?only.split(',').map(x=>Math.round(x*fps)):[...Array(n).keys()].slice(Math.floor(n*pi/pn),Math.floor(n*(pi+1)/pn));
if(!only)console.log('durée',dur,'images',L.length);
const t0=Date.now();for(const i of L){const f=path.join(out,String(i).padStart(5,'0')+'.jpg');if(!only&&fs.existsSync(f))continue;const a=Date.now();await p.evaluate(t=>VF(t),i/fps);const c=Date.now();await p.screenshot({path:f+'.tmp',type:'jpeg',quality:93});fs.renameSync(f+'.tmp',f);if(only)console.log(i,c-a,Date.now()-c)}
console.log(part,'fini',((Date.now()-t0)/L.length).toFixed(0),'ms/image, tuiles en échec',bad);await b.close()})();
