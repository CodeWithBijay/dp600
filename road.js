// Road-map home page
const gq=g=>ALL.filter(q=>!q.x&&SKILLS[q.s].g===g);
const pctOf=list=>{const s=stats(list);return Math.round(100*s.right/s.n)};
const bestMock=()=>history.reduce((m,h)=>Math.max(m,h.pct),0);
const gq2=g=>ALL.filter(q=>SKILLS[q.s].g===g);
function stages(){
 const st=(name,g)=>({name,g,count:`${gq2(g).filter(q=>q.id in prog).length} of ${gq2(g).length} tried`,pct:Math.floor(SKILLS.reduce((a,s,i)=>a+(s.g===g?topicPct(i):0),0)/SKILLS.filter(s=>s.g===g).length),open:()=>{const t=SKILLS.map((x,i)=>i).filter(i=>SKILLS[i].g===g);topic(t.find(i=>!topicDone(i))??t[0])}});
 return[st('1. Get Data','Get data'),st('2. Transform Data','Transform data'),st('3. Query & Analyze','Query and analyze data'),
 st('4. Semantic Models','Design and build semantic models'),st('5. Optimize Models','Optimize enterprise-scale semantic models'),
 st('6. Security & Governance','Security and governance'),st('7. Dev Lifecycle','Analytics development lifecycle'),
 {name:'8. Hands-on Lab',pct:labDone(),open:()=>go('labs')},
 {name:'9. Mock Exam',pct:bestMock(),open:()=>go('mock')}];
}
const POS=[[170,340,1],[305,340],[440,340,1],[575,340],[710,340,1],[845,340],[200,60,1],[440,60],[680,60,1]];
const ROAD='M45 340H942Q960 340 960 322V253Q960 235 942 235H58Q40 235 40 217V78Q40 60 58 60H920';
function roadmap(){
 const list=stages(),next=list.find(s=>s.pct<(s.name==='9. Mock Exam'?80:100)),ready=bestMock()>=80;
 const total=Math.round(list.reduce((a,s)=>a+s.pct,0)/list.length);
 const loops=POS.filter(p=>p[2]).map(([x,y])=>`M${x-75} ${y}C${x-40} ${y} ${x-55} ${y+36} ${x-20} ${y+36}H${x+20}C${x+55} ${y+36} ${x+40} ${y} ${x+75} ${y}`).join('');
 const at=(x,y)=>`left:${x/10}%;top:${y}px`;
 const nodes=list.map((s,i)=>{const[x,y,low]=POS[i];return`<button class="stop ${s===next?'now':''} ${s.pct>=100?'full':''}" style="${at(x,y+(low?36:0))}" data-st="${i}" aria-label="${esc(s.name)}, ${s.pct}% done${s.count?`, ${s.count} questions`:''}"><span>${s.pct}%</span><b>${esc(s.name)}</b>${s.count?`<small>${s.count}</small>`:''}</button>`}).join('');
 return`<section class="journey"><div class="map">
 <svg viewBox="0 0 1000 460" preserveAspectRatio="none" aria-hidden="true">
 <path class="edge loop" d="${loops}"/><path class="edge" d="${ROAD}"/><path class="lane" d="${ROAD}"/></svg>
 <div class="flag" style="${at(45,340)}"><span>🏁</span><b>Start</b></div>${nodes}
 <div class="stop goal ${ready?'full':''}" style="${at(920,60)}"><span>${ready?'🏆':'🔒'}</span><b>Exam Ready</b><small>${ready?'Unlocked':'Score 80% in a mock'}</small></div>
 </div>
 <div class="ticket"><span>Journey progress: <b>${total}%</b> · ${topicsDone()} of ${SKILLS.length} topics ticked</span><button id="planB">📅 Study plan</button><button id="labB">🧪 Open the Lab</button><button id="cont">${total?'Continue your journey':'Start your journey'} →</button></div></section>`;
}
function wireRoad(){
 const list=stages();
 $('app').querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const s=list[+b.dataset.st];s.open();window.scrollTo(0,0)});
 $('planB').onclick=()=>go('plan');
 $('labB').onclick=()=>go('labs');
 $('cont').onclick=()=>(list.find(s=>s.pct<(s.name==='9. Mock Exam'?80:100))||list[list.length-1]).open();
}
