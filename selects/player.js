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
