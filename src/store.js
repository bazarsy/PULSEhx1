const base={xp:0,level:1,coins:0,stage:1,owned:[],active:{},boost:{m:1,until:0},sound:true,vibe:true,stats:{},log:[],day:'',daily:{},claimed:[]}
let data
try{data={...base,...JSON.parse(localStorage.getItem('pulse')||'{}')}}catch{data=structuredClone(base)}
export const S=data
export const save=()=>localStorage.setItem('pulse',JSON.stringify(S))
export function today(){const d=new Date().toDateString();if(S.day!==d){S.day=d;S.daily={};S.claimed=[];save()}}
export function stat(k,n=1){today();S.stats[k]=(S.stats[k]||0)+n;S.daily[k]=(S.daily[k]||0)+n;save()}
export function best(k,v){if(v>(S.stats[k]||0)){S.stats[k]=v;save()}}
const mult=()=>Date.now()<S.boost.until?S.boost.m:1
export function coins(n,why){if(n>0)n*=mult();n=Math.max(n,-S.coins);if(!n)return;S.coins+=n;stat(n>0?'earned':'spent',Math.abs(n));S.log=[`${n>0?'+':''}${n} ${why}`,...S.log].slice(0,30);save()}
export const need=()=>100+80*(S.level-1)
export function xp(n){S.xp+=n*mult();let up=false;while(S.xp>=need()){S.xp-=need();S.level++;up=true}save();return up}
let ac
export function fx(f=600){if(S.vibe)navigator.vibrate?.(25);if(!S.sound)return;ac??=new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.08)}
