{
const root=document.documentElement, body=document.body;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ss={get(k){try{return sessionStorage.getItem(k)}catch(_){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(_){}}};
const go=()=>body.classList.add('go');

/* ---------- 1. apertura: conchiglia, perla, logo che si disegna ---------- */
const intro=document.getElementById('intro');
const cur=document.getElementById('curtain');
const fromCurtain=ss.get('cur')==='1';
if(fromCurtain) ss.set('cur','0');
if(intro){
  if(reduce||ss.get('seen')==='1'||fromCurtain){intro.remove();}
  else{
    ss.set('seen','1');
    root.classList.add('lock');
    intro.classList.add('play');
    let done=false;
    const end=()=>{if(done)return;done=true;intro.classList.add('out');root.classList.remove('lock');setTimeout(go,350);setTimeout(()=>intro.remove(),1200)};
    setTimeout(end,4300);
    intro.addEventListener('click',end);
  }
}
/* ---------- 6. cambio pagina: la tenda ---------- */
if(cur){
  if(fromCurtain&&!reduce){cur.classList.add('down','now');requestAnimationFrame(()=>requestAnimationFrame(()=>{cur.classList.remove('now');cur.classList.remove('down');setTimeout(go,300)}))}
  else if(!intro||!intro.isConnected) go();
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]'); if(!a||reduce) return;
    const href=a.getAttribute('href');
    if(!/^[a-z]+\.html(#.*)?$/.test(href)||e.metaKey||e.ctrlKey||e.shiftKey||a.target) return;
    const here=location.pathname.split('/').pop()||'index.html';
    if(href.split('#')[0]===here) return;
    e.preventDefault(); ss.set('cur','1');
    root.classList.remove('lock'); document.getElementById('top')?.classList.remove('open'); body.style.overflow='';
    cur.classList.add('down');
    setTimeout(()=>{location.href=href},720);
  });
  addEventListener('pageshow',e=>{if(e.persisted){cur.classList.remove('down');go()}});
}else go();

/* ---------- 3. filo di perle: oscilla con lo scorrimento ---------- */
const strand=document.querySelector('.neck');
let lastY=scrollY,vel=0,sw=0,raf=0;
const tick=()=>{
  vel*=.9; sw+= (vel-sw)*.12;
  if(strand) strand.style.rotate=`${Math.max(-3,Math.min(3,sw*.12))}deg`;
  if(Math.abs(sw)>.02||Math.abs(vel)>.02) raf=requestAnimationFrame(tick); else raf=0;
};
/* indicatore: filo che si riempie di perle */
const thread=document.getElementById('thread');
const beads=thread?[...thread.querySelectorAll('i')]:[];
const onScroll=()=>{
  const y=scrollY; vel+= (y-lastY)*.35; lastY=y;
  if(!reduce&&strand&&!raf) raf=requestAnimationFrame(tick);
  if(beads.length){
    const max=document.documentElement.scrollHeight-innerHeight;
    const p=max>0?y/max:0; const n=Math.round(p*beads.length);
    beads.forEach((b,i)=>b.classList.toggle('on',i<n));
    thread.classList.toggle('vis',y>innerHeight*.4);
  }
};
addEventListener('scroll',onScroll,{passive:true}); onScroll();

/* ---------- titoli: riga per riga + luce sull'oro ---------- */
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{threshold:.14,rootMargin:'0px 0px -6% 0px'});
document.querySelectorAll('.rv,.shine').forEach(el=>io.observe(el));
if(reduce) document.querySelectorAll('.rv,.shine').forEach(el=>el.classList.add('in'));

/* ---------- 5. cartina: le due isole ---------- */
const map=document.getElementById('map');
if(map){
  const pick=id=>{
    map.querySelectorAll('.pin').forEach(p=>p.classList.toggle('sel',p.dataset.s===id));
    document.querySelectorAll('.shop').forEach(s=>s.classList.toggle('sel',s.id===id));
  };
  map.querySelectorAll('.pin').forEach(p=>{
    const act=()=>{pick(p.dataset.s);document.getElementById(p.dataset.s)?.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})};
    p.addEventListener('click',act);
    p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act()}});
  });
}

