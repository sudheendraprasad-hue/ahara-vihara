{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S=window.STORIES, NAV=window.NAV, WEB=window.WEB, CR=window.CREDITS||{};
const byId=Object.fromEntries(S.map(s=>[s.id,s]));
const pName=k=>(NAV.find(n=>n.k===k)||{}).n||'';
const img=(k,small=true)=>`img/${small?'s/':''}${k}.jpg`;
const ic=(id,cls='')=>`<svg class="${cls}"><use href="#i-${id}"/></svg>`;
const dietMark=d=>d==='n'?'<span class="dm n" title="ಮಾಂಸಾಹಾರ"></span>':d==='e'?'<span class="dm n" title="ಮೊಟ್ಟೆ ಸಹಿತ"></span>':'<span class="dm" title="ಸಸ್ಯಾಹಾರ"></span>';
const dietTxt=d=>d==='n'?'ಮಾಂಸಾಹಾರ':d==='e'?'ಮೊಟ್ಟೆ ಸಹಿತ':'ಸಸ್ಯಾಹಾರ';
const meta=s=>`<div class="meta">${s.kind==='r'?`<span>${ic('clock')}${s.mins} ನಿಮಿಷ</span><span>${ic('user')}${s.serves} ಜನರಿಗೆ</span><span>${dietMark(s.diet)}${dietTxt(s.diet)}</span>`:`<span>${ic('clock')}${s.mins} ನಿಮಿಷದ ಓದು</span>`}</div>`;
const card=(s,extra='')=>`<button class="sc ${extra}" data-open="${s.id}"><div class="ph"><img src="${img(s.img)}" alt="" loading="lazy"><span class="tag">${s.kind==='r'?'ರೆಸಿಪಿ':'ಕಥೆ'}</span></div><div><span class="cat">${esc(s.c)}</span><h3>${esc(s.title)}</h3></div><p class="dk">${esc(s.dek)}</p>${meta(s)}</button>`;
let toastT; const toast=m=>{let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2200)};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('av-'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('av-'+k,JSON.stringify(v))}catch(e){}}};
let lastFocus=null;
const openLayer=el=>{lastFocus=document.activeElement;el.hidden=false;document.body.style.overflow='hidden'};
const closeLayer=el=>{el.hidden=true;if(!$$('#reader:not([hidden]),.dlg:not([hidden]),#drawer:not([hidden]),#viewer:not([hidden]),#dabOv:not([hidden])').length)document.body.style.overflow='';lastFocus?.focus?.()};

