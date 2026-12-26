// Share progress between devices with one private code. Browser storage stays the main copy.
const SYNC_CODE='dp600.code',SYNC_BASE='dp600.base';
let syncBusy=false,syncNote='';
const getItem=(k,d='')=>{try{return localStorage.getItem(k)??d}catch(e){return d}};
const readJson=(k,d)=>{try{return JSON.parse(getItem(k))||d}catch(e){return d}};

// everything that syncs, as one flat list, so two devices can be merged entry by entry
function flatten(){
 const f={};
 Object.entries(prog).forEach(([k,v])=>f['p|'+k]=v);
 history.forEach(h=>f['h|'+JSON.stringify([h.date,h.right,h.n,h.pct])]=1);
 Object.entries(days).forEach(([k,v])=>f['d|'+k]=v);
 Object.entries(readJson('dp600.srs',{})).forEach(([k,v])=>f['s|'+k]=v);
 const date=getItem('dp600.date');if(date)f['x|date']=date;
 return f;
}
// what changed here since the last sync wins; everything else comes from the other side
function mergeFlat(base,mine,theirs){
 const out={};
 new Set([...Object.keys(mine),...Object.keys(theirs)]).forEach(k=>{
  const v=JSON.stringify(mine[k])===JSON.stringify(base[k])?theirs[k]:mine[k];
  if(v!==undefined)out[k]=k[0]==='d'&&theirs[k]>v?theirs[k]:v;
 });
 return out;
}
function applyFlat(f){
 const p={},h=[],d={},s={};let date='';
 Object.entries(f).forEach(([key,v])=>{const t=key[0],k=key.slice(2);
  if(t==='p')p[k]=v;else if(t==='d')d[k]=v;else if(t==='s')s[k]=v;else if(t==='x')date=v;
  else{const[when,right,n,pct]=JSON.parse(k);h.push({date:when,right,n,pct})}});
 h.sort((a,b)=>new Date(a.date)-new Date(b.date));
 prog=p;history=h;days=d;save();keep('dp600.days',d);keep('dp600.srs',s);
 try{date?localStorage.setItem('dp600.date',date):localStorage.removeItem('dp600.date')}catch(e){}
}
const sameFlat=(a,b)=>{const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(x=>JSON.stringify(a[x])===JSON.stringify(b[x]))};
const syncPost=body=>fetch('api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});

async function sync(){
 const code=getItem(SYNC_CODE);if(!code||syncBusy)return;syncBusy=true;
 try{
  let r=await syncPost({code});
  if(!r.ok)throw r.status;
  let remote=await r.json();
  for(let tries=0;tries<3;tries++){
   if(getItem(SYNC_CODE)!==code)return;
   const before=flatten(),merged=mergeFlat(readJson(SYNC_BASE,{}),before,remote.data);
   if(!sameFlat(merged,remote.data)||!remote.version){
    r=await syncPost({code,data:merged,version:remote.version});
    if(r.status===409){remote=await r.json();continue}
    if(!r.ok)throw r.status;
   }
   // anything answered while we waited is kept and goes up next time
   const final=mergeFlat(before,flatten(),merged);
   if(!sameFlat(final,flatten())){applyFlat(final);if(document.querySelector('.journey'))go('home')}
   keep(SYNC_BASE,merged);
   syncNote='✓ Synced at '+new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
   break;
  }
 }catch(e){
  syncNote=e===503?'Sync is not switched on yet. Your progress is still saved in this browser.'
   :e===403?'No room for another sync code.':'Could not sync just now. Your progress is safe here and will sync later.';
 }finally{syncBusy=false;const m=document.getElementById('syncMsg');if(m)m.textContent=syncNote}
}

const newSyncCode=()=>[...crypto.getRandomValues(new Uint8Array(24))].map(n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
const dashed=c=>c.match(/.{1,4}/g).join('-');
// the Claude preview cannot reach the server
const syncCard=()=>/claude/.test(location.hostname)?'':`<div class="card"><h3 style="margin-top:0">Sync between devices</h3><div id="syncBox"></div></div>`;
function paintSync(){
 const box=document.getElementById('syncBox');if(!box)return;
 const code=getItem(SYNC_CODE);
 box.innerHTML=code?`<p>Your sync code. Type it on your other device. Keep it private.</p><p><code>${dashed(code)}</code></p>
   <div class="row"><button class="p" id="syncNow">Sync now</button><button id="syncCopy">Copy code</button><button id="syncOff">Stop syncing here</button></div>`
  :`<p class="mute">Keep the same progress on your phone and laptop. Create a code on one device, then enter it on the other.</p>
   <div class="row"><button class="p" id="syncNew">Create a sync code</button></div>
   <p><label for="syncIn">Already have a code?</label></p><div class="row"><input id="syncIn" autocomplete="off" autocapitalize="characters" spellcheck="false"><button id="syncUse">Use this code</button></div>`;
 box.insertAdjacentHTML('beforeend',`<p id="syncMsg" role="status">${syncNote}</p>`);
 const on=(id,fn)=>{const b=document.getElementById(id);if(b)b.onclick=fn};
 const start=c=>{keep(SYNC_BASE,{});try{localStorage.setItem(SYNC_CODE,c)}catch(e){}syncNote='Syncing…';paintSync();sync()};
 on('syncNew',()=>start(newSyncCode()));
 on('syncUse',()=>{const c=document.getElementById('syncIn').value.toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(!/^[A-Z2-9]{24}$/.test(c)){document.getElementById('syncMsg').textContent='A sync code has 24 letters and numbers.';return}start(c)});
 on('syncNow',()=>{document.getElementById('syncMsg').textContent='Syncing…';sync()});
 on('syncCopy',()=>navigator.clipboard?.writeText(dashed(code)).then(()=>document.getElementById('syncMsg').textContent='Copied.'));
 on('syncOff',()=>{try{localStorage.removeItem(SYNC_CODE);localStorage.removeItem(SYNC_BASE)}catch(e){}syncNote='';paintSync()});
}
if(!/claude/.test(location.hostname)){
 addEventListener('load',sync);
 addEventListener('online',sync);
 document.addEventListener('visibilitychange',sync);
 // send new answers up shortly after they happen
 setInterval(()=>{if(getItem(SYNC_CODE)&&!sameFlat(flatten(),readJson(SYNC_BASE,{})))sync()},15000);
}
