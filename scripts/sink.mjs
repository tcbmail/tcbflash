// Sectional elevation, dimensions in drawing units. Both cabinets share the same
// tailpiece and wall axes. Model references and simplifications in docs/waverly.md.
const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
const gradient = (id, palette, vertical=false) => {
  const colors=palette.split(' ');
  return `<linearGradient id="sk-${id}" ${vertical?'x2="0" y2="1"':''}>${colors.map((pair,i)=>{
    const [color,offset=i/(colors.length-1)]=pair.split(':');
    return `<stop offset="${offset}" stop-color="#${color}"/>`;
  }).join('')}</linearGradient>`;
};
function paint() {
  return `<svg width="0" height="0" class="sink-defs" aria-hidden="true">
    <defs>
      ${gradient('steel','202327 879397:0.065 fff6df:0.15 807b72:0.23 443f38:0.32 bfc1b7:0.46 fffff6:0.52 909899:0.65 333f46:0.77 17222d:0.87 a99984:0.965 312a24')}
      ${gradient('nickel','181f23 697981 fffdf6 bbb6ab 474746 383635 a9adb0 3d4749',true)}
      ${gradient('band','34373a 958d80 eaeee9 fffee1 b0b5b1 65707b 222c36 606565 edf0e7 888780 252a2e')}
      ${gradient('nut','526067 a8b3af f6f4ea fffbee f8f6ed d7dcd8 b3bebb 879395 616c6c a5a79a')}
      ${gradient('ring','3b4951 f0e3ce c8c9c5 73828c 27343c 101920 6d736c',true)}
      ${gradient('sleeve','090c0e 292f30 464c4c 2c3233 1e2020 141715 111212 050708 15191b 303334 0e1011')}
      ${gradient('cavity','111922 2c3b42:0.39 374446:0.64 2b383d:0.88 141f26',true)}
      ${gradient('side','171b1b 403d37 7c6349 584432 181b1d')}
      ${gradient('board','261f1a 615039:0.27 876e50:0.59 b8966d:0.97 e1cba9',true)}
      ${gradient('cut','edc892:0 876440:0.1 c59b6c:0.23 a47d55:0.86 624429',true)}
      ${gradient('basin','3d4245 9e9c93 c8c3b7 706e67 434c4f 293238 252f34 4b5559 878c88 434f55 121b1e')}
      ${gradient('shade','45474a00 11192222 090f15b3 31373455 ccc8bd77',true)}
      ${gradient('drop','4785a6 d9faff 94e9ff 468cac 174559 a1f0ff')}
      <radialGradient id="sk-glow" cx=".25" cy=".45" r=".82">
        <stop stop-color="#e5c38e" stop-opacity=".29"/><stop offset="1" stop-color="#0f1518" stop-opacity=".42"/>
      </radialGradient>
      <radialGradient id="sk-water"><stop stop-color="#215164"/><stop offset=".8" stop-color="#488294"/><stop offset="1" stop-color="#153847"/></radialGradient>
      <radialGradient id="sk-rot" cx=".5" cy=".6" r=".5"><stop stop-color="#211306" stop-opacity=".93"/><stop offset=".79" stop-color="#321807" stop-opacity=".72"/><stop offset=".97" stop-color="#6b3811" stop-opacity=".5"/><stop offset="1" stop-color="#582e17" stop-opacity=".1"/></radialGradient>
      <radialGradient id="sk-shadow"><stop stop-opacity=".76"/><stop offset="1" stop-opacity="0"/></radialGradient>
      <pattern id="sk-grain" patternUnits="userSpaceOnUse" width="137" height="73">
        ${repeat(30,i=>{
          const y=(i*11.33%73).toFixed(1);
          return `<path d="M0 ${y}q24 ${i%8-4} 57 0t80 0" stroke="${i%3?'#221605':'#fff1cd'}" stroke-width="${(i%4+1)*.42}" opacity=".21" fill="none"/>`;
        })}
      </pattern>
      <pattern id="sk-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <path stroke="#e7e6da" stroke-width="1.45" d="M0 0V6"/>
      </pattern>
      <pattern id="sk-slots" width="4.4" height="10" patternUnits="userSpaceOnUse">
        <path d="M2 2l-1 6" stroke="#fff" stroke-opacity=".6" stroke-width="2.3"/>
        <path d="M2 1.4l-1 6" stroke="#111820" stroke-width="1.9"/>
      </pattern>
      <pattern id="sk-knurl" width="8" height="22" patternUnits="userSpaceOnUse">
        <path d="M2 2V20" stroke="#364449" stroke-opacity=".74" stroke-width="2.1"/>
        <path d="M3.7 2V20" stroke="white" stroke-width="2.2"/>
      </pattern>
      <filter id="sk-soft" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="11"/></filter>
      <clipPath id="sk-detail"><circle r="79"/></clipPath>
      <path id="sk-bowl" d="M18 -10h411l-2 16q-3 21-37 24L248 40h-92L59 30Q26 27 21 4Z"/>
      <g id="sk-fastener">
        <circle r="4.5" fill="#171916"/><circle r="3.6" fill="url(#sk-nickel)"/>
        <path d="M-2 -1.5l4 3m-3.5.5 3-4" stroke="#222" stroke-width="1.2"/>
      </g>
      <g id="sk-case">
        <path d="M0 0h600v438H0z" fill="url(#sk-cavity)"/>
        <path d="M0 0h600v438H0z" fill="url(#sk-glow)"/>
        <path d="M-438 0H0v600h-438Z" transform="rotate(-90)" fill="url(#sk-grain)" opacity=".34"/>
        <path d="M60 0v368h471V0M62 0v366h467V0" stroke="#10171a" opacity=".55" fill="none" stroke-width="3"/>
        <path d="M18 0h42v368l-42 52ZM582 0h-51v368l51 52Z" fill="url(#sk-side)"/>
        <path d="M18 417l42-50h471l51 50Z" fill="url(#sk-board)"/>
        <path d="M18 417l42-50h471l51 50Z" fill="url(#sk-grain)"/>
        <path d="M18 417h564v21H18Z" fill="url(#sk-cut)"/>
        <path d="M18 417h564v21H18Z" fill="url(#sk-grain)"/>
        <path d="M0 0h18v438H0zM582 0h18v438h-18z" fill="url(#sk-cut)"/>
        <path d="M-438 0H0v18h-438zM-438 582H0v18h-438z" transform="rotate(-90)" fill="url(#sk-grain)"/>
        <path d="M18 0v417h564V0" fill="none" stroke="#ffe2b0" stroke-opacity=".8" stroke-width="1.6"/>
        <path d="M38 0v390M555 0v390" stroke="#090e16" opacity=".44"/>
        ${[32,352].map(y=>`<use href="#sk-fastener" x="9" y="${y}"/><use href="#sk-fastener" x="591" y="${y}"/>`).join('')}
        <ellipse cx="256" cy="390" rx="198" ry="22" fill="url(#sk-shadow)"/>
        <ellipse cx="255" cy="42" rx="252" ry="71" fill="url(#sk-shadow)"/>
        <path d="M202 68V167" stroke="#10181a" stroke-width="42"/>
        <rect x="182" y="58" width="40" height="109" fill="url(#sk-steel)"/>
        <ellipse cx="202" cy="167" rx="20" ry="2.2" fill="#4a5354" stroke="#d3dcd8"/>
        <path d="M149 34l11 15 13 6 4 17h50l4-17 13-6 11-15Z" fill="url(#sk-steel)" stroke="#21242b"/>
        <rect x="149" y="36" width="106" height="10" rx="2" fill="url(#sk-steel)" stroke="#151518"/>
        <rect x="174" y="53" width="56" height="14" rx="3" fill="url(#sk-band)" stroke="#1c2020"/>
        <path d="M151 42h103m-77 17h50m-50 10h50m-49 4h48" stroke="#0d1517" stroke-width="2.2" opacity=".68"/>
        <use href="#sk-bowl" fill="url(#sk-basin)" stroke="#171d1f" stroke-width="3"/>
        <use href="#sk-bowl" fill="url(#sk-shade)"/>
        <path d="M27 0q4 23 35 26l95 11h91l141-10q28-4 33-16" fill="none" stroke="#fbf0d5" stroke-opacity=".6" stroke-width="1.5"/>
        <ellipse cx="556" cy="157" rx="22" ry="57" fill="url(#sk-shadow)"/>
        <ellipse cx="558" cy="154" rx="13" ry="48" fill="url(#sk-ring)" stroke="#121415" stroke-width="2"/>
        <ellipse cx="554" cy="154" rx="11" ry="37" fill="url(#sk-ring)" stroke="#c6c9bf"/>
        <ellipse cx="551" cy="154" rx="8" ry="29" fill="#1a1816"/>
        <rect x="-25" width="50" height="86" fill="url(#sk-nut)" transform="translate(552 154) rotate(90)"/>
        <path d="M466 129v50" stroke="#fff8d9" stroke-width="1.6"/>
      </g>
    </defs>
  </svg>`;
}


