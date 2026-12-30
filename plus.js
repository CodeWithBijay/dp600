// Dashboard, spaced flashcards, cheat sheet and progress page (ideas from dp600-stark-v2)
const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const load=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f}catch(e){return f}};
const keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let days=load('dp600.days',{});
function tick(n=1){days[dayKey()]=(days[dayKey()]||0)+n;keep('dp600.days',days)}
function streak(){const d=new Date();if(!days[dayKey(d)])d.setDate(d.getDate()-1);let n=0;while(days[dayKey(d)]){n++;d.setDate(d.getDate()-1)}return n}
const unseen=()=>ALL.filter(q=>!(q.id in prog));

// home page charts: one colour, every value written out
const share=(a,b)=>b?Math.floor(100*a/b):0;
const ring=(label,a,b,note)=>`<div class="card ring"><svg viewBox="0 0 36 36" role="img" aria-label="${label}: ${a} of ${b}"><circle class="track" cx="18" cy="18" r="15.9155"/>${a?`<circle class="val" cx="18" cy="18" r="15.9155" stroke-dasharray="${Math.max(1,100*a/b)} 100"/>`:''}<text x="18" y="21">${share(a,b)}%</text></svg><div><b>${a} <small>of ${b}</small></b><span>${label}</span><span class="mute">${note}</span></div></div>`;
function performance(){
 const q=stats(ALL),labIds=Object.values(TOPIC_LABS).flat(),passed=SKILLS.filter((_,i)=>prog['pass-'+i]).length;
 const rows=GROUPS.map(g=>{const ids=ORDER.filter(i=>SKILLS[i].g===g),pct=Math.floor(ids.reduce((a,i)=>a+topicPct(i),0)/ids.length),n=ids.filter(topicDone).length;
  return`<div class="hbar" title="${esc(g)}: ${pct}% complete, ${n} of ${ids.length} topics"><span>${esc(g)}</span><div class="meter"><i style="width:${pct}%"></i></div><b>${pct}%</b><small class="mute">${n} of ${ids.length} topics</small></div>`}).join('');
 const last=[...Array(14)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-13+k);return[d,days[dayKey(d)]||0]}),max=Math.max(1,...last.map(x=>x[1])),total=last.reduce((a,x)=>a+x[1],0);
 return`<h2>Your performance</h2>
 <div class="rings">${ring('Topics completed',topicsDone(),SKILLS.length,'Everything in the topic')}${ring('Quizzes passed',passed,SKILLS.length,'All answers correct')}${ring('Questions completed',q.done,q.n,`${q.right} correct · ${q.done-q.right} wrong`)}${ring('Lab tasks solved',labIds.filter(x=>prog['lab-'+x]).length,labIds.length,'SQL, KQL, DAX and Fabric')}</div>
 <div class="card"><h3 style="margin-top:0">Progress by section</h3>${rows}</div>
 <div class="card"><h3 style="margin-top:0">Questions answered, last 14 days</h3><p class="mute">${total} in total</p><div class="cols">${last.map(([d,n])=>`<div title="${d.toLocaleDateString()}: ${n} questions"><em>${n||''}</em><i style="height:${Math.round(90*n/max)}px"></i><span>${d.getDate()}</span></div>`).join('')}</div></div>`;
}