/* ---------- cassetti di velluto: la luce segue il dito ---------- */
document.querySelectorAll('.tray').forEach(t=>{
  const sh=t.querySelector('.sheen'), gems=[...t.querySelectorAll('.pad svg')];
  const move=(x,y)=>{const r=t.getBoundingClientRect();const px=(x-r.left)/r.width,py=(y-r.top)/r.height;
    sh.style.setProperty('--mx',px*100+'%');sh.style.setProperty('--my',py*100+'%');
    if(reduce)return;
    gems.forEach(g=>{const b=g.getBoundingClientRect();const dx=(x-(b.left+b.width/2))/r.width,dy=(y-(b.top+b.height/2))/r.height;
      g.style.setProperty('--ry',Math.max(-22,Math.min(22,dx*40))+'deg');g.style.setProperty('--rx',Math.max(-14,Math.min(14,-dy*30))+'deg')})};
  t.addEventListener('pointermove',e=>move(e.clientX,e.clientY));
  t.addEventListener('pointerleave',()=>gems.forEach(g=>{g.style.removeProperty('--ry');g.style.removeProperty('--rx')}));
  /* su telefono: la luce scorre da sola */
  if(!reduce&&matchMedia('(hover:none)').matches){let a=Math.random()*6;const loop=()=>{a+=.012;sh.style.setProperty('--mx',(50+42*Math.sin(a))+'%');sh.style.setProperty('--my',(30+18*Math.cos(a*1.3))+'%');requestAnimationFrame(loop)};loop()}
  const sl=t.querySelector('.slots');
  if(sl&&!reduce&&matchMedia('(hover:none)').matches){sl.addEventListener('scroll',()=>{const r=t.getBoundingClientRect();gems.forEach(g=>{const b=g.getBoundingClientRect();const dx=((b.left+b.width/2)-(r.left+r.width/2))/r.width;g.style.setProperty('--ry',(-dx*36)+'deg')})},{passive:true});sl.dispatchEvent(new Event('scroll'))}
});

/* ---------- vendi il tuo oro: quotazione del giorno + stima ---------- */
const calc=document.getElementById('calc');
if(calc){
  const OZ=31.1034768;
  const PUR={au:[['24 kt',0.999],['22 kt',0.916],['18 kt',0.750],['14 kt',0.585],['9 kt',0.375]],ag:[['999',0.999],['925',0.925],['800',0.800]]};
  const eur=v=>v.toLocaleString('it-IT',{style:'currency',currency:'EUR',minimumFractionDigits:2,maximumFractionDigits:2});
  let price={au:null,ag:null}, date='';
  const purs=document.getElementById('purs'), g=document.getElementById('g');
  const drawPurs=()=>{const m=calc.querySelector('input[name=m]:checked').value;
    purs.innerHTML=PUR[m].map(([l,p],i)=>`<input type="radio" name="p" id="p${i}" value="${p}"${(m==='au'?i===2:i===1)?' checked':''}><label for="p${i}">${l}</label>`).join('')};
  const upd=()=>{
    const m=calc.querySelector('input[name=m]:checked').value, p=+((calc.querySelector('input[name=p]:checked')||{}).value||0), gr=Math.max(0,parseFloat(String(g.value).replace(',','.'))||0);
    const out=document.getElementById('r-val'), det=document.getElementById('r-det');
    if(price[m]==null){out.textContent='—';det.textContent='Quotazione non disponibile in questo momento: chiamaci per una valutazione.';return}
    const v=gr*p*price[m];
    out.textContent=eur(v);
    det.textContent=`${gr.toLocaleString('it-IT')} g × titolo ${(p*1000).toFixed(0)}‰ × ${eur(price[m])} al grammo`;
  };
  calc.addEventListener('change',e=>{if(e.target.name==='m')drawPurs();upd()});
  g.addEventListener('input',upd);
  drawPurs(); upd();
  const get=async c=>{
    const urls=[`https://latest.currency-api.pages.dev/v1/currencies/${c}.min.json`,`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${c}.min.json`];
    for(const u of urls){try{const r=await fetch(u,{cache:'no-store'});if(r.ok){const d=await r.json();if(d&&d[c]&&d[c].eur)return {v:d[c].eur/OZ,date:d.date}}}catch(_){}}
    return null;
  };
  Promise.all([get('xau'),get('xag')]).then(([au,ag])=>{
    const meta=document.getElementById('q-meta');
    if(!au&&!ag){meta.textContent='Quotazione non disponibile in questo momento. Chiamaci per una valutazione.';['q-au24','q-au18','q-ag925'].forEach(id=>document.getElementById(id).textContent='—');upd();return}
    if(au){price.au=au.v;document.getElementById('q-au24').textContent=eur(au.v*0.999);document.getElementById('q-au18').textContent=eur(au.v*0.75)}
    if(ag){price.ag=ag.v;document.getElementById('q-ag925').textContent=eur(ag.v*0.925)}
    date=(au||ag).date; const d=date?new Date(date+'T12:00:00').toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'}):'';
    meta.textContent=`Quotazione di mercato del metallo aggiornata al ${d}. Valori indicativi, non sono un'offerta d'acquisto.`;
    upd();
  });
}