// Concentric, offset edges carry the same highlight all the way around a bend.
// A single linear gradient would flatten the curved portions.
function pipe(d, width) {
  const colors='414c50 6b7474 828b8a 949c98 a6b0aa b7c0ba c7cec7 d6dad2 e0e3dc e8eae1 efefe7 f4f4eb f9f7ed fffef7'.split(' ');
  return `<g fill="none" stroke-linejoin="round">
    <path d="${d}" stroke="#111b1e" stroke-width="${width+2}"/>
    ${colors.map((c,i)=>{
      const a=i/(colors.length-1);
      return `<path d="${d}" stroke="#${c}" stroke-width="${(width*(1-.89*a)).toFixed(1)}" transform="translate(${(-width*a*.21).toFixed(1)} ${(-width*a*.22).toFixed(1)})"/>`;
    }).join('')}
  </g>`;
}

function nut(x,y,wall=false) {
  return `<g transform="translate(${x} ${y}) ${wall?'rotate(-90)':''}">
    <g ${wall?'':'data-part="lift"'}>
      <path d="M-27 3h54l-6 11h-42Z" fill="#df7338" stroke="#502b19"/>
      <g ${wall?'':'data-part="nut"'}>
        <rect x="-32" y="-12" width="64" height="26" rx="4" stroke="#353e41" fill="url(#sk-nut)"/>
        <rect x="-34" y="-10" width="68" height="21" rx="2" fill="url(#sk-nut)" stroke="#53605e"/>
        <svg x="-33" y="-11" width="66" height="22">
          <rect data-part="knurl" x="-64" width="192" height="22" fill="url(#sk-knurl)"/>
        </svg>
        <path d="M-31-10h62m-63 19h64" stroke="#fff6df" opacity=".75"/>
        <path d="M-31 13h62" stroke="#222422" stroke-width="2" opacity=".54"/>
      </g>
    </g>
  </g>`;
}
function threads(x,y,angle=0) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <rect x="-26" width="52" height="24" fill="url(#sk-nut)" stroke="#5f696b"/>
    ${repeat(6,i=>`<path d="M-27 ${4*i+4}l54-3" stroke="#535e62" stroke-width="2.3"/><path d="M-27 ${4*i+5}l54-3" stroke="#fffbf3"/>`)}
  </g>`;
}
function tubular() {
  return `<g>
    ${pipe('M320 242V196a42 42 0 0 1 42-42h99',40)}
    <ellipse cx="320" cy="241" rx="20" ry="2.6" fill="#414441" stroke="#f9f3e4" stroke-width="1.4"/>
    <rect x="-30" width="60" height="34" transform="translate(489 154) rotate(90)" fill="url(#sk-nut)" stroke="#394349"/>
    ${threads(444,154,-90)}${nut(448,154,true)}
    <g data-part="bend">
      ${pipe('M202 161v87a59 59 0 0 0 118 0v-10',42)}
      ${threads(202,148)}${threads(320,225)}
      <ellipse cx="202" cy="148" rx="25" ry="3.4" fill="#414441" stroke="#fffefa" stroke-width="2"/>
      <ellipse cx="320" cy="225" rx="25" ry="3.4" fill="#414441" stroke="#fffefa" stroke-width="2"/>
      <path d="M178 173h48m70 77h48" stroke="#f9efe1" stroke-width="2"/>
    </g>
    <g data-part="seat">${nut(202,151)}</g>
    ${nut(320,228)}
  </g>`;
}

function band(r,y) {
  return `<g transform="translate(0 ${y})">
    <g data-part="band">
      <rect x="${-r}" y="-1" width="${2*r}" height="13" rx="1.5" fill="#080e12"/>
      <rect x="${-r}" y="0" width="${2*r}" height="10" fill="url(#sk-band)" stroke="#d6d4bf" stroke-width=".9"/>
      <rect x="-5" width="${r+1}" height="10" fill="url(#sk-slots)"/>
      <g data-part="clamp">
        <path d="M-25 11v-13h21l5 5v10h-23Z" fill="url(#sk-steel)" stroke="#171d22"/>
        <rect x="-24" y="0" width="24" height="9" rx="3" fill="url(#sk-nickel)" stroke="#20292c"/>
        <path d="M-21 1h17" stroke="#fff4d2"/>
        <path d="M-31 0h9v10h-9l-3-5Z" fill="url(#sk-nickel)" stroke="#252627"/>
        <g transform="translate(-30 5)"><g data-part="screw">
          <path d="M-5 0l2.5-4.4h5L5 0l-2.5 4.4h-5Z" fill="#c6c4ab" stroke="#181c21"/>
          <path d="M-3.5 0h7" stroke="#171b1b" stroke-width="1.8"/>
        </g></g>
      </g>
    </g>
  </g>`;
}
function boot(stepped) {
  const a=stepped?26:32,b=32,h=stepped?60:70,m=h/2;
  return `<g data-part="${stepped?'inlet':'outlet'}">
    <path d="M-${a} 0h${2*a}v${m-5}l${b-a} 10V${h}h-64V${m+5}l${b-a} -10Z" fill="url(#sk-sleeve)" stroke="#090c0f" stroke-width="2"/>
    ${[0,18,m-5,m+5,h-18,h].map(y=>{
      const r=y<m?a:b;
      return `<rect x="${-r-1}" y="${y-1.3}" width="${2*r+2}" height="2.6" rx="1" fill="url(#sk-sleeve)" stroke="#101010"/>
        <path d="M-${r} ${y-1}h${2*r}" stroke="#adbac1" opacity=".35"/>`;
    }).join('')}
    ${band(a+1,4)}${band(b+1,h-14)}
  </g>`;
}
function hub(x,y,angle=0) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <path d="M-27 0h54q3 0 3 3v27l-5 6h-50l-5-6V3q0-3 3-3" fill="url(#sk-nut)" stroke="#4c5658"/>
    <path d="M-28 2h56m-57 27h58" stroke="#fffcf0" stroke-width="1.7"/>
    <path d="M-29 31h58" stroke="#5f665c"/>
  </g>`;
}
function welded() {
  return `<g>
    <g data-part="trap">
      ${pipe('M202 169v79a59 59 0 0 0 118 0v-52a42 42 0 0 1 42-42h95',50)}
      <rect x="-25" width="50" height="45" transform="translate(457 154) rotate(90)" fill="url(#sk-nut)"/>
      <ellipse cx="457" cy="154" rx="2.6" ry="24" fill="#4d514d" stroke="#fff9e7" stroke-width="2"/>
      ${hub(202,207)}${hub(407,154,90)}
    </g>
    <g transform="translate(202 137)">${boot(true)}</g>
    <g transform="translate(426 154) rotate(-90)">${boot(false)}</g>
  </g>`;
}


