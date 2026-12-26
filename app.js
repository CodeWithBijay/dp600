const DOMAINS=[['Maintain a data analytics solution','25–30%'],['Prepare data','45–50%'],['Implement and manage semantic models','25–30%']];
// the former extra topics now sit inside the section they relate to (topic number: section, domain)
[['Get data',1,[44,46,52,53]],['Transform data',1,[41,42,50,54,55]],['Query and analyze data',1,[43,45,47,56,57]],
 ['Optimize enterprise-scale semantic models',2,[49]],['Security and governance',0,[48,51,58]],['Analytics development lifecycle',0,[59]]]
 .forEach(([g,d,list])=>list.forEach(i=>Object.assign(SKILLS[i],{g,d})));
const ALL=[];SKILLS.forEach((s,i)=>s.qs.forEach((q,j)=>ALL.push({...q,id:i+'.'+j,s:i,d:s.d})));
BANK.forEach(q=>ALL.push({...q,id:'x'+q.k}));
// question text: escape, then show `code` as code
const md=t=>esc(t).replace(/`([^`]+)`/g,'<code>$1</code>');
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

// progress: question id -> 1 (last answer right) or 0 (wrong)
const KEY='dp600.v1';let prog={},history=[];
try{const s=JSON.parse(localStorage.getItem(KEY));if(s){prog=s.prog||{};history=s.history||[]}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({prog,history}))}catch(e){}};
const stats=list=>{const done=list.filter(q=>q.id in prog),right=done.filter(q=>prog[q.id]);return{n:list.length,done:done.length,right:right.length}};

const VIEWS={home:'Home',plan:'Study plan',labs:'Lab',code:'Code drills',practice:'Practice',cards:'Flashcards',scen:'Scenarios',traps:'Exam traps',sheet:'Cheat sheet',mock:'Mock exam',progress:'Progress',official:'Official questions'};
let view='home',timer=null,exam=null,menuOpen=window.innerWidth>760;
function menu(){$('page').classList.toggle('closed',!menuOpen);$('mtog').setAttribute('aria-expanded',menuOpen)}
$('mtog').onclick=()=>{menuOpen=!menuOpen;menu()};
function go(v){stopLesson();view=v;clearInterval(timer);document.body.classList.remove('lesson');
 $('nav').innerHTML=Object.entries(VIEWS).map(([k,n])=>`<button data-v="${k}" class="${k===v?'on':''}">${n}</button>`).join('');
 $('nav').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(window.innerWidth<=760)menuOpen=false;go(b.dataset.v)});
 document.body.classList.toggle('side',v!=='home'&&v!=='learn');menu();
 ({home,learn,plan,practice,scen,mock,traps,cards,sheet,progress,labs,code,official})[v]();window.scrollTo(0,0)}
const html=h=>$('app').innerHTML=h;

let openGroup=null;
function home(){openGroup=null;html(roadmap());wireRoad();dashboard()}
// topics of one section, shown under the road map when its circle is clicked
function showGroup(g,stop){
 openGroup=openGroup===g?null:g;
 const box=$('picked');
 $('app').querySelectorAll('[data-st]').forEach(b=>b.classList.toggle('picked',b===stop&&!!openGroup));
 if(!openGroup){box.innerHTML='';return}
 const t=SKILLS.map((s,i)=>i).filter(i=>SKILLS[i].g===g);
 box.innerHTML=`<div class="group"><h3>${esc(g)} <small>${t.filter(topicDone).length}/${t.length} done</small></h3><div class="list">${t.map(i=>`<button data-s="${i}" class="${topicDone(i)?'done':''}"><i aria-hidden="true">${topicDone(i)?'✓':''}</i><span>${esc(SKILLS[i].t)}</span></button>`).join('')}</div></div>`;
 box.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>topic(+b.dataset.s));
 box.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function extras(){
 const missed=ALL.filter(q=>prog[q.id]===0).length,t=stats(ALL);
 $('app').insertAdjacentHTML('beforeend',`<div class="card"><p>${t.done} of ${t.n} questions tried · ${t.right} correct on last try</p>
 <div class="row"><button id="redo" ${missed?'':'disabled'}>Review ${missed} missed</button><button id="reset">Reset progress</button></div>
 ${history.length?`<p><b>Mock exam history</b></p>${history.slice(-5).reverse().map(h=>`<p>${esc(h.date)}: <b>${h.pct}%</b> (${h.right}/${h.n})</p>`).join('')}`:''}
 <p class="mute">Progress is kept in this browser only.</p></div>`);
 $('redo').onclick=()=>run(shuffle(ALL.filter(q=>prog[q.id]===0)));
 let armed=false;$('reset').onclick=e=>{if(!armed){armed=true;e.target.textContent='Press again to erase all progress';return}prog={};history=[];save();go('practice')};
}
// untried first, then missed, then the rest
const pick=(list,n)=>shuffle(list).sort((a,b)=>rank(a)-rank(b)).slice(0,n);
const rank=q=>!(q.id in prog)?0:prog[q.id]?2:1;

// a topic has parts (concept, video, lab, quiz); each is 0 to 1, and the topic percent is their average
const partDone=(i,k)=>k==='quiz'?prog['pass-'+i]?1:0
 :k==='lab'?TOPIC_LABS[i].filter(x=>prog['lab-'+x]).length/TOPIC_LABS[i].length:prog['read-'+i+'-'+k]?1:0;
// quizzes already fully correct before this rule still count
if(!prog.passRule){SKILLS.forEach((s,i)=>{if(s.qs.every((_,j)=>prog[i+'.'+j]===1))prog['pass-'+i]=1});prog.passRule=1;save()}
const partsOf=i=>['concept','video',...(TOPIC_LABS[i]?['lab']:[]),'quiz'];
const topicPct=i=>Math.floor(100*partsOf(i).reduce((a,k)=>a+partDone(i,k),0)/partsOf(i).length);
const topicDone=i=>topicPct(i)===100;
const allPct=()=>Math.floor(SKILLS.reduce((a,_,i)=>a+topicPct(i),0)/SKILLS.length);
const topicsDone=()=>SKILLS.filter((_,i)=>topicDone(i)).length;
// redraw the ticks and percentages shown on a topic page
function marks(i){
 const set=(q,f)=>$('app').querySelectorAll(q).forEach(f);
 set('[data-t]',b=>{const n=+b.dataset.t;b.querySelector('i').classList.toggle('done',topicDone(n));b.querySelector('small').textContent=topicPct(n)+'%'});
 set('[data-sub]',b=>{const done=partDone(i,b.dataset.sub)===1;b.classList.toggle('done',done);b.querySelector('b').textContent=done?'✓':''});
 set('[data-read]',b=>{const done=partDone(i,b.dataset.read)===1;b.classList.toggle('p',!done);b.setAttribute('aria-pressed',done);b.textContent=done?'✓ Done (press to untick)':b.dataset.read==='concept'?'Mark concept as read':'Mark video as watched'});
 set('.meterT',m=>{m.querySelector('i').style.width=topicPct(i)+'%';m.previousElementSibling.textContent=`This topic: ${topicPct(i)}% complete${topicDone(i)?' ✓':''}`});
 set('#allT',m=>m.textContent=`All topics: ${allPct()}% · ${topicsDone()} of ${SKILLS.length} ticked`);
}
function learn(){} // topic() fills the page; the topic list lives on the home page
// study order: the basics first, then models, then security and release, then extras
const GROUPS=['Get data','Transform data','Query and analyze data','Design and build semantic models','Optimize enterprise-scale semantic models','Security and governance','Analytics development lifecycle'];
const ORDER=SKILLS.map((s,i)=>i).sort((a,b)=>GROUPS.indexOf(SKILLS[a].g)-GROUPS.indexOf(SKILLS[b].g)||a-b);
let tocOpen=null;
function topic(i,tab='concept'){
 stopLesson();
 go('learn');
 const s=SKILLS[i],items=prep(ALL.filter(q=>q.s===i&&!q.x)),more=ALL.filter(q=>q.s===i&&q.x),gi=GROUPS.indexOf(s.g);
 const same=SKILLS.map((x,n)=>n).filter(n=>SKILLS[n].g===s.g);
 const num=n=>`${gi+1}.${same.indexOf(n)+1}`;
 const subs={concept:'📘 Concept',video:'🎬 Video lesson',...(TOPIC_LABS[i]?{lab:'🧪 Lab'}:{}),quiz:`📝 Quiz (${items.length})`},order=Object.keys(subs);
 if(tocOpen===null)tocOpen=window.innerWidth>760;
 document.body.classList.add('lesson');
 html(`<div class="topbar"><button id="homeB">‹ Go to Home</button></div>
 <div class="shell ${tocOpen?'':'closed'}"><aside><div class="tochead"><b>Contents</b><button id="tog" aria-label="Show or hide contents" aria-expanded="${tocOpen}">☰</button></div><p id="allT" class="mute"></p>
 <ol><li class="grp">${esc(s.g)}</li>${same.map(n=>`<li class="${n===i?'cur':''}"><button data-t="${n}" class="${n===i?'on':''}" aria-expanded="${n===i}"><i>✓</i><span>${num(n)}: ${esc(SKILLS[n].t)}</span><small class="pc"></small><em>${n===i?'▾':'▸'}</em></button>${n===i?`<ul class="subs">${Object.entries(subs).map(([k,v])=>`<li><button data-sub="${k}">${v} <b></b></button></li>`).join('')}</ul>`:''}</li>`).join('')}</ol></aside>
 <article><h2 class="title">${num(i)} ${esc(s.t)}</h2>
 <p class="mute"></p><div class="meter meterT"><i></i></div>
 <h3 id="subTitle" class="subtitle"></h3>
 <div id="pane-concept"><div id="guideBox"></div><p class="row"><button data-read="concept"></button></p></div>
 <div id="pane-video"><div id="videoBox"></div><p class="row"><button data-read="video"></button></p></div>
 ${TOPIC_LABS[i]?'<div id="pane-lab"></div>':''}
 <div id="pane-quiz"><div id="quiz"></div><p class="row"><button id="retry">Retry quiz</button>${more.length?`<button class="p" id="moreQ">More practice: ${more.length} extra, easy to hard</button>`:''}</p></div>
 <div class="row"><button id="prevT">← Previous</button><button class="p" id="nextT"></button></div></article></div>`);
 // answer everything first; one button at the end checks the whole quiz
 let shown=false,armed=false;
 function draw(k){const it=items[k],el=$('q'+k);
  el.innerHTML=`<p class="mute">Question ${k+1} of ${items.length}${it.q.n>1?` · choose ${it.q.n}`:''}</p><p><b>${esc(it.q.q)}</b></p>${optsHtml(it,shown)}${shown?`<p><b>${isRight(it)?'Correct!':it.sel.size?'Not quite.':'Not answered.'}</b></p>`:''}`;
  el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{toggle(it,+b.dataset.o);armed=false;draw(k);foot();$('q'+k).querySelector(`[data-o="${b.dataset.o}"]`).focus({preventScroll:true})});
 }
 const answered=()=>items.filter(it=>it.sel.size===it.q.n).length;
 function foot(){
  const left=items.length-answered(),right=items.filter(isRight).length;
  $('qfoot').innerHTML=shown?`<p role="status"><b>Score: ${right} of ${items.length} (${Math.round(100*right/items.length)}%)</b></p>${right===items.length?'<p class="good">✓ Passed. This quiz counts in your progress.</p>'
   :`<p class="bad">✗ ${prog['pass-'+i]?'Not all correct. You passed this quiz before, so it still counts.':'Not passed. Every answer must be correct before this quiz counts.'}</p><button class="p" id="again">Retake quiz</button>`}`
   :`<p class="mute">${answered()} of ${items.length} answered</p><button class="p" id="checkAll" ${items.some(it=>it.sel.size)?'':'disabled'}>${armed?`Check anyway (${left} not finished)`:'Check answers'}</button>`;
  if($('again'))$('again').onclick=()=>{topic(i,'quiz');window.scrollTo(0,0)};
  if($('checkAll'))$('checkAll').onclick=()=>{
   if(answered()<items.length&&!armed){armed=true;foot();return}
   shown=true;const done=items.filter(it=>it.sel.size);done.forEach(it=>prog[it.q.id]=isRight(it)?1:0);tick(done.length);if(items.every(isRight))prog['pass-'+i]=1;save();
   items.forEach((_,k)=>draw(k));foot();marks(i);$('q0').scrollIntoView();
  };
 }
 $('quiz').innerHTML=items.map((_,k)=>`<div class="card" id="q${k}"></div>`).join('')+'<div class="card" id="qfoot"></div>';items.forEach((_,k)=>draw(k));foot();
 $('app').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{if(window.innerWidth<=760)tocOpen=false;topic(+b.dataset.t)});
 $('tog').onclick=()=>{tocOpen=!tocOpen;$('app').querySelector('.shell').classList.toggle('closed',!tocOpen);$('tog').setAttribute('aria-expanded',tocOpen)};
 const show=t=>{tab=t;stopLesson();const k=order.indexOf(t),nx=order[k+1];
  order.forEach(n=>$('pane-'+n).hidden=n!==t);
  $('app').querySelectorAll('[data-sub]').forEach(b=>{const on=b.dataset.sub===t;b.classList.toggle('sel',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  $('subTitle').textContent=subs[t];
  $('prevT').disabled=i===ORDER[0]&&!k;$('nextT').hidden=!nx&&i===ORDER[ORDER.length-1];$('nextT').textContent=nx?`Next: ${subs[nx]} →`:'Next topic →'};
 $('app').querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{if(window.innerWidth<=760&&tocOpen)$('tog').click();show(b.dataset.sub);window.scrollTo(0,0)});
 $('prevT').onclick=()=>{const k=order.indexOf(tab);if(k)show(order[k-1]);else topic(ORDER[ORDER.indexOf(i)-1],'quiz');window.scrollTo(0,0)};
 $('app').querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>{const key='read-'+i+'-'+b.dataset.read;if(prog[key])delete prog[key];else prog[key]=1;save();marks(i)});
 $('nextT').onclick=()=>{const k=order.indexOf(tab);
  // moving on from the concept or video ticks it
  if(tab==='concept'||tab==='video'){prog['read-'+i+'-'+tab]=1;save();marks(i)}
  if(order[k+1])show(order[k+1]);else topic(ORDER[ORDER.indexOf(i)+1]);window.scrollTo(0,0)};
 guide(i,$('guideBox'),()=>{prog['read-'+i+'-concept']=1;save();marks(i)});
 lesson(i,$('videoBox'));if(TOPIC_LABS[i])topicLab(i,$('pane-lab'));show(tab);marks(i);
 if($('moreQ'))$('moreQ').onclick=()=>{go('practice');run(shuffle(more).sort((a,b)=>rank(a)-rank(b)||a.h-b.h).slice(0,20).sort((a,b)=>a.h-b.h))};
 $('homeB').onclick=()=>go('home');$('retry').onclick=()=>{topic(i,'quiz');window.scrollTo(0,0)};
}

function practice(){
 html(`<div class="card"><p><label for="topic">Topic</label></p><select id="topic" style="max-width:100%"><option value="all">All topics</option>
 ${DOMAINS.map((d,i)=>`<option value="d${i}">${d[0]}</option>`).join('')}
 ${SKILLS.map((s,i)=>`<option value="s${i}">– ${s.t}</option>`).join('')}</select>
 <p><label for="count">Number of questions</label></p><select id="count"><option>10</option><option>20</option><option>40</option><option value="999">All</option></select>
 <p><button class="p" id="begin">Start</button></p><p class="mute">Includes extra questions by mattamundson (dp600-stark-v2), used with permission.</p></div>`);
 $('begin').onclick=()=>{const v=$('topic').value,l=v==='all'?ALL:ALL.filter(q=>v[0]==='d'?q.d===+v.slice(1):q.s===+v.slice(1));run(pick(l,+$('count').value))};
 extras();
}

const prep=list=>list.map(q=>{const o=q.o.map((t,i)=>({t:q.l?q.l[i]+'. '+t:t,c:i<q.n,w:q.w?.[i]}));return{q,opts:q.l?o.sort((a,b)=>a.t.localeCompare(b.t)):shuffle(o),sel:new Set()}});
const isRight=it=>it.opts.every((o,i)=>o.c===it.sel.has(i));
const optsHtml=(it,shown)=>it.opts.map((o,i)=>{let c=it.sel.has(i)?'sel':'';if(shown)c=o.c?'ok':it.sel.has(i)?'no':'';
 const mark=shown?(o.c?'✓ ':it.sel.has(i)?'✗ ':''):'';return`<button class="opt ${c}" data-o="${i}" aria-pressed="${it.sel.has(i)}" ${shown?'disabled':''}>${mark}${md(o.t)}</button>${shown&&o.w?`<p class="why"><b>${o.c?'Right:':'Wrong:'}</b> ${md(o.w)}</p>`:''}`}).join('');
function toggle(it,i){if(it.q.n===1){it.sel=new Set([i])}else if(it.sel.has(i))it.sel.delete(i);else if(it.sel.size<it.q.n)it.sel.add(i)}
const level=q=>q.h?` · ${q.h<3?'🟢 Easy':q.h<4?'🟡 Medium':'🔴 Hard'}`:'';
const head=it=>`${it.q.c?`<p class="mute">${md(it.q.c)}</p>`:''}<p class="mute">${esc(SKILLS[it.q.s].t)}${it.q.n>1?` · choose ${it.q.n}`:''}${level(it.q)}</p><p style="white-space:pre-line"><b>${md(it.q.q)}</b></p>`;

function run(list){
 const items=prep(list);let k=0,score=0,shown=false;
 function draw(){
  const it=items[k];
  html(`<div class="row mute">Question ${k+1} of ${items.length} · score ${score}</div><div class="card">${head(it)}${optsHtml(it,shown)}
  ${shown?`<p><b>${isRight(it)?'Correct.':'Not quite.'}</b> ${md(it.q.e)}</p><button class="p" id="next">${k+1<items.length?'Next question':'See result'}</button>`
  :`<button class="p" id="check" ${it.sel.size===it.q.n?'':'disabled'}>Check answer</button>`}</div>`);
  $('app').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{toggle(it,+b.dataset.o);draw()});
  if($('check'))$('check').onclick=()=>{shown=true;const r=isRight(it);if(r)score++;prog[it.q.id]=r?1:0;tick();save();draw()};
  if($('next'))$('next').onclick=()=>{if(++k<items.length){shown=false;draw()}else{html(`<div class="card"><h2>${score} of ${items.length} correct</h2><button class="p" id="again">Choose another set</button></div>`);$('again').onclick=()=>go('practice')}};
 }
 draw();
}

const MOCK=[[0,17],[1,31],[2,17]];
function mock(){
 if(exam&&!exam.done)return sit();
 html(`<div class="card"><h2 style="margin-top:0">Mock exam</h2><p>65 questions weighted by domain, 100 minutes, no feedback until you submit.</p>
 <p class="mute">The real exam is scaled and needs 700 of 1000. That is not the same as 70%. Aim for 80% or more here before booking. The real exam also includes formats such as case studies.</p>
 <button class="p" id="begin">Start exam</button></div>`);
 $('begin').onclick=()=>{const l=MOCK.flatMap(([d,n])=>shuffle(ALL.filter(q=>q.d===d)).slice(0,n));exam={items:prep(shuffle(l)),k:0,end:Date.now()+100*60000,done:false,armed:false};sit()};
}
function sit(){
 clearInterval(timer);const x=exam,it=x.items[x.k],answered=x.items.filter(i=>i.sel.size).length;
 html(`<div class="row"><b id="clock"></b><span class="mute">Question ${x.k+1} of ${x.items.length} · ${answered} answered</span></div>
 <div class="card">${head(it)}${optsHtml(it,false)}<div class="row"><button id="prev" ${x.k?'':'disabled'}>Previous</button><button id="nx" ${x.k<x.items.length-1?'':'disabled'}>Next</button>
 <button class="p" id="submit">${x.armed?`Submit now (${x.items.length-answered} unanswered)`:'Submit exam'}</button></div></div>
 <div class="row">${x.items.map((i,n)=>`<button data-j="${n}" class="${n===x.k?'p':''}" style="min-width:44px;${i.sel.size?'border-color:var(--acc);border-width:2px':''}">${n+1}</button>`).join('')}</div>`);
 const tick=()=>{const s=Math.max(0,Math.round((x.end-Date.now())/1000));$('clock').textContent=`⏱ ${s/60|0}:${String(s%60).padStart(2,'0')}`;if(!s)finish()};
 timer=setInterval(tick,1000);tick();if(x.done)return;
 $('app').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{toggle(it,+b.dataset.o);x.armed=false;sit()});
 $('app').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{x.k=+b.dataset.j;sit()});
 $('prev').onclick=()=>{x.k--;sit()};$('nx').onclick=()=>{x.k++;sit()};
 $('submit').onclick=()=>{if(x.armed)finish();else{x.armed=true;sit()}};
}
function finish(){
 clearInterval(timer);const x=exam;x.done=true;
 x.items.forEach(i=>prog[i.q.id]=isRight(i)?1:0);tick(x.items.filter(i=>i.sel.size).length);
 const right=x.items.filter(isRight).length,pct=Math.round(100*right/x.items.length);
 history.push({date:new Date().toLocaleDateString(),right,n:x.items.length,pct});save();
 html(`<div class="card"><h2 style="margin-top:0">${pct}% (${right} of ${x.items.length})</h2>
 ${DOMAINS.slice(0,3).map((d,i)=>{const l=x.items.filter(t=>t.q.d===i);return`<p>${d[0]}: <b>${l.filter(isRight).length}/${l.length}</b></p>`}).join('')}</div>
 <h2>Review</h2>${x.items.map((i,n)=>`<details><summary>${isRight(i)?'✓':'✗'} Question ${n+1}</summary>${head(i)}${optsHtml(i,true)}<p>${md(i.q.e)}</p></details>`).join('')}`);
 window.scrollTo(0,0);
}

function code(){
 html(`<p>Fill in the blanks, then check. Capitals don’t matter.</p>`+DRILLS.map(([lang,task,tpl],i)=>{let n=0;
  return`<div class="card"><p><b>${lang}</b> · ${esc(task)}</p><pre>${esc(tpl).replace(/___/g,()=>`<input aria-label="Blank ${++n}" data-d="${i}" autocomplete="off" autocapitalize="off" spellcheck="false">`)}</pre>
  <div class="row"><button class="p" data-check="${i}">Check</button><button data-show="${i}">Show answer</button></div><p id="r${i}" role="status"></p></div>`}).join(''));
 const inputs=i=>[...$('app').querySelectorAll(`[data-d="${i}"]`)];
 $('app').querySelectorAll('[data-check]').forEach(b=>b.onclick=()=>{const i=+b.dataset.check,[,,,ans,why]=DRILLS[i];let all=true;
  inputs(i).forEach((el,j)=>{const ok=ans[j].toLowerCase().split('|').includes(el.value.trim().replace(/\s+/g,' ').toLowerCase());all=all&&ok;el.style.borderColor=ok?'var(--ok)':'var(--no)';el.style.borderWidth='2px'});
  if(all){prog['c'+i]=1;save()}
  $('r'+i).textContent=all?'✓ Correct. '+why:'✗ Check the blanks outlined in red.'});
 $('app').querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{const i=+b.dataset.show,[,,,ans,why]=DRILLS[i];$('r'+i).textContent='Answer: '+ans.map(a=>a.split('|')[0]).join(', ')+'. '+why});
}
function official(){
 const a=(u,t)=>`<a href="${u}" target="_blank" rel="noopener" style="color:var(--acc)">${t}</a>`;
 html(`<div class="card"><h2 style="margin-top:0">Official questions from Microsoft</h2>
 <p>Microsoft offers a free Practice Assessment with answers, explanations and a score report. Sign in with a Microsoft account.</p>
 <p>${a('https://learn.microsoft.com/en-us/credentials/certifications/fabric-analytics-engineer-associate/','Open the certification page')} and choose the practice assessment.</p>
 <p>${a('https://learn.microsoft.com/en-us/certifications/practice-assessments-for-microsoft-certifications','How Practice Assessments work')}</p>
 <p>${a('https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-600','Official DP-600 study guide')}</p></div>
 <div class="card"><b>About “real exam” dumps</b><p>Live exam questions are confidential. Using sites that share them breaks Microsoft’s exam agreement and can cost you the certification.</p></div>`);
}
go('home');