/* ---------- palco: una scatola alla volta, guidata dallo scorrimento ---------- */
const pd=document.getElementById('pd');
const openPD=it=>{if(!pd)return;const $=id=>document.getElementById(id);
  $('pd-t').textContent=it.n;$('pd-c').textContent=it.c;$('pd-d').textContent=it.d||'';
  $('pd-category').textContent=it.c||'—';$('pd-state').textContent=it.t||'Da verificare in boutique';
  const details=[['materiale',it.materiale],['caratura',it.caratura],['pietra',it.pietra],['peso',it.peso],['dimensioni',it.dimensioni]];
  details.forEach(([key,value])=>{$('pd-'+key).textContent=value||'Da confermare'});
  const price=typeof it.prezzo==='number'?new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(it.prezzo):(typeof it.prezzo==='string'&&it.prezzo.trim()?it.prezzo:'Su richiesta');
  $('pd-prezzo').textContent=price;
  $('pd-p').textContent=it.t==='In bottega'?'Prezzo e disponibilità da verificare in boutique':(it.t==='Usato'?'Usato selezionato · dettagli in boutique':'Dettagli in boutique');
  const stage=$('pd-v'),thumbs=$('pd-gallery-thumbs');
  const images=(Array.isArray(it.immagini)?it.immagini:[]).filter(src=>typeof src==='string'&&/^(https?:\\/\\/|\\/|\\.\\/|img\\/)/i.test(src));
  if(!images.length&&typeof it.foto==='string'&&/^(https?:\\/\\/|\\/|\\.\\/|img\\/)/i.test(it.foto))images.push(it.foto);
  const showImage=src=>{stage.replaceChildren();const img=document.createElement('img');img.src=src;img.alt=it.n+' · L’isola Preziosa';stage.appendChild(img)};
  if(images.length){showImage(images[0]);thumbs.hidden=images.length<2;thumbs.replaceChildren();images.slice(0,5).forEach((src,i)=>{const b=document.createElement('button');b.type='button';b.className='pd-thumb'+(i===0?' is-active':'');b.setAttribute('aria-label','Mostra immagine '+(i+1));const im=document.createElement('img');im.src=src;im.alt='';b.appendChild(im);b.addEventListener('click',()=>{showImage(src);thumbs.querySelectorAll('button').forEach(x=>x.classList.toggle('is-active',x===b))});thumbs.appendChild(b)})}
  else{thumbs.hidden=true;thumbs.replaceChildren();stage.innerHTML=it.s||'';const note=document.createElement('span');note.className='pd-art-note';note.textContent='Illustrazione del gioiello';stage.appendChild(note)}
  const wa=$('pd-wa'),num=(window.WA_NUMBERS||[])[0];
  wa.hidden=!num;
  if(num){wa.href='https://wa.me/'+num.n+'?text='+encodeURIComponent('Buongiorno, vorrei informazioni sul gioiello “'+it.n+'” della collezione '+(it.c||'')+'.')}
  try{pd.showModal()}catch(_){pd.setAttribute('open','')}};
if(pd){document.getElementById('pd-x').addEventListener('click',()=>pd.close());pd.addEventListener('click',e=>{if(e.target===pd)pd.close()})}
const ALL=(()=>{try{return JSON.parse(document.getElementById('allp').textContent)}catch(_){return[]}})();
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, seg=(t,a,b)=>clamp((t-a)/(b-a));
const palchi=[...document.querySelectorAll('.palco')].map(sec=>{
  const P={sec,pin:sec.querySelector('.pin'),cube:sec.querySelector('.cube'),jw:sec.querySelector('.jw'),sp:sec.querySelector('.spark'),info:sec.querySelector('.pinfo'),dots:sec.querySelector('.pdots'),prev:sec.querySelector('.pprev'),next:sec.querySelector('.pnext'),idx:-1,sparked:-1,tx:0,ty:0};
  P.items=JSON.parse(sec.querySelector('.pdata').textContent);
  P.set=items=>{P.items=items;P.idx=-1;sec.style.setProperty('--ph',(items.length*135+60)+'vh');
    P.dots.innerHTML=items.map((it,i)=>`<button type="button" aria-label="Vai a ${it.n.replace(/"/g,'')}"></button>`).join('');
    [...P.dots.children].forEach((d,i)=>d.addEventListener('click',()=>goTo(P,i,OPEN)))};
  P.set(P.items);
  const lift=()=>{const it=P.items[Math.max(0,P.idx)];if(!it||P.jw.classList.contains('lift'))return;
    if(parseFloat(P.jw.style.getPropertyValue('--jo')||0)<.6){goTo(P,Math.max(0,P.idx),OPEN);return}
    P.jw.classList.add('lift');
    setTimeout(()=>{if(pd){openPD(it);const off=()=>{P.jw.classList.remove('lift');pd.removeEventListener('close',off)};pd.addEventListener('close',off)}else location.href='collezioni.html#p-'+it.id},reduce?0:900)};
  P.jw.addEventListener('click',lift);
  const more=sec.querySelector('button.pmore'); if(more) more.addEventListener('click',lift);
  P.prev.addEventListener('click',()=>goTo(P,Math.max(0,P.idx-(P.t<OPEN-.05?1:(P.t>OPEN+.05?0:1))),OPEN));
  P.next.addEventListener('click',()=>goTo(P,Math.min(P.items.length-1,P.idx+(P.t<OPEN-.05?0:1)),OPEN));
  if(matchMedia('(hover:hover)').matches&&!reduce){P.pin.addEventListener('pointermove',e=>{const r=P.pin.getBoundingClientRect();P.tx=((e.clientY-r.top)/r.height-.5)*-5;P.ty=((e.clientX-r.left)/r.width-.5)*10;req()});P.pin.addEventListener('pointerleave',()=>{P.tx=P.ty=0;req()})}
  return P;});
