(()=> {
 const $=id=>document.getElementById(id);
 let timer=null, line=null, historyLines=[];
 const native=()=>window.Capacitor?.Plugins?.RouteTracker;
 const distance=(a,b)=>{const R=6371e3,rad=x=>x*Math.PI/180,dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon),v=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;return 2*R*Math.asin(Math.sqrt(v))};
 const km=pts=>{let d=0;for(let i=1;i<pts.length;i++)d+=distance(pts[i-1],pts[i]);return d/1000};
 const parse=x=>{try{return typeof x==='string'?JSON.parse(x):x||{}}catch{return {}}};
 const pointsOf=x=>(x?.points||[]).map(p=>({lat:Number(p.lat),lon:Number(p.lon),time:Number(p.time)})).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon));
 function ensureUI(){
  const page=$('tripPage');if(!page||$('nativeRouteCard'))return;
  const card=document.createElement('div');card.className='card';card.id='nativeRouteCard';
  card.innerHTML='<h2>🧭 যাত্রাপথ রেকর্ড</h2><p class="muted">APK-তে রুট শুরু করলে স্ক্রিন বন্ধ থাকলেও Android-এর foreground service GPS পয়েন্ট সংগ্রহ করবে। ওপরের স্থায়ী নোটিফিকেশন থেকে বন্ধ করতে পারবেন।</p><label class="muted">গন্তব্য (ঐচ্ছিক)</label><input id="nativeRouteDestination" class="field" placeholder="যেমন: মাওয়া"><div class="share-row"><button id="nativeRouteStart">▶ যাত্রা শুরু</button><button class="secondary" id="nativeRouteStop">■ যাত্রা শেষ</button></div><div id="nativeRouteStatus" class="ride-live">রুট রেকর্ড বন্ধ আছে</div><h3 style="font-size:14px;margin-top:16px">আগের যাত্রার ইতিহাস</h3><div id="nativeRouteHistory" class="friends"><span class="muted">ইতিহাস লোড হচ্ছে…</span></div>';
  page.insertBefore(card,page.children[2]||null);
  $('nativeRouteStart').onclick=start;$('nativeRouteStop').onclick=stop;
 }
 function showTrack(data,fit=true){
  if(!window.L||!window.liveMap)return;
  const pts=pointsOf(data);if(line){line.remove();line=null}
  if(pts.length){line=L.polyline(pts.map(p=>[p.lat,p.lon]),{color:'#198754',weight:5,opacity:.9}).addTo(liveMap);if(fit)liveMap.fitBounds(line.getBounds(),{padding:[24,24]})}
 }
 async function refresh(){
  const p=native();if(!p)return;
  try{const r=await p.getCurrentTrack(),t=parse(r.track),pts=pointsOf(t);if(pts.length){showTrack(t,false);$('nativeRouteStatus').textContent='রুট রেকর্ড হচ্ছে • '+pts.length+' পয়েন্ট • '+km(pts).toFixed(2)+' কিমি'} }catch(e){}
 }
 async function start(){
  const p=native();if(!p){$('nativeRouteStatus').textContent='এই সুবিধা GitHub Pages ব্রাউজারে চলে না। স্ক্রিন বন্ধ রেখে রুট রেকর্ড করতে Android APK লাগবে।';return}
  try{await p.startTracking({destination:$('nativeRouteDestination').value.trim()});$('nativeRouteStatus').textContent='রুট রেকর্ড শুরু হয়েছে। স্ক্রিন বন্ধ হলেও নোটিফিকেশন চালু থাকবে।';if(timer)clearInterval(timer);timer=setInterval(refresh,5000);refresh()}catch(e){$('nativeRouteStatus').textContent='চালু হয়নি: '+(e.message||e)}
 }
 async function stop(){
  const p=native();if(!p)return;
  try{await p.stopTracking();if(timer)clearInterval(timer);timer=null;$('nativeRouteStatus').textContent='যাত্রা শেষ। রুট ইতিহাসে সংরক্ষণ করা হয়েছে।';await loadHistory()}catch(e){$('nativeRouteStatus').textContent='বন্ধ করা যায়নি: '+(e.message||e)}
 }
 async function loadHistory(){
  const p=native(),box=$('nativeRouteHistory');if(!box)return;
  if(!p){box.innerHTML='<span class="muted">রুট ইতিহাস দেখতে Android APK ব্যবহার করুন।</span>';return}
  try{
   const r=await p.getHistory(),arr=parse(r.history);box.innerHTML='';
   if(!Array.isArray(arr)||!arr.length){box.innerHTML='<span class="muted">এখনো কোনো যাত্রা সংরক্ষিত হয়নি।</span>';return}
   arr.slice().reverse().forEach((t,i)=>{const pts=pointsOf(t),d=new Date(Number(t.startedAt)||Date.now()),b=document.createElement('button');b.className='light';b.style.cssText='color:#222;text-align:left;flex:1 1 100%;';b.textContent=d.toLocaleString('bn-BD')+' • '+(t.destination||'গন্তব্য নেই')+' • '+km(pts).toFixed(2)+' কিমি • '+pts.length+' পয়েন্ট';b.onclick=()=>{historyLines.forEach(x=>x.remove());historyLines=[];if(line){line.remove();line=null}if(window.L&&window.liveMap&&pts.length){const l=L.polyline(pts.map(p=>[p.lat,p.lon]),{color:'#d9272e',weight:5}).addTo(window.liveMap);historyLines.push(l);window.liveMap.fitBounds(l.getBounds(),{padding:[24,24]});$('nativeRouteStatus').textContent='ইতিহাসের যাত্রাপথ দেখানো হচ্ছে • '+b.textContent}};box.appendChild(b)})
  }catch(e){box.innerHTML='<span class="muted">ইতিহাস লোড করা যায়নি।</span>'}
 }
 document.addEventListener('DOMContentLoaded',()=>{ensureUI();loadHistory()});
 window.addEventListener('load',()=>{ensureUI();loadHistory()});
 window.addEventListener('pageshow',()=>{ensureUI();loadHistory()});
})();
