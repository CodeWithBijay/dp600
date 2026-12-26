// Concept page as short steps: read a little, try it, continue
function guide(i,box,done){
 const s=SKILLS[i],b=BEGIN[i],pts=scenes(i).filter(c=>c.k.startsWith('Key'));
 const others=(list,x,n)=>shuffle(list.filter(y=>y!==x)).slice(0,n);
 const ask=(q,right,wrong,win)=>({q,right,opts:shuffle([right,...wrong]),win});
 const steps=[
  {tag:'Start here',h:'Why does this matter?',body:`<p class="lead">${esc(b.why)}</p><h5>In plain words</h5><p>${esc(b.what)}</p><p class="like"><b>🏠 Everyday example</b>${esc(PLAIN[i])}</p>`},
  {tag:'New words',h:'Learn these words first',body:`<dl class="words">${b.words.map(([w,m])=>`<dt>${esc(w)}</dt><dd>${esc(m)}</dd>`).join('')}</dl>`,
   asks:shuffle(b.words).map(([w,m])=>ask(`Which word means “${m}”?`,w,b.words.map(x=>x[0]).filter(x=>x!==w),'Yes, that is the word.'))},
  ...(art(s.t)?[{tag:'See it',h:'The picture',body:`${art(s.t)}<p>Start at the beginning of the picture and follow it through.</p>`,wide:1}]:[]),
  ...pts.map((p,n)=>({tag:`Idea ${n+1} of ${pts.length}`,h:p.h,body:`<p>${esc(p.t)}</p>`,
   asks:p.ex&&pts.length>1?[ask('Which everyday situation matches this idea?',p.ex,others(pts.map(x=>x.ex),p.ex,2),'Correct. Picture that whenever you meet this idea.')]:[],tip:pts.length>1?'':p.ex})),
  {tag:'Check yourself',h:s.card[0],body:'<p>Say your answer out loud, then open it.</p>',reveal:s.card[1]},
  {tag:'Recap',h:'Cheat sheet and exam details',body:`<p>That was the lesson. Keep this page for revision, then try the quiz.</p>${keys(s)}${topicSheet(i)}${deep(i)}`,wide:1}];
 let n=0,a=0;
 function draw(){
  const st=steps[n],q=st.asks&&st.asks[a],two=!st.wide&&(q||st.reveal);
  box.innerHTML=`<div class="guide"><div class="ghead"><span>Step ${n+1} of ${steps.length}</span><div class="meter"><i style="width:${(n+1)/steps.length*100}%"></i></div></div>
  <div class="gbody ${two?'two':''}"><section class="learn"><small>${esc(st.tag)}</small><h4>${esc(st.h)}</h4>${st.body}${st.tip?`<p class="like"><b>🏠 Think of it like this</b>${esc(st.tip)}</p>`:''}</section>
  ${two?`<section class="try"><small>Your turn${st.asks&&st.asks.length>1?` · ${a+1} of ${st.asks.length}`:''}</small>${q?`<p><b>${esc(q.q)}</b></p>${q.opts.map((o,k)=>`<button data-g="${k}">${esc(o)}</button>`).join('')}<p role="status" class="fb"></p>`:`<p><button class="p" data-r>Show answer</button></p><p class="ans" hidden>${esc(st.reveal)}</p>`}</section>`:''}</div>
  <div class="gfoot"><button data-s="-1" ${n?'':'disabled'}>← Back</button>${n<steps.length-1?'<button class="p" data-s="1">Continue →</button>':'<button data-s="0">↺ Start again</button>'}</div></div>`;
  box.querySelectorAll('[data-g]').forEach(btn=>btn.onclick=()=>{const ok=q.opts[+btn.dataset.g]===q.right,fb=box.querySelector('.fb');
   btn.classList.add(ok?'right':'wrong');
   if(!ok){fb.innerHTML='<span class="bad">Not that one. Read the left side again and try another.</span>';return}
   box.querySelectorAll('[data-g]').forEach(x=>x.disabled=true);fb.innerHTML=`<span class="good">✓ ${esc(q.win)}</span>`;
   if(a<st.asks.length-1){fb.insertAdjacentHTML('beforeend',' <button class="p" data-more>Next one</button>');fb.querySelector('[data-more]').onclick=()=>{a++;draw()}}});
  const r=box.querySelector('[data-r]');if(r)r.onclick=()=>{box.querySelector('.ans').hidden=false;r.hidden=true};
  box.querySelectorAll('[data-s]').forEach(btn=>btn.onclick=()=>{const d=+btn.dataset.s;n=d?n+d:0;a=0;draw();if(n===steps.length-1)done();box.scrollIntoView({block:'start'})});
 }
 draw();
}
