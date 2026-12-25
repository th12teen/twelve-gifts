'use strict';
const $=id=>document.getElementById(id),B=BOOK,KEY='twelve-gifts-v1',main=$('book'),root=document.documentElement;
const ENDINGS=Object.keys(B.scenes).filter(k=>B.scenes[k].ending).sort();
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
let view='cover',trail=[],found=[];
const valid=v=>v==='cover'||v==='gifts'||v==='end'||!!B.pages[v];
try{const s=JSON.parse(localStorage.getItem(KEY));if(s){found=(s.found||[]).filter(k=>ENDINGS.includes(k));trail=(s.trail||[]).filter(valid);if(valid(s.view))view=s.view}}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify({view,trail:trail.slice(-300),found}))}catch{}}
function el(tag,parent,text='',cls=''){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;parent.append(n);return n}
function btn(parent,text,fn,cls){const b=el('button',parent,text,cls);b.onclick=fn;return b}
function go(v,remember=true){if(!valid(v))return;if(remember&&v!==view)trail.push(view);view=v;save();render()}
function words(mid){const s=el('section',main,'','words'),l=el('div',s,'','leaf'+(mid?' mid':''));l.onscroll=cue;return el('div',l,'','inner')}
function picture(src,alt,cover){const s=el('section',main,'','art'+(cover?' cover':'')),i=el('img',s);i.src=src;i.alt=alt;if(!cover)i.onclick=()=>{$('zoom').firstElementChild.src=src;$('zoom').hidden=false}}
function prose(p,text){for(const t of text.split('\n\n'))el('p',p,t)}