function damage() {
  return `<g transform="translate(173 391)">
    <g data-part="stain" opacity="0">
      <ellipse rx="110" ry="21" cy="5" fill="url(#sk-rot)"/>
      <path d="M-99 2q-5-8 43-10l8-3q19-4 48-2l6-2 51 4 5 4q45 2 38 10l-23 4 11 2-50 7 7 4-13 6-31 2-49-2-28-4 12-6-21-2 8-4Z" fill="#301807" opacity=".24"/>
      <path d="M-63 26q7-3 18-3l-2-2 23-1 5-4 23 4q24-2 36 6l-9 6-21-3-12 3-27-2-15 2Z" fill="#4d301e"/>
      <path d="M-63 26l24 3 7-3 15 3 14-3 27 5 19-5M-42 34l26-1 6 2 24-3 26 1m-29 4-18-2m-30 3 26 1" fill="none" stroke="#2e1b0b" stroke-width="1.4"/>
      <path d="M-68 26l19-3 8 1 17-5 17 2 11-3 20 8h20" fill="none" stroke="#d5b284" stroke-width="2"/>
    </g>
    <g data-part="puddle" opacity="0">
      <path d="M-53 0q-6-5 24-5l12-3q24-2 39 2 43 0 41 6-2 5-24 5-12 6-45 4l-13 1-21-4q-15 0-13-6Z" fill="url(#sk-water)" stroke="#1d342e" opacity=".61"/>
      <path d="M9-6l20 1 12 3L33 6l-17 1Z" fill="#b5cdd1" opacity=".37"/>
      <path d="M-50 1q0-3 13-3m14 7 11 1M12-4l15 1m0 8 13-1M7 2h12m0-2h9" stroke="#ccf9ff" stroke-width="1.25" stroke-linecap="round"/>
      <path d="M-35 4l4 1m22 1h11m2-9h23" stroke="#fff" stroke-width="1.4"/>
    </g>
    <ellipse data-part="ripple" rx="24" ry="5" fill="none" stroke="#dafaff" stroke-width="2.4" opacity="0"/>
  </g>`;
}
function drop() {
  return `<g data-part="drip" opacity="0">
    <path d="M0 0Q-1 3-5 10a5.6 5.6 0 1 0 10 0Q2 5 0 0Z" fill="url(#sk-drop)" stroke="#a6e9ff" stroke-width="1.1"/>
    <ellipse cx="-2" cy="10" rx="1.35" ry="2.5" fill="white"/>
  </g>`;
}
function cabinet(ben) {
  return `<svg class="sink-cabinet" viewBox="0 0 600 438" role="img" aria-label="${ben?'The Waverly. Two rubber couplings, each with two stainless-steel clamps, connect a rigid P-trap to the sink tailpiece and wall drain.':'Conventional tubular trap. Slip nuts connect the J-bend to the sink tailpiece and wall tube. A third nut joins the tube to the wall adapter.'}">
    <use href="#sk-case"/>
    ${ben?'':damage()}
    <g data-part="shadow" fill="none" stroke="#080a0a" stroke-width="52" filter="url(#sk-soft)" opacity=".47" transform="translate(13 17)">
      <path d="M202 67v181a59 59 0 0 0 118 0v-52a42 42 0 0 1 42-42h178"/>
    </g>
    ${ben?welded():tubular()+drop()}
    <g data-part="${ben?'flex-mark':'leak-mark'}" opacity="0" stroke="${ben?'#97dedb':'#ffa064'}" stroke-width="3.3" fill="none" stroke-linecap="round">
      ${ben?'<path d="M151 125h-10v84h10M249 125h10v84h-10M414 107V97h94v10M414 201v10h94v-10"/>':'<path d="M155 123h-11v59h11M249 123h11v59h-11"/>'}
    </g>
    <g data-part="impact" opacity="0" fill="none" stroke="#ff8849" stroke-width="7">
      <path d="M73 244h76m-23-22 22 22-22 22"/>
    </g>
    <g data-part="${ben?'clamp-mark':'nut-mark'}" opacity="0" fill="none" stroke="#ffa061" stroke-width="3.2">
      ${ben?'<circle cx="172" cy="146" r="12"/><circle cx="172" cy="188" r="12"/><circle cx="435" cy="184" r="12"/><circle cx="487" cy="184" r="12"/>':'<path d="M165 165a46 18 0 1 0 8-31m-1-9-4 11 12 3"/>'}
    </g>
  </svg>`;
}