/* fasi di ogni gioiello (t da 0 a 1) */
const CLOSED=.13, OPEN=.66;
const hh=()=>{const t=document.getElementById('top');return t?t.offsetHeight:96};
const geo=P=>{const H=hh(),r=P.sec.getBoundingClientRect(),range=P.sec.offsetHeight-P.pin.offsetHeight;return{H,range,start:r.top+scrollY-H}};
const goTo=(P,i,t)=>{const g=geo(P),n=P.items.length;const y=g.start+g.range*Math.min(1,(i+t)/n);scrollTo({top:y,behavior:reduce?'auto':'smooth'})};
const back=x=>{const c1=1.9,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const drive=P=>{
  const {sec,items}=P,n=items.length; if(!n)return;
  const g=geo(P); sec.style.setProperty('--hh',g.H+'px');
  const p=clamp((scrollY-g.start)/Math.max(1,g.range));
  let idx=Math.min(n-1,Math.floor(p*n)), t=p*n-idx; if(p>=1){idx=n-1;t=1}
  P.p=p;P.t=t;
  if(idx!==P.idx){P.idx=idx;const it=items[idx];P.jw.innerHTML='<div class="jwi">'+it.s+'</div>';P.jw.classList.remove('lift');P.cube.dataset.k=it.k||'oro';const bl=P.cube.querySelector('.bigl span');if(bl)bl.textContent=it.f||'';
    P.info.querySelector('.pc').textContent=it.c;P.info.querySelector('.pn').textContent=it.n;P.info.querySelector('.pdx').textContent=it.d;P.info.querySelector('.ptag span').textContent=it.t;
    [...P.dots.children].forEach((d,i)=>d.classList.toggle('on',i===idx));P.prev.disabled=idx===0;P.next.disabled=idx===n-1;}
  const first=idx===0,last=idx===n-1,sw=P.pin.querySelector('.pstage').offsetWidth;
  const en=first?1:eio(seg(t,0,.12)), ex=last?0:eio(seg(t,.91,1));
  const rib=1-eio(seg(t,.13,.24));                       // il nastro scivola via
  const bow=1-eio(seg(t,.13,.2));                        // il fiocco si scioglie
  const ck=seg(t,.24,.27)-seg(t,.86,.88);                // clic del gancetto
  const opn=seg(t,.27,.5), cls=last?0:eio(seg(t,.82,.9));
  const lid=opn<1?back(eio(opn)):1; const la=Math.max(0,lid*104*(1-cls)+(cls>0&&cls<1?Math.sin(cls*Math.PI)*-3:0));
  const o=(opn)*(1-cls);
  const orbit=-30+eio(seg(t,.12,.9))*16;                 // la scatola gira piano
  const bx=(1-en)*sw*1.15-ex*sw*1.15, ry=orbit-(1-en)*38+ex*34+P.ty;
  const s=P.cube.style; s.setProperty('--bx',bx.toFixed(1)+'px');s.setProperty('--ry',ry.toFixed(2)+'deg');s.setProperty('--tx',P.tx.toFixed(2)+'deg');s.setProperty('--la',la.toFixed(2)+'deg');
  s.setProperty('--rb',rib.toFixed(3));s.setProperty('--bw',bow.toFixed(3));s.setProperty('--ck',ck.toFixed(3));s.setProperty('--sh',((ry+24)*1.6).toFixed(1)+'%');
  P.sec.style.setProperty('--bx',bx.toFixed(1)+'px');
  const jo=clamp((o-.55)/.4); P.jw.style.setProperty('--jo',jo.toFixed(3));P.jw.style.setProperty('--jy',((1-jo)*34).toFixed(1)+'px');P.jw.style.setProperty('--js',(.82+.18*jo).toFixed(3));
  P.sec.style.setProperty('--lo',clamp((o-.3)/.6).toFixed(3));
  if(jo>.98&&P.sparked!==idx){P.sparked=idx;P.sp.classList.remove('on');void P.sp.offsetWidth;P.sp.classList.add('on')} else if(jo<.5&&P.sparked===idx)P.sparked=-1;
  const io=eio(seg(t,.46,.56))*(last?1:1-eio(seg(t,.8,.86)));
  P.info.style.setProperty('--io',io.toFixed(3));
  P.sec.style.setProperty('--hint',p<.01?1:0);
};
let pr=0;const all=()=>{pr=0;palchi.forEach(drive)};const req=()=>{if(!pr)pr=requestAnimationFrame(all)};
/* niente scatole a metà: quando ti fermi, finisce il movimento */
let pY=scrollY,dir=1,snapT=0,snapping=false;
const snap=()=>{if(snapping||reduce)return;
  for(const P of palchi){const g=geo(P),n=P.items.length;const p=(scrollY-g.start)/Math.max(1,g.range);if(p<=0||p>=1)continue;
    const idx=Math.min(n-1,Math.floor(p*n)),t=p*n-idx;
    const rests=[];for(let i=0;i<n;i++){rests.push((i+(i===0?0:CLOSED))/n,(i+OPEN)/n)}rests.push(1);
    let target=null;
    if(dir>0)target=rests.find(r=>r>=p-.002); else target=[...rests].reverse().find(r=>r<=p+.002);
    if(target==null)continue;
    const y=g.start+g.range*target; if(Math.abs(y-scrollY)<8)continue;
    if(Math.abs(target-p)*n>.45)continue;
    snapping=true;scrollTo({top:y,behavior:'smooth'});setTimeout(()=>snapping=false,700);break;}
};
if(palchi.length){
  if(reduce){palchi.forEach(P=>{P.sec.style.setProperty('--ph','auto');const it=P.items[0];P.idx=0;P.jw.innerHTML='<div class="jwi">'+it.s+'</div>';P.cube.dataset.k=it.k||'oro';const s=P.cube.style;s.setProperty('--la','104deg');s.setProperty('--rb',0);s.setProperty('--bw',0);P.jw.style.setProperty('--jo',1);P.jw.style.setProperty('--jy','0px');P.jw.style.setProperty('--js',1);P.info.style.setProperty('--io',1);P.sec.style.setProperty('--lo',1);P.info.querySelector('.pc').textContent=it.c;P.info.querySelector('.pn').textContent=it.n;P.info.querySelector('.pdx').textContent=it.d;P.info.querySelector('.ptag span').textContent=it.t;P.pin.querySelector('.pnav').hidden=true})}
  else{
    addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-pY)>1)dir=y>pY?1:-1;pY=y;req();clearTimeout(snapT);snapT=setTimeout(snap,200)},{passive:true});
    if('onscrollend' in window)addEventListener('scrollend',()=>{clearTimeout(snapT);snapT=setTimeout(snap,60)});
    addEventListener('resize',req);all();
  }
}
/* ---------- WhatsApp ---------- */
const WAN=(window.WA_NUMBERS||[]).filter(x=>x&&/^\d{8,15}$/.test(x.n));
if(WAN.length){
  const w=document.createElement('div'); w.className='wa';
  const ico='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.6 10.6 0 1 1 16 26.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.4 6.4 0 0 0 1.3 3.3c.2.2 2.2 3.4 5.4 4.7 2 .9 2.8.9 3.8.8.6-.1 1.9-.8 2.1-1.5s.3-1.4.2-1.5-.3-.2-.6-.4Z"/></svg>';
  const msg=encodeURIComponent('Buongiorno, vi scrivo dal sito de L\'isola Preziosa.');
  if(WAN.length===1){w.innerHTML=`<button type="button" aria-label="Scrivici su WhatsApp">${ico}</button>`;w.querySelector('button').onclick=()=>location.href=`https://wa.me/${WAN[0].n}?text=${msg}`}
  else{w.innerHTML=`<div class="opts" id="wa-o">${WAN.map(x=>`<a href="https://wa.me/${x.n}?text=${msg}">WhatsApp ${x.s}</a>`).join('')}</div><button type="button" aria-expanded="false" aria-controls="wa-o" aria-label="Scrivici su WhatsApp">${ico}</button>`;
    const b=w.querySelector('button');b.onclick=()=>{const o=w.classList.toggle('open');b.setAttribute('aria-expanded',o)}}
  document.body.appendChild(w);
}
/* ---------- home: quotazione 18 kt ---------- */
const h18=document.getElementById('h-au18');
if(h18){
  (async()=>{for(const u of['https://latest.currency-api.pages.dev/v1/currencies/xau.min.json','https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xau.min.json']){
    try{const r=await fetch(u,{cache:'no-store'});if(r.ok){const d=await r.json();if(d.xau&&d.xau.eur){const v=d.xau.eur/31.1034768*.75;h18.textContent=v.toLocaleString('it-IT',{style:'currency',currency:'EUR'});
      document.getElementById('h-meta').textContent='Quotazione di mercato del metallo aggiornata al '+new Date(d.date+'T12:00:00').toLocaleDateString('it-IT',{day:'numeric',month:'long'})+'. Valore indicativo, non è un\'offerta.';return}}}catch(_){}}
    {const q=document.querySelector('.qsub');if(q)q.hidden=true;}{const h2=h18.closest('h2');h2.classList.remove('qnum');h2.innerHTML='Vendi il tuo oro<br>con <em>trasparenza</em>';}document.getElementById('h-meta').textContent='Valutiamo oro e argento in entrambe le sedi.';})();
}

