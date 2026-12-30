const DOMAINS=[['Maintain a data analytics solution','25–30%'],['Prepare data','45–50%'],['Implement and manage semantic models','25–30%']];
// the former extra topics now sit inside the section they relate to (topic number: section, domain)
[['Get data',1,[44,46,52,53]],['Transform data',1,[41,42,50,54,55]],['Query and analyze data',1,[43,45,47,56,57]],
 ['Optimize enterprise-scale semantic models',2,[49]],['Security and governance',0,[48,51,58]],['Analytics development lifecycle',0,[59]]]
 .forEach(([g,d,list])=>list.forEach(i=>Object.assign(SKILLS[i],{g,d})));
const ALL=[];SKILLS.forEach((s,i)=>s.qs.forEach((q,j)=>ALL.push({...q,id:i+'.'+j,s:i,d:s.d})));
BANK.forEach(q=>ALL.push({...q,id:'x'+q.k}));
reviewQuestions(ALL);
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

const VIEWS={home:'Home',plan:'Study plan',labs:'Lab',practice:'Practice',tests:'Section tests',mock:'Mock exam',progress:'Progress and backup',official:'Official questions'};
let view='home',timer=null,exam=null;
function go(v){stopLesson();view=v;clearInterval(timer);document.body.classList.remove('lesson');
 document.body.classList.toggle('side',v!=='home'&&v!=='learn');
 ({home,learn,plan,practice,tests,mock,traps,cards,sheet,progress,labs,official})[v]();window.scrollTo(0,0)}
const html=h=>$('app').innerHTML=h;
$('homeBar').onclick=()=>{go('home');window.scrollTo(0,0)};

let openGroup=null;
function home(){openGroup=null;html(roadmap()+`<div id="randomTest"></div><div class="card"><h3 style="margin-top:0">Whole exam</h3><div class="row">${['practice','tests','mock','progress','official'].map(k=>`<button data-go="${k}">${VIEWS[k]}</button>`).join('')}</div></div>`);wireRoad();
 $('app').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{go(b.dataset.go);window.scrollTo(0,0)});randomTest();dashboard()}
// Random test on Home: 10 existing questions mixed from the sub topics of the chosen topic
const RT_SIZE=10;
function randomPick(gi){
 const piles=shuffle(SKILLS.map((x,i)=>i).filter(i=>gi<0||SKILLS[i].g===GROUPS[gi])).map(i=>shuffle(ALL.filter(q=>q.s===i))),out=[];
 while(out.length<RT_SIZE&&piles.some(p=>p.length))piles.forEach(p=>{if(p.length&&out.length<RT_SIZE)out.push(p.shift())});
 return shuffle(out);
}
let rtTopic=-1;
function randomTest(){
 const box=$('randomTest');
 box.innerHTML=`<div class="card"><h3 style="margin-top:0">🎲 Random test</h3><p class="mute">${RT_SIZE} questions mixed from the sub topics of the topic you choose.</p>
 <div class="row"><select id="rtPick" aria-label="Topic" style="max-width:100%"><option value="-1">All topics</option>${GROUPS.map((g,n)=>`<option value="${n}" ${n===rtTopic?'selected':''}>${esc(g)}</option>`).join('')}</select><button class="p" id="rtStart">Start test</button></div></div><div id="rtQuiz"></div>`;
 $('rtPick').onchange=e=>{rtTopic=+e.target.value;$('rtQuiz').innerHTML=''};
 $('rtStart').onclick=()=>{rtTopic=+$('rtPick').value;run()};
 function run(){
  const items=prep(randomPick(rtTopic)),area=$('rtQuiz');let shown=false,armed=false;
  area.innerHTML=items.map(()=>'<div class="card" data-q></div>').join('')+'<div class="card" data-foot></div>';
  const cards=area.querySelectorAll('[data-q]'),foot=area.querySelector('[data-foot]'),answered=()=>items.filter(it=>it.sel.size===it.q.n).length;
  function draw(k){const it=items[k],el=cards[k];
   el.innerHTML=`<p class="mute">Question ${k+1} of ${items.length}</p>${head(it)}${optsHtml(it,shown)}${shown?`<p><b>${isRight(it)?'Correct!':it.sel.size?'Not quite.':'Not answered.'}</b> ${md(it.q.e||'')}</p>`:''}`;
   el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{toggle(it,+b.dataset.o);armed=false;draw(k);end();el.querySelector(`[data-o="${b.dataset.o}"]`).focus({preventScroll:true})});
  }
  function end(){
   const left=items.length-answered(),right=items.filter(isRight).length;
   foot.innerHTML=shown?`<p role="status"><b>Score: ${right} of ${items.length} (${Math.round(100*right/items.length)}%)</b></p><div class="row"><button class="p" data-new>New random test</button><button data-close>Close</button></div>`
    :`<p class="mute">${answered()} of ${items.length} answered</p><div class="row"><button class="p" data-check ${items.some(it=>it.sel.size)?'':'disabled'}>${armed?`Check anyway (${left} not finished)`:'Check answers'}</button><button data-close>Close</button></div>`;
   foot.querySelector('[data-close]').onclick=()=>{area.innerHTML='';box.scrollIntoView()};
   if(shown)foot.querySelector('[data-new]').onclick=()=>{run()};
   else foot.querySelector('[data-check]').onclick=()=>{
    if(answered()<items.length&&!armed){armed=true;end();return}
    shown=true;const done=items.filter(it=>it.sel.size);done.forEach(it=>prog[it.q.id]=isRight(it)?1:0);tick(done.length);save();
    items.forEach((_,k)=>draw(k));end();foot.scrollIntoView({block:'center'});
   };
  }
  items.forEach((_,k)=>draw(k));end();area.scrollIntoView();
 }
}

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

