import { photo } from './cinema.mjs';

// A symbolic window for each apartment. Their arrangement is not a site plan.
export const apartments = 128;
export const years = 17;
export const apartmentNights = apartments * 365 * years;
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');

// The close-up is the original photograph. Match its lettering to a separate
// painted sign, leaving the archive itself untouched.
function courtyard() {
  return `<figure class="courtyard" data-courtyard>
    <div class="dusk-screen">
      <div class="dusk-post">
        <img class="dusk-archive" src="/assets/photos/waverly.webp" width="780" height="466" loading="lazy" decoding="async"
          alt="Ben’s 2009 photograph of The Waverly sign. A long loop runs from the R under the name on a patchwork of stone.">
        <div class="dusk-monument" aria-hidden="true">${photo('monument','','(max-width: 760px) 36vw, 23vw')}</div>
      </div>
      <div class="dusk-paint">
        ${photo('courtyard','Illustrated courtyard at dusk with two-story apartments, wooden porch railings and lamps shining through the windows.','(max-width: 700px) 195vw, 100vw')}
      </div>
    </div>
    <figcaption class="dusk-caption">
      <div class="dusk-choices" role="group" aria-label="View the sign or the illustrated courtyard" hidden>
        <button type="button" data-year="2009" aria-pressed="true">2009</button>
        <button type="button" data-year="2026" aria-pressed="false">At dusk</button>
      </div>
      <span class="dusk-attribution">Ben’s photograph, 2009 &nbsp; / &nbsp; Courtyard illustration, 2026</span>
    </figcaption>
  </figure>`;
}

// Small domestic details drawn at sash scale. The same artwork is reused with
// different lamp temperatures, shades, and curtains rather than 128 downloads.
function rooms() {
  return `<svg class="room-definitions" width="0" height="0" aria-hidden="true"><defs>
    <linearGradient id="lamplight" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="#391e15" stop-opacity=".58"/><stop offset=".31" stop-color="#ffcd7f" stop-opacity=".07"/>
      <stop offset=".55" stop-color="#ffefbc" stop-opacity=".35"/><stop offset="1" stop-color="#824026" stop-opacity=".54"/>
    </linearGradient>
    <g id="room-plant"><path d="M16 45h9l-2 7h-6zm4-1q-10 0-10-7 8 1 10 7m1 0q1-9 9-9-2 7-9 9m-1-3q-6-9-1-14 5 6 1 14"/></g>
    <g id="room-cat"><path d="M15 52q-6-7-2-12l-1-6 5 3 4-1 5-3-1 7q1 5-2 6 5 2 6 6Z"/></g>
    <g id="room-lamp"><path d="M9 29l3-10h10l4 10h-8v20h4v3H12v-3h4V29Z"/><path d="M12 28l2-8h7l2 8Z" fill="#ffdc9a"/></g>
    <g id="room-rail"><path d="M0 10h40M0 14h40M0 18h40M0 22h40M0 26h40M0 30h40" stroke="#391f19" stroke-width="1.6" opacity=".53"/></g>
    <g id="room-drape"><path d="M0 0h14q0 18-7 33l6 21H0Zm40 0H27q0 18 6 33l-5 21h12Z" opacity=".74"/></g>
    <g id="room-books"><path d="M0 42h13V30h3v12h2V29h4v13h2V32h4v10h2V28h2v14h8v10H0Z"/></g>
    ${repeat(16,i=>`<symbol id="room-${i}" viewBox="0 0 40 56">
      <rect x="2" y="2" width="36" height="51" fill="currentColor"/>
      <rect x="2" y="2" width="36" height="51" fill="url(#lamplight)"/>
      <g fill="#311e1b" opacity=".8" transform="${i%3===0?'translate(40 0) scale(-1 1)':'translate(0 0)'}">
        <path d="M2 2h36v${i*7%15}H2Z" opacity=".58"/>
        ${i%3===1?'<use href="#room-rail"/>':i%3===0?'<use href="#room-drape"/>':''}
        ${i%4===2?'<use href="#room-books"/>':i===1?'<use href="#room-cat"/>':i%2===0?'<use href="#room-lamp"/>':i%5!==0?'<use href="#room-plant"/>':''}
      </g>
      <path d="M1 3h38v50H1ZM1 27h38" stroke="#18232a" fill="none" stroke-width="3"/>
      <path d="M14 3v50m12-50v50M1 15h38" stroke="#18232a" stroke-width="1.5" opacity=".8"/>
      <path d="M0 54h40" stroke="#765743" stroke-width="2"/>
    </symbol>`)}
  </defs></svg>`;
}

function windows() {
  const lights=['#ffd892','#e39c62','#f6bd6c','#ffd8a4','#efa76b','#ffedbb','#efa15a','#d08d5a'];
  let seed=2009;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  // Light an isolated kitchen first, then a scatter of rooms at different times.
  const order=Array.from({length:apartments},(_,i)=>i);
  for(let n=order.length-1;n>0;n--){
    const j=Math.floor(random()*(n+1));
    [order[j],order[n]]=[order[n],order[j]];
  }
  return repeat(apartments,i=>{
    const rank=order[i], delay=rank===0?0:Math.round(850+rank*38);
    const shape=Math.floor(random()*16), light=lights[Math.floor(random()*lights.length)];
    return `<span data-window style="--light:${light};--when:${delay}ms"><svg viewBox="0 0 40 56"><use href="#room-${shape}"/></svg></span>`;
  });
}

export function dusk(reflection) {
  return `<section id="seventeen-years-later" aria-labelledby="dusk-title" class="dusk">
    <div class="dusk-opening">
      <div><p class="eyebrow">Bay St. Louis &nbsp; / &nbsp; 2009–2026</p>
        <h2 id="dusk-title">17 years later</h2></div>
      <p>Look at the little “THE” over the W and the long sweep of the R. The <a href="https://www.waverlyms.com/apartments/ms/bay-saint-louis/gallery">property’s gallery</a> shows both against a familiar patchwork of rust and blue-gray stone.</p>
    </div>
    ${courtyard()}
    <div class="after-hours" data-nights>
      <div class="dusk-count">
        <div class="window-heading">
          <h3>One window for each apartment</h3>
          <button type="button" data-relight hidden>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10a8.2 8.2 0 1 1 .8 6M4 3v7h7"/></svg>
            Replay lights
          </button>
        </div>
        ${rooms()}
        <div class="window-field" role="img" aria-label="128 illustrated windows, one for each apartment. The lights are symbolic and do not show occupancy.">
          <div aria-hidden="true">${windows()}</div>
        </div>
        <div class="dusk-meaning"><p>Over 17 years, 128 apartments add up to <em>nearly 800,000 possible apartment-nights.</em></p>
          <div class="dusk-math">
            <p>One apartment for one night counts as one apartment-night, even if it sat empty.</p>
            <details><summary>How that adds up</summary>
              <p>${apartments} apartments × 365 nights × ${years} years = ${apartmentNights.toLocaleString('en-US')} possible apartment-nights. This estimate leaves out leap days.</p>
            </details>
          </div>
        </div>
      </div>
      <div class="dusk-thought">${reflection}</div>
    </div>
  </section>`.replace(/^ +$/gm, '');
}
