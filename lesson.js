// Outline with an everyday example, plus an animated, narrated lesson for every topic
const PLAIN=`A workspace is like a shared office. The boss, team leads, workers and visitors get different keys.
It is like lending one book to a friend instead of giving them the key to your whole library.
Think of a school report: one person sees only some rows, another has a column covered, another cannot open a folder at all.
It is like a CONFIDENTIAL stamp on a paper file that travels with every photocopy.
It is like a recommended or verified badge that tells shoppers which product to trust.
It is like a diary of your work, where you can see every change and go back to an earlier page.
Instead of one sealed box, your report becomes a folder of readable pages that a team can compare.
It is like a play: rehearse, do a dress rehearsal, then perform for the audience.
Before pulling one brick out of a wall, check which other bricks rest on it.
It is a service door that lets specialist tools work directly on your semantic model.
It is like handing out a blank form or a saved address so nobody starts from zero.
It is like saving a contact once, with the address and key, and reusing it.
One is a library catalogue for stored data. The other is a live departures board for moving data.
It is like moving house: a truck for bulk, a workshop for fixing things, or a window to look without moving anything.
It is like choosing between a garage, a filing cabinet and a live logbook, depending on what you keep.
It puts a readable copy on a shared shelf so other tools can use it too.
A saved recipe: a view shows results, a function takes ingredients, a procedure carries out the steps.
It is like adding a Total column to a shopping list from price and quantity.
The sales receipt is in the middle, with cards around it describing who, what and when.
It is like writing the city next to each name instead of looking it up in another list.
It is like turning a pile of receipts into one total per month.
It is like matching a guest list with an RSVP list to see who is on both, or missing from one.
It is like tidying a contact list: remove repeats and fill or flag the blank entries.
It is like turning the text "25" into the number 25 so you can add it up.
It is like using a sieve to keep only what you need.
It is building a question with drag and drop blocks instead of typing code.
It is asking a librarian a precise question: which books, grouped how, in what order.
It is a conveyor belt: each station takes the data, does one job and passes it on.
It is asking your report model for a small table of answers.
Import is downloading a film, DirectQuery is streaming from the source, Direct Lake is reading it from a shared shelf nearby.
One central list of sales, with simple lists around it that filter it.
It is like a sign-up sheet that links many students with many clubs.
Variables are sticky notes, iterators go row by row, and filters decide which rows you look at.
One reusable rule, such as compare with last year, applied to any number on the report.
It is moving from a small suitcase to a shipping container when the data outgrows it.
It is like a meal made partly from your own pantry and partly ordered fresh from a shop.
It is a stopwatch on every visual to find the slow one.
It is like working out a number once and reusing it instead of recalculating it every time.
Direct Lake normally reads straight from the shelf. Fallback is sending someone to the slower counter instead.
Two doors to the same shelf, each with its own security guard and rules.
It is like adding only this week's receipts to the folder, not rewriting the whole year.
It is like defragmenting and emptying the recycle bin, while keeping a history for a few days.
It is like filing papers by year so you open only the drawer you need.
It is a health check before treatment: what is missing, odd or repeated.
Raw ingredients, washed and chopped, then a finished dish.
A notebook is a lab book where you write code, run it and see the result underneath.
It is a to-do list where the next job depends on whether the last one worked.
These are small kitchen tools, each good for one particular job.
It is like running a building: rooms are grouped by department and there is a meter for power use.
It is like a checklist and a test drive before you hand over a car.
Reshape the table first, then choose the question: what, why, what next or what should we do.
It is a shared power supply. If you overload it, things slow down before they stop.
A shortcut is like a shortcut icon on your desktop: it opens the file without copying it.
It is one mail-merge letter used for many names, instead of typing each letter.
It is asking the shop to pick the items you want, rather than bringing the whole shop home.
It is writing a shopping list first and only going to the shop when someone needs the food.
It is loading boxes into a warehouse and then checking the labels yourself.
It is reading the logbook to find the slow job before fixing anything.
It is a key card that opens only certain rooms inside the building.
It is a practice story: read what the company needs, then pick the tool for each need.`.split('\n');

