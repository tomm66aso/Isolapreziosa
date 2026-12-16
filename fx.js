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
}
