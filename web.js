// Nur für die eigenständige App (nicht für die Claude-Fassung): Teilen über das Handy, Offline-Betrieb, Installieren
(() => {
const $=i=>document.getElementById(i),ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,app=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const los=(f)=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
const teile=async f=>{try{await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')throw{code:'declined'};throw e}};
// Braucht das Handy nach dem Erstellen einen neuen Tipp, kommt ein Knopf dafür
const frag=f=>new Promise((ok,nein)=>{const d=document.createElement('dialog');d.className='frag';d.innerHTML='<h2>Dein PDF ist fertig</h2><button class="btn">Teilen oder sichern</button><button class="btn z">Abbrechen</button>';document.body.append(d);d.showModal();const ende=(g,x)=>{d.close();d.remove();g(x)};
 const[a,b]=d.querySelectorAll('button');a.onclick=()=>teile(f).then(()=>ende(ok),e=>{if(e.code)ende(nein,e);else{los(f);ende(ok)}});b.onclick=()=>ende(nein,{code:'declined'});d.oncancel=e=>{e.preventDefault();ende(nein,{code:'declined'})}});
window.claude={use:async n=>n==='downloads'?{save:async({filename,data})=>{const f=new File([data],filename,{type:'application/pdf'});
 if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await teile(f)}catch(e){if(e.code)throw e;await frag(f)}}else los(f);return{status:'saved'}}}:null};
navigator.storage?.persist?.().catch(()=>{});
// ---------- Installieren und weitergeben ----------
let frage;const MERK='freikochen-hinweis',zu=()=>{try{return localStorage.getItem(MERK)}catch(e){return 1}};
const url=location.origin+location.pathname;
function zeig(){const h=$('inst');if(!h)return;if(app||zu()&&!frage){h.hidden=true;return}
 h.hidden=!(ios||frage);h.innerHTML=ios?'<b>Als App aufs Handy</b><p>In Safari unten auf Teilen tippen (Kästchen mit Pfeil, manchmal erst über die drei Punkte), dann „Zum Home-Bildschirm“ wählen.</p><button class="txt" data-w="weg">Verstanden</button>':'<b>Als App aufs Handy</b><p>Mit eigenem Symbol, auch ohne Internet.</p><button class="btn" data-w="inst">Installieren</button><button class="txt" data-w="weg">Nicht jetzt</button>'}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();frage=e;zeig()});
document.addEventListener('DOMContentLoaded',()=>{const a=document.createElement('div');a.id='inst';a.hidden=true;$('regale').before(a);const b=document.createElement('button');b.className='btn z breit';b.dataset.w='gib';b.id='gib';b.textContent='App weitergeben';$('kk').after(b);zeig()});
document.addEventListener('click',async e=>{const w=e.target.closest('[data-w]')?.dataset.w;if(!w)return;
 if(w==='weg'){try{localStorage.setItem(MERK,'1')}catch(x){}$('inst').hidden=true}
 if(w==='inst'&&frage){frage.prompt();await frage.userChoice;frage=null;zeig()}
 if(w==='gib'){const t={title:'Frei kochen Jena',text:'Laktose- und glutenfrei kochen mit den Angeboten der Woche',url};if(navigator.share)navigator.share(t).catch(()=>{});else{try{await navigator.clipboard.writeText(url);$('gib').textContent='Link kopiert'}catch(x){$('gib').textContent=url}setTimeout(()=>$('gib').textContent='App weitergeben',4000)}}});
// ---------- Offline und frische Angebote ----------
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){navigator.serviceWorker.register('sw.js').catch(()=>{});
 addEventListener('load',()=>setTimeout(async()=>{try{const r=await navigator.serviceWorker.ready,d=await(await fetch('daten.json')).json();r.active.postMessage({holen:[...new Set(d.gerichte.map(g=>'g/'+(g.bild||g.id)+'.webp'))]})}catch(e){}},5000))}
let stand;const lies=async()=>{const r=await fetch('daten.json',{cache:'no-cache'});return r.ok?r.text():null};
addEventListener('load',()=>lies().then(t=>stand=t).catch(()=>{}));
// Die App bleibt auf dem Handy oft tagelang offen: beim Zurückkommen nach neuen Angeboten sehen
let zuletzt=Date.now();document.addEventListener('visibilitychange',async()=>{if(document.hidden||Date.now()-zuletzt<18e5)return;zuletzt=Date.now();try{const t=await lies();if(t&&stand&&t!==stand&&!document.querySelector('dialog[open]')&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||''))location.reload()}catch(e){}});
})();
