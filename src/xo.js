import {stat,coins,xp,fx} from './store.js'
const W=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
export const win=b=>W.find(l=>b[l[0]]&&l.every(i=>b[i]===b[l[0]]))
export function score(b,p){if(win(b))return -1;const free=b.map((v,i)=>v?null:i).filter(i=>i!==null);if(!free.length)return 0;return Math.max(...free.map(i=>{b[i]=p;const s=-score(b,p==='X'?'O':'X');b[i]='';return s}))}
function ai(b,level){const free=b.map((v,i)=>v?null:i).filter(i=>i!==null),any=free[Math.random()*free.length|0],tryWin=p=>free.find(i=>{b[i]=p;const w=win(b);b[i]='';return w})
 if(level==='Easy')return any;if(level==='Medium')return tryWin('O')??tryWin('X')??any
 let top=-2,move;for(const i of free){b[i]='O';const s=-score(b,'X');b[i]='';if(s>top){top=s;move=i}}return move}
export function xo(el,home){
 const rec={w:0,l:0,d:0}
 function setup(){el.innerHTML='<button id="back">رجوع</button><h1>XO</h1><div class="card">'+['Easy','Medium','Hard','صديق'].map(m=>`<button class="main" data-m="${m}">${m}</button>`).join('')+'</div>'
  el.querySelector('#back').onclick=home;el.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>round(x.dataset.m))}
 function round(mode){const b=Array(9).fill('');let p='X',done='',wait=false
  function draw(){el.innerHTML=`<button id="back">الإعدادات</button><h3>${done||'الدور: '+p}</h3><p>فوز ${rec.w} · خسارة ${rec.l} · تعادل ${rec.d}</p><div class="board" style="grid-template-columns:repeat(3,1fr);gap:6px">${b.map((v,i)=>`<button class="card" data-i="${i}" style="font-size:18vw;color:var(--${v==='X'?'a':'b'})">${v||' '}</button>`).join('')}</div>${done?'<button class="main" id="new">جولة جديدة</button>':''}`
   el.querySelector('#back').onclick=setup;if(done)el.querySelector('#new').onclick=()=>round(mode)
   el.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{if(!wait)play(+x.dataset.i)})}
  function play(i){if(done||b[i])return;b[i]=p;fx()
   if(win(b)){done='فاز '+p;rec[p==='X'?'w':'l']++;stat('xo');if(p==='X'&&mode!=='صديق'){stat('xoWins');coins(5,'XO');xp(20)}}
   else if(b.every(Boolean)){done='تعادل';rec.d++;stat('xo')}
   else{p=p==='X'?'O':'X';if(p==='O'&&mode!=='صديق'){wait=true;setTimeout(()=>{wait=false;play(ai(b,mode))},350)}}
   draw()}
  draw()}
 setup()}
