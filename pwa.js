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
 const box=document.getElementById('installBox');if(!box)return;
 box.innerHTML=installed()?'<p>✓ You are using the installed app.</p>'
  :installPrompt?'<p>Add an icon to your device. It opens in its own window and works offline.</p><button class="p" id="instB">Install app</button>'
  :'<p><b>iPhone or iPad:</b> in Safari, press Share, then Add to Home Screen.</p><p><b>Computer or Android:</b> in Chrome or Edge, open the browser menu and choose Install.</p><p class="mute">On iPhone and iPad the app starts empty. Save a backup here first, then load it inside the app.</p>';
 const b=document.getElementById('instB');if(b)b.onclick=async()=>{const p=installPrompt;installPrompt=null;await p.prompt();paintInstall()};
}