/* ---------- elenco: filtri e scheda ---------- */
const cards=[...document.querySelectorAll('.card')];
cards.forEach(c=>c.querySelector('.cbtn').addEventListener('click',()=>{const it=ALL.find(x=>x.id===c.dataset.id);if(it)openPD(it)}));
const chips=document.getElementById('chips');
if(chips){
  const cols=JSON.parse(chips.dataset.cols||'{}'), intro=document.getElementById('cintro'), cnt=document.getElementById('count'), P=palchi[0];
  const FEAT=P?P.items.slice():[];
  const apply=c=>{
    chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));
    cards.forEach(x=>x.hidden=!!c&&x.dataset.c!==c);
    if(P){P.set(c?ALL.filter(x=>x.k===c).slice(0,6):FEAT);const y=P.sec.getBoundingClientRect().top+scrollY-hh();if(scrollY>y)scrollTo({top:y,behavior:'auto'});drive(P)}
    intro.querySelector('h2').textContent=c?cols[c][0]:'Tutti i gioielli';
    intro.querySelector('p').textContent=c?cols[c][1]:'Tocca un gioiello per guardarlo da vicino.';
    const k=cards.filter(x=>!x.hidden).length; if(cnt)cnt.textContent=k+(k===1?' gioiello':' gioielli');
    try{history.replaceState(null,'',c?'#'+c:location.pathname)}catch(_){}
  };
  chips.addEventListener('click',e=>{const b=e.target.closest('button');if(b)apply(b.dataset.c)});
  const h=location.hash.slice(1); apply(h&&cols[h]?h:'');
  if(h.startsWith('p-')){const it=ALL.find(x=>x.id===h.slice(2));if(it)setTimeout(()=>openPD(it),400)}
  addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(cols[h]){apply(h);const s=document.querySelector('.palco');if(s)scrollTo({top:s.getBoundingClientRect().top+scrollY-hh(),behavior:'smooth'})}});
}

