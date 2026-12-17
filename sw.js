/* NBA 經理人・離線版：只管遊戲本身（index.html、icon.png），其他網址一律不碰 */
const C='nba-manager';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const sc=new URL(self.registration.scope).pathname,p=u.pathname,app=(p===sc||p===sc+'index.html'),icon=(p===sc+'icon.png');if(!app&&!icon)return;
 e.respondWith((async()=>{const cache=await caches.open(C),key=app?sc+'index.html':p,hit=await cache.match(key),oldP=hit&&app?hit.clone().text():Promise.resolve(null);
  const net=(async()=>{try{const res=await fetch(u.href,{cache:'no-store'});if(!res.ok)return null;
    if(app){const t=await res.text();if(t.lastIndexOf('</html>')<0)return null;/* 沒下載完整：不換、繼續用手機裡的 */
     const old=await oldP.catch(()=>null);await cache.put(key,new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
     if(old!==null&&old!==t){const cl=await self.clients.matchAll();cl.forEach(c=>c.postMessage({nbaUpdated:1}));}
     return new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}});}
    await cache.put(key,res.clone());return res;}catch(err){return null;}})();
  if(hit){e.waitUntil(net);return hit;}
  const n=await net;return n||fetch(r);})());});
