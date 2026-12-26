// install as an app, work offline, and ask the browser not to clear saved progress
let installPrompt=null;
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if('serviceWorker' in navigator&&location.protocol==='https:'||location.hostname==='127.0.0.1'){
 navigator.serviceWorker?.register('sw.js').catch(()=>{});
}
navigator.storage?.persist?.().catch(()=>{});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;paintInstall()});
addEventListener('appinstalled',()=>{installPrompt=null;paintInstall()});
// the Claude preview cannot install the app
const installCard=()=>/claude/.test(location.hostname)?'':`<div class="card"><h3 style="margin-top:0">Use it as an app</h3><div id="installBox"></div></div>`;
function paintInstall(){
 const top=document.getElementById('instTop');if(top)top.hidden=installed();
 const box=document.getElementById('installBox');if(!box)return;
 box.innerHTML=installed()?'<p>✓ You are using the installed app.</p>'
  :installPrompt?'<p>Add an icon to your device. It opens in its own window and works offline.</p><button class="p" id="instB">Install app</button>'
  :'<p><b>iPhone or iPad:</b> in Safari, press Share, then Add to Home Screen.</p><p><b>Computer or Android:</b> in Chrome or Edge, open the browser menu and choose Install.</p><p class="mute">On iPhone and iPad the app starts empty. Save a backup here first, then load it inside the app.</p>';
 const b=document.getElementById('instB');if(b)b.onclick=async()=>{const p=installPrompt;installPrompt=null;await p.prompt();paintInstall()};
}
// an Install app button that stays on screen on every page (not in the Claude preview, which cannot install)
if(!/claude/.test(location.hostname)){
 document.body.insertAdjacentHTML('beforeend',`<button id="instTop" type="button">⬇ Install app</button>
<dialog id="instHelp" aria-labelledby="instH"><h2 id="instH">Install the app</h2>
<p><b>Computer (Chrome or Edge):</b> click the install icon at the right of the address bar, or open the browser menu and choose Install.</p>
<p><b>Android:</b> open the browser menu (⋮) and choose Install app or Add to Home screen.</p>
<p><b>iPhone or iPad:</b> in Safari, press Share, then Add to Home Screen.</p>
<p class="mute">Already installed? Open it from your apps. On iPhone and iPad the app starts empty, so save a backup here first and load it inside the app.</p>
<form method="dialog"><button class="p">Close</button></form></dialog>`);
 document.body.classList.add('canInstall');
 const top=document.getElementById('instTop');top.hidden=installed();
 top.onclick=async()=>{if(!installPrompt)return document.getElementById('instHelp').showModal();
  const p=installPrompt;installPrompt=null;await p.prompt();paintInstall()};
}
