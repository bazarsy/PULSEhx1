import './style.css'
import {S,save,need,coins,xp,today,fx} from './store.js'
import {pulse} from './pulse.js'
import {xo} from './xo.js'
import {chess} from './chess.js'
import {checkers} from './checkers.js'
import {hockey} from './hockey.js'
const el=document.getElementById('app')
const theme=()=>document.body.className=S.active.theme||''
function page(title,html,acts={},back=home){el.innerHTML=(back?'<button data-a="back">رجوع</button>':'')+`<h1>${title}</h1>`+html;acts.back=back
 el.querySelectorAll('[data-a]').forEach(x=>x.onclick=()=>{fx(500);acts[x.dataset.a]?.(x.dataset.v)})}
const btn=(a,t,v='',cls='')=>`<button data-a="${a}" data-v="${v}" class="${cls}">${t}</button>`
function home(){today();theme()
 page('PULSE',`<div class="card">🧑‍🚀 المستوى ${S.level} · ${S.coins} ϟ<progress max="${need()}" value="${S.xp}"></progress><small>${S.xp}/${need()} XP</small></div>
 ${btn('play','▶ العب','classic','main')}<div class="grid">${[['play','المراحل '+S.stage,'stages'],['play','بلا نهاية','endless'],['play','الدقة','precision'],['play','الوقت 60ث','time']].map(a=>btn(...a)).join('')}
 ${btn('shop','🛒 المتجر')}${btn('stats','📊 الإحصائيات')}${btn('tasks','🎯 المهام')}${btn('set','⚙ الإعدادات')}${btn('g','XO','xo')}${btn('g','♞ الشطرنج','chess')}${btn('g','● الداما','checkers')}${btn('g','🏒 Air Hockey','hockey')}</div><small>تم تطوير PULSE بواسطة حمزة هاشم {HX1}</small>`,
 {play:m=>pulse(el,m,home),g:n=>({xo,chess,checkers,hockey})[n](el,home),shop,stats,tasks,set:settings},null)}
const ITEMS=[['skin','tri','مثلث','شكل المؤشر',50],['skin','square','مربع','شكل المؤشر',80],['skin','penta','خماسي','شكل المؤشر',120],['color','#f5c451','ذهبي','لون المؤشر',60],['color','#10b981','زمردي','لون المؤشر',60],['color','#f472b6','وردي','لون المؤشر',60],
['theme','Royal','Royal','سمة',200],['theme','Emerald','Emerald','سمة',0],['theme','Violet','Violet','سمة',200],['effect','glow','Glow','توهج',100],['effect','prism','Prism','ألوان متغيرة',250],
['perk','life','روح إضافية','4 أرواح',300],['perk','perfect','مكافأة PERFECT','+2 ϟ',200],['perk','combo','مكافأة Combo','+5 ϟ كل 10',200],
['boost',2,'x2','10 دقائق للعملات وXP',100],['boost',3,'x3','10 دقائق',180],['boost',5,'x5','10 دقائق',300],['box','box','صندوق المكافآت','20 إلى 150 ϟ',80]]
function shop(){page('المتجر',`<p>${S.coins} ϟ</p>`+ITEMS.map(([type,id,name,desc,price],i)=>{const own=!price||S.owned.includes(id),on=S.active[type]===id||(type==='perk'&&own)||(type==='boost'&&S.boost.m===id&&Date.now()<S.boost.until)
  const prev=type==='color'?`<b style="color:${id}">●</b> `:{tri:'▲ ',square:'■ ',penta:'⬟ '}[id]||''
  return `<div class="card">${prev}<b>${name}</b> <small>${desc}</small><br>${btn('buy',on?(type==='boost'?'مفعّل':type==='perk'?'مملوك':'إلغاء التفعيل'):own&&type!=='boost'&&type!=='box'?'تفعيل':`شراء ${price} ϟ`,i)}</div>`}).join(''),
 {buy:i=>{const[type,id,,,price]=ITEMS[i],timed=type==='boost',box=type==='box',own=!price||S.owned.includes(id)
  if(timed&&Date.now()<S.boost.until)return alert('يوجد تعزيز فعال')
  if(!own||timed||box){if(S.coins<price)return alert('الرصيد غير كاف');coins(-price,'متجر');if(!timed&&!box)S.owned.push(id)}
  if(timed)S.boost={m:id,until:Date.now()+600000};else if(box)coins(20+Math.random()*131|0,'صندوق')
  else if(type!=='perk')S.active[type]=own&&S.active[type]===id?'':id
  save();theme();shop()}})}