/* ---------- revolving masala-dabba navigation ---------- */
const showMega=()=>{};
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const STEP=360/NAV.length, norm=d=>((d%360)+540)%360-180;
const Dabba=(root,pan)=>{
  root.innerHTML=`<div class="dw" tabindex="0" role="group" aria-roledescription="ತಿರುಗುವ ಮೆನು" aria-label="ಒಗ್ಗರಣೆ ಡಬ್ಬಿ: ಎಡ–ಬಲ ಬಾಣದ ಕೀಲಿಯಿಂದ ತಿರುಗಿಸಿ"><div class="dw-base"></div><span class="dw-ptr" aria-hidden="true"></span><div class="dw-rot">${NAV.map((n,i)=>{const st=S.find(x=>x.p===n.k),t=(i*STEP-90)*Math.PI/180;return `<button class="dw-cup" data-i="${i}" aria-label="${esc(n.n)}" style="left:${50+35*Math.cos(t)}%;top:${50+35*Math.sin(t)}%"><span class="dw-in"><img src="${img(st.img)}" alt="" draggable="false"><b>${esc(n.n)}</b></span></button>`}).join('')}</div><button class="dw-lid" aria-label="ತಿರುಗುವಿಕೆ ನಿಲ್ಲಿಸಿ">${ic('pause')}</button></div>
  <div class="dctl"><button class="ib" data-d="-1" aria-label="ಹಿಂದಿನ ವಿಭಾಗ">${ic('l')}</button><span>ತಿರುಗಿಸಿ ಅಥವಾ ಬಟ್ಟಲು ಒತ್ತಿ</span><button class="ib" data-d="1" aria-label="ಮುಂದಿನ ವಿಭಾಗ">${ic('r')}</button></div>`;
  const dw=root.querySelector('.dw'), cups=[...root.querySelectorAll('.dw-cup')], lid=root.querySelector('.dw-lid');
  let a=0,target=null,spin=!RM,hover=false,holdUntil=0,active=-1,last=performance.now(),drag=null,moved=false;
  const renderPan=i=>{const n=NAV[i];pan.innerHTML=`<small>ವಿಭಾಗ ${i+1}/${NAV.length}</small><h3>${esc(n.n)}</h3><p>${esc(n.d)}</p><div class="dkids">${n.kids.map(c=>`<button class="kid" data-p="${n.k}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div><button class="btn t" data-all="${n.k}">ಎಲ್ಲಾ ${esc(n.n)} ನೋಡಿ</button>`};
  const idx=()=>((Math.round(-a/STEP)%NAV.length)+NAV.length)%NAV.length;
  const setActive=()=>{const i=idx();if(i!==active){active=i;cups.forEach((c,j)=>c.classList.toggle('on',j===i));renderPan(i)}};
  const goTo=i=>{target=a+norm(-i*STEP-a);holdUntil=performance.now()+9000};
  const setLid=()=>{lid.innerHTML=ic(spin?'pause':'play');lid.setAttribute('aria-label',spin?'ತಿರುಗುವಿಕೆ ನಿಲ್ಲಿಸಿ':'ತಿರುಗಿಸಿ')};
  const frame=now=>{const dt=Math.min(64,now-last);last=now;
    if(root.offsetParent!==null){
      if(target!=null){a+=(target-a)*Math.min(1,dt/90);if(Math.abs(target-a)<.05){a=target;target=null}}
      else if(spin&&!hover&&!drag&&now>holdUntil)a-=dt*.009;
      dw.style.setProperty('--a',a.toFixed(2)+'deg');setActive()}
    requestAnimationFrame(frame)};
  const ang=e=>{const r=dw.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
  dw.addEventListener('pointerdown',e=>{if(e.target.closest('.dw-lid'))return;drag={p:ang(e),a,id:e.pointerId};moved=false;target=null});
  dw.addEventListener('pointermove',e=>{if(!drag)return;const d=norm(ang(e)-drag.p);if(!moved&&Math.abs(d)>3){moved=true;dw.setPointerCapture(drag.id);dw.classList.add('drag')}if(moved)a=drag.a+d});
  const end=()=>{if(!drag)return;drag=null;dw.classList.remove('drag');if(moved)goTo(idx())};
  dw.addEventListener('pointerup',end);dw.addEventListener('pointercancel',end);
  dw.addEventListener('click',e=>{if(moved){moved=false;return}if(e.target.closest('.dw-lid')){spin=!spin;holdUntil=0;setLid();return}const c=e.target.closest('.dw-cup');if(c)goTo(+c.dataset.i)});
  dw.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();goTo((active+1)%NAV.length)}if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();goTo((active+NAV.length-1)%NAV.length)}});
  root.querySelector('.dctl').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)goTo((active+NAV.length+ +b.dataset.d)%NAV.length)});
  [root,pan].forEach(el=>{el.addEventListener('mouseenter',()=>hover=true);el.addEventListener('mouseleave',()=>hover=false);el.addEventListener('focusin',()=>hover=true);el.addEventListener('focusout',()=>hover=false)});
  setLid();setActive();requestAnimationFrame(frame);
  return {goTo};
};
Dabba($('#dnHero'),$('#dpHero'));
Dabba($('#dnOv'),$('#dpOv'));
$('#dabBtn').onclick=()=>{openLayer($('#dabOv'));$('#dnOv .dw').focus()};
$('#dabOv').addEventListener('click',e=>{if(e.target.id==='dabOv'||e.target.closest('.dclose'))closeLayer($('#dabOv'))});
document.addEventListener('click',e=>{const b=e.target.closest('[data-all]');if(b){if(!$('#dabOv').hidden)closeLayer($('#dabOv'));setFilter(b.dataset.all)}});