// Magnified section through the inlet, looking along the same axis as the cabinet.
// The washer's broad edge bears against the nut. Its taper enters the socket.
function joint(ben) {
  const half=side=>`<g transform="scale(${side} 1)">
    <path d="M25-83h7V${ben?-4:48}h-7Z" fill="url(#sk-steel)" stroke="#999e99"/>
    ${ben?`<g data-part="lower">
      <path d="M29 3h11v80H29Z" fill="#d3d8d3" stroke="#eee8da"/>
      <path d="M29 3h11v80H29Z" fill="url(#sk-hatch)"/>
    </g>
    <g data-part="rubber">
      <path d="M32-49h14v6h-2v19h2v9q0 6 4 9l6 6v13h-2v19h2v6H40V2l-8-6Z" fill="url(#sk-sleeve)" stroke="#89938f"/>
      <path d="M33-48h12v5h-2v19h2v9q0 6 4 9l6 6v13h-2v19h2v5H41V2l-8-6Z" fill="url(#sk-hatch)" opacity=".52"/>
      <g data-part="steel">
        <path d="M44-41h6v15h-6ZM54 15h6v15h-6Z" fill="url(#sk-band)" stroke="#c3cdd1"/>
        ${side<0?'<path d="M49-39h11l4 6-4 6H49Z" fill="url(#sk-nickel)" stroke="#bfbdb1"/><path d="M53-33h8" stroke="#171a1d" stroke-width="2"/>':''}
      </g>
    </g>`:`<g data-part="socket">
      <path d="M34 17l9-18h5l4 3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4 3-4 3v8L41 44v40h-8Z" fill="#d9d9cd" stroke="#fffbe8"/>
      <path d="M35 19l10-17v35l-6 7v40h-6Z" fill="#78837e"/>
      <path d="M35 19l10-17v35l-6 7v40h-6Z" fill="url(#sk-hatch)"/>
      <g data-part="washer">
        <path d="M32-7h11v5l-9 18h-2Z" fill="#ff8041" stroke="#ffbc7b" stroke-width="1.6"/>
        <path d="M33-7v-12h26V-8h4V20h-4v6h-9l4-6-4-3 4-3-4-3 4-3-4-3 4-3-4-3v-6Z" fill="#b1bfbd" stroke="#fff5de"/>
        <path d="M35-8v-10h23v10h4V20h-5V-8Z" fill="url(#sk-hatch)"/>
      </g>
    </g>`}
  </g>`;
  return `<svg class="sink-detail" viewBox="-86 -86 172 172" aria-hidden="true">
    <circle r="81" fill="#101f27" stroke="#657476"/>
    <g clip-path="url(#sk-detail)">
      <path d="M0-83V83M-82 0H82" stroke="#66787a" stroke-dasharray="5 4"/>
      ${half(1)}${half(-1)}
      ${ben?'':'<path data-part="seep" opacity="0" d="M-29 43v-50h-15l-2 8-7 7v17l-4 7" stroke="#7ae4ff" stroke-width="3" fill="none"/>'}
    </g>
    <path d="M0-85v8M0 85v-8M-85 0h8M85 0h-8" stroke="#fbebd8" stroke-width="2"/>
  </svg>`;
}


