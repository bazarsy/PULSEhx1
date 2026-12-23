import {stat,coins,fx} from './store.js'
export function hockey(el,home){
 el.innerHTML='<button id="back">رجوع</button><div>'+[['ai2','سهل'],['ai4','متوسط'],['ai7','صعب'],['two','لاعبين'],['train','تدريب']].map(([m,n])=>`<button data-m="${m}">${n}</button>`).join('')+'</div><h3 id="s">اختر الوضع</h3><canvas width="400" height="640" style="max-height:65vh;width:auto;background:#0b2230;border-radius:24px"></canvas>'
 const cv=el.querySelector('canvas'),g=cv.getContext('2d');let mode='',run=0,puck,pads,pts
 const reset=(d=1)=>puck={x:200,y:320,vx:0,vy:3*d}
 el.querySelector('#back').onclick=()=>{run++;home()}
 el.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>{mode=x.dataset.m;pts=[0,0];pads=[{x:200,y:570},{x:200,y:70}];reset();loop(++run)})
 const move=e=>{if(!mode)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*400/r.width,y=(e.clientY-r.top)*640/r.height,i=mode==='two'&&y<320?1:0
  pads[i]={x:Math.max(34,Math.min(366,x)),y:i?Math.max(34,Math.min(286,y)):Math.max(354,Math.min(606,y))}}
 cv.onpointerdown=cv.onpointermove=move
 const old=[{x:200,y:570},{x:200,y:70}]
 function loop(id){if(id!==run||!cv.isConnected)return
  if(mode.startsWith('ai')){const v=+mode[2],a=pads[1],tx=puck.x,ty=puck.y<320?puck.y-15:70;a.x+=Math.max(-v,Math.min(v,tx-a.x));a.y+=Math.max(-v,Math.min(v,ty-a.y))}
  puck.x+=puck.vx;puck.y+=puck.vy;puck.vx*=.995;puck.vy*=.995
  if(puck.x<18||puck.x>382){puck.vx*=-1;puck.x=Math.max(18,Math.min(382,puck.x));fx(300)}
  pads.forEach((p,i)=>{if(mode==='train'&&i)return;const dx=puck.x-p.x,dy=puck.y-p.y,d=Math.hypot(dx,dy)||1
   if(d<52){const nx=dx/d,ny=dy/d,speed=Math.min(14,Math.max(6,Math.hypot(puck.vx,puck.vy)+Math.hypot(p.x-old[i].x,p.y-old[i].y)*.4));puck={x:p.x+nx*53,y:p.y+ny*53,vx:nx*speed,vy:ny*speed};fx(500)}
   old[i]={...p}})
  if(puck.y<18||puck.y>622){const goal=puck.x>130&&puck.x<270
   if(goal&&mode!=='train'){const who=puck.y<320?0:1;pts[who]++;fx(900);reset(who?1:-1)
    if(pts[who]>=5){stat('hockey');if(!who&&mode!=='two'){stat('hockeyWins');coins(10,'هوكي')}el.querySelector('#s').textContent=(who?'فاز الأعلى':'فاز الأسفل')+` ${pts[0]} - ${pts[1]}`;mode='';return}}
   else{puck.vy*=-1;puck.y=Math.max(18,Math.min(622,puck.y))}}
  el.querySelector('#s').textContent=mode==='train'?'تدريب':`${pts[1]} : ${pts[0]}`
  g.clearRect(0,0,400,640);g.fillStyle='#ffffff30';g.fillRect(0,318,400,4);g.fillStyle='#f5c451';g.fillRect(130,0,140,6);g.fillRect(130,634,140,6)
  const disc=(o,r,col)=>{g.fillStyle=col;g.shadowColor=col;g.shadowBlur=15;g.beginPath();g.arc(o.x,o.y,r,0,7);g.fill();g.shadowBlur=0}
  disc(pads[0],34,'#10b981');if(mode!=='train')disc(pads[1],34,'#38bdf8');disc(puck,18,'#fff')
  requestAnimationFrame(()=>loop(id))}}
