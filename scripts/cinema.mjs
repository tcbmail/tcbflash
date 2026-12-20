import { readFileSync } from 'node:fs';
import { escapeHtml } from './editorial-pages.mjs';

const media = JSON.parse(readFileSync(new URL('../content/cinema-assets.json', import.meta.url)));
const base = '/assets/cinema/';
export const arrow = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
export const mark = '<svg aria-hidden="true" width="54" height="40" viewBox="0 0 54 40" fill="currentColor"><path fill-rule="evenodd" d="M2 2h14c6 0 9 3 9 9v2c0 3-1 5-4 6 3 1 5 4 5 8v2c0 6-3 9-10 9H2zm8 7v7h4q3 0 3-3v-1q0-3-3-3zm0 14v8h5q3 0 3-3v-2q0-3-3-3z"/><path d="M28 2h8v14h8V2h8v36h-8V23h-8v15h-8z"/><path fill="#ff7639" d="M21 16h15v7H21l-4-3.5z"/></svg>';
const candidates = (id,ext) => Object.keys(media).filter(f=>f.startsWith(id+'-') && f.endsWith(ext)).sort((a,b)=>media[a].width-media[b].width);
const srcset = names => names.map(f=>base+f+' '+media[f].width+'w').join(', ');
export function photo(id, alt='', sizes='100vw', priority=false) {
  const list=candidates(id,'.webp'), avif=candidates(id,'.avif');
  const f=list.at(-1), {width,height}=media[f];
  const phone=id==='portrait'?['avif','webp'].map(ext=>`<source media="(max-width: 700px)" type="image/${ext}" sizes="100vw" srcset="${srcset(candidates('phone','.'+ext))}">`).join(''):'';
  const next=avif.length?`<source ${avif.length===1 && id==='waverly'?'media="(min-width: 800px)" ':''}type="image/avif" sizes="${sizes}" srcset="${srcset(avif)}">`:'';
  return `<picture>${phone}${next}<img src="${base+f}" srcset="${srcset(list)}" sizes="${sizes}" width="${width}" height="${height}" alt="${escapeHtml(alt)}" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async"></picture>`;
}

export const chapters = [
  ['iowa','Ames, Iowa','The cornfields','Detasseling corn paid. Reading thick books about networking didn’t.','/story/#ames'],
  ['crt','Early computers','Two machines','How did a machine on one desk find the one on somebody else’s desk?','/story/#first-network'],
  ['london','London · 1998','Across the pond','Testing software for an early online retailer, with a very patient programmer.','/story/#london'],
  ['citrix','Fort Lauderdale','Inside Citrix','An old computer, a bigger one somewhere else, and the time it took the screen to respond.','/story/#the-computer-years'],
  ['coast','Bay St. Louis','The rebuild','After Katrina, 128 apartments. And a good reason to think hard about a kitchen sink.','/story/#the-severance-check-and-the-kitchen-sink'],
  ['yard','Automotive recycling','In pieces','A car that didn’t make sense to fix could keep somebody else’s running.','/story/#the-cars-were-worth-more-to-me-in-pieces'],
  ['workshop','Ten Motors & Junkyarder','The parts desk','An excellent part on a shelf is just a heavy object until somebody can find it.','/story/#parts-desk'],
  ['office','Missouri · Today','FlashForce','What would it take to trust an AI employee with an ongoing job?','/#why-im-building-flashforce'],
  ['fishing','Away from work','A little jig','A light rod, the bank below a dam and absolutely no guarantee of what comes next.','/#away-from-work'],
];