// live hours, minutes and seconds until the exam starts (08:00 unless another time is set in Study plan)
const examTime=()=>{try{return localStorage.getItem('dp600.time')||'08:00'}catch(e){return'08:00'}};
function countdown(date){
 const el=$('countdown'),note=el.closest('.tile').lastElementChild,at=new Date(date+'T'+examTime());
 let timer=0;
 const paint=()=>{if(!el.isConnected)return clearInterval(timer);
  const s=Math.floor((at-Date.now())/1000),two=n=>String(n).padStart(2,'0');
  el.textContent=s>0?`${Math.floor(s/3600)}h ${two(Math.floor(s/60)%60)}m ${two(s%60)}s`:'–';
  note.textContent=s>0?at.toLocaleString([],{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'Exam time has passed';
 };
 paint();timer=setInterval(paint,1000);
}

function dashboard(){
 let date='';try{date=localStorage.getItem('dp600.date')||''}catch(e){}
 const t=stats(ALL),missed=ALL.filter(q=>prog[q.id]===0).length;
 const tile=(label,value,note)=>`<div class="card tile"><span class="mute">${label}</span><b>${value}</b><span class="mute">${note}</span></div>`;
 $('app').insertAdjacentHTML('beforeend',`<section class="dash" aria-label="Your dashboard">
 <div class="tiles">${tile('Exam in','<span id="countdown" style="white-space:nowrap;font-size:.8em">–</span>',date?'':'Set a date in Study plan')}${tile('Today',days[dayKey()]||0,'questions answered')}${tile('Streak',streak(),'days in a row')}${tile('Completed',(t.done&&t.done<t.n/10?(100*t.done/t.n).toFixed(1):Math.floor(100*t.done/t.n))+'%',`${t.done} of ${t.n} questions`)}</div>
 <div class="card"><b>Quick practice</b><div class="row"><button data-q="8">10 minutes</button><button data-q="20">25 minutes</button><button data-q="40">50 minutes</button>
 <button class="p" id="new25">25 new questions</button><button id="miss" ${missed?'':'disabled'}>${missed} missed</button></div></div>${performance()}</section>`);
 if(date)countdown(date);
 $('app').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{go('practice');run(pick(ALL,+b.dataset.q))});
 $('new25').onclick=()=>{go('practice');run(shuffle(unseen().length?unseen():ALL).slice(0,25))};
 $('miss').onclick=()=>{go('practice');run(shuffle(ALL.filter(q=>prog[q.id]===0)).slice(0,25))};
}

// flashcards with spaced review: the better you know a card, the later it returns
const WAIT=[0,1,3,7,14,30];
function cards(){
 const srs=load('dp600.srs',{}),today=dayKey();
 const all=[...SKILLS.map((s,i)=>['s'+i,s.card[0],s.card[1]]),...FC];
 const due=shuffle(all.filter(c=>srs[c[0]]&&srs[c[0]][1]<=today)),fresh=all.filter(c=>!srs[c[0]]);
 const queue=[...due,...shuffle(fresh).slice(0,20)];let back=false,done=0;
 function draw(){
  const c=queue[0];
  if(!c){html(`<div class="card"><h2 style="margin-top:0">Done for now</h2><p>You reviewed ${done} cards. Come back tomorrow, or take 20 more new ones.</p>${fresh.length?'<button class="p" id="more">More new cards</button>':''}</div>`);if($('more'))$('more').onclick=()=>cards();return}
  html(`<p class="mute">${queue.length} left in this session · ${due.length} due for review · ${all.length} cards in total</p>
  <button class="card flash" id="flip" style="white-space:pre-line">${back?'<span class="mute">Answer</span><br>':''}${md(c[back?2:1])}</button>
  <div class="row">${back?'<button data-g="0">Again</button><button class="p" data-g="1">Good</button><button data-g="2">Easy</button>':'<span class="mute">Select the card to see the answer.</span>'}</div>
  <p class="mute">Includes flashcards by mattamundson, used with permission.</p>`);
  $('flip').onclick=()=>{back=!back;draw();$('flip').focus()};
  $('app').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=+b.dataset.g,box=g?Math.min(5,(srs[c[0]]?.[0]||0)+g):0,d=new Date();d.setDate(d.getDate()+WAIT[box]);
   srs[c[0]]=[box,dayKey(d)];keep('dp600.srs',srs);queue.shift();if(g)done++;else queue.push(c);back=false;draw()});
 }
 draw();
}

