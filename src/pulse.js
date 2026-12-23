import {S,save,stat,best,coins,xp,fx} from './store.js'
const N=360,T=Math.PI*2
const poly=(n,r=()=>1)=>Array.from({length:n},(_,i)=>{const a=i/n*T-Math.PI/2;return[Math.cos(a)*r(i),Math.sin(a)*r(i)]})
function sample(v){const L=v.map((p,i)=>Math.hypot(v[(i+1)%v.length][0]-p[0],v[(i+1)%v.length][1]-p[1])),total=L.reduce((a,b)=>a+b);return Array.from({length:N},(_,k)=>{let d=k/N*total,i=0;while(d>L[i])d-=L[i++];const p=v[i],q=v[(i+1)%v.length],t=d/L[i];return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]})}
const arc=(cx,r,a,b)=>Array.from({length:40},(_,i)=>{const t=a+(b-a)*i/39;return[cx+Math.cos(t)*r,Math.sin(t)*r]})
const c=Math.acos(.3)
export const SHAPES=[['الدائرة',poly(90)],['المثلث',poly(3)],['المربع',[[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]]],['المعين',[[0,-1],[.6,0],[0,1],[-.6,0]]],
['الخماسي',poly(5)],['السداسي',poly(6)],['السباعي',poly(7)],['الثماني',poly(8)],['التساعي',poly(9)],['العشاري',poly(10)],['النجمة الخماسية',poly(10,i=>i%2?.45:1)],
['الهلال',[...arc(0,1,c,T-c),...arc(.6,Math.hypot(.3,Math.sin(c)),Math.PI*2-Math.atan2(Math.sin(c),-.3),Math.atan2(Math.sin(c),-.3))]],
['البيضاوي',poly(90).map(([x,y])=>[x,y*.6])],['الصليب',[[-.3,-1],[.3,-1],[.3,-.3],[1,-.3],[1,.3],[.3,.3],[.3,1],[-.3,1],[-.3,.3],[-1,.3],[-1,-.3],[-.3,-.3]]],
['الموجة',poly(120,i=>.8+.2*Math.sin(i/120*T*8))]].map(([n,v])=>[n,sample(v)])
const MODES={classic:'كلاسيك',endless:'بلا نهاية',precision:'الدقة',time:'الوقت',stages:'المراحل'}
export function pulse(el,mode,home){
 let lives=S.owned.includes('life')?4:3,score=0,combo=0,hits=0,pos=0,target=90,dir=1,left=60,revived=false,over=false,msg='',last=performance.now()
 const stage=()=>mode==='stages'?S.stage:1+Math.floor(hits/8),goal=()=>5+S.stage
 el.innerHTML=`<button id="back">رجوع</button><h3 id="hud"></h3><canvas width="600" height="600"></canvas><h2 id="msg"></h2><div id="end"></div><button class="main" id="tap">اضغط</button>`
 const $=s=>el.querySelector(s),g=$('canvas').getContext('2d')
 $('#back').onclick=()=>{over=true;home()}
 const width=()=>Math.max(6,(mode==='precision'?22-hits*.6:22-stage()*.5))
 const gap=()=>Math.abs(((pos-target+N*1.5)%N)-N/2)
 function end(win){over=true;best('best_'+mode,score);stat('games')
  $('#tap').hidden=true
  $('#end').innerHTML=`<div class="card"><h2>${win?'نجحت المرحلة 🎉':'انتهت الجولة'}</h2><p>النتيجة ${score}</p>${!win&&!revived&&mode!=='time'&&S.coins>=100?'<button id="rev">إنقاذ 100 ϟ</button>':''}<button id="again">${win?'المرحلة التالية':'إعادة'}</button></div>`
  $('#again').onclick=()=>pulse(el,mode,home)
  if($('#rev'))$('#rev').onclick=()=>{coins(-100,'إنقاذ');revived=true;lives=1;over=false;$('#end').innerHTML='';$('#tap').hidden=false;last=performance.now();requestAnimationFrame(loop)}}
 $('#tap').onpointerdown=()=>{if(over)return
  const d=gap(),w=width()
  if(d<=w){const q=d<w*.3?'PERFECT':d<w*.65?'GREAT':'GOOD';combo++;hits++;score+=(q==='PERFECT'?3:q==='GREAT'?2:1)*(1+Math.floor(combo/5))
   stat('hits');best('combo',combo);S.daily.maxCombo=Math.max(S.daily.maxCombo||0,combo);coins(1,'إصابة');if(q==='PERFECT'){stat('perfect');if(S.owned.includes('perfect'))coins(2,'PERFECT')}
   if(combo%10===0&&S.owned.includes('combo'))coins(5,'Combo')
   msg=q+(xp(q==='PERFECT'?8:4)?' ⬆ مستوى '+S.level:'')+' ×'+combo;fx(q==='PERFECT'?900:600)
   target=(target+90+Math.random()*180)%N;dir*=Math.random()<.3?-1:1
   if(mode==='stages'&&hits>=goal()){S.stage++;stat('stages');coins(10,'مرحلة');save();end(true)}}
  else{combo=0;msg='خطأ';stat('misses');coins(-3,'خطأ');fx(180);if(mode!=='time'&&--lives<=0)end(false)}}
 function loop(now){if(over||!el.contains($('canvas')))return
  const dt=Math.min(.05,(now-last)/1000);last=now;pos=(pos+dir*dt*(90+stage()*12)+N)%N
  if(mode==='time'&&(left-=dt)<=0)end(false)
  const [name,p]=SHAPES[(stage()-1)%SHAPES.length],at=i=>p[(Math.floor(i)+N)%N].map(v=>300+v*250),css=getComputedStyle(document.body)
  const line=(a,b,col,wd)=>{g.beginPath();for(let i=a;i<=b;i++)g.lineTo(...at(i));g.strokeStyle=col;g.lineWidth=wd;g.lineCap='round';g.stroke()}
  g.clearRect(0,0,600,600);g.shadowBlur=0;line(0,N,'#ffffff33',10);line(target-width(),target+width(),css.getPropertyValue('--b'),22)
  const col=S.active.color||'#38bdf8';g.fillStyle=S.active.effect==='prism'?`hsl(${now/8%360} 90% 65%)`:col;g.shadowColor=g.fillStyle;g.shadowBlur=S.active.effect?30:8
  const [x,y]=at(pos);g.beginPath()
  const sides={dot:30,tri:3,square:4,penta:5}[S.active.skin||'dot'];for(const [a,b] of poly(sides))g.lineTo(x+a*20,y+b*20);g.fill()
  $('#hud').textContent=`${MODES[mode]} · ${name}${mode==='stages'?` · مرحلة ${S.stage} (${hits}/${goal()})`:''} · ${mode==='time'?'⏱ '+Math.ceil(left):'❤ '+lives} · ${score}`
  $('#msg').textContent=msg;requestAnimationFrame(loop)}
 requestAnimationFrame(loop)}
