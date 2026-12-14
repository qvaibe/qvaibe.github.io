(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#yr').textContent=new Date().getFullYear();
$$('#menu a').forEach(a=>a.addEventListener('click',()=>$('#menu').classList.remove('open')));

/* scroll reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv').forEach(el=>io.observe(el));

/* canvas helper */
function fit(c,h){const d=Math.min(devicePixelRatio||1,2),w=c.clientWidth,hh=h||c.clientHeight;c.width=w*d;c.height=hh*d;c.style.height=hh+'px';const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return{x,w,h:hh}}
function visible(el){const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}

/* ---------- HERO: vibration waves + network nodes ---------- */
const hc=$('#heroCanvas');let H=fit(hc);
addEventListener('resize',()=>{H=fit(hc)});
const cols=['76,201,240','122,229,130','179,136,255'];
function hero(t){
  const {x,w,h}=H;x.clearRect(0,0,w,h);
  const cy=h*.55;
  for(let k=0;k<3;k++){
    x.beginPath();
    for(let i=0;i<=w;i+=6){
      const u=i/w, env=Math.sin(Math.PI*u)*.9+.1;
      const y=cy+Math.sin(u*(7+k*3)+t*(.9+k*.35)+k*2)*(46+k*14)*env + Math.sin(u*23+t*2.2)*8*env*(k===0?1:0);
      i?x.lineTo(i,y):x.moveTo(i,y)
    }
    x.strokeStyle=`rgba(${cols[k]},${.55-k*.12})`;x.lineWidth=2.2-k*.4;x.stroke();
  }
  /* network nodes riding on wave 0, linked to a second row */
  const N=Math.max(8,Math.floor(w/90)),pts=[],pts2=[];
  for(let i=0;i<N;i++){
    const u=(i+.5)/N,env=Math.sin(Math.PI*u)*.9+.1;
    pts.push([u*w,cy+Math.sin(u*7+t*.9)*46*env+Math.sin(u*23+t*2.2)*8*env]);
    pts2.push([u*w+30*Math.sin(t*.5+i),cy+150+Math.sin(t*.7+i*1.7)*16]);
  }
  x.lineWidth=1;
  pts.forEach((p,i)=>{[i-1,i,i+1].forEach(j=>{if(pts2[j]){x.strokeStyle='rgba(179,136,255,.16)';x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(pts2[j][0],pts2[j][1]);x.stroke()}})});
  pts.forEach(p=>{x.fillStyle='rgba(76,201,240,.95)';x.beginPath();x.arc(p[0],p[1],3.4,0,7);x.fill()});
  pts2.forEach(p=>{x.fillStyle='rgba(179,136,255,.8)';x.beginPath();x.arc(p[0],p[1],3,0,7);x.fill()});
}

/* ---------- BEAM DEMO ---------- */
const bc=$('#beam');let B=bc?fit(bc,290):null,mode=1,dmgOn=false;
addEventListener('resize',()=>{if(bc)B=fit(bc,290)});
const XD=.35,F1=12.4;
bc&&$('#modeSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mode=+b.dataset.m;$$('#modeSeg button').forEach(x=>x.setAttribute('aria-pressed',x===b));info()});
bc&&$('#dmg').addEventListener('change',e=>{dmgOn=e.target.checked;info()});
function freq(n,d){const f=F1*n*n;return d?f*(1-.06*Math.pow(Math.sin(n*Math.PI*XD),2)):f}
function info(){
  const f=freq(mode,dmgOn),f0=freq(mode,false),s=(f-f0)/f0*100;
  $('#rf').textContent=f.toFixed(1)+' Hz';$('#rs').textContent=s.toFixed(1)+' %';
  const st=$('#rst');
  if(!dmgOn){st.textContent='Healthy';st.style.color='var(--ai)'}
  else if(Math.abs(s)<.5){st.textContent='Insensitive mode';st.style.color='#ffb454'}
  else{st.textContent='Damage detected';st.style.color='var(--warn)'}
}
function beam(t){
  const {x,w,h}=B;x.clearRect(0,0,w,h);
  const L=w-120,x0=60,y0=h*.5,A=h*.2;
  const phase=Math.sin(t*(.9+mode*.9));
  const shape=u=>{let s=Math.sin(mode*Math.PI*u);if(dmgOn){s-=.12*Math.exp(-Math.pow((u-XD)/.06,2))*Math.sign(Math.sin(mode*Math.PI*XD)||1)*Math.abs(s>0?1:1)*.9}return s};
  /* grid */
  x.strokeStyle='rgba(255,255,255,.05)';x.lineWidth=1;
  for(let i=0;i<=10;i++){x.beginPath();x.moveTo(x0+L*i/10,20);x.lineTo(x0+L*i/10,h-20);x.stroke()}
  x.setLineDash([5,6]);x.strokeStyle='rgba(255,255,255,.2)';x.beginPath();x.moveTo(x0,y0);x.lineTo(x0+L,y0);x.stroke();x.setLineDash([]);
  /* envelope ghost */
  x.strokeStyle='rgba(76,201,240,.18)';x.beginPath();for(let i=0;i<=100;i++){const u=i/100;const yy=y0-A*shape(u);i?x.lineTo(x0+L*u,yy):x.moveTo(x0+L*u,yy)}x.stroke();
  x.beginPath();for(let i=0;i<=100;i++){const u=i/100;const yy=y0+A*shape(u);i?x.lineTo(x0+L*u,yy):x.moveTo(x0+L*u,yy)}x.stroke();
  /* beam */
  x.beginPath();for(let i=0;i<=120;i++){const u=i/120,yy=y0-A*phase*shape(u);i?x.lineTo(x0+L*u,yy):x.moveTo(x0+L*u,yy)}
  x.lineWidth=9;x.lineCap='round';x.strokeStyle='#27456b';x.stroke();x.lineWidth=3;x.strokeStyle='#4cc9f0';x.stroke();
  /* supports */
  x.fillStyle='#9aa6c2';[x0,x0+L].forEach(px=>{x.beginPath();x.moveTo(px,y0+8);x.lineTo(px-14,y0+30);x.lineTo(px+14,y0+30);x.closePath();x.fill()});
  /* damage */
  if(dmgOn){const px=x0+L*XD,py=y0-A*phase*shape(XD);x.strokeStyle='#ff7a8a';x.lineWidth=2;x.beginPath();x.moveTo(px-6,py-9);x.lineTo(px,py+2);x.lineTo(px+6,py-9);x.stroke();x.fillStyle='#ff7a8a';x.font='600 11px Inter,sans-serif';x.textAlign='center';x.fillText('crack',px,py-16)}
  /* tracking markers */
  const M=9;for(let i=1;i<=M;i++){const u=i/(M+1),px=x0+L*u,py=y0-A*phase*shape(u);
    x.strokeStyle='#7ae582';x.lineWidth=1.5;x.strokeRect(px-8,py-8,16,16);x.fillStyle='#7ae582';x.beginPath();x.arc(px,py,2.2,0,7);x.fill()}
  /* viewfinder */
  x.strokeStyle='rgba(232,236,246,.8)';x.lineWidth=2;const m=10,c=18;
  [[m,m,1,1],[w-m,m,-1,1],[m,h-m,1,-1],[w-m,h-m,-1,-1]].forEach(([a,b,sx,sy])=>{x.beginPath();x.moveTo(a,b+sy*c);x.lineTo(a,b);x.lineTo(a+sx*c,b);x.stroke()});
  x.fillStyle='#ff7a8a';x.beginPath();x.arc(26,28,4,0,7);x.fill();x.fillStyle='rgba(232,236,246,.8)';x.font='600 11px Inter,sans-serif';x.textAlign='left';x.fillText('REC · tracking '+M+' points',36,32);
}
if(bc)info();

/* animation loop (only when visible) */
function loop(ms){const t=ms/1000;if(!reduce||!loop.once){if(visible(hc))hero(t);if(bc&&visible(bc))beam(t);loop.once=true}
  if(!reduce)requestAnimationFrame(loop)}
requestAnimationFrame(loop);
if(reduce){addEventListener('resize',()=>{hero(0);if(bc)beam(.8)});['modeSeg','dmg'].forEach(id=>document.getElementById(id)&&document.getElementById(id).addEventListener('click',()=>setTimeout(()=>beam(.8),0)))}

/* ---------- NAS search-space graphic ---------- */
(function(){
  const svg=$('#nas'),W=560,Hh=320,cols=5,rows=4,ns='http://www.w3.org/2000/svg';if(!svg)return;
  const ops=['conv 3×3','conv 5×5','dilated','skip','pool','attention','quantum'];
  const path=[1,2,0,3,1];
  const px=c=>70+c*(W-140)/(cols-1),py=r=>70+r*(Hh-120)/(rows-1);
  let s='';
  s+=`<text x="${px(0)-40}" y="26" fill="#9aa6c2" font-size="11" font-family="Inter">input</text><text x="${px(cols-1)-10}" y="26" fill="#9aa6c2" font-size="11" font-family="Inter">output</text>`;
  for(let c=0;c<cols-1;c++)for(let r=0;r<rows;r++)for(let q=0;q<rows;q++){
    const on=path[c]===r&&path[c+1]===q;
    if(!on)s+=`<line x1="${px(c)}" y1="${py(r)}" x2="${px(c+1)}" y2="${py(q)}" stroke="#2a3558" stroke-width="1"/>`;
  }
  for(let c=0;c<cols-1;c++){const r=path[c],q=path[c+1];
    s+=`<line x1="${px(c)}" y1="${py(r)}" x2="${px(c+1)}" y2="${py(q)}" stroke="#7ae582" stroke-width="3" stroke-linecap="round" stroke-dasharray="8 6">${reduce?'':'<animate attributeName="stroke-dashoffset" from="28" to="0" dur="1.4s" repeatCount="indefinite"/>'}</line>`}
  for(let c=0;c<cols;c++)for(let r=0;r<rows;r++){
    const on=path[c]===r;
    s+=`<circle cx="${px(c)}" cy="${py(r)}" r="${on?13:9}" fill="${on?'#7ae582':'#131b30'}" stroke="${on?'#7ae582':'#3a4770'}" stroke-width="2"/>`;
    if(on){const op=ops[(c*2+r)%ops.length];s+=`<text x="${px(c)}" y="${py(r)+(r>=rows-1?-22:30)}" fill="#e8ecf6" font-size="10.5" text-anchor="middle" font-family="Inter" stroke="#131b30" stroke-width="4" paint-order="stroke">${op}</text>`}
  }
  s+=`<text x="${W/2}" y="${Hh-8}" fill="#9aa6c2" font-size="11" text-anchor="middle" font-family="Inter">searchable cell: choose an operation per layer</text>`;
  svg.innerHTML=s;
})();

/* ---------- PARETO chart ---------- */
(function(){
  const svg=$('#pareto'),tip=$('#tip');if(!svg)return;
  let seed=20261214;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const P=[];for(let i=0;i<48;i++){const s=rnd(),q=rnd();
    P.push({id:i+1,acc:80+15*Math.sqrt(s)+3*(q-.5)*2,energy:.3+9*Math.pow(s,1.6)*(.65+.7*rnd()),ece:2+8*(1-.55*s)*(.35+.9*rnd()),cx:6+42*s*(.55+.9*rnd())})}
  const K={energy:{l:'Energy per inference (mJ) →  lower is better',f:v=>v.toFixed(1)+' mJ'},ece:{l:'Calibration error, ECE (%) →  lower is better',f:v=>v.toFixed(1)+' %'},cx:{l:'Model complexity (active rules / ops) →  lower is better',f:v=>v.toFixed(0)}};
  let key='energy';
  const cA={vib:'#4cc9f0'};
  function draw(){
    const W=720,Hh=360,m={l:56,r:20,t:16,b:52};
    const xs=P.map(p=>p[key]),xmin=Math.min(...xs)*.9,xmax=Math.max(...xs)*1.05;
    const ymin=78,ymax=98;
    const X=v=>m.l+(v-xmin)/(xmax-xmin)*(W-m.l-m.r),Y=v=>Hh-m.b-(v-ymin)/(ymax-ymin)*(Hh-m.t-m.b);
    const sorted=[...P].sort((a,b)=>a[key]-b[key]);let best=-1;const front=[];
    sorted.forEach(p=>{if(p.acc>best){best=p.acc;front.push(p)}});
    const fs=new Set(front.map(p=>p.id));
    let s='';
    for(let v=80;v<=98;v+=4){s+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#222d49"/><text x="${m.l-10}" y="${Y(v)+4}" fill="#9aa6c2" font-size="11" text-anchor="end" font-family="Inter">${v}</text>`}
    for(let i=0;i<=5;i++){const v=xmin+(xmax-xmin)*i/5;s+=`<text x="${X(v)}" y="${Hh-m.b+18}" fill="#9aa6c2" font-size="11" text-anchor="middle" font-family="Inter">${v.toFixed(key==='cx'?0:1)}</text>`}
    s+=`<text x="${(W+m.l)/2}" y="${Hh-10}" fill="#9aa6c2" font-size="12" text-anchor="middle" font-family="Inter">${K[key].l}</text>`;
    s+=`<text transform="translate(16 ${Hh/2}) rotate(-90)" fill="#9aa6c2" font-size="12" text-anchor="middle" font-family="Inter">Accuracy (%)</text>`;
    /* front staircase */
    let d='';front.forEach((p,i)=>{d+=(i?`L${X(p[key])},${Y(front[i-1].acc)}L`:'M')+`${X(p[key])},${Y(p.acc)}`});
    d+=`L${W-m.r},${Y(front[front.length-1].acc)}`;
    s+=`<path d="${d}" fill="none" stroke="#7ae582" stroke-width="2" stroke-dasharray="5 4" opacity=".8"/>`;
    P.forEach(p=>{const f=fs.has(p.id);s+=`<circle class="pt" data-i="${p.id-1}" cx="${X(p[key])}" cy="${Y(p.acc)}" r="${f?7:5}" fill="${f?'#7ae582':'#5a6788'}" fill-opacity="${f?1:.65}" stroke="${f?'#fff':'none'}" stroke-width="1.5" tabindex="0" style="cursor:pointer"/>`});
    svg.innerHTML=s;
    svg.querySelectorAll('.pt').forEach(c=>{
      const show=ev=>{const p=P[+c.dataset.i];tip.innerHTML=`<b>Architecture #${p.id}</b><br>Accuracy ${p.acc.toFixed(1)} %<br>${K[key].f(p[key]).replace(/^/,key==='energy'?'Energy ':key==='ece'?'ECE ':'Complexity ')}${fs.has(p.id)?'<br><span style="color:#7ae582">Pareto-optimal</span>':''}`;tip.style.opacity=1;const r=c.getBoundingClientRect();tip.style.left=Math.min(r.left+14,innerWidth-230)+'px';tip.style.top=(r.top-60)+'px'};
      c.addEventListener('mouseenter',show);c.addEventListener('focus',show);
      c.addEventListener('mouseleave',()=>tip.style.opacity=0);c.addEventListener('blur',()=>tip.style.opacity=0);
    });
  }
  $('#paretoSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;key=b.dataset.k;$$('#paretoSeg button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});
  draw();
})();

/* ---------- Publications filter ---------- */
(function(){
  const seg=$('#pubSeg');if(!seg)return;
  const rows=$$('#pubs .pub'),note=$('#pubNote'),LIMIT=5;
  function apply(f){let n=0;rows.forEach(p=>{const show=f==='all'?(++n<=LIMIT):p.dataset.p===f;p.style.display=show?'':'none'});if(note)note.style.display=f==='all'?'':'none'}
  seg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#pubSeg button').forEach(x=>x.setAttribute('aria-pressed',x===b));apply(b.dataset.f)});
  apply('all');
})();

/* ---------- Projects filter ---------- */
(function(){
  const cards=$$('.proj');if(!cards.length)return;let st='all',pl='all';
  function run(){cards.forEach(c=>{c.style.display=((st==='all'||c.dataset.s===st)&&(pl==='all'||c.dataset.p===pl))?'':'none'});
    const n=cards.filter(c=>c.style.display!=='none').length;const e=$('#projEmpty');if(e)e.style.display=n?'none':'block'}
  [['#projStatus',v=>st=v],['#projPillar',v=>pl=v]].forEach(([sel,set])=>{const el=$(sel);if(!el)return;
    el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$(sel+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));set(b.dataset.f);run()})});
})();
})();