function stats(){const t=S.stats,total=(t.hits||0)+(t.misses||0)
 const names={games:'جولات PULSE',hits:'إصابات',misses:'أخطاء',perfect:'PERFECT',combo:'أفضل Combo',best_classic:'أفضل كلاسيك',best_endless:'أفضل بلا نهاية',best_precision:'أفضل دقة',best_time:'أفضل وقت',best_stages:'أفضل نتيجة مراحل',stages:'مراحل مكتملة',earned:'عملات مكتسبة',spent:'عملات مصروفة',xo:'جولات XO',xoWins:'انتصارات XO',chess:'مباريات شطرنج',checkers:'مباريات داما',hockey:'مباريات هوكي',hockeyWins:'انتصارات هوكي'}
 page('الإحصائيات',`<div class="card">المستوى ${S.level} · XP ${S.xp} · ${S.coins} ϟ<br>نسبة النجاح ${total?Math.round((t.hits||0)/total*100):0}%</div>`+Object.entries(names).map(([k,n])=>`<div>${n}: <b>${t[k]||0}</b></div>`).join('')+`<div class="card">${S.log.join('<br>')}</div>`)}
const TASKS=[['games',3,'العب 3 جولات',20],['hits',30,'30 إصابة',30],['combo',10,'وصّل Combo إلى 10',40],['perfect',10,'10 إصابات PERFECT',50],['stages',2,'أكمل مرحلتين',60]]
function tasks(){today();const val=k=>k==='combo'?S.daily.maxCombo||0:S.daily[k]||0
 page('مهام اليوم',TASKS.map(([k,n,t,r],i)=>`<div class="card">${t} (${Math.min(val(k),n)}/${n})<br>${S.claimed.includes(i)?'✅ تم':val(k)>=n?btn('claim',`استلم ${r} ϟ + ${r} XP`,i,'main'):`<progress max="${n}" value="${val(k)}"></progress>`}</div>`).join(''),
 {claim:i=>{i=+i;if(S.claimed.includes(i))return;S.claimed.push(i);coins(TASKS[i][3],'مهمة');xp(TASKS[i][3]);save();tasks()}})}
function settings(){page('الإعدادات',`${btn('t','المؤثرات الصوتية: '+(S.sound?'✓':'✗'),'sound')}${btn('t','الاهتزاز: '+(S.vibe?'✓':'✗'),'vibe')}<div class="card"><textarea id="bk"></textarea>${btn('exp','تصدير نسخة احتياطية')}${btn('imp','استعادة')}</div>${btn('reset','إعادة ضبط البيانات')}<div class="card">PULSE 1.0.0<br>تم تطوير PULSE بواسطة حمزة هاشم {HX1}</div>`,
 {t:k=>{S[k]=!S[k];save();settings()},exp:()=>{const a=el.querySelector('#bk');a.value=JSON.stringify(S);a.select();navigator.clipboard?.writeText(a.value)},
 imp:()=>{try{const d=JSON.parse(el.querySelector('#bk').value);if(typeof d.coins!=='number'||typeof d.level!=='number')throw 0;Object.assign(S,d);save();home()}catch{alert('النسخة غير صالحة')}},
 reset:()=>{if(confirm('متأكد؟ سيتم حذف كل التقدم')){localStorage.removeItem('pulse');location.reload()}}})}
home()
