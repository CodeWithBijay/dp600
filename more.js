// Study plan, weak areas, case studies, ordering questions, exam traps (all our own wording)
const go2=i=>`<button data-t="${i}" style="text-align:left">${topicDone(i)?'✓ ':''}${esc(SKILLS[i].t)}</button>`;
const wireTopics=()=>$('app').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>topic(+b.dataset.t));

function planDays(){
 const by=d=>SKILLS.map((s,i)=>i).filter(i=>SKILLS[i].d===d),cut=(l,n)=>Array.from({length:n},(_,k)=>l.slice(Math.round(k*l.length/n),Math.round((k+1)*l.length/n)));
 return[...cut(by(1),6).map(t=>['Prepare data',t]),...cut(by(2),3).map(t=>['Semantic models',t]),...cut(by(0),3).map(t=>['Maintain',t]),
 ['Lab and Scenarios',[]],['Mock exam and review of weak areas',[]]];
}
function plan(){
 let date='';try{date=localStorage.getItem('dp600.date')||''}catch(e){}
 const left=date?Math.ceil((new Date(date+'T00:00')-new Date().setHours(0,0,0,0))/864e5):null;
 const weak=SKILLS.map((s,i)=>{const t=stats(ALL.filter(q=>q.s===i));return{i,...t,p:t.done?t.right/t.done:1}}).filter(x=>x.p<1).sort((a,b)=>a.p-b.p).slice(0,6);
 const days=planDays();
 html(`<div class="card"><h2 style="margin-top:0">14-day study plan</h2><p><label for="exd">Your exam date</label> <input type="date" id="exd" value="${esc(date)}"> <label for="ext">Start time</label> <input type="time" id="ext" value="${esc(examTime())}"></p>
 <p>${left===null?'Pick a date to see how many days are left.':left<0?'That date has passed. Pick a new one.':`<b>${left}</b> day${left===1?'':'s'} to go.`}</p>
 <p class="mute">A day is ticked when every quiz question in its topics was last answered correctly.</p></div>
 <div class="card"><h3 style="margin-top:0">Weak areas</h3>${weak.length?weak.map(x=>`<p>${go2(x.i)} <span class="mute">${x.right} of ${x.done} right</span></p>`).join('')+'<button class="p" id="fix">Practise my weak areas</button>':'<p>Nothing yet. Topics where you miss questions will show here.</p>'}</div>
 ${days.map(([name,t],k)=>{const ok=t.length?t.every(topicDone):k===days.length-1&&bestMock()>=80;return`<details class="card"><summary><b>${ok?'✓ ':''}Day ${k+1}:</b> ${name}${t.length?` (${t.filter(topicDone).length}/${t.length})`:''}</summary>
 ${t.length?`<div class="group"><div class="row">${t.map(go2).join('')}</div></div>`:`<p>${k===days.length-1?'Take the mock exam, then work through the weak areas above. Aim for 80% or more.':'Do the Lab tasks and the case studies in their topics.'}</p>`}</details>`}).join('')}`);
 $('app').insertAdjacentHTML('beforeend',`<div class="card"><h3 style="margin-top:0">Exam strategy sheets</h3><p class="mute">By mattamundson (dp600-stark-v2), used with permission.</p>${[8,22,23].map(n=>refHtml(REF[n])).join('')}</div>`);
 $('ext').onchange=e=>{try{localStorage.setItem('dp600.time',e.target.value)}catch(x){}};
 $('exd').onchange=e=>{try{localStorage.setItem('dp600.date',e.target.value)}catch(x){}plan()};
 if($('fix'))$('fix').onclick=()=>run(pick(ALL.filter(q=>weak.some(x=>x.i===q.s)),15));
 wireTopics();
}