// Exploded view of the conventional inlet, in assembly order from the sink down.
// Oblique ellipses share the same axis and vertical scale.
export function fitting() {
  const ribbing=repeat(21,i=>{
    const a=Math.PI*i/20;
    const x=(143+98*Math.cos(a)).toFixed(1), y=(53+29*Math.sin(a)).toFixed(1);
    return `<path d="M${x} ${y}v48" stroke-width="${i%2?2:4}"/>`;
  });
  return `<svg class="cabinet-fitting" viewBox="0 0 440 370" role="img" aria-label="Exploded view of a slip nut above a tapered washer, with the narrow end of the washer facing the threaded trap inlet.">
    <defs>
      <pattern id="thread-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 0v4" stroke="currentColor" stroke-width="1.25"/></pattern>
    </defs>
    <g fill="none" stroke="currentColor" stroke-width="1.9">
      <path d="M143 0v370M73 26v295M213 26v295" stroke-width=".8" opacity=".6" stroke-dasharray="13 5 2 5"/>
      <g fill="var(--paper)">
        <path d="M48 50v55a95 29 0 0 0 190 0V50Z"/>
        <path d="M45 53v48a98 29 0 0 0 196 0V53Z" fill="url(#thread-hatch)"/>
        ${ribbing}
        <ellipse cx="143" cy="53" rx="98" ry="29"/>
        <ellipse cx="143" cy="49" rx="93" ry="28"/>
        <ellipse cx="143" cy="49" rx="63" ry="19" fill="url(#thread-hatch)"/>
        <path d="M83 55a60 19 0 0 1 120 0 65 22 0 0 1-120 0Z"/>
        <g stroke="var(--rust)">
          <path fill="#cc6337" d="M67 175v8l13 22a63 19 0 0 0 126 0l13-22v-8Z"/>
          <path d="M67 175v8l13 22a63 19 0 0 0 126 0l13-22v-8Z" fill="url(#thread-hatch)"/>
          <ellipse cx="143" cy="175" rx="76" ry="23" fill="#f49463"/>
          <ellipse cx="143" cy="175" rx="60" ry="18" fill="#b65229"/>
          <path d="M88 182a55 17 0 0 1 110 0 60 19 0 0 1-110 0Z"/>
          <path d="M68 183a75 22 0 0 0 150 0" fill="none"/>
        </g>
        <path d="M62 270v44l11 12v22a70 18 0 0 0 140 0v-22l11-12v-44Z"/>
        <path d="M62 270v44l11 12v22a70 18 0 0 0 140 0v-22l11-12v-44Z" fill="url(#thread-hatch)"/>
        ${repeat(6,i=>`<path d="M60 ${311-8*i}a83 25 0 0 0 166-4l-3-6a80 22 0 0 1-160 3Z"/>`)}
        <ellipse cx="143" cy="267" rx="81" ry="24"/>
        <ellipse cx="143" cy="267" rx="70" ry="21" fill="url(#thread-hatch)"/>
        <path d="M79 275a64 20 0 0 1 128 0 71 23 0 0 1-128 0Z"/>
      </g>
      <path d="M143 38v24m0 102v20m0 84v14" stroke-width="1" opacity=".6"/>
      <g stroke-width="1.2" stroke="var(--rust)">
        <path d="M216 93l35-35h25M202 195l26-26h48M211 307l28-28h37"/>
        <g fill="var(--rust)"><circle cx="216" cy="93" r="3.5"/><circle cx="202" cy="195" r="3.5"/><circle cx="211" cy="307" r="3.5"/></g>
      </g>
    </g>
    <g fill="currentColor"><text x="289" y="63">Slip nut</text><text x="289" y="174">Tapered<tspan x="289" dy="21">washer</tspan></text><text x="289" y="284">Trap inlet</text></g>
  </svg>`;
}

