// install as an app, work offline, and ask the browser not to clear saved progress
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if('serviceWorker' in navigator&&location.protocol==='https:'||location.hostname==='127.0.0.1'){
 navigator.serviceWorker?.register('sw.js').catch(()=>{});
}
navigator.storage?.persist?.().catch(()=>{});
addEventListener('installready',()=>paintInstall());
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
// where the browser allows it, one click opens its install box; otherwise show the steps for this device only
const installSteps=()=>{const u=navigator.userAgent;
 if(/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return 'Apple does not let a button install apps. Press <b>Share</b>, then <b>Add to Home Screen</b>. The app starts empty, so save a progress backup here first.';
 if(/Firefox/.test(u))return 'Firefox on this device may not install web apps from a button. Open this site in <b>Chrome</b> or <b>Edge</b> and press Install app.';
 if(/Android/.test(u))return 'Open the browser menu (⋮) and choose <b>Install app</b>. If the app is already installed, open it from your home screen.';
 if(!/Chrome|Edg/.test(u))return 'In Safari, open the <b>File</b> menu and choose <b>Add to Dock</b>.';
 return 'Your browser is not offering to install. The app may already be installed: look in your apps for DP-600, or use the open-app icon in the address bar.'};
if(!/claude/.test(location.hostname)){
 document.body.insertAdjacentHTML('beforeend',`<button id="instTop" type="button">⬇ Install app</button>
<dialog id="instHelp" aria-labelledby="instH"><h2 id="instH">Install the app</h2><p id="instTxt"></p>
<form method="dialog"><button class="p">Close</button></form></dialog>`);
 document.body.classList.add('canInstall');
 const top=document.getElementById('instTop');top.hidden=installed();
 top.onclick=async()=>{
  // Chrome and Edge can send the signal a moment late, so wait briefly for it
  if(!installPrompt&&'onbeforeinstallprompt' in window){top.textContent='Getting ready…';
   await new Promise(r=>{addEventListener('installready',r,{once:true});setTimeout(r,2500)});top.textContent='⬇ Install app'}
  if(installPrompt){const p=installPrompt;installPrompt=null;await p.prompt();return paintInstall()}
  document.getElementById('instTxt').innerHTML=installSteps();document.getElementById('instHelp').showModal()};
}
