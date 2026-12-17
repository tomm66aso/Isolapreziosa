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

/* ---------- scatoline: il coperchio segue lo scorrimento ---------- */
const boxes=[...document.querySelectorAll('.box')];
if(boxes.length){
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  let sraf=0;
  const scrub=()=>{sraf=0;const vh=innerHeight;
    boxes.forEach(b=>{if(b.hidden||b.classList.contains('open'))return;
      const r=b.getBoundingClientRect(); if(r.bottom<-200||r.top>vh+200)return;
      const col=Math.round(r.left/Math.max(1,r.width))%4;
      let p=(vh*.98-r.top)/(vh*.98-vh*.42)-col*.07; p=Math.max(0,Math.min(1,p));
      b.style.setProperty('--o',ease(p).toFixed(3));
      if(p>=.99&&!b.classList.contains('full'))b.classList.add('full'); else if(p<.6)b.classList.remove('full');
    })};
  if(reduce) boxes.forEach(b=>b.classList.add('open'));
  else{addEventListener('scroll',()=>{if(!sraf)sraf=requestAnimationFrame(scrub)},{passive:true});addEventListener('resize',scrub);scrub();}
  const chips=document.getElementById('chips'), intro=document.getElementById('cintro'), cnt=document.getElementById('count');
  const setCount=()=>{if(cnt){const n=boxes.filter(b=>!b.hidden).length;cnt.textContent=n+(n===1?' gioiello':' gioielli')}};
  if(chips){
    const cols=JSON.parse(chips.dataset.cols||'{}');
    const apply=c=>{
      chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));
      boxes.forEach(b=>{const show=!c||b.dataset.c===c;b.hidden=!show;b.classList.remove('full');if(!reduce)b.classList.remove('open')});requestAnimationFrame(()=>window.dispatchEvent(new Event('scroll')));
      intro.querySelector('h2').textContent=c?cols[c][0]:'Tutte le scatoline';
      intro.querySelector('p').textContent=c?cols[c][1]:'Scorri e lasciale aprire. Tocca una scatolina per vedere il gioiello da vicino.';
      setCount(); try{history.replaceState(null,'',c?'#'+c:location.pathname)}catch(_){}
    };
    chips.addEventListener('click',e=>{const b=e.target.closest('button');if(b)apply(b.dataset.c)});
    const h=location.hash.slice(1); if(h&&cols[h]) apply(h); else setCount();
  }
  const pd=document.getElementById('pd');
  if(pd){
    const $=id=>document.getElementById(id);
    boxes.forEach(b=>b.querySelector('.bx').addEventListener('click',()=>{
      b.classList.add('open');
      $('pd-t').textContent=b.querySelector('h3').textContent;
      $('pd-c').textContent=b.querySelector('.c').textContent;
      $('pd-d').textContent=b.dataset.d||'';
      $('pd-p').textContent=b.dataset.p?(+b.dataset.p).toLocaleString('it-IT',{style:'currency',currency:'EUR'}):'Prezzo e disponibilità in bottega';
      $('pd-v').innerHTML=b.querySelector('.cushion').innerHTML;
      const wa=$('pd-wa'); const num=(window.WA_NUMBERS||[])[0];
      if(num){wa.hidden=false;wa.href='https://wa.me/'+num.n+'?text='+encodeURIComponent('Buongiorno, vorrei informazioni su: '+b.querySelector('h3').textContent)}
      const was=+getComputedStyle(b).getPropertyValue('--o')||0; b.classList.add('full');
      setTimeout(()=>{try{pd.showModal()}catch(_){pd.setAttribute('open','')}},was>.9?0:650);
    }));
    $('pd-x').addEventListener('click',()=>pd.close());
    pd.addEventListener('click',e=>{if(e.target===pd)pd.close()});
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
    h18.closest('h2').innerHTML='Vendi il tuo oro<br>con <em>trasparenza</em>';document.getElementById('h-meta').textContent='Valutiamo oro e argento in entrambe le sedi.';})();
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
}
