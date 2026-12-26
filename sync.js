// A 6-digit PIN opens your synced progress. Browser storage stays the main copy.
const SYNC_BASE='dp600.base';
// the sign-in lasts until the site or app is closed
const pass=v=>{try{if(v===undefined)return sessionStorage.getItem('dp600.token')||'';v?sessionStorage.setItem('dp600.token',v):sessionStorage.removeItem('dp600.token')}catch(e){}return''};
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
 const token=pass();if(!token||syncBusy)return;syncBusy=true;
 try{
  let r=await syncPost({action:'sync',token});
  if(!r.ok)throw r.status;
  let remote=await r.json();
  for(let tries=0;tries<3;tries++){
   if(pass()!==token)return;
   const before=flatten(),merged=mergeFlat(readJson(SYNC_BASE,{}),before,remote.data);
   if(!sameFlat(merged,remote.data)||!remote.version){
    r=await syncPost({action:'sync',token,data:merged,version:remote.version});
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
   :e===401?(pass(''),'Please enter your PIN again.'):'Could not sync just now. Your progress is safe here and will sync later.';
 }finally{syncBusy=false;const m=document.getElementById('syncMsg');if(m)m.textContent=syncNote}
}

// the Claude preview cannot reach the server
const preview=/claude/.test(location.hostname);
const syncCard=()=>preview?'':`<div class="card"><h3 style="margin-top:0">PIN and sync</h3><div id="syncBox"></div></div>`;
function paintSync(){
 const box=document.getElementById('syncBox');if(!box)return;
 box.innerHTML=(pass()?`<p>You are signed in. Your progress syncs to your other devices.</p><div class="row"><button class="p" id="syncNow">Sync now</button><button id="syncLock">Lock</button></div>`
  :`<p class="mute">Enter your 6-digit PIN to open your synced progress.</p><div class="row"><button class="p" id="syncOpen">Enter PIN</button></div>`)+`<p id="syncMsg" role="status">${syncNote}</p>`;
 const on=(id,fn)=>{const b=document.getElementById(id);if(b)b.onclick=fn};
 on('syncNow',()=>{document.getElementById('syncMsg').textContent='Syncing…';sync()});
 on('syncLock',()=>{pass('');syncNote='';paintSync();askPin()});
 on('syncOpen',()=>askPin());
}
function openDashboard(){go('home');document.querySelector('[aria-label="Your dashboard"]')?.scrollIntoView()}
async function askPin(){
 if(preview||document.getElementById('lock'))return;
 let set;
 try{const r=await syncPost({action:'status'});if(!r.ok)throw r.status;set=(await r.json()).set}
 catch(e){syncNote=e===503?'PIN sign-in is not switched on yet.':'Could not reach the server. Try again when you are online.';const m=document.getElementById('syncMsg');if(m)m.textContent=syncNote;return}
 const d=document.createElement('dialog');d.id='lock';d.setAttribute('aria-labelledby','lockH');
 const field=(id,label)=>`<label for="${id}">${label}</label><input id="${id}" type="password" inputmode="numeric" pattern="\\d{6}" maxlength="6" autocomplete="off" required>`;
 d.innerHTML=`<form><h2 id="lockH">${set?'Enter your PIN':'Create your 6-digit PIN'}</h2><p class="mute">${set?'It opens your dashboard and progress.':'Only you should do this. Remember it: it opens your progress on every device.'}</p>
  ${field('pin1',set?'6-digit PIN':'New PIN')}${set?'':field('pin2','Type it again')}<p id="pinMsg" role="status"></p>
  <button class="p">${set?'Unlock':'Create PIN'}</button><button type="button" id="pinSkip">Practise without signing in</button></form>`;
 document.body.append(d);d.showModal();
 const say=t=>d.querySelector('#pinMsg').textContent=t,close=()=>{d.close();d.remove()};
 d.addEventListener('cancel',e=>e.preventDefault());
 d.querySelector('#pinSkip').onclick=()=>{try{sessionStorage.setItem('dp600.skip','1')}catch(e){}close()};
 d.querySelector('form').onsubmit=async e=>{
  e.preventDefault();
  const pin=d.querySelector('#pin1').value;
  if(!/^\d{6}$/.test(pin))return say('Use exactly 6 digits.');
  if(!set&&pin!==d.querySelector('#pin2').value)return say('The two PINs do not match.');
  say('Checking…');
  try{
   const r=await syncPost({action:set?'unlock':'create',pin}),j=await r.json();
   if(r.ok){pass(j.token);if(!pass())return say('This browser is blocking storage, so sign-in cannot be kept.');close();openDashboard();await sync();openDashboard();return}
   d.querySelectorAll('input').forEach(x=>x.value='');d.querySelector('#pin1').focus();
   say(j.error==='wrong'?(j.left?`Wrong PIN. ${j.left} tries left before a pause.`:'Wrong PIN. Sign-in is now paused for a while.')
    :j.error==='locked'?'Too many wrong tries. Wait 15 to 60 minutes.'
    :j.error==='weak'?'Too easy to guess. Avoid repeats and runs like 123456.'
    :j.error==='exists'?'A PIN already exists. Reload the page and enter it.':'Something went wrong. Try again.');
  }catch(x){say('Could not reach the server.')}
 };
}
if(!preview){
 addEventListener('load',()=>{let skip;try{skip=sessionStorage.getItem('dp600.skip')}catch(e){}
  if(pass())sync();else if(!skip)askPin()});
 addEventListener('online',sync);
 document.addEventListener('visibilitychange',sync);
 // send new answers up shortly after they happen
 setInterval(()=>{if(pass()&&!sameFlat(flatten(),readJson(SYNC_BASE,{})))sync()},15000);
}
