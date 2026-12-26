'use strict';
const el=id=>document.getElementById(id), audio=el('sound');
async function init(){
 const data=await (await fetch('sets.json?v=selects02')).json();
 const links=data.sets.map(g=>{
  const a=document.createElement('a');a.href='#'+g.slug;a.textContent=g.title;el('sets').append(a);return a;
 });
 let group,position;
 function mark(){
  [...el('queue').children].forEach((btn,i)=>{
   btn.toggleAttribute('aria-current',position===i);
   if(position===i)btn.setAttribute('aria-current','true');
   const playing=i===position&&!audio.paused;
   btn.firstChild.textContent=playing?'Ⅱ':i===position?'▶':String(i+1).padStart(2,'0');
   btn.setAttribute('aria-label',(playing?'Pause ':'Play ')+data.tracks[group.songs[i]-1]);
  });
 }
 function play(){audio.play().catch(err=>{if(err.name!=='AbortError')el('fallback').hidden=false;});}
 function choose(i,start){
  position=(i+group.songs.length)%group.songs.length;
  const id=group.songs[position],name=data.tracks[id-1];
  audio.src='https://theproduceroftracks.com/assets/find-me-analog/'+String(id).padStart(2,'0')+'.mp3';
  el('status').textContent=name;audio.setAttribute('aria-label',name);
  el('fallback').hidden=true;mark();if(start)play();
 }
 const platforms=document.createElement('div');
 platforms.style.cssText='margin:12px 0 0;font-size:15px;border-top:1px solid var(--rule-d);padding-top:12px';
 el('bar').after(platforms);
 function render(){
  const [slug,id]=location.hash.slice(1).split('/');
  group=data.sets.find(g=>g.slug===slug)||data.sets[0];
  const idx=data.sets.indexOf(group);
  links.forEach((a,i)=>{if(i===idx)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  el('cover').src='../assets/'+group.art;
  el('number').textContent='FIND ME · Set 0'+(idx+1)+' / 03';
  el('title').textContent=group.title;el('note').textContent=group.note;
  platforms.replaceChildren();
  if(group.spotify && group.youtube && group.guest){
   const guest=document.createElement('div');
   guest.textContent='Bonus pick on streaming · '+group.guest;
   guest.style.color='var(--muted-d)';
   platforms.append(guest);
   for(const key of ['spotify','youtube']){
    const a=document.createElement('a');
    a.href=group[key];a.textContent=key==='spotify'?'Spotify ↗':'YouTube ↗';
    a.style.cssText='display:inline-flex;align-items:center;min-height:44px;margin-right:24px';
    platforms.append(a);
   }
  }
  el('queue').replaceChildren();
  group.songs.forEach((n,i)=>{
   const b=document.createElement('button');b.append(document.createElement('span'),data.tracks[n-1]);
   b.onclick=()=>{if(i!==position)choose(i,true);else if(audio.paused)play();else audio.pause()};el('queue').append(b);
  });
  choose(Math.max(0,group.songs.indexOf(Number(id))),false);
 }
 audio.onplay=audio.onpause=mark;audio.onerror=()=>el('fallback').hidden=false;
 audio.onended=()=>{if(position+1<group.songs.length)choose(position+1,true);else mark()};
 el('prev').onclick=()=>choose(position-1,true);el('next').onclick=()=>choose(position+1,true);
 window.addEventListener('hashchange',render);render();el('deck').hidden=false;
}
init().catch(()=>{el('deck').hidden=true;el('fallback').hidden=false});

;(()=>{
 if(location.hostname!=='shadowlinestrategic.com'||!window.crypto?.randomUUID||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 try {
 const q=new URLSearchParams(location.search),ss=sessionStorage, page=location.pathname.replace(/index\.html$/,'');
 if(q.has('qa'))ss.setItem('slqa',q.get('qa')==='1'?'1':'0');
 const qa=Number(ss.getItem('slqa')==='1'),id=ss.getItem('slTab')||crypto.randomUUID();
 ss.setItem('slTab',id);
 const view=crypto.randomUUID().slice(0,8);
 let tags={src:q.get('utm_source'),med:q.get('utm_medium'),cmp:q.get('utm_campaign'),cnt:q.get('utm_content')};
 if(tags.src||tags.cmp)ss.setItem('slCampaign',JSON.stringify(tags));
 else tags=JSON.parse(ss.getItem('slCampaign')||'{}');
 let n=0;
 function send(event,value=null){
 const body=JSON.stringify({v:1,s:id,pv:view,p:page,q:qa,a:Number(!!navigator.webdriver),u:tags,ev:[[n++,0,event,null,value]]});
 fetch('https://tpot-listens.shadowline-strategic-llc.workers.dev/label',{method:'POST',body,credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{});
 }
 send('page_view');
 const seen=new WeakMap();
 document.addEventListener('play',e=>{if(e.target instanceof HTMLAudioElement)send('media_play')},true);
 document.addEventListener('timeupdate',e=>{
 const a=e.target;if(!(a instanceof HTMLAudioElement)||!Number.isFinite(a.duration)||!a.duration||seen.get(a)===a.currentSrc)return;
 let t=0;for(let j=0;j<a.played.length;j++)t+=a.played.end(j)-a.played.start(j);
 if(t>=.9*a.duration){seen.set(a,a.currentSrc);send('media_progress',90)}
 },true);
 function mark(a){
 if(!a)return;
 const u=new URL(a.href,location.href);
 if(u.origin!=='https://theproduceroftracks.com')return;
 if(!u.searchParams.has('utm_source')){
 for(const [k,v] of Object.entries({source:'shadowline',medium:'referral',campaign:tags.cmp||'label',content:tags.cnt||page.split('/')[1]||'home'}))u.searchParams.set('utm_'+k,v);
 }
 if(qa)u.searchParams.set('qa','1');
 a.href=u.href;return true;
 }
 document.querySelectorAll('a[href]').forEach(mark);
 document.addEventListener('click',e=>{if(mark(e.target.closest?.('a[href]')))send('outbound')},true);
 }catch{}
})();