/* ---------- cartellini che dondolano ---------- */
{let ly=scrollY,t=0;addEventListener('scroll',()=>{const v=scrollY-ly;ly=scrollY;root.style.setProperty('--sw',Math.max(-18,Math.min(18,-v*.9))+'deg');clearTimeout(t);t=setTimeout(()=>root.style.setProperty('--sw','0deg'),120)},{passive:true})}

/* ---------- aperto / chiuso in tempo reale ---------- */
const HRS={chiavari:{n:'Chiavari',d:[2,3,4,5,6],h:[[600,780],[960,1140]]},sestri:{n:'Sestri Levante',d:[2,3,4,5,6],h:[[570,1140]]}};
const GG=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
const romeNow=()=>{const p=new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Rome',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date());
  const g=k=>(p.find(x=>x.type===k)||{}).value;return {d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday')),m:(+g('hour'))%24*60+(+g('minute'))}};
const hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const status=k=>{const s=HRS[k],n=romeNow();
  if(s.d.includes(n.d)){for(const[a,b]of s.h){if(n.m>=a&&n.m<b)return{open:true,txt:'Aperto ora · chiude alle '+hm(b)};if(n.m<a)return{open:false,txt:'Chiuso · riapre alle '+hm(a)}}}
  for(let i=1;i<=7;i++){const d=(n.d+i)%7;if(s.d.includes(d))return{open:false,txt:'Chiuso · riapre '+(i===1?'domani':GG[d])+' alle '+hm(s.h[0][0]),day:d}}};
const paint=()=>{
  document.querySelectorAll('.st[data-shop]').forEach(el=>{const s=status(el.dataset.shop);el.textContent=s.txt;el.classList.toggle('on',s.open)});
  const hero=document.querySelector('.hero');
  if(hero){const a=status('chiavari'),b=status('sestri'),n=romeNow();const night=!a.open&&!b.open&&(n.m>=1140||n.m<480||!HRS.sestri.d.includes(n.d));
    root.classList.toggle('notte',night);
    if(night){const m=document.getElementById('night-msg');if(m)m.textContent='Vetrina notturna · '+b.txt.replace('Chiuso · ','')+' a Sestri'}}
};
paint(); setInterval(paint,60000);

/* ---------- guida: come riconoscere l'oro ---------- */
const gd=document.querySelector('.gd');
if(gd){const go2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){gd.querySelectorAll('.gs').forEach(x=>x.classList.toggle('on',x===e.target));gd.dataset.on=e.target.dataset.g}}),{rootMargin:'-45% 0px -45% 0px'});
  gd.querySelectorAll('.gs').forEach(x=>go2.observe(x)); gd.querySelector('.gs').classList.add('on'); gd.dataset.on='1';}