const refHtml=r=>`<details class="card ref" data-x="${esc(JSON.stringify(r).toLowerCase())}"><summary><b>${esc(r.title)}</b></summary>
 ${(r.paragraphs||[]).map(p=>`<p>${md(p)}</p>`).join('')}${r.bullets?`<ul>${r.bullets.map(b=>`<li>${md(b)}</li>`).join('')}</ul>`:''}
 ${r.table?`<div style="overflow-x:auto"><table><tr>${r.table.headers.map(h=>`<th>${md(h)}</th>`).join('')}</tr>${r.table.rows.map(x=>`<tr>${x.map(v=>`<td>${md(v)}</td>`).join('')}</tr>`).join('')}</table></div>`:''}
 ${r.code?`<pre style="overflow-x:auto">${esc(r.code.body)}</pre>`:''}${r.warning?`<p><b>Watch out:</b> ${md(r.warning)}</p>`:''}</details>`;

// which reference sections (positions in REF) belong to which topic
const TOPIC_REF={0:[3,17],1:[17],2:[18,24,17],3:[17],7:[2],13:[7],14:[6,27],27:[5,11,12],28:[14],29:[1],32:[14,15,13,4],34:[21],36:[26],37:[26,13,4],38:[0,9,25,16],39:[10,25],41:[19,9],48:[20],51:[20],52:[7],58:[16,17]};
// one-screen summary shown inside each Concept page
function topicSheet(i){
 const s=SKILLS[i],words=t=>new Set(t.toLowerCase().match(/[a-z_()]{3,}/g)||[]),kept=[];
 // one fact per card; skip a line that mostly repeats one already shown
 for(const line of [...s.notes,...(DEEP[i]?.p||[])]){const w=words(line);
  if(!kept.some(k=>[...w].filter(x=>k.w.has(x)).length/Math.min(w.size,k.w.size)>.7))kept.push({line,w})}
 const fact=({line},n)=>{const m=line.match(/^([^:.]{2,40}):\s+(.*)$/),text=m?m[2]:line;
  const parts=text.split(/;\s+|(?<=\.)\s+(?=[A-Z])/).map(p=>p.replace(/\.$/,''));
  return`<div class="fact f${n%4}">${m?`<b>${esc(m[1])}</b>`:''}${parts.map(p=>`<p>${mark(p)}</p>`).join('')}</div>`};
 return`<section class="mine"><h4>📄 Cheat sheet</h4><div class="facts">${kept.map(fact).join('')}</div>
 <div class="must"><span aria-hidden="true">⭐</span><div><small>MUST KNOW</small><p>${md(s.card[0])}</p><strong>${md(s.card[1])}</strong></div></div>
 ${(TOPIC_REF[i]||[]).length?`<p class="mute">📚 Tables and examples, by mattamundson (used with permission):</p>${TOPIC_REF[i].map(n=>refHtml(REF[n])).join('')}`:''}</section>`;
}
function sheet(){
 html(`<div class="card"><h2 style="margin-top:0">Cheat sheet</h2><p><label for="find">Search</label> <input id="find" type="search" autocomplete="off"></p>
 <p class="mute">By mattamundson (dp600-stark-v2), used with permission. Check limits and numbers against Microsoft Learn.</p></div>${REF.map(refHtml).join('')}`);
 $('find').oninput=e=>{const v=e.target.value.toLowerCase();$('app').querySelectorAll('.ref').forEach(d=>d.hidden=!d.dataset.x.includes(v))};
}