function render(){
  main.replaceChildren();main.scrollTop=0;
  document.body.classList.toggle('at-cover',view==='cover');
  $('back').disabled=!trail.length;$('gifts').textContent='Gifts · '+found.length+'/12';
  if(view==='cover')cover();
  else if(view==='gifts')gifts();
  else if(view==='end'){const p=words(true);prose(p,B.back);btn(p,'Start again',restart,'action')}
  else scene();
  main.style.animation='none';void main.offsetWidth;main.style.animation='';
  fit();
}
function restart(){trail=[];go(B.scenes[B.first].pages[0],false)}
function cover(){
  picture('art/front-cover.jpg','The Twelve Gifts of Christmas',true);
  const p=words(true);el('h2',p,'For Baby');prose(p,B.dedication);
  const last=trail[trail.length-1];
  if(last)btn(p,'Keep reading →',()=>go(trail.pop(),false),'action');
  const row=el('div',p);
  btn(row,last?'Start from the beginning':'Open the book →',restart,last?'plain':'action');
  if(found.length)btn(row,'Gifts · '+found.length+'/12',()=>go('gifts'),'plain');
  if(!standalone()){
    const tip=el('div',p,'','install');
    const phone=/iPhone/.test(navigator.userAgent);
    tip.innerHTML='<b>Keep this on your '+(phone?'iPhone':'iPad')+':</b> tap Share <svg viewBox="0 0 17 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 7H2v12h13V7h-3M8.500 13V1.500M5 5l3.500-3.500L12 5"/></svg> '+(phone?'in Safari (it may be inside the ••• menu)':'at the top of Safari')+', then <b>Add to Home Screen</b>. (If you don’t see it, scroll down or tap View More.) Then open the book from its new icon.';
  }
}
function gifts(){
  const p=words();el('h1',p,'The gifts you found');
  ENDINGS.forEach((k,i)=>{const has=found.includes(k),b=btn(p,'',()=>go(B.scenes[k].pages[0]),'gift');el('b',b,String(i+1));el('span',b,has?B.scenes[k].title:'—');b.disabled=!has});
  btn(p,'Start again',restart,'action');
  if(found.length)btn(p,'Back cover',()=>go('end'),'plain');
}
function scene(){
  const pg=B.pages[view],s=B.scenes[pg.scene],n=s.pages.indexOf(view),last=n===s.pages.length-1;
  if(s.art&&last)picture('art/'+s.art+'.jpg','Illustration: '+s.title);
  let p=words();el('h1',p,s.title+(n?' · continued':''));prose(p,pg.text);
  if(!last){btn(p,'Continue →',()=>go(s.pages[n+1]),'action');return}
  if(s.ending){btn(p,'The End · Save this gift',()=>{if(!found.includes(pg.scene))found.push(pg.scene);go('gifts')},'action');return}
  if(!s.art){p=words(true);el('h2',p,'What will Baby do?')}
  for(const c of s.choices)btn(p,c.text,()=>go(B.scenes[c.to].pages[0]),'choice');
}
/* Pick the largest comfortable type that fits the page. Below the floor the page scrolls instead of shrinking. */
const FLOOR=16;
function fit(){
  for(const c of ['','snug']){main.className=c;if(layout())break}
  cue();
}
function cue(){for(const l of main.querySelectorAll('.leaf'))l.parentElement.classList.toggle('more',l.scrollHeight-l.clientHeight-l.scrollTop>6);document.body.classList.toggle('below',document.body.classList.contains('phone')&&main.scrollHeight-main.clientHeight-main.scrollTop>24)}
/* Returns true when everything fits without scrolling. */
function layout(){
  const W=main.clientWidth,H=main.clientHeight;if(!W||!H)return true;
  const tall=W<H*1.02;document.body.classList.toggle('tall',tall);document.body.classList.toggle('wide',!tall);
  const phone=tall&&W<560,every=[...main.children];
  document.body.classList.toggle('phone',phone);
  if(phone){ /* iPhone upright: one page that scrolls, picture first */
    every.forEach(s=>s.style.height='');
    for(const l of main.querySelectorAll('.leaf')){l.style.height='';l.style.fontSize=Math.min(19,Math.max(17,W/22.5))+'px';l.firstElementChild.style.minHeight=''}
    const a=main.querySelector('.art');if(a)a.style.height=Math.round(Math.min(W*1.3,H*(view==='cover'?.56:.6)))+'px';
    return true;
  }
  every.forEach(s=>s.style.height='');
  const cs=getComputedStyle(main),h=H-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  const leaves=[...main.querySelectorAll('.leaf')],secs=leaves.map(l=>l.parentElement),art=main.querySelector('.art');
  const top=Math.min(25,Math.max(19,(tall?W/36:W/54)));
  const height=(l,s)=>{l.style.fontSize=s+'px';return l.firstElementChild.scrollHeight};
  const search=ok=>{if(ok(top))return top;let lo=FLOOR,hi=top;if(!ok(lo))return lo;while(hi-lo>.2){const m=(lo+hi)/2;ok(m)?lo=m:hi=m}return lo};
  secs.forEach(s=>s.style.height='');leaves.forEach(l=>{l.style.height='auto';l.firstElementChild.style.minHeight='0'});
  if(tall){
    const isCover=view==='cover',room=h*(art?(isCover?.5:.62):1);
    const size=search(s=>leaves.reduce((t,l)=>t+height(l,s),0)<=room);
    const hs=leaves.map(l=>height(l,size)),total=hs.reduce((a,b)=>a+b,0),cap=art?h*.72:h;
    if(!art&&total<=h)secs.forEach((s,i)=>{s.style.height=hs[i]+(h-total)*(i===secs.length-1?1:0)+'px'});
    else{const k=Math.min(1,cap/total);secs.forEach((s,i)=>s.style.height=Math.floor(hs[i]*k)+'px')}
  }else{
    leaves.forEach(l=>{const s=search(x=>height(l,x)<=h);l.style.fontSize=s+'px'});
    if(leaves.length>1){const m=Math.min(...leaves.map(l=>parseFloat(l.style.fontSize)));leaves.forEach(l=>l.style.fontSize=m+'px')}
  }
  leaves.forEach(l=>{l.style.height='';l.firstElementChild.style.minHeight=''});
  return leaves.every(l=>l.scrollHeight<=l.clientHeight+1);
}
let q=0;const refit=()=>{cancelAnimationFrame(q);q=requestAnimationFrame(fit)};
addEventListener('resize',refit);addEventListener('orientationchange',refit);
new ResizeObserver(refit).observe(document.body);
main.onscroll=cue;
$('back').onclick=()=>{if(trail.length)go(trail.pop(),false)};
$('gifts').onclick=()=>go('gifts');$('home').onclick=()=>go('cover');
$('zoom').onclick=()=>{$('zoom').hidden=true};
render();
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