/* ---------- crea il tuo gioiello ---------- */
const cfg=document.getElementById('cfg');
if(cfg){
  const pv=document.getElementById('pv'),sum=document.getElementById('psum'),eng=document.getElementById('eng'),send=document.getElementById('cfg-send');
  const MN={jg:'oro giallo',jw:'oro bianco',jr:'oro rosa',js:'argento'},SN={none:'senza pietra',jd:'con punto luce',jp:'con perla',jc:'con corallo',ja:'con ametista',je:'con smeraldo'},TN={ring:'Anello',pend:'Ciondolo',bangle:'Bracciale',drops:'Orecchini'};
  const hl=(x,y,r)=>`<circle cx="${x-r*.35}" cy="${y-r*.38}" r="${r*.22}" fill="#fff" opacity=".85"/>`;
  const stone=(s,x,y,r)=>s==='none'?'':(s==='jd'||s==='jp'||s==='jc')?`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${s==='jc'?'jc':s})"/>${hl(x,y,r)}`:`<path d="M${x} ${y-r*1.2} L${x+r} ${y} L${x} ${y+r*1.2} L${x-r} ${y}Z" fill="url(#${s})"/><path d="M${x-r} ${y} L${x+r} ${y}" stroke="#fff" stroke-opacity=".35"/>`;
  const draw=(t,m,s)=>{
    if(t==='ring')return `<ellipse cx="100" cy="122" rx="52" ry="50" fill="none" stroke="url(#${m})" stroke-width="9"/><ellipse cx="98" cy="120" rx="52" ry="50" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.2"/>`+(s==='none'?'':`<path d="M86 78 L100 64 L114 78" fill="none" stroke="url(#${m})" stroke-width="5" stroke-linejoin="round"/>`+stone(s,100,s==='jd'?64:56,s==='jd'?11:18));
    if(t==='pend')return `<path d="M30 6 C40 60 70 108 100 118" fill="none" stroke="url(#${m})" stroke-width="1.6" stroke-dasharray="3 1.4"/><path d="M170 6 C160 60 130 108 100 118" fill="none" stroke="url(#${m})" stroke-width="1.6" stroke-dasharray="3 1.4"/><circle cx="100" cy="124" r="5" fill="none" stroke="url(#${m})" stroke-width="2"/>`+(s==='none'?`<circle cx="100" cy="150" r="22" fill="url(#${m})"/><circle cx="100" cy="150" r="16" fill="none" stroke="#fff" stroke-opacity=".3"/>`:`<circle cx="100" cy="150" r="24" fill="url(#${m})"/>`+stone(s,100,150,15));
    if(t==='bangle')return `<ellipse cx="100" cy="104" rx="72" ry="46" fill="none" stroke="url(#${m})" stroke-width="14"/><ellipse cx="100" cy="104" rx="72" ry="46" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="60 400" stroke-dashoffset="-20"/>`+(s==='none'?'':stone(s,100,58,11));
    return [64,136].map(cx=>`<circle cx="${cx}" cy="40" r="6" fill="url(#${m})"/><path d="M${cx} 46 L${cx} 66" stroke="url(#${m})" stroke-width="2"/>`+(s==='none'?`<circle cx="${cx}" cy="96" r="26" fill="none" stroke="url(#${m})" stroke-width="5"/>`:`<circle cx="${cx}" cy="92" r="20" fill="url(#${m})"/>`+stone(s,cx,92,13))).join('');
  };
  const val=n=>cfg.querySelector(`input[name=${n}]:checked`).value;
  const upd=()=>{const t=val('t'),m=val('m'),s=val('s'),e=eng.value.trim();
    pv.innerHTML=`<svg viewBox="0 0 200 200" aria-hidden="true">${draw(t,m,s)}</svg>`+(e?`<div class="eng"></div>`:'');
    if(e)pv.querySelector('.eng').textContent='« '+e+' »';
    const txt=`${TN[t]} in ${MN[m]}, ${SN[s]}`+(e?`, con incisione “${e}”`:'');
    sum.textContent=txt; pv.setAttribute('aria-label','Anteprima: '+txt);
    const num=(window.WA_NUMBERS||[])[0];
    if(num){send.textContent='Invia l\'idea su WhatsApp';send.href='https://wa.me/'+num.n+'?text='+encodeURIComponent('Buongiorno, vorrei creare un gioiello: '+txt+'.')}
  };
  cfg.addEventListener('change',upd); eng.addEventListener('input',upd); upd();
}