/* drawer */
$('#drawerPane').innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><svg class="logo" viewBox="0 0 171 38" role="img" aria-label="ಪ್ರಜಾವಾಣಿ"><use href="#pv-logo"/></svg><button class="ib" data-close aria-label="ಮುಚ್ಚಿ">${ic('x')}</button></div>`+
 NAV.map(n=>`<details><summary>${esc(n.n)}</summary>${n.kids.map(c=>`<button class="kid" data-p="${n.k}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</details>`).join('')+
 `<div class="jump"><a href="#webstories">ವೆಬ್ ಸ್ಟೋರಿಗಳು</a><a href="#videos">ವಿಡಿಯೋ</a><a href="#play">ರಸಪ್ರಶ್ನೆ ಮತ್ತು ಆಟ</a><a href="#contests">ಸ್ಪರ್ಧೆಗಳು</a></div>`;
$('#menuBtn').onclick=()=>openLayer($('#drawer'));
$('#drawer').addEventListener('click',e=>{if(e.target.id==='drawer'||e.target.closest('[data-close]')||e.target.closest('.jump a'))closeLayer($('#drawer'))});

/* ---------- explorer ---------- */
let fP='all', fC=null, fAll=false;
const tabs=$('#tabs'), chips=$('#chips'), grid=$('#grid');
tabs.innerHTML=`<button class="tb" data-t="all">ಎಲ್ಲವೂ</button>`+NAV.map(n=>`<button class="tb" data-t="${n.k}">${esc(n.n)}</button>`).join('');
const renderEx=()=>{
  $$('.tb').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===fP)));
  const n=NAV.find(x=>x.k===fP);
  $('#exDesc').textContent=n?n.d:'ಏಳು ವಿಭಾಗ, ಮೂವತ್ತಕ್ಕೂ ಹೆಚ್ಚು ಉಪವಿಭಾಗ. ಒಂದನ್ನು ಆರಿಸಿ.';
  chips.innerHTML=n?n.kids.map(c=>{const k=S.filter(s=>s.p===fP&&s.c===c).length;return `<button class="chip" data-c="${esc(c)}" aria-pressed="${c===fC}">${esc(c)} <small>${k}</small></button>`}).join(''):'';
  chips.hidden=!n;
  const list=S.filter(s=>(fP==='all'||s.p===fP)&&(!fC||s.c===fC));
  const lim=fAll||fP!=='all'?list.length:8;
  grid.innerHTML=(list.slice(0,lim).map(s=>card(s)).join('')||'<p>ಈ ಉಪವಿಭಾಗದ ಕಥೆಗಳು ಶೀಘ್ರದಲ್ಲಿ.</p>')+(lim<list.length?`<div style="grid-column:1/-1;text-align:center"><button class="btn k" id="exMore">ಇನ್ನಷ್ಟು ತೋರಿಸಿ (${list.length-lim})</button></div>`:'');
};
const setFilter=(p,c)=>{fP=p;fC=c||null;renderEx();showMega(null);$('#explore').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
tabs.addEventListener('click',e=>{const b=e.target.closest('.tb');if(b){fP=b.dataset.t;fC=null;fAll=false;renderEx()}});
grid.addEventListener('click',e=>{if(e.target.closest('#exMore')){fAll=true;renderEx()}});
chips.addEventListener('click',e=>{const b=e.target.closest('.chip');if(b){fC=fC===b.dataset.c?null:b.dataset.c;renderEx()}});
document.addEventListener('click',e=>{const k=e.target.closest('.kid');if(k){if(!$('#drawer').hidden)closeLayer($('#drawer'));if(!$('#dabOv').hidden)closeLayer($('#dabOv'));setFilter(k.dataset.p,k.dataset.c)}});
renderEx();

/* lead */
const L=['bale-ele-oota','christmas-cake','avarekai','mysore-pak-history','donne-biryani'].map(i=>byId[i]);
$('#lead').innerHTML=card(L[0],'big')+`<div class="side">${L.slice(1).map(s=>card(s)).join('')}</div>`;

/* ---------- reader ---------- */
const frac=q=>{if(q==null)return'';if(q>=20)return String(Math.round(q/5)*5);const w=Math.floor(q),f=q-w;const m=[[0,''],[.25,'¼'],[.33,'⅓'],[.5,'½'],[.67,'⅔'],[.75,'¾'],[1,'']];let best=m[0];for(const x of m)if(Math.abs(f-x[0])<Math.abs(f-best[0]))best=x;const W=best[0]===1?w+1:w;return (W?W:'')+best[1]||'0'};
let rS=null, rServ=0, timers={};
const renderIng=()=>{$('#ingList').innerHTML=rS.ing.map((g,i)=>{const q=g[1]==null?g[2]:`${frac(g[1]*rServ/rS.serves)} ${g[2]}`;return `<li><label><input type="checkbox" id="ing-${i}"><span>${esc(g[0])}</span><span class="q">${esc(q)}</span></label></li>`}).join('');$('#servN').textContent=rServ};
const openStory=id=>{
  const s=byId[id];if(!s)return;rS=s;rServ=s.serves||0;Object.values(timers).forEach(clearInterval);timers={};
  const c=CR[s.img]||{};
  const rel=S.filter(x=>x.p===s.p&&x.id!==s.id).slice(0,3);
  $('#sheet').innerHTML=`<div class="hd"><button class="ib" id="rShare" aria-label="ಹಂಚಿಕೊಳ್ಳಿ">${ic('share')}</button><button class="ib" data-close aria-label="ಮುಚ್ಚಿ">${ic('x')}</button></div>
  <div class="hero2"><img src="${img(s.img,false)}" alt="${esc(s.title)}"></div><p class="pc">ಚಿತ್ರ: ${esc(c.a||'')} · ${esc(c.l||'')} · ವಿಕಿಮೀಡಿಯಾ ಕಾಮನ್ಸ್</p>
  <article class="art"><span class="cat" style="color:var(--kokum);font-weight:600">${esc(pName(s.p))} · ${esc(s.c)}</span><h2>${esc(s.title)}</h2><p class="lede">${esc(s.dek)}</p>${meta(s)}
  ${s.kind==='r'?`<div class="serv"><span>ಎಷ್ಟು ಜನರಿಗೆ?</span><button class="ib" id="sMinus" aria-label="ಕಡಿಮೆ">${ic('minus')}</button><b id="servN"></b><button class="ib" id="sPlus" aria-label="ಹೆಚ್ಚು">${ic('plus')}</button><small style="color:var(--muted)">ಪ್ರಮಾಣ ತಾನಾಗಿ ಬದಲಾಗುತ್ತದೆ</small></div>
   <h4>ಬೇಕಾಗುವ ಸಾಮಗ್ರಿ</h4><ul class="ing" id="ingList"></ul>
   <h4>ಮಾಡುವ ವಿಧಾನ</h4><ol class="steps">${s.steps.map((st,i)=>`<li><div>${esc(st[0])}${st[1]?`<br><button class="tmr" data-t="${i}" data-m="${st[1]}">ಟೈಮರ್ ${st[1]}:00</button>`:''}</div></li>`).join('')}</ol>`
   :`<div class="body">${s.body.map(p=>`<p>${esc(p)}</p>`).join('')}</div>`}
  ${s.tip?`<div class="tip"><b>ಸಲಹೆ: </b>${esc(s.tip)}</div>`:''}
  ${rel.length?`<h4>ಇದೇ ವಿಭಾಗದಲ್ಲಿ</h4><div class="rel">${rel.map(x=>card(x)).join('')}</div>`:''}</article>`;
  if(s.kind==='r')renderIng();
  openLayer($('#reader'));$('#sheet').scrollTop=0;$('#sheet [data-close]').focus();
  if(location.hash!=='#r-'+id)history.replaceState(null,'','#r-'+id);
};
$('#sheet').addEventListener('click',e=>{
  if(e.target.closest('#sMinus')&&rServ>1){rServ--;renderIng()}
  if(e.target.closest('#sPlus')&&rServ<24){rServ++;renderIng()}
  if(e.target.closest('#rShare')){const u=location.href;navigator.clipboard?.writeText(u).then(()=>toast('ಲಿಂಕ್ ನಕಲಾಯಿತು'),()=>toast(u))}
  const t=e.target.closest('.tmr');
  if(t){const i=t.dataset.t;if(timers[i]){clearInterval(timers[i]);delete timers[i];t.classList.remove('run');t.textContent=`ಟೈಮರ್ ${t.dataset.m}:00`;return}
    let left=t.dataset.m*60;t.classList.add('run');
    const tick=()=>{t.textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} · ನಿಲ್ಲಿಸಿ`;if(left--<=0){clearInterval(timers[i]);delete timers[i];t.classList.remove('run');t.textContent='ಸಮಯ ಮುಗಿಯಿತು';toast('ಹಂತದ ಸಮಯ ಮುಗಿಯಿತು')}};
    tick();timers[i]=setInterval(tick,1000)}
});
const closeReader=()=>{Object.values(timers).forEach(clearInterval);timers={};closeLayer($('#reader'));if(location.hash.startsWith('#r-'))history.replaceState(null,'',location.pathname+location.search)};
$('#reader').addEventListener('click',e=>{if(e.target.id==='reader'||e.target.closest('[data-close]'))closeReader()});
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o&&!e.target.closest('.tmr')){e.preventDefault();showMega(null);closeLayer($('#search'));openStory(o.dataset.open)}});
const fromHash=()=>{const h=location.hash;if(h.startsWith('#r-')&&byId[h.slice(3)])openStory(h.slice(3))};
addEventListener('hashchange',fromHash);

/* ---------- search ---------- */
const sIn=$('#sIn'), sRes=$('#sRes');
const doSearch=()=>{const q=sIn.value.trim().toLowerCase();const r=q?S.filter(s=>(s.title+s.dek+s.c+pName(s.p)).toLowerCase().includes(q)):S.slice(0,6);
  sRes.innerHTML=r.length?r.map(s=>`<button data-open="${s.id}"><img src="${img(s.img)}" alt=""><span>${esc(s.title)}<small>${esc(pName(s.p))} · ${esc(s.c)}</small></span></button>`).join(''):'<p>ಯಾವುದೂ ಸಿಗಲಿಲ್ಲ. ಬೇರೆ ಪದ ಪ್ರಯತ್ನಿಸಿ: ದೋಸೆ, ರಾಗಿ, ಕೇಕ್…</p>'};
$('#searchBtn').onclick=()=>{openLayer($('#search'));doSearch();sIn.focus()};
sIn.addEventListener('input',doSearch);
$('#search').addEventListener('click',e=>{if(e.target.id==='search'||e.target.closest('[data-close]'))closeLayer($('#search'))});

/* ---------- web stories ---------- */
$('#rings').innerHTML=WEB.map(w=>`<button class="ring" data-ws="${w.id}"><i><img src="${img(w.img)}" alt=""></i>${esc(w.t.split(':')[0].split(' ').slice(0,3).join(' '))}</button>`).join('');
$('#ws').innerHTML=WEB.map(w=>`<button class="wc" data-ws="${w.id}"><img src="${img(w.img)}" alt="" loading="lazy"><span class="segs">${w.s.map(()=>'<i></i>').join('')}</span><span class="t">${esc(w.t)}<small>${w.s.length} ಸ್ಲೈಡ್</small></span></button>`).join('');
$$('[data-sc]').forEach(b=>b.onclick=()=>{const r=$('#ws');r.scrollBy({left:b.dataset.sc*r.clientWidth*.8,behavior:'smooth'})});
let wI=0,sI=0,raf=0,t0=0,paused=false,elapsed=0;const DUR=6500;
const vf=$('#vframe');
const drawSlide=()=>{const w=WEB[wI],sl=w.s[sI],c=CR[sl[0]]||{};
  vf.innerHTML=`<img src="${img(sl[0],false)}" alt="${esc(sl[1])}"><div class="vbars">${w.s.map((_,i)=>`<i><b style="width:${i<sI?100:0}%"></b></i>`).join('')}</div>
  <div class="vtop"><svg class="logo" viewBox="0 0 171 38" aria-hidden="true"><use href="#pv-logo"/></svg><span class="sp"></span><button class="ib" id="vP" aria-label="ವಿರಾಮ">${ic(paused?'play':'pause')}</button><button class="ib" id="vX" aria-label="ಮುಚ್ಚಿ">${ic('x')}</button></div>
  <button class="tapl" aria-label="ಹಿಂದಿನ ಸ್ಲೈಡ್"></button><button class="tapr" aria-label="ಮುಂದಿನ ಸ್ಲೈಡ್"></button>
  <div class="vcap"><span class="kick">${sI+1}/${w.s.length} · ${esc(w.t)}</span><h3 style="margin-top:12px">${esc(sl[1])}</h3><p>${esc(sl[2])}</p><small>ಚಿತ್ರ: ${esc(c.a||'')} · ${esc(c.l||'')}</small></div>`;
  elapsed=0;t0=performance.now();};
const step=now=>{if(!paused){const p=Math.min(1,(elapsed+now-t0)/DUR);const b=vf.querySelectorAll('.vbars b')[sI];if(b)b.style.width=p*100+'%';if(p>=1){go(1);}}raf=requestAnimationFrame(step)};
const go=d=>{sI+=d;if(sI<0){if(wI>0){wI--;sI=WEB[wI].s.length-1}else sI=0}if(sI>=WEB[wI].s.length){if(wI<WEB.length-1){wI++;sI=0}else{closeWS();return}}drawSlide()};
const openWS=id=>{wI=Math.max(0,WEB.findIndex(w=>w.id===id));sI=0;paused=false;openLayer($('#viewer'));drawSlide();cancelAnimationFrame(raf);raf=requestAnimationFrame(step)};
const closeWS=()=>{cancelAnimationFrame(raf);closeLayer($('#viewer'))};
const togglePause=()=>{if(paused){paused=false;t0=performance.now()}else{paused=true;elapsed+=performance.now()-t0}const b=$('#vP');if(b)b.innerHTML=ic(paused?'play':'pause')};
document.addEventListener('click',e=>{const w=e.target.closest('[data-ws]');if(w)openWS(w.dataset.ws)});
$('#viewer').addEventListener('click',e=>{if(e.target.closest('#vX'))closeWS();else if(e.target.closest('#vP'))togglePause();else if(e.target.closest('.tapl'))go(-1);else if(e.target.closest('.tapr'))go(1)});
$('#wsPrev').onclick=()=>{if(wI>0){wI--;sI=0;drawSlide()}};
$('#wsNext').onclick=()=>{if(wI<WEB.length-1){wI++;sI=0;drawSlide()}else closeWS()};

/* ---------- video player ---------- */
const CH=8;let vI=0,vT=0,vPlay=false,vTick=0;
const V=window.VIDEOS.map(v=>({...v,s:byId[v.id]}));
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
$('#plist').innerHTML=V.map((v,i)=>`<button class="pi" data-v="${i}"><span class="th"><img src="${img(v.s.img)}" alt="" loading="lazy"><em>${mmss(v.s.steps.length*CH)}</em></span><span><b>${esc(v.s.title.split(':')[0])}</b><small>${esc(v.d)} · ${v.s.steps.length} ಹಂತ</small></span></button>`).join('');
const vRender=()=>{const v=V[vI],n=v.s.steps.length,dur=n*CH,ch=Math.min(n-1,Math.floor(vT/CH));
  $('#vBar').style.width=(vT/dur*100)+'%';$('#vTime').textContent=mmss(vT);$('#vDur').textContent=mmss(dur);
  $('#vCap').innerHTML=`<b>ಹಂತ ${ch+1}/${n}</b>${esc(v.s.steps[ch][0])}`;
  $$('#vChap button').forEach((b,i)=>b.setAttribute('aria-current',String(i===ch)));
  $('#screen').classList.toggle('on',vPlay&&ch%2===0);$('#screen').classList.toggle('playing',vPlay||vT>0);$('#bigPlay').hidden=vPlay;$('#vToggle').innerHTML=ic(vPlay?'pause':'play');
  $('#vProg').setAttribute('aria-valuenow',Math.round(vT));$('#vProg').setAttribute('aria-valuemax',dur)};
const vLoad=i=>{vI=i;vT=0;const v=V[i];$('#vImg').src=img(v.s.img,false);$('#vImg').alt=v.s.title;$('#vTitle').textContent=v.s.title;$('#vMeta').textContent=`${v.d} · ${v.s.mins} ನಿಮಿಷದ ಅಡುಗೆ · ${dietTxt(v.s.diet)}`;
  $('#vChap').innerHTML=v.s.steps.map((_,j)=>`<button data-ch="${j}">ಹಂತ ${j+1}</button>`).join('');$$('.pi').forEach((b,j)=>b.setAttribute('aria-current',String(j===i)));vRender()};
const vSet=p=>{vPlay=p;clearInterval(vTick);if(p){vTick=setInterval(()=>{vT+=.25;const dur=V[vI].s.steps.length*CH;if(vT>=dur){vT=dur;vSet(false)}vRender()},250)}vRender()};
$('#plist').addEventListener('click',e=>{const b=e.target.closest('.pi');if(b){vLoad(+b.dataset.v);vSet(true)}});
$('#bigPlay').onclick=$('#vToggle').onclick=()=>{if(vT>=V[vI].s.steps.length*CH)vT=0;vSet(!vPlay)};
$('#vChap').addEventListener('click',e=>{const b=e.target.closest('[data-ch]');if(b){vT=b.dataset.ch*CH;vRender()}});
$('#vProg').addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect();vT=(e.clientX-r.left)/r.width*V[vI].s.steps.length*CH;vRender()});
$('#vProg').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){vT=Math.max(0,Math.min(V[vI].s.steps.length*CH,vT+(e.key==='ArrowRight'?5:-5)));vRender();e.preventDefault()}});
vLoad(0);

/* ---------- picker ---------- */
const pick=store.get('pick',{meal:'l',diet:'v',time:'45'});let pickN=0;
const renderPick=()=>{$$('#picker .seg').forEach(g=>g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(pick[g.dataset.k]===b.dataset.v))));
  let r=S.filter(s=>s.kind==='r'&&s.meal.includes(pick.meal)&&(pick.diet==='a'||s.diet==='v')&&s.mins<=+pick.time);
  if(!r.length)r=S.filter(s=>s.kind==='r'&&s.meal.includes(pick.meal));
  const s=r[pickN%r.length];
  $('#pickOut').innerHTML=s?`<img src="${img(s.img)}" alt=""><div><small style="color:var(--muted)">${r.length} ಆಯ್ಕೆಗಳಲ್ಲಿ ${pickN%r.length+1}</small><b>${esc(s.title.split(':')[0])}</b>${meta(s)}<div class="acts"><button class="sbtn f" data-open="${s.id}">ರೆಸಿಪಿ ನೋಡಿ</button><button class="sbtn" id="pickNext">ಮತ್ತೊಂದು</button></div></div>`:''};
$('#picker').addEventListener('click',e=>{const b=e.target.closest('.seg button');if(b){pick[b.closest('.seg').dataset.k]=b.dataset.v;pickN=0;store.set('pick',pick);renderPick()}if(e.target.closest('#pickNext')){pickN++;renderPick()}});
renderPick();

/* ---------- dabba ---------- */
const D=window.DABBA, svg=$('#dabSvg');
const pos=[[110,110]].concat([0,1,2,3,4,5].map(i=>{const a=-Math.PI/2+i*Math.PI/3;return[110+62*Math.cos(a),110+62*Math.sin(a)]}));
svg.innerHTML=`<defs><radialGradient id="steel" cx="35%" cy="30%"><stop offset="0" stop-color="#f4f6f7"/><stop offset=".7" stop-color="#b9c0c4"/><stop offset="1" stop-color="#8d969b"/></radialGradient></defs><circle cx="110" cy="110" r="106" fill="url(#steel)"/><circle cx="110" cy="110" r="98" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>`+
 D.map((d,i)=>`<g><circle class="cup" data-d="${i}" cx="${pos[i][0]}" cy="${pos[i][1]}" r="27" fill="${d.c}" tabindex="0" role="button" aria-label="${d.n}"></circle><circle cx="${pos[i][0]-8}" cy="${pos[i][1]-9}" r="6" fill="#fff" opacity=".25" pointer-events="none"/></g>`).join('');
const showD=i=>{const d=D[i];$$('.cup').forEach(c=>c.classList.toggle('on',+c.dataset.d===i));$('#dInfo').innerHTML=`<b>${i+1}. ${esc(d.n)}</b><p>${esc(d.t)}</p><small>ಗಮನಿಸಿ: ${esc(d.w)}</small>`};
svg.addEventListener('click',e=>{const c=e.target.closest('.cup');if(c)showD(+c.dataset.d)});
svg.addEventListener('keydown',e=>{const c=e.target.closest('.cup');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showD(+c.dataset.d)}});
showD(0);

/* ---------- quiz ---------- */
const Q=window.QUIZ;let qi=0,score=0,answered=false;
const renderQ=()=>{const box=$('#quiz');
  if(qi>=Q.length){const best=Math.max(score,store.get('best',0));store.set('best',best);box.innerHTML=`<h3>ಊರು–ರುಚಿ ರಸಪ್ರಶ್ನೆ</h3><p style="font-size:20px;margin:14px 0">ನಿಮ್ಮ ಅಂಕ: <b>${score}/${Q.length}</b></p><p style="color:var(--muted)">${score===Q.length?'ಅಡುಗೆಮನೆಯ ಪಂಡಿತರು ನೀವು!':score>=4?'ಉತ್ತಮ! ಇನ್ನೊಂದು ಸುತ್ತು?':'ಕಥೆಗಳನ್ನು ಓದಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'} ನಿಮ್ಮ ಅತ್ಯುತ್ತಮ: ${best}</p><button class="sbtn f" id="qAgain">ಮತ್ತೆ ಆಡಿ</button>`;return}
  const q=Q[qi];answered=false;
  box.innerHTML=`<h3>ಊರು–ರುಚಿ ರಸಪ್ರಶ್ನೆ</h3><p>ಆರು ಪ್ರಶ್ನೆ. ಕರ್ನಾಟಕದ ಆಹಾರ ಎಷ್ಟು ಗೊತ್ತು?</p><div class="q">${esc(q.q)}</div><div class="opts">${q.o.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div><div id="qExp"></div><div class="qfoot"><span>ಪ್ರಶ್ನೆ ${qi+1}/${Q.length} · ಅಂಕ ${score}</span><button class="sbtn" id="qNext" hidden>ಮುಂದಿನ ಪ್ರಶ್ನೆ</button></div>`};
$('#quiz').addEventListener('click',e=>{const o=e.target.closest('.opt');
  if(o&&!answered){answered=true;const q=Q[qi],i=+o.dataset.i;if(i===q.a)score++;$$('#quiz .opt').forEach((b,j)=>{if(j===q.a)b.classList.add('ok');else if(j===i)b.classList.add('no');b.disabled=true});$('#qExp').innerHTML=`<div class="expl">${i===q.a?'ಸರಿ ಉತ್ತರ. ':'ಸರಿ ಉತ್ತರ: '+esc(q.o[q.a])+'. '}${esc(q.e)}</div>`;$('#qNext').hidden=false;$('#qNext').focus()}
  if(e.target.closest('#qNext')){qi++;renderQ()}
  if(e.target.closest('#qAgain')){qi=0;score=0;renderQ()}});
renderQ();

/* ---------- poll ---------- */
const P=window.POLL;let myVote=store.get('vote',null);
$('#pollQ').textContent=P.q;
const renderPoll=()=>{const counts=P.o.map((o,i)=>o[1]+(myVote===i?1:0)),tot=counts.reduce((a,b)=>a+b,0);
  $('#poll').innerHTML=P.o.map((o,i)=>`<button class="pb ${myVote===i?'me':''}" data-i="${i}" aria-pressed="${myVote===i}"><i style="width:${myVote==null?0:counts[i]/tot*100}%"></i><span>${esc(o[0])}</span><b>${myVote==null?'':Math.round(counts[i]/tot*100)+'%'}</b></button>`).join('')+(myVote==null?'':`<small style="color:var(--muted)">${tot.toLocaleString('kn-IN')} ಮತಗಳು</small>`)};
$('#poll').addEventListener('click',e=>{const b=e.target.closest('.pb');if(b){myVote=+b.dataset.i;store.set('vote',myVote);renderPoll()}});
renderPoll();

/* ---------- contests ---------- */
const CT=window.CONTESTS;
const dateKn=d=>d.toLocaleDateString('kn-IN',{day:'numeric',month:'long',year:'numeric'});
$('#cgrid').innerHTML=CT.map(c=>`<article class="ct"><div class="ph"><img src="${img(c.img)}" alt="" loading="lazy"></div><div class="bd"><h3>${esc(c.t)}</h3><p>${esc(c.d)}</p><div class="cd" data-end="${c.end}"></div><span class="prize">${esc(c.prize)}</span><small style="color:var(--muted)">ಕೊನೆಯ ದಿನ: ${dateKn(new Date(c.end))}</small><button class="btn k" data-enter="${c.id}">ಭಾಗವಹಿಸಿ</button></div></article>`).join('');
const tickCD=()=>$$('.cd').forEach(el=>{let s=Math.max(0,(new Date(el.dataset.end)-Date.now())/1000);const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);
  el.innerHTML=s>0?`<span><b>${d}</b>ದಿನ</span><span><b>${h}</b>ಗಂಟೆ</span><span><b>${m}</b>ನಿಮಿಷ</span>`:'<span><b>ಮುಕ್ತಾಯ</b></span>'});
tickCD();setInterval(tickCD,30000);
document.addEventListener('click',e=>{const b=e.target.closest('[data-enter]');if(!b)return;const c=CT.find(x=>x.id===b.dataset.enter);
  $('#enterPane').innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><h3 style="font-size:26px">${esc(c.t)}</h3><button class="ib" data-close aria-label="ಮುಚ್ಚಿ">${ic('x')}</button></div><p style="color:var(--muted);margin:6px 0 18px">${esc(c.d)}</p>
  <form class="fm" id="entryForm"><label>ಹೆಸರು<input id="eName" required autocomplete="name"></label><label>ಜಿಲ್ಲೆ<select id="eDist" required><option value="">ಆರಿಸಿ</option>${['ಬಾಗಲಕೋಟೆ','ಬಳ್ಳಾರಿ','ಬೆಳಗಾವಿ','ಬೆಂಗಳೂರು ನಗರ','ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ','ಬೀದರ್','ಚಾಮರಾಜನಗರ','ಚಿಕ್ಕಬಳ್ಳಾಪುರ','ಚಿಕ್ಕಮಗಳೂರು','ಚಿತ್ರದುರ್ಗ','ದಕ್ಷಿಣ ಕನ್ನಡ','ದಾವಣಗೆರೆ','ಧಾರವಾಡ','ಗದಗ','ಹಾಸನ','ಹಾವೇರಿ','ಕಲಬುರಗಿ','ಕೊಡಗು','ಕೋಲಾರ','ಕೊಪ್ಪಳ','ಮಂಡ್ಯ','ಮೈಸೂರು','ರಾಯಚೂರು','ರಾಮನಗರ','ಶಿವಮೊಗ್ಗ','ತುಮಕೂರು','ಉಡುಪಿ','ಉತ್ತರ ಕನ್ನಡ','ವಿಜಯನಗರ','ವಿಜಯಪುರ','ಯಾದಗಿರಿ'].map(d=>`<option>${d}</option>`).join('')}</select></label>
  <label>ರೆಸಿಪಿ / ಕಥೆಯ ಶೀರ್ಷಿಕೆ<input id="eTitle" required></label><label>ವಿವರ<textarea id="eText" rows="4" maxlength="1200"></textarea></label>
  <label>ಚಿತ್ರ ಅಥವಾ ವಿಡಿಯೋ<input type="file" id="eFile" accept="image/*,video/*"></label><img class="prev" id="ePrev" hidden alt="ಆಯ್ಕೆ ಮಾಡಿದ ಚಿತ್ರ">
  <label class="ck"><input type="checkbox" id="eOk" required> ನಿಯಮಗಳನ್ನು ಓದಿದ್ದೇನೆ; ಆಯ್ಕೆಯಾದರೆ ಪ್ರಕಟಿಸಲು ಒಪ್ಪಿಗೆ ಇದೆ.</label>
  <button class="btn k" type="submit">ಅರ್ಜಿ ಸಲ್ಲಿಸಿ</button><p id="eMsg" aria-live="polite" style="margin:0"></p></form>`;
  openLayer($('#enter'));$('#eName').focus();
  $('#eFile').onchange=ev=>{const f=ev.target.files[0];const p=$('#ePrev');if(f&&f.type.startsWith('image/')){p.src=URL.createObjectURL(f);p.hidden=false}else p.hidden=true};
  $('#entryForm').onsubmit=ev=>{ev.preventDefault();$('#eMsg').innerHTML='<span class="ok">ಅರ್ಜಿ ಸಿದ್ಧವಾಗಿದೆ.</span> ಇದು ವಿನ್ಯಾಸ ಮಾದರಿ: ಅರ್ಜಿ ಯಾರಿಗೂ ಕಳುಹಿಸಲಾಗಿಲ್ಲ.'}});
$('#enter').addEventListener('click',e=>{if(e.target.id==='enter'||e.target.closest('[data-close]'))closeLayer($('#enter'))});

/* newsletter */
$('#newsForm').onsubmit=e=>{e.preventDefault();$('#newsMsg').textContent='ಧನ್ಯವಾದ! ಇದು ವಿನ್ಯಾಸ ಮಾದರಿ: ಇಮೇಲ್ ಎಲ್ಲಿಗೂ ಕಳುಹಿಸಲಾಗಿಲ್ಲ.'};

/* footer */
$('#fgrid').innerHTML=NAV.map(n=>`<div><h4>${esc(n.n)}</h4><ul>${n.kids.map(c=>`<li><button class="kid" style="padding:2px 0;font-weight:400;color:var(--muted)" data-p="${n.k}" data-c="${esc(c)}">${esc(c)}</button></li>`).join('')}</ul></div>`).join('')+`<div><h4>ಇನ್ನಷ್ಟು</h4><ul><li><a href="#webstories" style="color:var(--muted)">ವೆಬ್ ಸ್ಟೋರಿಗಳು</a></li><li><a href="#videos" style="color:var(--muted)">ವಿಡಿಯೋ</a></li><li><a href="#play" style="color:var(--muted)">ರಸಪ್ರಶ್ನೆ</a></li><li><a href="#contests" style="color:var(--muted)">ಸ್ಪರ್ಧೆಗಳು</a></li></ul></div>`;
$('#credits').innerHTML=Object.entries(CR).map(([k,c])=>`<li>${esc(k)}: <a href="${esc(c.u)}">${esc(c.t)}</a> · ${esc(c.a)} · ${esc(c.l)}</li>`).join('');

/* keys */
document.addEventListener('keydown',e=>{
  if(!$('#viewer').hidden){if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1);else if(e.key===' '){e.preventDefault();togglePause()}else if(e.key==='Escape')closeWS();return}
  if(e.key!=='Escape')return;
  if(!$('#reader').hidden)closeReader();else if(!$('#enter').hidden)closeLayer($('#enter'));else if(!$('#search').hidden)closeLayer($('#search'));else if(!$('#drawer').hidden)closeLayer($('#drawer'));else if(!$('#dabOv').hidden)closeLayer($('#dabOv'));else showMega(null)});
fromHash();
}