export function opening(name) {
  const hero = name.replace('Ben Hornung','<span>Ben</span> <span>Hornung</span>');
  return `<section class="opening" data-chapters="${escapeHtml(JSON.stringify(chapters))}" id="opening" aria-label="Ben Hornung and chapter reel">
    <div class="screen">${photo('portrait','Ben Hornung in a green shirt by the fire. Relit portrait with an extended background.','100vw',true)}
      <div class="scenes"></div><div class="firelight"></div></div>
    <div class="opening-inner">
      <div class="title-frame">
        <p class="eyebrow">Founder &amp; CEO of FlashForce</p>
        ${hero}
        <p class="teaser">I’ve tested software, rebuilt apartments and taken cars apart. Somehow, I’m back at a computer.</p>
        <a class="explore" href="/story/"><span>${arrow}</span>Explore my story</a>
      </div>
      <div class="scene-copy" hidden>
        <p class="eyebrow"></p><h2>Chapters</h2><p class="teaser"></p>
        <a class="explore" href="/story/"><span>${arrow}</span>Read this chapter</a>
        <button type="button" class="reset">Back to opening</button>
      </div>
    </div>
    <div class="deck" hidden>
      <button type="button" class="transport" aria-label="Play reel"><span class="play-symbol"></span><span class="deck-label">Play reel</span></button>
      <div class="tracks">
        <div class="frames">${chapters.map(([id,label,title],i)=>`<button type="button" aria-label="0${i+1} ${escapeHtml(label)} — ${escapeHtml(title)}" data-scene="${i+1}" aria-pressed="false"><img src="${base+id}-240.webp" width="240" height="${media[id+'-240.webp'].height}" alt="" fetchpriority="low"><span>0${i+1}</span></button>`).join('')}</div>
        <div class="ruler"><input type="range" min="0" max="9" value="0" aria-label="Scrub through life chapters" aria-valuetext="Opening portrait"></div>
      </div>
      <div class="reel-meta"><span class="timecode">00:00:00</span><span class="frame-label">Prologue</span></div>
    </div>
  </section>`;
}
export function cuttingRoom(){
  return `<figure class="console" id="cutting-room"><div class="monitor">
    ${photo('studio','Recreated analog video editing desk with two CRT monitors','(min-width: 960px) 54vw, 100vw')}
    <div class="sample" hidden>${photo('workshop','','65vw')}${photo('fishing','','65vw')}<div class="shutter"></div><span></span></div>
    </div>
    <div class="demo" hidden><p><strong>Move the cut by one second.</strong> Can you get the picture before you go fishing?</p>
      <div><button type="button" data-cut="1">Cut at 1s</button><button type="button" data-cut="2">Cut at 2s</button></div>
      <p class="verdict" role="status"></p>
    </div><figcaption>Rave Studios &nbsp; / &nbsp; Editorial recreation</figcaption></figure>`;
}
export function parts(){
  const steps=[
    ['Photograph','Show the actual part, including the scratches.'],
    ['Identify','Read the stamped number. If it’s worn away, ask.'],
    ['Research','Check which cars take this version.'],
    ['Price','Compare like parts in similar condition.'],
    ['List','Describe what the buyer will actually get.'],
    ['Answer','A buyer has a question. Who owes the next move?'],
  ];
  return `<figure class="job" data-watch><div class="bench">
    ${photo('workshop','Illustration of a used alternator and camera on a workbench','(min-width: 960px) 52vw, 100vw')}
    <div class="viewfinder" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div>
    <svg class="proof" aria-hidden="true" viewBox="0 0 640 360" fill="none" stroke="currentColor" stroke-width="2">
      <defs><pattern id="ruling" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" opacity=".33" stroke-width="1"/></pattern></defs>
      <g class="id-tag">
        <circle cx="307" cy="188" r="68"/><circle cx="307" cy="188" r="61" stroke-dasharray="2 8"/>
        <path d="M353 139L409 83H575"/><text x="418" y="70">PART NO. ?</text>
      </g>
      <g class="fit"><rect x="0" y="0" width="640" height="360" fill="url(#ruling)" stroke="none"/>
        <path d="M162 52V300M433 52V300M162 83H433m-254 -7 -17 7 17 7m237 -14 17 7-17 7"/>
        <circle cx="156" cy="193" r="64"/><circle cx="156" cy="193" r="43"/><path d="M65 193H256m-100-90v180M360 206l65 54h139"/><text x="429" y="246">FITMENT</text>
      </g>
      <g class="pricing"><path d="M355 168l68-79h124"/><circle cx="355" cy="168" r="7"/><text x="435" y="78">PRICE</text>
        <path class="line" d="M430 122h102M430 152h139M430 182h79" stroke-width="11"/></g>
      <g class="listing"><rect x="390" y="43" width="202" height="268" fill="#f6f1e6"/>
        <g stroke="#102b31"><text x="411" y="85" fill="#102b31">LISTING</text>
        <rect x="412" y="105" width="157" height="91"/><circle cx="490" cy="151" r="34"/><circle cx="490" cy="151" r="12"/>
        <path d="M412 222H566M412 239H545M412 256H559M412 273H499" stroke-width="4"/></g>
      </g>
      <g class="reply"><path d="M397 58h205v89H479l-30 23 3-23h-55z" fill="#07141e"/><text x="422" y="112">WILL IT FIT?</text>
       <path d="M361 190h170v65h-53l4 24-26-24h-95z" fill="#07141e"/><circle cx="414" cy="222" r="5"/><circle cx="445" cy="222" r="5"/><circle cx="476" cy="222" r="5"/></g>
    </svg></div>

    <div class="breakdown" hidden><div>${steps.map(([step,detail],i)=>`<button type="button" data-label="${step}" data-detail="${detail}" aria-label="0${i+1} ${step}" aria-pressed="${i===0}">0${i+1}</button>`).join('')}</div>
    <p aria-live="polite"><strong>${steps[0][0]}</strong> <span>${steps[0][1]}</span></p><div class="progress" aria-hidden="true" style="--percent:16.67%"></div></div><figcaption>Illustrated workflow &nbsp; / &nbsp; A job to hand off</figcaption></figure>`;
}
export function network(){
 return `<figure id="first-network" class="crt" data-watch><div>${photo('crt','Illustration of an early personal computer beside a stack of thick books','(min-width: 860px) 52vw, 100vw')}
 <svg viewBox="0 0 180 120" aria-label="Two terminals find each other and exchange packets" role="img">
 <g fill="none" stroke="currentColor" stroke-width="2"><path d="M12 39h44v31H12zM21 76h26M34 70v6M124 39h44v31h-44zM133 76h26M146 70v6"/>
 <path d="M21 48l6 6-6 6m11 0h11M133 48l6 6-6 6m11 0h11"/><path stroke-dasharray="2 4" d="M59 54h62"/></g>
 <rect class="packet" x="60" y="50" width="8" height="8" fill="currentColor"/>
 <text x="90" y="100" text-anchor="middle" fill="currentColor" font-size="12">LINK ESTABLISHED</text></svg></div>
 <figcaption>Illustration &nbsp; / &nbsp; Two computers, one question</figcaption></figure>`;
}
export function cover(id,priority=false){
  const alts={carmen:'Eleven o’clock emerging from a blue envelope',vision:'A vinyl record above a blue mountain valley',hour:'A pocket watch spilling coins over a factory'};
  return `<span class="cover ${id}" data-watch>${photo(id,alts[id],'(min-width: 760px) 32vw, 83vw',priority)}<i></i><i></i><i></i></span>`;
}