// everything listed under a topic; each part is 0 to 1 and the topic is 100% only when all of them are
const contentOf=i=>({extra:ALL.filter(q=>q.s===i&&q.x),deck:[['s'+i,SKILLS[i].card[0],SKILLS[i].card[1]],...FC.filter(c=>FC_TOPIC[c[0]]===i)],
 cases:[0,1,2].filter(n=>CASE_TOPIC[n]===i),steps:[...ORDERS,...BANK_ORDERS].map((_,n)=>n).filter(n=>ORDER_TOPIC[n]===i),drills:DRILLS.map((_,n)=>n).filter(n=>DRILL_TOPIC[n]===i)});
const frac=(l,ok)=>l.length?l.filter(ok).length/l.length:1;
// scenarios count once tried: each case study question, and each ordering exercise
const scenKeys=(cases,steps)=>[...cases.flatMap(n=>CASES[n][2].map((_,k)=>'scen-c'+n+'_'+k)),...steps.map(n=>'scen-o'+n)];
function partDone(i,k){
 if(k==='quiz')return prog['pass-'+i]?1:0;
 if(k==='concept')return prog['read-'+i+'-concept']?1:0;
 if(k==='lab')return frac(TOPIC_LABS[i],x=>prog['lab-'+x]);
 const c=contentOf(i);
 if(k.startsWith('set'))return frac(practiceSets(c.extra)[+k.slice(3)].qs,q=>q.id in prog);
 if(k==='more')return frac(c.extra,q=>q.id in prog);
 if(k==='cards')return frac(c.deck,x=>prog['card-'+x[0]]);
 if(k==='scen')return frac(scenKeys(c.cases,c.steps),x=>prog[x]);
 return frac(c.drills,n=>prog['c'+n]);
}
// flashcards already known before this rule still count
if(!prog.cardRule){try{Object.entries(JSON.parse(localStorage.getItem('dp600.srs'))||{}).forEach(([id,v])=>{if(v[0]>0)prog['card-'+id]=1})}catch(e){}prog.cardRule=1;save()}
// quizzes already fully correct before this rule still count
if(!prog.passRule){SKILLS.forEach((s,i)=>{if(s.qs.every((_,j)=>prog[i+'.'+j]===1))prog['pass-'+i]=1});prog.passRule=1;save()}
const partsOf=i=>{const c=contentOf(i);return['concept',...(TOPIC_LABS[i]?['lab']:[]),'quiz',...(c.extra.length?['more']:[]),'cards',...(c.cases.length+c.steps.length?['scen']:[]),...(c.drills.length?['code']:[])]};
const topicPct=i=>Math.floor(100*partsOf(i).reduce((a,k)=>a+partDone(i,k),0)/partsOf(i).length);
const topicDone=i=>topicPct(i)===100;
const allPct=()=>Math.floor(SKILLS.reduce((a,_,i)=>a+topicPct(i),0)/SKILLS.length);
const topicsDone=()=>SKILLS.filter((_,i)=>topicDone(i)).length;
// redraw the ticks and percentages shown on a topic page
function marks(i){
 const set=(q,f)=>$('app').querySelectorAll(q).forEach(f);
 set('[data-t]',b=>{const n=+b.dataset.t;b.querySelector('i').classList.toggle('done',topicDone(n));b.querySelector('small').textContent=topicPct(n)+'%'});
 set('[data-sub]',b=>{const done=partDone(i,b.dataset.sub)===1;b.classList.toggle('done',done);b.querySelector('b').textContent=done?'✓':''});
 set('[data-read]',b=>{const done=partDone(i,b.dataset.read)===1;b.classList.toggle('p',!done);b.setAttribute('aria-pressed',done);b.textContent=done?'✓ Done (press to untick)':'Mark concept as read'});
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
 const s=SKILLS[i],items=prep(ALL.filter(q=>q.s===i&&!q.x)),gi=GROUPS.indexOf(s.g);
 const same=SKILLS.map((x,n)=>n).filter(n=>SKILLS[n].g===s.g);
 const num=n=>`${gi+1}.${same.indexOf(n)+1}`;
 const subs={concept:'📘 Concept',...(TOPIC_LABS[i]?{lab:'🧪 Lab'}:{}),quiz:`📝 Quiz (${items.length})`},{extra,deck,cases,steps,drills}=contentOf(i);
 // each Easy, Medium or Hard set is its own item in Contents, like Quiz and Lab
 const sets=practiceSets(extra);
 sets.forEach((x,n)=>subs['set'+n]=`${x.level.split(' ')[0]} ${x.name} (${x.qs.length})`);
 subs.cards=`🃏 Flashcards (${deck.length})`;
 if(cases.length+steps.length)subs.scen=`🎯 Scenarios (${cases.length+steps.length})`;
 if(drills.length)subs.code=`⌨️ Code drills (${drills.length})`;
 const order=Object.keys(subs);
 if(tocOpen===null)tocOpen=window.innerWidth>760;
 document.body.classList.add('lesson');
 html(`<div class="topbar"><button id="homeB">‹ Go to Home</button></div>
 <div class="shell ${tocOpen?'':'closed'}"><aside><div class="tochead"><b>Contents</b><button id="tog" aria-label="Show or hide contents" aria-expanded="${tocOpen}">☰</button></div><p id="allT" class="mute"></p>
 <ol><li class="grp">${esc(s.g)}</li>${same.map(n=>`<li class="${n===i?'cur':''}"><button data-t="${n}" class="${n===i?'on':''}" aria-expanded="${n===i}"><i>✓</i><span>${num(n)}: ${esc(SKILLS[n].t)}</span><small class="pc"></small><em>${n===i?'▾':'▸'}</em></button>${n===i?`<ul class="subs">${Object.entries(subs).map(([k,v])=>`<li><button data-sub="${k}">${v} <b></b></button></li>`).join('')}</ul>`:''}</li>`).join('')}<li><button id="secB"><i class="${secBest(gi)>=SEC_PASS?'done':''}">✓</i><span>${esc(s.g)}: mock test</span><small></small><em>▸</em></button></li></ol></aside>
 <article><h2 class="title">${num(i)} ${esc(s.t)}</h2>
 <p class="mute"></p><div class="meter meterT"><i></i></div>
 <h3 id="subTitle" class="subtitle"></h3>
 <div id="pane-concept"><div id="guideBox"></div>${trapsFor(i)}</div>
 ${TOPIC_LABS[i]?'<div id="pane-lab"></div>':''}
 <div id="pane-quiz"><div id="quiz"></div></div>
 ${sets.map((_,n)=>`<div id="pane-set${n}"></div>`).join('')}
 <div id="pane-cards"></div>${drills.length?'<div id="pane-code"></div>':''}${subs.scen?'<div id="pane-scen"></div>':''}
 <div class="row"><button id="prevT">← Previous</button><button data-read="concept"></button><button class="p" id="nextT"></button></div></article></div>`);
 // answer everything first; one button at the end checks the whole quiz
 let shown=false,armed=false;
 function draw(k){const it=items[k],el=$('q'+k);
  el.innerHTML=`<p class="mute">Question ${k+1} of ${items.length}${it.q.n>1?` · choose ${it.q.n}`:''}</p><p><b>${esc(it.q.q)}</b></p>${optsHtml(it,shown)}${shown?`<p><b>${isRight(it)?'Correct!':it.sel.size?'Not quite.':'Not answered.'}</b></p>`:''}`;
  el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{toggle(it,+b.dataset.o);armed=false;draw(k);foot();$('q'+k).querySelector(`[data-o="${b.dataset.o}"]`).focus({preventScroll:true})});
 }
 const answered=()=>items.filter(it=>it.sel.size===it.q.n).length;
 function foot(){
  const left=items.length-answered(),right=items.filter(isRight).length;
  $('qfoot').innerHTML=shown?`<p role="status"><b>Score: ${right} of ${items.length} (${Math.round(100*right/items.length)}%)</b></p>${right===items.length?'<p class="good">✓ Passed. This quiz counts in your progress.</p><button id="again">Retake quiz</button>'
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
  $('app').querySelectorAll('[data-read]').forEach(b=>b.hidden=b.dataset.read!==t);
  $('app').querySelectorAll('[data-sub]').forEach(b=>{const on=b.dataset.sub===t;b.classList.toggle('sel',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  $('subTitle').textContent=subs[t];
  $('prevT').disabled=i===ORDER[0]&&!k;$('nextT').textContent=nx?`Next: ${subs[nx]} →`:i===same[same.length-1]?'Section mock test →':'Next topic →'};
 $('app').querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{if(window.innerWidth<=760&&tocOpen)$('tog').click();show(b.dataset.sub);window.scrollTo(0,0)});
 $('prevT').onclick=()=>{const k=order.indexOf(tab);if(k)show(order[k-1]);else topic(ORDER[ORDER.indexOf(i)-1],'quiz');window.scrollTo(0,0)};
 $('app').querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>{const key='read-'+i+'-'+b.dataset.read;if(prog[key])delete prog[key];else prog[key]=1;save();marks(i)});
 $('nextT').onclick=()=>{const k=order.indexOf(tab);
  // moving on from the concept ticks it
  if(tab==='concept'){prog['read-'+i+'-'+tab]=1;save();marks(i)}
  if(order[k+1])show(order[k+1]);else if(i===same[same.length-1])return sectionTest(gi);else topic(ORDER[ORDER.indexOf(i)+1]);window.scrollTo(0,0)};
 sets.forEach((x,n)=>practiceSet(x,$('pane-set'+n),()=>marks(i)));
 topicCards(deck,$('pane-cards'),()=>marks(i));if(drills.length)codeInto($('pane-code'),drills,()=>marks(i));
if(subs.scen)scenInto($('pane-scen'),cases,steps,()=>marks(i));
 guide(i,$('guideBox'),()=>{prog['read-'+i+'-concept']=1;save();marks(i)});
 if(TOPIC_LABS[i])topicLab(i,$('pane-lab'));show(tab);marks(i);
 $('secB').onclick=()=>sectionTest(gi);
 $('homeB').onclick=()=>go('home');
}

// extra questions inside a topic, 20 at a time, untried first; they do not change the topic percent
// More practice: Easy, Medium and Hard sets of up to 10, answered first and checked at the end like the quiz
const ROMAN=n=>['X','IX','V','IV','I'].reduce((a,r,i)=>{const v=[10,9,5,4,1][i];while(n>=v){a+=r;n-=v}return a},'');
function practiceSets(list){
 return[['🟢 Easy',q=>q.h<3],['🟡 Medium',q=>q.h>=3&&q.h<4],['🔴 Hard',q=>q.h>=4]].flatMap(([level,fits])=>{const l=list.filter(fits);
  return Array.from({length:Math.ceil(l.length/10)},(_,k)=>({level,name:level.slice(level.indexOf(' ')+1)+(k?' '+ROMAN(k+1):''),qs:l.slice(k*10,k*10+10)}))});
}
function practiceSet(set,box,after){
 let items,shown,armed;
 function start(){
  items=prep(set.qs);shown=false;armed=false;
  box.innerHTML=items.map(()=>'<div class="card" data-q></div>').join('')+'<div class="card" data-foot></div>';
  items.forEach((_,k)=>draw(k));end();
 }
 const answered=()=>items.filter(it=>it.sel.size===it.q.n).length;
 function draw(k){const it=items[k],el=box.querySelectorAll('[data-q]')[k];
  el.innerHTML=`<p class="mute">Question ${k+1} of ${items.length}</p>${head(it)}${optsHtml(it,shown)}${shown?`<p><b>${isRight(it)?'Correct!':it.sel.size?'Not quite.':'Not answered.'}</b> ${md(it.q.e||'')}</p>`:''}`;
  el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{toggle(it,+b.dataset.o);armed=false;draw(k);end();el.querySelector(`[data-o="${b.dataset.o}"]`).focus({preventScroll:true})});
 }
 function end(){
  const foot=box.querySelector('[data-foot]'),left=items.length-answered(),right=items.filter(isRight).length;
  foot.innerHTML=shown?`<p role="status"><b>Score: ${right} of ${items.length} (${Math.round(100*right/items.length)}%)</b></p><button data-again>Retake this set</button>`
   :`<p class="mute">${answered()} of ${items.length} answered</p><button class="p" data-check ${items.some(it=>it.sel.size)?'':'disabled'}>${armed?`Check anyway (${left} not finished)`:'Check answers'}</button>`;
  if(shown)foot.querySelector('[data-again]').onclick=()=>{start();window.scrollTo(0,0)};
  else foot.querySelector('[data-check]').onclick=()=>{
   if(answered()<items.length&&!armed){armed=true;end();return}
   shown=true;const done=items.filter(it=>it.sel.size);done.forEach(it=>prog[it.q.id]=isRight(it)?1:0);tick(done.length);save();after();
   items.forEach((_,k)=>draw(k));end();box.scrollIntoView();
  };
 }
 start();
}

// the easy-to-mix-up pairs, shown on the concept page of the topics they belong to (numbers are topic positions)
const TRAP_TOPICS=[[1],[0],[4],[2],[7,5],[14],[13,52],[29],[41],[21],[20,26],[26],[32],[32],[18],[10]];
const trapsFor=i=>{const l=TRAPS.filter((_,k)=>TRAP_TOPICS[k]?.includes(i));return l.length?`<div class="card"><h3 style="margin-top:0">⚠️ Exam traps</h3>${l.map(([t,a,b])=>`<p><b>${esc(t)}</b><br>${esc(a)}<br>${esc(b)}</p>`).join('')}</div>`:''};

// which topic each case study, ordering exercise, cheat sheet and extra flashcard belongs to (numbers are topic positions)
const CASE_TOPIC=[14,7,27];
const DRILL_TOPIC=[20,26,21,17,2,27,27,27,32,32,30,28,33];
const ORDER_TOPIC=[44,26,7,2,30,33,51,38,12,27,5,46,55,7,5,40,35,27,27,27,41,41,51,53,48,46,5,7,22,13,13,54,52,52,46,46,45,54,47,13,46,13,44,13,47,46,46,46,46,45,2,2,2,27,33,40,32,55,53,30,30,9,47,47,38,7,44,2,27,32,44,6,13,36,3,9,33,5,0,7,38,36];
const FC_TOPIC={"fc-dfg-001":54,"fc-dfg-002":54,"fc-dfg-003":54,"fc-dfg-004":54,"fc-dfg-005":54,"fc-dfg-006":54,"fc-dfg-007":54,"fc-dfg-008":54,"fc-dfg-009":7,"fc-dfg-010":40,"fc-dfg-011":54,"fc-dfg-012":54,"fc-dxi-001":32,"fc-dxi-002":32,"fc-dxi-003":37,"fc-dxi-004":32,"fc-dxi-005":32,"fc-dxi-006":32,"fc-dxi-007":32,"fc-dxi-008":32,"fc-rdx-001":32,"fc-rdx-002":2,"fc-rdx-003":2,"fc-rdx-004":30,"fc-prt-001":38,"fc-prt-002":39,"fc-prt-003":39,"fc-prt-004":2,"fc-prt-005":2,"fc-prt-006":2,"fc-prt-007":2,"fc-prt-008":41,"fc-prt-009":38,"fc-prt-010":7,"fc-prt-011":7,"fc-prt-012":7,"fc-prt-013":5,"fc-prt-014":32,"fc-prt-015":32,"fc-prt-016":32,"fc-prt-017":32,"fc-prt-018":32,"fc-prt-019":30,"fc-prt-020":33,"fc-prt-021":33,"fc-prt-022":30,"fc-prt-023":31,"fc-prt-024":2,"fc-prt-025":47,"fc-prt-026":13,"fc-prt-027":52,"fc-prt-028":51,"fc-prt-029":48,"fc-prt-030":34,"fc-secd-001":2,"fc-secd-002":2,"fc-secd-003":2,"fc-secd-004":2,"fc-secd-005":2,"fc-secd-006":2,"fc-secd-007":2,"fc-secd-008":2,"fc-secd-009":9,"fc-secd-010":2,"fc-secd-011":0,"fc-secd-012":1,"fc-secd-013":0,"fc-secd-014":2,"fc-secd-015":3,"fc-secd-016":3,"fc-secd-017":3,"fc-secd-018":2,"fc-secd-019":48,"fc-secd-020":3,"fc-dl-001":38,"fc-dl-002":39,"fc-dl-003":38,"fc-dl-004":38,"fc-dl-005":38,"fc-dl-006":38,"fc-dl-007":38,"fc-dl-008":37,"fc-dl-009":39,"fc-dl-010":38,"fc-dl-011":47,"fc-dl-012":38,"fc-dl-013":38,"fc-dl-014":38,"fc-dl-015":38,"fc-dl-016":38,"fc-dl-017":38,"fc-dl-018":35,"fc-fa-001":52,"fc-fa-002":14,"fc-fa-003":52,"fc-fa-004":13,"fc-fa-005":15,"fc-fa-006":16,"fc-fa-007":13,"fc-fa-008":48,"fc-fa-009":51,"fc-fa-010":0,"fc-fa-011":45,"fc-fa-012":54,"fc-fa-013":48,"fc-fa-014":52,"fc-fa-015":14,"fc-fa-016":44,"fc-dp-001":7,"fc-dp-002":7,"fc-dp-003":7,"fc-dp-004":7,"fc-dp-005":5,"fc-dp-006":7,"fc-dp-007":7,"fc-dp-008":5,"fc-dp-009":7,"fc-dp-010":7,"fc-dp-011":7,"fc-dp-012":7,"fc-dp-013":7,"fc-dp-014":7,"fc-dx-001":32,"fc-dx-002":32,"fc-dx-003":32,"fc-dx-004":32,"fc-dx-005":37,"fc-dx-006":32,"fc-dx-007":30,"fc-dx-008":33,"fc-dx-009":32,"fc-dx-010":33,"fc-dx-011":32,"fc-dx-012":32,"fc-dx-013":32,"fc-dx-014":32,"fc-dx-015":32,"fc-dx-016":32,"fc-dx-017":32,"fc-dx-018":32,"fc-kq-001":27,"fc-kq-002":27,"fc-kq-003":27,"fc-kq-004":27,"fc-kq-005":27,"fc-kq-006":27,"fc-kq-007":27,"fc-kq-008":24,"fc-kq-009":27,"fc-kq-010":27,"fc-kq-011":27,"fc-kq-012":27,"fc-kq-013":27,"fc-kq-014":27,"fc-sg-001":2,"fc-sg-002":2,"fc-sg-003":2,"fc-sg-004":2,"fc-sg-005":3,"fc-sg-006":0,"fc-sg-007":9,"fc-sg-008":1,"fc-sg-009":52,"fc-sg-010":0,"fc-sg-011":2,"fc-sg-012":48,"fc-sg-013":4,"fc-sg-014":8,"fc-sm-001":29,"fc-sm-002":29,"fc-sm-003":29,"fc-sm-004":29,"fc-sm-005":32,"fc-sm-006":2,"fc-sm-007":35,"fc-sm-008":40,"fc-sm-009":29,"fc-sm-010":54,"fc-sm-011":35,"fc-sm-012":38,"fc-md-001":30,"fc-md-002":30,"fc-md-003":30,"fc-md-004":32,"fc-md-005":30,"fc-md-006":30,"fc-md-007":33,"fc-md-008":32,"fc-md-009":2,"fc-md-010":36,"fc-md-011":6,"fc-md-012":6,"fc-md-013":35,"fc-md-014":9,"fc-md-015":30,"fc-md-016":18,"fc-tr-001":3,"fc-tr-002":2,"fc-tr-003":2,"fc-tr-004":27,"fc-tr-005":38,"fc-tr-006":7,"fc-tr-007":7,"fc-tr-008":32,"fc-tr-009":24,"fc-tr-010":14,"fc-tr-011":30,"fc-tr-012":40,"fc-tr-013":38,"fc-dp-015":7,"fc-dp-016":7,"fc-dp-017":7,"fc-dp-018":7,"fc-dp-019":7,"fc-dp-020":7,"fc-dp-021":7,"fc-dp-022":7,"fc-dp-023":5,"fc-dp-024":7,"fc-dlt-001":38,"fc-dlt-002":39,"fc-dlt-003":39,"fc-dlt-004":15,"fc-dlt-005":38,"fc-dlt-006":38,"fc-dlt-007":38,"fc-dlt-008":38,"fc-dlt-009":38,"fc-dlt-010":38,"fc-dlt-011":38,"fc-dlt-012":48,"fc-dlt-013":38,"fc-dlt-014":38,"fc-dlt-015":38,"fc-dlt-016":35,"fc-dlt-017":38,"fc-dlt-018":38,"fc-dlt-019":38,"fc-dlt-020":38,"fc-disc-001":38,"fc-disc-002":14,"fc-disc-003":54,"fc-disc-004":14,"fc-disc-005":14,"fc-disc-006":13,"fc-disc-007":46,"fc-disc-008":0,"fc-disc-009":48,"fc-disc-010":2,"fc-disc-011":33,"fc-disc-012":41,"fc-disc-013":38,"fc-disc-014":32,"fc-disc-015":32,"fc-disc-016":32,"fc-disc-017":32,"fc-disc-018":30,"fc-disc-019":2,"fc-disc-020":37,"fc-disc-021":48,"fc-disc-022":51,"fc-disc-023":7,"fc-disc-024":5,"fc-disc-025":0,"fc-disc-026":3,"fc-disc-027":52,"fc-disc-028":2,"fc-disc-029":2,"fc-disc-030":48,"fc-erti-001":12,"fc-erti-002":54,"fc-erti-003":27,"fc-erti-004":15,"fc-erti-005":27,"fc-erti-006":27,"fc-erti-007":15,"fc-erti-008":46,"fc-erti-009":12,"fc-erti-010":15,"fc-erti-011":27,"fc-erti-012":55,"fc-erti-013":15,"fc-erti-014":15,"fc-erti-015":46,"fc-fiq-001":48,"fc-fiq-002":49,"fc-fiq-003":3,"fc-fiq-004":49,"fc-fiq-005":4,"fc-fiq-006":34,"fc-fiq-007":49,"fc-fiq-008":12,"fc-fiq-009":4,"fc-fiq-010":3,"fc-fiq-011":46,"fc-fiq-012":46,"fc-fiq-013":46,"fc-fiq-014":46,"fc-fiq-015":46,"fc-kqt-001":27,"fc-kqt-002":27,"fc-kqt-003":27,"fc-kqt-004":27,"fc-kqt-005":27,"fc-kqt-006":27,"fc-kqt-007":27,"fc-kqt-008":24,"fc-kqt-009":27,"fc-kqt-010":27,"fc-kqt-011":27,"fc-kqt-012":27,"fc-kqt-013":27,"fc-kqt-014":27,"fc-kqt-015":27,"fc-mir-001":13,"fc-mir-002":52,"fc-mir-003":13,"fc-mir-004":13,"fc-mir-005":13,"fc-mir-006":13,"fc-mir-007":13,"fc-mir-008":13,"fc-mir-009":13,"fc-mir-010":13,"fc-mir-011":13,"fc-mir-012":13,"fc-mir-013":52,"fc-mir-014":13,"fc-mir-015":13,"fc-nt-001":34,"fc-nt-002":40,"fc-nt-003":40,"fc-nt-004":39,"fc-nt-005":39,"fc-nt-006":38,"fc-nt-007":7,"fc-nt-008":54,"fc-nt-009":34,"fc-nt-010":40};
function topicCards(deck,box,after){
 const srs=load('dp600.srs',{}),today=dayKey();
 const due=c=>!srs[c[0]]?1:srs[c[0]][1]<=today?0:2;
 const known=()=>deck.filter(c=>prog['card-'+c[0]]).length;
 const tally=()=>`<p><b>${known()} of ${deck.length} known</b> · ${known()===deck.length?'✓ Flashcards done':'the ✓ appears when every card is rated Good or Easy'}</p>`;
 let queue=[...deck].sort((a,b)=>!!prog['card-'+a[0]]-!!prog['card-'+b[0]]||due(a)-due(b)),back=false,done=0;
 function draw(){
  const c=queue[0];
  if(!c){box.innerHTML=`${tally()}<div class="card"><p>You reviewed ${done} cards in this topic.</p><button class="p" data-again>Go through them again</button></div>`;box.querySelector('[data-again]').onclick=()=>{queue=[...deck];done=0;draw()};return}
  box.innerHTML=`${tally()}<p class="mute">${queue.length} of ${deck.length} cards left</p><button class="card flash" data-flip style="white-space:pre-line">${back?'<span class="mute">Answer</span><br>':''}${md(c[back?2:1])}</button>
  <div class="row">${back?'<button data-g="0">Again</button><button class="p" data-g="1">Good</button><button data-g="2">Easy</button>':'<span class="mute">Select the card to see the answer.</span>'}</div>`;
  box.querySelector('[data-flip]').onclick=()=>{back=!back;draw();box.querySelector('[data-flip]').focus()};
  box.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=+b.dataset.g,n=g?Math.min(5,(srs[c[0]]?.[0]||0)+g):0,d=new Date();d.setDate(d.getDate()+WAIT[n]);
   srs[c[0]]=[n,dayKey(d)];keep('dp600.srs',srs);queue.shift();if(g){done++;prog['card-'+c[0]]=1}else{queue.push(c);delete prog['card-'+c[0]]}save();if(after)after();back=false;draw()});
 }
 draw();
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

// a mock test for each main section, to revise it once its topics are studied
const SEC_PASS=80,SEC_SIZE=25;
const secTopics=gi=>ORDER.filter(i=>SKILLS[i].g===GROUPS[gi]);
const secBest=gi=>prog['sec-'+gi];
function tests(){
 html(`<div class="card"><h2 style="margin-top:0">Section tests</h2><p>Take one after you finish a section. Up to ${SEC_SIZE} questions drawn from all its topics. Answers show after you submit. Aim for ${SEC_PASS}% or more.</p></div>
 ${GROUPS.map((g,gi)=>{const t=secTopics(gi),b=secBest(gi);return`<div class="card"><h3 style="margin-top:0">${b>=SEC_PASS?'✓ ':''}${gi+1}. ${esc(g)}</h3><p class="mute">${t.filter(topicDone).length} of ${t.length} topics ticked · ${b===undefined?'Test not taken yet':`Best score ${b}%`}</p><button class="p" data-sec="${gi}">${b===undefined?'Start test':'Take it again'}</button></div>`}).join('')}`);
 $('app').querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>sectionTest(+b.dataset.sec));
}
// take one question from each topic in turn, preferring ones not seen or missed
function secPick(gi){
 const piles=secTopics(gi).map(i=>pick(ALL.filter(q=>q.s===i),SEC_SIZE)),out=[];
 while(out.length<SEC_SIZE&&piles.some(p=>p.length))piles.forEach(p=>{if(p.length&&out.length<SEC_SIZE)out.push(p.shift())});
 return shuffle(out);
}
function sectionTest(gi){
 // the test opens inside the topic page, beside Contents, like Concept and Flashcards
 const mine=secTopics(gi),open=$('app').querySelector('.shell [data-t].on, .shell [data-t][data-here]');
 let cur=open?+open.dataset.t:-1;
 if(!mine.includes(cur)){cur=mine[mine.length-1];topic(cur)}
 stopLesson();
 const art=$('app').querySelector('.shell article'),row=$('app').querySelector(`[data-t="${cur}"]`);
 row.classList.remove('on');row.dataset.here=1;$('secB').classList.add('on');
 $('app').querySelectorAll('[data-sub]').forEach(b=>{b.classList.remove('sel');b.removeAttribute('aria-current');b.onclick=()=>{topic(cur,b.dataset.sub);window.scrollTo(0,0)}});
 if(window.innerWidth<=760&&tocOpen)$('tog').click();
 const items=prep(secPick(gi));let shown=false,armed=false;
 art.innerHTML=`<div class="card"><h2 style="margin-top:0">${esc(GROUPS[gi])}: mock test</h2><p class="mute">${items.length} questions · no time limit · check each answer as you go, then submit for your score</p></div>
 <div id="secTop"></div>${items.map((_,k)=>`<div class="card" id="s${k}"></div>`).join('')}<div class="card" id="secFoot"></div>`;
 const answered=()=>items.filter(it=>it.sel.size===it.q.n).length;
 function draw(k){const it=items[k],el=$('s'+k);
  el.innerHTML=`<p class="mute">Question ${k+1} of ${items.length}</p>${head(it)}${optsHtml(it,shown||it.shown)}${shown||it.shown?`<p><b>${isRight(it)?'Correct.':it.sel.size?'Not quite.':'Not answered.'}</b> ${md(it.q.e)}</p>`:`<div class="row"><button data-c ${it.sel.size===it.q.n?'':'disabled'}>Check answer</button></div>`}`;
  const c=el.querySelector('[data-c]');if(c)c.onclick=()=>{it.shown=true;draw(k)};
  el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{toggle(it,+b.dataset.o);armed=false;draw(k);foot();el.querySelector(`[data-o="${b.dataset.o}"]`).focus({preventScroll:true})});
 }
 function foot(){
  if(shown){$('secFoot').innerHTML='<div class="row"><button class="p" id="secAgain">Take a new test</button><button id="secAll">All section tests</button>'+(gi+1<GROUPS.length?'<button id="secNext">Next section →</button>':'<button id="secNext">Full mock exam →</button>')+'</div>';
   $('secAgain').onclick=()=>sectionTest(gi);$('secAll').onclick=()=>go('tests');
   $('secNext').onclick=()=>gi+1<GROUPS.length?topic(secTopics(gi+1)[0]):go('mock');return}
  $('secFoot').innerHTML=`<p class="mute">${answered()} of ${items.length} answered</p><button class="p" id="secSubmit">${armed?`Submit anyway (${items.length-answered()} not finished)`:'Submit test'}</button>`;
  $('secSubmit').onclick=submit;
 }
 function submit(){
  if(answered()<items.length&&!armed){armed=true;return foot()}
  shown=true;const done=items.filter(it=>it.sel.size);done.forEach(it=>prog[it.q.id]=isRight(it)?1:0);tick(done.length);
  const right=items.filter(isRight).length,pct=Math.round(100*right/items.length);
  prog['sec-'+gi]=Math.max(pct,secBest(gi)||0);save();$('secB').querySelector('i').classList.toggle('done',secBest(gi)>=SEC_PASS);
  const weak=secTopics(gi).map(i=>{const l=items.filter(t=>t.q.s===i);return{i,n:l.length,r:l.filter(isRight).length}}).filter(x=>x.n&&x.r/x.n<SEC_PASS/100);
  $('secTop').innerHTML=`<div class="card" role="status"><h2 style="margin-top:0">${pct}% (${right} of ${items.length})</h2><p class="${pct>=SEC_PASS?'good':'bad'}">${pct>=SEC_PASS?'✓ Passed. You are ready to move on.':`Not yet ${SEC_PASS}%. Revise the topics below, then try again.`}</p>
   ${weak.length?`<p><b>Revise these</b></p>${weak.map(x=>`<p><button data-t="${x.i}" style="text-align:left">${esc(SKILLS[x.i].t)}</button> <span class="mute">${x.r} of ${x.n} right</span></p>`).join('')}`:''}</div>`;
  $('secTop').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>topic(+b.dataset.t));
  items.forEach((_,k)=>draw(k));foot();$('secTop').scrollIntoView();
 }
 items.forEach((_,k)=>draw(k));foot();window.scrollTo(0,0);
}

const MOCK=[[0,17],[1,31],[2,17]];
function mock(){
 if(exam&&!exam.done)return sit();
 html(`<div class="card"><h2 style="margin-top:0">Mock exam</h2><p>65 questions weighted by domain, 100 minutes. Pick an answer and press Check answer to see why.</p>
 <p class="mute">The real exam is scaled and needs 700 of 1000. That is not the same as 70%. Aim for 80% or more here before booking. The real exam also includes formats such as case studies.</p>
 <button class="p" id="begin">Start exam</button></div>`);
 $('begin').onclick=()=>{const l=MOCK.flatMap(([d,n])=>shuffle(ALL.filter(q=>q.d===d)).slice(0,n));exam={items:prep(shuffle(l)),k:0,end:Date.now()+100*60000,done:false,armed:false};sit()};
}
function sit(){
 clearInterval(timer);const x=exam,it=x.items[x.k],answered=x.items.filter(i=>i.sel.size).length;
 html(`<div class="row"><b id="clock"></b><span class="mute">Question ${x.k+1} of ${x.items.length} · ${answered} answered</span></div>
 <div class="card">${head(it)}${optsHtml(it,!!it.shown)}${it.shown?`<p role="status"><b>${isRight(it)?'Correct!':'Not quite.'}</b> ${md(it.q.e||'')}</p>`:`<div class="row"><button class="p" id="chk" ${it.sel.size===it.q.n?'':'disabled'}>Check answer</button></div>`}<div class="row"><button id="prev" ${x.k?'':'disabled'}>Previous</button><button id="nx" ${x.k<x.items.length-1?'':'disabled'}>Next</button>
 <button class="p" id="submit">${x.armed?`Submit now (${x.items.length-answered} unanswered)`:'Submit exam'}</button></div></div>
 <div class="row">${x.items.map((i,n)=>`<button data-j="${n}" class="${n===x.k?'p':''}" style="min-width:44px;${i.sel.size?`border-color:var(--${i.shown?isRight(i)?'ok':'no':'acc'});border-width:2px`:''}">${n+1}</button>`).join('')}</div>`);
 const tick=()=>{const s=Math.max(0,Math.round((x.end-Date.now())/1000));$('clock').textContent=`⏱ ${s/60|0}:${String(s%60).padStart(2,'0')}`;if(!s)finish()};
 timer=setInterval(tick,1000);tick();if(x.done)return;
 $('app').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{toggle(it,+b.dataset.o);x.armed=false;sit()});
 $('app').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{x.k=+b.dataset.j;sit()});
 if($('chk'))$('chk').onclick=()=>{it.shown=true;sit()};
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

// fill-in-the-blank drills for one topic
function codeInto(box,ids,after){
 box.innerHTML=`<p>Fill in the blanks, then check. Capitals don’t matter.</p>`+ids.map(i=>{const[lang,task,tpl]=DRILLS[i];let n=0;
  return`<div class="card"><p><b>${lang}</b> · ${esc(task)}</p><pre>${esc(tpl).replace(/___/g,()=>`<input aria-label="Blank ${++n}" data-d="${i}" autocomplete="off" autocapitalize="off" spellcheck="false">`)}</pre>
  <div class="row"><button class="p" data-check="${i}">Check</button><button data-show="${i}">Show answer</button></div><p id="r${i}" role="status"></p></div>`}).join('');
 const inputs=i=>[...box.querySelectorAll(`[data-d="${i}"]`)];
 box.querySelectorAll('[data-check]').forEach(b=>b.onclick=()=>{const i=+b.dataset.check,[,,,ans,why]=DRILLS[i];let all=true;
  inputs(i).forEach((el,j)=>{const ok=ans[j].toLowerCase().split('|').includes(el.value.trim().replace(/\s+/g,' ').toLowerCase());all=all&&ok;el.style.borderColor=ok?'var(--ok)':'var(--no)';el.style.borderWidth='2px'});
  if(all){prog['c'+i]=1;save();if(after)after()}
  $('r'+i).textContent=all?'✓ Correct. '+why:'✗ Check the blanks outlined in red.'});
 box.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{const i=+b.dataset.show,[,,,ans,why]=DRILLS[i];$('r'+i).textContent='Answer: '+ans.map(a=>a.split('|')[0]).join(', ')+'. '+why});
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
