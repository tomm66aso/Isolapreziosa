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
    const end=()=>{if(done)return;done=true;intro.classList.add('out');root.classList.remove('lock');setTimeout(go,250);setTimeout(()=>intro.remove(),1100)};
    setTimeout(end,3600);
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
const strand=document.querySelector('.strand');
let lastY=scrollY,vel=0,sw=0,raf=0;
const tick=()=>{
  vel*=.9; sw+= (vel-sw)*.12;
  if(strand) strand.style.transform=`translateY(${Math.max(-14,Math.min(14,sw*1.2))}px) skewX(${Math.max(-3,Math.min(3,sw*.25))}deg)`;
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
}