const bare=t=>String(t).replace(/\s+/g,' ').trim();
function scenes(i){
 const s=SKILLS[i],pts=s.notes.flatMap(n=>n.split(/(?<=\.)\s+(?=[A-Z][\w -]{1,24}: )/));
 return[
  {k:'Start here',ic:'❓',h:'Why does this matter?',t:BEGIN[i].why},
  {k:'In plain words',ic:'💡',h:s.t,t:BEGIN[i].what},
  {k:'Everyday example',ic:'🏠',h:'Picture it like this',t:PLAIN[i]},
  ...BEGIN[i].words.map(([w,m],n)=>({k:`New word ${n+1} of ${BEGIN[i].words.length}`,ic:'📖',h:w,t:`It means ${m}.`})),
  {k:'See it',ic:'🗺️',h:'The picture',t:'Look at the diagram and follow it from the start.',pic:1},
  ...pts.map((p,n)=>{const m=p.match(/^([^:.]{2,34}):\s+(.*)$/);return{k:`Key point ${n+1} of ${pts.length}`,ic:['🎯','🔑','⚡','📌'][n%4],h:m?m[1]:'Remember',t:m?m[2][0].toUpperCase()+m[2].slice(1):p,ex:EX[i][n]}}),
  {k:'Quick recap',ic:'✅',h:'What you just learned',t:`${BEGIN[i].what} The words to remember are: ${BEGIN[i].words.map(w=>w[0]).join(', ')}.`},
  {k:'Check yourself',ic:'🧠',h:s.card[0],t:'Think of your answer.',a:s.card[1]}];
}
let stopLesson=()=>{};
function lesson(i,box){
 stopLesson();
 const list=scenes(i),say=window.speechSynthesis,cues=typeof VOICE!=='undefined'&&VOICE[i];
 // recorded narration when it matches the scenes; the browser's own voice otherwise
 let rec=cues&&cues.length===list.length+1?new Audio(`voice/t${String(i).padStart(2,'0')}.mp3`):null;if(rec){rec.preload='metadata';rec.addEventListener('timeupdate',()=>window.stillHere?.());
  // once the video is on screen, hold the whole file so that jumping between scenes works on any host
  const a=rec,url=a.src,seen=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;seen.disconnect();
   fetch(url).then(r=>r.ok?r.blob():null).then(b=>{if(b&&a.paused&&box.isConnected)a.src=URL.createObjectURL(b)}).catch(()=>{})});
  seen.observe(box)}
 let n=0,playing=false,voice=!!(rec||say),timer=0,run=0;
 box.innerHTML=`<div class="video"><div class="screen" aria-live="polite"></div><div class="vbar"><i></i></div>
 <div class="vctl"><button class="p" data-v="play">▶ Play</button><button data-v="back" aria-label="Previous scene">⏮</button><button data-v="next" aria-label="Next scene">⏭</button>${voice?'<button data-v="voice">🔊 Voice on</button>':''}<span class="mute"></span></div></div>`;
 const q=x=>box.querySelector(x);
 const hush=()=>{clearTimeout(timer);if(say)say.cancel();if(rec)rec.pause()};
 const halt=()=>{run++;hush()};
 function show(){
  const c=list[n];
  q('.screen').innerHTML=`<div class="scene"><small>${esc(c.k)}</small><div class="big" aria-hidden="true">${c.ic}</div><h3>${esc(c.h)}</h3>${c.pic?art(SKILLS[i].t):''}<p>${esc(c.t)}</p>${c.ex?`<p class="like"><b>🏠 Think of it like this</b>${esc(c.ex)}</p>`:''}${c.a?`<p class="ans">${esc(c.a)}</p>`:''}</div>`;
  q('.vbar i').style.width=(n+1)/list.length*100+'%';q('.vctl .mute').textContent=`Scene ${n+1} of ${list.length}`;
  q('[data-v=play]').textContent=playing?'⏸ Pause':n===list.length-1?'↺ Replay':'▶ Play';
 }
 function step(){
  halt();show();if(!playing)return;
  const c=list[n],text=bare(`${c.h}. ${c.t} ${c.ex?'Think of it like this. '+c.ex:''} ${c.a?'The answer is: '+c.a:''}`),id=run,started=Date.now();
  const atLeast=c.pic?6000:2500,read=Math.max(atLeast,text.split(' ').length*420);
  const go=()=>{if(id!==run)return;run++;hush();if(n<list.length-1){n++;step()}else{playing=false;show()}};
  if(voice&&rec){const to=cues[n+1],end=()=>{if(id!==run)return;rec.ontimeupdate=rec.onended=null;rec.pause();timer=setTimeout(go,Math.max(200,atLeast-(Date.now()-started)))};
   const fail=()=>{if(id!==run)return;rec=null;step()};
   rec.ontimeupdate=()=>{if(rec&&rec.currentTime>=to-.2)end()};rec.onended=end;rec.onerror=fail;
   rec.currentTime=cues[n];rec.play().catch(fail)}
  else if(voice&&say){const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.95;
   u.onend=()=>{if(id===run){clearTimeout(timer);timer=setTimeout(go,Math.max(700,atLeast-(Date.now()-started)))}};
   say.speak(u);timer=setTimeout(go,read*2)}
  else timer=setTimeout(go,read);
 }
 box.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=b.dataset.v;
  if(v==='play'){if(!playing&&n===list.length-1)n=0;playing=!playing}
  else if(v==='voice'){voice=!voice;b.textContent=voice?'🔊 Voice on':'🔇 Voice off'}
  else n=Math.max(0,Math.min(list.length-1,n+(v==='next'?1:-1)));
  step()});
 stopLesson=()=>{playing=false;halt()};
 show();
}
