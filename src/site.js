import { initAlternator } from './alternator.js';
import { initFilm } from './motion.js';
import { initSink } from './sink.js';
import { initDusk } from './dusk.js';
import { legacyDestinations } from '../scripts/editorial-pages.mjs';

// Compatibility for old one-page bookmarks. All current navigation is ordinary HTML.
function redirectLegacyBookmark() {
  if (!['/', '/index.html'].includes(window.location.pathname)) return;
  let key;
  try { key = decodeURIComponent(window.location.hash.slice(1)); } catch { return; }
  const destination = legacyDestinations[key];
  if (typeof destination === "string") window.location.replace(destination);
}
redirectLegacyBookmark();
window.addEventListener('hashchange', redirectLegacyBookmark);

const button = document.querySelector('#copy-bio');
const bio = document.querySelector('#press-bio');
const status = document.querySelector('#copy-status');
if (button && bio && status && navigator.clipboard) {
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(bio.textContent.trim());
      status.textContent = 'Short bio copied.';
    } catch {
      status.textContent = 'Clipboard unavailable. The text above is available to select.';
    }
  });
}

const menu=document.querySelector('.menu');
const compact=matchMedia('(max-width: 700px)');
function setMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  menu.firstChild.nodeValue=open?'Close ':'Menu ';
}
function setLayout(){menu.hidden=!compact.matches;setMenu(false)}
setLayout();
compact.addEventListener('change',setLayout);
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')==='false'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}
});
document.addEventListener('click',e=>{if(!menu.contains(e.target)) setMenu(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('.mast')) setMenu(false)});
const egg=document.querySelector('.egg'), dialog=document.querySelector('#tackle-box');
if(dialog?.showModal){
  egg.hidden=false;
  egg.addEventListener('click',()=>dialog.showModal());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
}
initAlternator();
initFilm();
initSink();
initDusk();
