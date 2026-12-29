/* Aura Academy full online (v129.10, SW v133): kill-switch.
   Purono cache soriye nijei unregister hoy — page cache nei,
   prottekbar server theke sorboshesh version-i khule. */
const CACHE='aura-academy-v133';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  try{const ks=await caches.keys();
    await Promise.all(ks.map(k=>caches.delete(k)))}catch(err){}
  try{await self.registration.unregister()}catch(err){}
  try{const cs=await self.clients.matchAll({type:'window'});
    cs.forEach(c=>{try{c.navigate(c.url)}catch(err){}})}catch(err){}
})())});
