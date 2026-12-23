import {stat,fx} from './store.js'
export function legal(b,p,only=-1){const step=[],jump=[]
 b.forEach((v,f)=>{if(v.toLowerCase()!==p||(only>=0&&f!==only))return;const king=v!==p
  for(const dr of king?[-1,1]:[p==='w'?-1:1])for(const dc of[-1,1]){const r=(f>>3)+dr,c=f%8+dc;if(r<0||r>7||c<0||c>7)continue;const n=r*8+c
   if(!b[n])step.push([f,n]);else if(b[n].toLowerCase()!==p){const r2=r+dr,c2=c+dc;if(r2>=0&&r2<8&&c2>=0&&c2<8&&!b[r2*8+c2])jump.push([f,r2*8+c2,n])}}})
 return jump.length?jump:only>=0?[]:step}
export function checkers(el,home){
 const b=Array.from({length:64},(_,i)=>((i>>3)+i%8)%2?(i<24?'b':i>=40?'w':''):'')
 let p='w',sel=-1,chain=-1
 function draw(){const all=legal(b,p,chain),hint=all.filter(m=>m[0]===sel)
  el.innerHTML=`<button id="back">رجوع</button><button id="new">جديدة</button><h3>${all.length?(p==='w'?'دور الأبيض':'دور الأحمر'):'فاز '+(p==='w'?'الأحمر':'الأبيض')}</h3><div class="board" style="grid-template-columns:repeat(8,1fr)">${b.map((v,i)=>`<button data-i="${i}" class="${((i>>3)+i)%2?'d':'l'} ${i===sel?'sel':''} ${hint.some(m=>m[1]===i)?'hint':''}" style="color:${v.toLowerCase()==='w'?'#fff':'#e11d48'}">${v?(v===v.toLowerCase()?'●':'♛\uFE0E'):''}</button>`).join('')}</div>`
  el.querySelector('#back').onclick=home;el.querySelector('#new').onclick=()=>checkers(el,home)
  el.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{const i=+x.dataset.i,m=hint.find(m=>m[1]===i)
   if(m){const[f,t,cap]=m;b[t]=b[f];b[f]='';if(cap!==undefined)b[cap]='';fx()
    const crowned=b[t]===p&&(t>>3)===(p==='w'?0:7);if(crowned)b[t]=p.toUpperCase()
    if(cap!==undefined&&!crowned&&legal(b,p,t).length){chain=sel=t}else{chain=sel=-1;p=p==='w'?'b':'w';if(!legal(b,p).length)stat('checkers')}}
   else if(chain<0)sel=b[i].toLowerCase()===p?i:-1
   draw()})}
 draw()}