function panel(ben) {
  return `<div class="sink-panel">
    <h3><span>${ben?'B':'A'}</span>${ben?'Ben’s solution':'Conventional'}</h3>
    <div class="sink-plate">
      ${cabinet(ben)}
      <button class="sink-zoom" type="button" aria-label="Enlarge ${ben?'Ben’s':'conventional'} assembly" aria-pressed="false" hidden>
        <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" stroke="currentColor" stroke-width="2" fill="none">
          <circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M6 10h8"/><path d="M10 6v8"/>
        </svg>
      </button>
    </div>
    <div class="sink-explain">
      ${joint(ben)}
      <div>
        <h4>${ben?'Rigid P-trap':'Tubular P-trap'}</h4>
        <p>${ben?'The solvent-welded trap and arm move as one. Stainless-steel hose clamps secure the rubber sleeves at the tailpiece and wall drain.':'The threaded nut presses a tapered washer into its seat. If the joint shifts, water can slip past the washer and soak into the cabinet floor.'}</p>
      </div>
    </div>
  </div>`;
}

export function sink(quote,service) {
  return `<section class="sink" id="under-the-sink" aria-labelledby="sink-title">
    ${paint()}
    <div class="sink-sheet">
      <div class="sink-intro">${quote}${service}</div>
      <div class="sink-head">
        <p class="eyebrow" id="sink-title">The Waverly &nbsp; / &nbsp; Drain comparison</p>
        <div class="sink-tools" hidden>
          <button type="button" data-action="kick">Kick it.</button>
          <button type="button" data-action="service">Service the drain</button>
          <button type="button" data-action="reset" aria-label="Reset comparison" title="Reset comparison"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10a8.2 8.2 0 1 1 .8 6M4 3v7h7"/></svg></button>
        </div>
      </div>
      <div class="sink-pair">${panel(false)}${panel(true)}
        <div class="sink-strip" hidden>
          <span aria-hidden="true"></span><p role="status" aria-atomic="true"></p>
        </div>
      </div>
      <p class="sink-note">An illustration of Ben’s setup at The Waverly. Movement is exaggerated and time compressed. This shows one possible outcome.</p>
    </div>
  </section>`.replace(/^ +$/gm, '');
}