// progress lives in this browser; a backup file moves it to another browser or device
const BACKUP=['dp600.v1','dp600.date','dp600.days','dp600.srs'];
function saveBackup(){
 const data={};try{BACKUP.forEach(k=>{const v=localStorage.getItem(k);if(v!==null)data[k]=v})}catch(e){}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='dp600-progress.json';document.body.appendChild(a);a.click();a.remove();
}
async function loadBackup(file){
 try{const data=JSON.parse(await file.text()),keys=BACKUP.filter(k=>typeof data[k]==='string');
  if(!keys.length)throw 0;keys.forEach(k=>{if(k!=='dp600.date')JSON.parse(data[k])});
  if(!confirm('Replace the progress in this browser with the progress in this file?'))return;
  keys.forEach(k=>localStorage.setItem(k,data[k]));location.reload();
 }catch(e){$('bmsg').textContent='That file could not be loaded. Choose a dp600-progress.json file.'}
}
function progress(){
 const bar=(name,l)=>{const t=stats(l),p=t.done?Math.round(100*t.right/t.done):0;return`<p>${esc(name)}: <b>${t.done?p+'%':'not tried'}</b> <span class="mute">${t.done} of ${t.n} tried</span></p><div class="meter"><i style="width:${p}%"></i></div>`};
 const missed=ALL.filter(q=>prog[q.id]===0);
 const topics=SKILLS.map((s,i)=>({s,i,l:ALL.filter(q=>q.s===i)})).map(x=>({...x,t:stats(x.l)})).filter(x=>x.t.done).sort((a,b)=>a.t.right/a.t.done-b.t.right/b.t.done);
 const last=[...Array(14)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-13+k);return[d.getDate(),days[dayKey(d)]||0]}),max=Math.max(1,...last.map(x=>x[1]));
 const checklist=GROUPS.map(g=>{const ids=ORDER.filter(i=>SKILLS[i].g===g);return`<details><summary>${esc(g)} <span class="mute">${ids.filter(topicDone).length} of ${ids.length} ticked</span></summary>${ids.map(i=>`<p class="chk ${topicDone(i)?'done':''}"><i aria-hidden="true">${topicDone(i)?'✓':''}</i><button data-go="${i}">${esc(SKILLS[i].t)}</button><b>${topicPct(i)}%</b></p>`).join('')}</details>`}).join('');
 html(`<div class="card"><h2 style="margin-top:0">Topic checklist: ${allPct()}% complete</h2><div class="meter"><i style="width:${allPct()}%"></i></div><p class="mute">${topicsDone()} of ${SKILLS.length} topics ticked. A topic is ticked when everything listed under it is done.</p>${checklist}</div>
 <div class="card"><h2 style="margin-top:0">By domain</h2>${DOMAINS.slice(0,3).map((d,i)=>bar(d[0],ALL.filter(q=>q.d===i))).join('')}</div>
 <div class="card"><h3 style="margin-top:0">Last 14 days</h3><div class="spark">${last.map(([d,n])=>`<span title="${n} questions"><i style="height:${Math.round(60*n/max)}px"></i>${d}</span>`).join('')}</div></div>
 <div class="card"><h3 style="margin-top:0">Missed questions (${missed.length})</h3><button class="p" id="fix" ${missed.length?'':'disabled'}>Practise them</button></div>
 <div class="card"><h3 style="margin-top:0">Topics, weakest first</h3>${topics.length?topics.map(x=>bar(x.s.t,x.l)).join(''):'<p>Answer some questions and your topics will show here.</p>'}</div>
 <div class="card"><h3 style="margin-top:0">Mock exams</h3>${history.length?history.slice().reverse().map(h=>`<p>${esc(h.date)}: <b>${h.pct}%</b> (${h.right}/${h.n})</p>`).join(''):'<p>No mock exam yet.</p>'}</div>
 ${syncCard()}
 ${installCard()}
 <div class="card"><h3 style="margin-top:0">Back up your progress</h3><p class="mute">Progress is saved automatically in this browser. To move it to another browser or device, save a backup here and load it there.</p>
 <div class="row"><button class="p" id="bsave">Save backup file</button><label for="bfile">Load backup file</label><input type="file" id="bfile" accept=".json,application/json"></div><p id="bmsg" role="status"></p></div>`);
 $('app').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>topic(+b.dataset.go));
 paintInstall();paintSync();$('bsave').onclick=saveBackup;$('bfile').onchange=e=>e.target.files[0]&&loadBackup(e.target.files[0]);
 $('fix').onclick=()=>run(shuffle(missed).slice(0,25));
}
