import {stat,fx} from './store.js'
export const start=()=>({b:[...'rnbqkbnrpppppppp'+'.'.repeat(32)+'PPPPPPPPRNBQKBNR'],w:true,c:'KQkq',ep:-1})
const white=p=>p!=='.'&&p<'a',mine=(p,w)=>p!=='.'&&white(p)===w
const D={n:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};D.q=D.k=[...D.b,...D.r]
const at=(r,c)=>r>=0&&r<8&&c>=0&&c<8?r*8+c:-1
export function attacked(b,s,w){const r=s>>3,c=s%8,is=(i,t)=>i>=0&&mine(b[i],w)&&t.includes(b[i].toLowerCase())
 if([-1,1].some(d=>is(at(r+(w?1:-1),c+d),'p'))||D.n.some(([x,y])=>is(at(r+x,c+y),'n'))||D.k.some(([x,y])=>is(at(r+x,c+y),'k')))return true
 return [['b','bq'],['r','rq']].some(([k,t])=>D[k].some(([x,y])=>{for(let n=1;;n++){const i=at(r+x*n,c+y*n);if(i<0)return false;if(b[i]!=='.')return is(i,t)}}))}
export const check=(s,w)=>attacked(s.b,s.b.indexOf(w?'K':'k'),!w)
export function apply(s,[f,t,flag]){const b=[...s.b],p=b[f];b[t]=p;b[f]='.'
 if(flag==='ep')b[t+(s.w?8:-8)]='.'
 if(flag==='O'){const short=t>f,from=short?f+3:f-4;b[short?f+1:f-1]=b[from];b[from]='.'}
 if(p.toLowerCase()==='p'&&(t<8||t>55))b[t]=s.w?'Q':'q'
 let c=s.c;for(const [sq,k] of [[60,'KQ'],[4,'kq'],[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(f===sq||t===sq)c=c.replace(new RegExp(`[${k}]`,'g'),'')
 return{b,c,w:!s.w,ep:p.toLowerCase()==='p'&&Math.abs(t-f)===16?(f+t)/2:-1}}
export function moves(s){const out=[],{b,w}=s
 b.forEach((p,f)=>{if(!mine(p,w))return;const r=f>>3,c=f%8,k=p.toLowerCase()
  if(k==='p'){const d=w?-1:1,one=at(r+d,c);if(one>=0&&b[one]==='.'){out.push([f,one]);const two=at(r+2*d,c);if(r===(w?6:1)&&b[two]==='.')out.push([f,two])}
   for(const x of [-1,1]){const t=at(r+d,c+x);if(t<0)continue;if(mine(b[t],!w))out.push([f,t]);else if(t===s.ep)out.push([f,t,'ep'])}}
  else for(const [x,y] of D[k])for(let n=1;;n++){const t=at(r+x*n,c+y*n);if(t<0||mine(b[t],w))break;out.push([f,t]);if(b[t]!=='.'||k==='n'||k==='k')break}
  if(k==='k'&&f===(w?60:4)&&!check(s,w)){const safe=i=>b[i]==='.'&&!attacked(b,i,!w)
   if(s.c.includes(w?'K':'k')&&safe(f+1)&&safe(f+2))out.push([f,f+2,'O'])
   if(s.c.includes(w?'Q':'q')&&safe(f-1)&&safe(f-2)&&b[f-3]==='.')out.push([f,f-2,'O'])}})
 return out.filter(m=>!check(apply(s,m),w))}
const G={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}
export function chess(el,home){let s=start(),sel=-1
 function draw(){const all=moves(s),hint=all.filter(m=>m[0]===sel),end=!all.length
  el.innerHTML=`<button id="back">رجوع</button><button id="new">جديدة</button><h3>${end?(check(s,s.w)?'كش مات! فاز '+(s.w?'الأسود':'الأبيض'):'تعادل (Stalemate)'):(s.w?'دور الأبيض':'دور الأسود')+(check(s,s.w)?' — كش!':'')}</h3><div class="board" style="grid-template-columns:repeat(8,1fr)">${s.b.map((p,i)=>`<button data-i="${i}" class="${((i>>3)+i)%2?'d':'l'} ${i===sel?'sel':''} ${hint.some(m=>m[1]===i)?'hint':''}" style="color:${white(p)?'#fff':'#111'};text-shadow:0 0 3px ${white(p)?'#000':'#fff'}">${p==='.'?'':G[p.toLowerCase()]+'\uFE0E'}</button>`).join('')}</div>`
  el.querySelector('#back').onclick=home;el.querySelector('#new').onclick=()=>chess(el,home)
  el.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{const i=+x.dataset.i,m=hint.find(m=>m[1]===i);if(m){s=apply(s,m);sel=-1;fx();if(!moves(s).length)stat('chess')}else sel=mine(s.b[i],s.w)?i:-1;draw()})}
 draw()}