/* ---------- la scatola che si richiude in fondo alla home ---------- */
{const F=document.querySelector('.fine');
if(F){const cube=F.querySelector('.cube'),txt=document.querySelector('.fine-t'),cs=cube.style;
  const set=(la,ck,rb,bw,ry)=>{cs.setProperty('--la',la.toFixed(2)+'deg');cs.setProperty('--ck',ck.toFixed(3));cs.setProperty('--rb',rb.toFixed(3));cs.setProperty('--bw',bw.toFixed(3));cs.setProperty('--ry',ry.toFixed(2)+'deg');cs.setProperty('--sh',((ry+24)*1.6).toFixed(1)+'%')};
  const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sg=(t,a,b)=>cl((t-a)/(b-a)),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  if(reduce){set(0,0,1,1,-24);txt&&txt.classList.add('on')}
  else{set(104,1,0,0,-42);let done=false;
    const run=()=>{const t0=performance.now(),D=3000;
      const step=now=>{const t=cl((now-t0)/D);
        const c=sg(t,0,.34),la=104*(1-io(c))+(c>=1?Math.sin(sg(t,.34,.42)*Math.PI)*-4*(1-sg(t,.34,.42)):0);
        set(Math.max(-3,la),1-sg(t,.38,.44),io(sg(t,.44,.72)),io(sg(t,.68,.92)),-42+io(sg(t,0,1))*18);
        if(t>.8&&txt)txt.classList.add('on');
        if(t<1)requestAnimationFrame(step)};
      requestAnimationFrame(step)};
    new IntersectionObserver((es,o)=>{es.forEach(e=>{if(e.isIntersecting&&!done){done=true;o.disconnect();setTimeout(run,250)}})},{threshold:.6}).observe(F)}
}}

/* ---------- home: la scatola si apre in apertura ---------- */
{const H=document.querySelector('.hero2');
if(H){const cube=H.querySelector('.cube'),cs=cube.style,jw=H.querySelector('.jw'),tx=H.querySelector('.htext');
  const bl=cube.querySelector('.bigl span');if(bl)bl.textContent='Benvenuti in bottega.';
  document.documentElement.style.setProperty('--hh',(document.getElementById('top')||{offsetHeight:96}).offsetHeight+'px');
  const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sg=(t,a,b)=>cl((t-a)/(b-a)),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,bk=x=>{const c1=1.7,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
  const set=(la,ck,rb,bw,ry,jo,lo)=>{cs.setProperty('--la',la.toFixed(2)+'deg');cs.setProperty('--ck',ck.toFixed(3));cs.setProperty('--rb',rb.toFixed(3));cs.setProperty('--bw',bw.toFixed(3));cs.setProperty('--ry',ry.toFixed(2)+'deg');cs.setProperty('--sh',((ry+24)*1.6).toFixed(1)+'%');
    jw.style.setProperty('--jo',jo.toFixed(3));jw.style.setProperty('--jy',((1-jo)*34).toFixed(1)+'px');jw.style.setProperty('--js',(.82+.18*jo).toFixed(3));H.style.setProperty('--lo',lo.toFixed(3))};
  if(reduce){set(104,1,0,0,-24,1,1);tx.classList.add('on')}
  else{set(0,0,1,1,-36,0,0);let t0=0,vis=true,end=false;
    new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(H);
    const D=3400;
    const step=now=>{if(!t0)t0=now;const t=(now-t0)/D;
      if(t<1){const op=sg(t,.36,.8);set(op<1?Math.max(0,bk(io(op))*104):104,sg(t,.3,.36),1-io(sg(t,.08,.3)),1-io(sg(t,.08,.22)),-36+io(sg(t,0,1))*12,cl((op-.55)/.4),cl((op-.3)/.6));if(t>.72)tx.classList.add('on')}
      else if(vis){const k=(now-t0-D)/1000;set(104,1,0,0,-24+Math.sin(k*.45)*5,1,1);if(!end){end=true;tx.classList.add('on')}}
      requestAnimationFrame(step)};
    setTimeout(()=>requestAnimationFrame(step),350);
    jw.addEventListener('click',e=>{e.preventDefault();if(jw.classList.contains('lift'))return;jw.classList.add('lift');setTimeout(()=>location.href=jw.getAttribute('href'),900)});
  }
}}
/* ---------- su misura: il nome sul ciondolo cambia ---------- */
{const nt=document.querySelector('.nt');
if(nt){const sc=nt.parentNode,NAMES=['Giulia','Marco','Sofia','Elena','Matteo','Chiara'];let i=0;
  const fit=()=>{try{const w=nt.getComputedTextLength();sc.setAttribute('transform','scale('+Math.min(1.25,330/w).toFixed(3)+')')}catch(_){}};
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(fit);
  if(!reduce)setInterval(()=>{nt.classList.add('out');setTimeout(()=>{i=(i+1)%NAMES.length;nt.textContent=NAMES[i];fit();nt.classList.remove('out')},650)},3200);
}}

/* ---------- la barra in alto del telefono prende il colore della pagina ---------- */
{const paint=()=>{const c=getComputedStyle(document.querySelector('.top')||document.body).backgroundColor,bg=getComputedStyle(document.body).backgroundColor;
  document.querySelectorAll('meta[name=theme-color]').forEach(m=>{m.setAttribute('content',bg);m.removeAttribute('media')});};
paint();new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',paint);}
}