// each question: [text, 'correct~why', 'wrong~why', ...]
const CASES=[
['Bakery chain: daily sales','A bakery with 30 shops loads sales files every night. The team writes SQL, not Spark. Shop managers must see only their own shop. Reports must be fast without a long refresh.',[
['The team wants to transform data with T-SQL, including updates and multi-table transactions. Where should the gold tables live?','Warehouse~It supports T-SQL writes and multi-table transactions.','Lakehouse SQL analytics endpoint~It reads the Delta tables but cannot update them.','Eventhouse~It is built for streaming and time-based data.'],
['Which storage mode gives fast reports on the Delta tables without copying the data into the model on a schedule?','Direct Lake~It loads columns from OneLake when needed.','Import~It needs a scheduled data refresh.','DirectQuery~Every visual sends a query to the source, usually slower.'],
['Each manager must see only their own shop in reports. What do you set up?','A dynamic row-level security role~One role filters rows by the signed-in user.','Object-level security~It hides tables or columns, not rows.','A sensitivity label~It classifies and protects, but does not filter rows.'],
['Managers must view reports but change nothing. What is the least access to give?','Share the report or app with view access~It gives only what they need.','Contributor on the workspace~It allows editing, and RLS in the model would not restrict them.','Member on the workspace~It allows managing content and people.']]],
['Clinic: moving changes safely','A clinic has Development, Test and Production workspaces. Two developers keep overwriting each other. Patient tables are sensitive.',[
['How should the two developers work without overwriting each other?','Each branches out to their own workspace and merges through Git~Work is isolated and reviewed.','Both edit Production carefully~Changes go live untested.','Email PBIX files to each other~There is no merge or history.'],
['Test must read the test database and Production the live one. What handles this?','Deployment rules~They set the source per stage.','Endorsement~It marks trust, not connections.','Incremental refresh~It controls which date ranges reload.'],
['Before renaming a lakehouse column, how do you find what could break?','Run impact analysis~It lists downstream items.','Run VACUUM~It removes old files.','Certify the lakehouse~It does not list dependencies.'],
['Nurses may query the patient table but must not see the diagnosis column in the warehouse. What fits?','Column-level security with GRANT on the allowed columns~It blocks the column in the engine.','Hide the column in the report~The data can still be queried.','Row-level security~It filters rows, not columns.']]],
['Delivery firm: live tracking','A delivery firm receives truck positions every few seconds. Dispatchers want an alert when a truck stops too long, and analysts want to query recent history.',[
['Which item receives the live stream and routes it?','Eventstream~It ingests and routes streaming events.','Dataflow Gen2~It runs batch transformations on a schedule.','Semantic model~It models data for reporting.'],
['Where should analysts query the time-stamped positions with KQL?','Eventhouse (KQL database)~It is designed for fast time-based queries.','Warehouse~Its query language is T-SQL.','Power BI report file~It is not a data store for streams.'],
['What can raise the alert automatically when the condition is met?','Activator~It watches data and triggers actions.','Deployment pipeline~It moves content between stages.','XMLA endpoint~It manages semantic models.'],
['Positions per truck per 5 minutes: which KQL is right?','summarize count() by TruckId, bin(Time, 5m)~bin groups time into 5-minute buckets.','project TruckId, Time, 5m~project only chooses columns.','where Time > 5m~This is a filter, and it does not group.']]]];

const ORDERS=[
['Medallion layers, from raw to report-ready',['Bronze: keep the raw data','Silver: clean and combine','Gold: model for reporting']],
['Logical processing order of a SQL query',['FROM and JOIN','WHERE','GROUP BY','HAVING','SELECT','ORDER BY']],
['Releasing a change with Git and a deployment pipeline',['Branch out to your own workspace','Make and commit the change','Merge the pull request','Update the Development workspace from Git','Deploy to Test and check','Deploy to Production']],
['Setting up row-level security in a semantic model',['Create a role','Add the DAX filter','Test with View as','Publish the model','Add users or groups to the role']],
['Building a star schema',['Choose the business process','State the grain','Identify the dimensions','Identify the facts']]];

