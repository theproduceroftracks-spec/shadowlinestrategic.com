(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Door opens once, after first paint. Text is readable from the start.
  var hero = document.querySelector('.hero');
  if (hero) requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('open'); }); });

  // Gentle reveal, once per element. Off for reduced motion or without IntersectionObserver.
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // Mark the current section in the main nav.
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]:not(.nav-cta)'));
  if ('IntersectionObserver' in window && links.length) {
    var map = {};
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) map[s.id] = a; });
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = map[e.target.id]; if (!a) return;
        if (e.isIntersecting) { links.forEach(function (l) { l.removeAttribute('aria-current'); }); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { navIo.observe(document.getElementById(id)); });
  }

  // Copy address, with a fallback when the clipboard API is unavailable.
  document.querySelectorAll('button.copy').forEach(function (btn) {
    var status = btn.parentNode.querySelector('.copy-status');
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      function done(ok) { if (status) status.textContent = ok ? 'Copied.' : 'Select the address to copy it.'; }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var r = document.createRange(); var t = document.getElementById('addr');
        if (t) { r.selectNodeContents(t); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
        try { done(document.execCommand('copy')); } catch (e) { done(false); }
      }
    });
  });
  // If the film can't load or decode, say so and offer the YouTube copy.
  var film = document.querySelector('#film');
  var v = film && film.querySelector('video');
  if (v) {
    var fail = function () { film.classList.add('film-failed'); };
    v.addEventListener('error', fail);
    var srcs = v.querySelectorAll('source');
    if (srcs.length) srcs[srcs.length - 1].addEventListener('error', fail);
  }
})();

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