// case studies and ordering exercises for one topic
function scenInto(box,caseIds,orderIds,after){
 const tried=key=>{if(!prog[key]){prog[key]=1;save();if(after)after()}};
 box.innerHTML=`${caseIds.map(n=>{const c=CASES[n];return`<details class="card" open><summary><b>${c[0]}</b></summary><p>${c[1]}</p>${c[2].map((q,k)=>`<div id="c${n}_${k}"></div>`).join('')}</details>`}).join('')}
 ${orderIds.length?'<p class="mute">Put in order: select the steps first to last. Some exercises are by mattamundson (dp600-stark-v2), used with permission.</p>':''}${orderIds.map(n=>`<div class="card" id="o${n}"></div>`).join('')}`;
 caseIds.forEach(n=>CASES[n][2].forEach(([t,...o],k)=>{const it=prep([{q:t,n:1,o:o.map(x=>x.split('~')[0]),w:o.map(x=>x.split('~')[1])}])[0];
  const draw=done=>{const el=$(`c${n}_${k}`);el.innerHTML=`<p><b>${k+1}. ${esc(t)}</b></p>${optsHtml(it,done)}`;
   el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{toggle(it,+b.dataset.o);draw(true);tried('scen-c'+n+'_'+k)})};draw(false)}));
 orderIds.forEach(n=>{const[t,steps,why]=[...ORDERS,...BANK_ORDERS][n];let mix=shuffle(steps.map((s,i)=>i)),got=[];if(mix.every((v,i)=>v===i))mix.reverse();
  const draw=()=>{const el=$('o'+n),full=got.length===steps.length,ok=full&&got.every((v,i)=>v===i);
   el.innerHTML=`<p><b>${md(t)}</b></p>${mix.map(i=>`<button class="opt ${got.includes(i)?'sel':''}" data-p="${i}">${got.includes(i)?got.indexOf(i)+1+'. ':''}${md(steps[i])}</button>`).join('')}
   ${full?`<p role="status"><b>${ok?'Correct!':'Not quite.'}</b></p>${ok?'':`<ol>${steps.map(s=>`<li>${md(s)}</li>`).join('')}</ol>`}${why?`<p>${md(why)}</p>`:''}`:''}<button data-r>Start over</button>`;
   el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const i=+b.dataset.p;if(!got.includes(i)){got.push(i);draw();if(got.length===steps.length)tried('scen-o'+n)}});
   el.querySelector('[data-r]').onclick=()=>{got=[];draw()}};draw()});
}

const TRAPS=[
['ReadData vs ReadAll','ReadData: query with T-SQL.','ReadAll: read the files with Spark or OneLake.'],
['Contributor vs Member','Contributor: create and edit content.','Member: also share and add people below Admin.'],
['Promoted vs Certified','Promoted: anyone with write permission.','Certified: only authorised reviewers.'],
['RLS vs OLS','RLS: hides rows.','OLS: hides tables or columns.'],
['Deployment pipeline vs Git','Pipeline: moves content between stages.','Git: keeps versions and supports branches.'],
['Lakehouse vs Warehouse','Lakehouse: Spark and files; SQL endpoint reads only.','Warehouse: full T-SQL writes.'],
['Shortcut vs Mirroring','Shortcut: points at data without copying.','Mirroring: keeps a replica of a database in OneLake.'],
['Import vs Direct Lake','Import: refresh copies data into the model.','Direct Lake: loads from Delta tables in OneLake on demand.'],
['OPTIMIZE vs VACUUM','OPTIMIZE: combines small files.','VACUUM: deletes old unused files, limiting time travel.'],
['UNION vs UNION ALL','UNION: removes duplicate rows.','UNION ALL: keeps every row and does less work.'],
['WHERE vs HAVING','WHERE: filters rows before grouping.','HAVING: filters groups after grouping.'],
['RANK vs DENSE_RANK','RANK: leaves gaps after ties.','DENSE_RANK: no gaps.'],
['SUM vs SUMX','SUM: adds one column.','SUMX: works row by row over a table, then adds.'],
['ALL vs ALLSELECTED','ALL: ignores filters.','ALLSELECTED: keeps the outer selections, such as slicers.'],
['SCD type 1 vs type 2','Type 1: overwrite, no history.','Type 2: add a new row, keep history.'],
['.pbit vs .pbids','.pbit: report template without data.','.pbids: saved connection details only.']];
function traps(){
 html(`<div class="card"><h2 style="margin-top:0">Exam traps</h2><p>Pairs that are easy to mix up. Cover the right side and test yourself.</p></div>
 ${TRAPS.map(([t,a,b])=>`<div class="card"><p><b>${esc(t)}</b></p><p>${esc(a)}</p><p>${esc(b)}</p></div>`).join('')}`);
}
