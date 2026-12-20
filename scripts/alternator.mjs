// A common oblique projection keeps the pulley, bearings and shaft on one axis.
// The artwork is rendered into the page at build time, including the exploded fallback.
const flatten = .62;
const ink = '#0c1821';
const light = '#f5ecce';
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const round = n => Math.round(n * 10) / 10;
const use = (id, transform = '') => `<use href="#alt-${id}" transform="${transform}"/>`;
const radial = (id, n, start = 0) => repeat(n, i => use(id, `rotate(${round(i * 360 / n + start)})`));
const path = (d, fill = 'none', stroke = ink, width = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const shade = id => `url(#alt-${id})`;
const ring = (r, fill, stroke = ink, width = 1) =>
  `<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const face = (x, draw) => `<g transform="translate(${x} 0) scale(${flatten} 1)">${draw}</g>`;

function cylinder(x, radius, depth, metal = 'steel', finish = 'face') {
  const rx = round(flatten * radius);
  const curve = `a${rx} ${radius} 0 1 1 0 ${radius * 2}`;
  return path(`M${x} -${radius} h${depth} ${curve} h-${depth} a${rx} ${radius} 0 1 1 0 -${2 * radius}Z`, shade(metal), ink, 1.5)
    + face(x, ring(radius, shade(finish), ink, 1.2) + ring(radius - 1.7, 'none', light, .8));
}

// Thin ridges cut across the barrel following its elliptical section.
function grooves(x, r, count, step, stroke, weight = 1) {
  return path(repeat(count, i => `M${round(x + i * step)} -${r}a${round(r * flatten)} ${r} 0 0 1 0 ${r * 2}`), 'none', stroke, weight);
}
function gradient(id, colors, vertical = true) {
  return `<linearGradient id="alt-${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="1">`
    + colors.split(' ').map((value, i, all) => `<stop offset="${round(i * 100 / (all.length - 1))}%" stop-color="#${value}"/>`).join('')
    + '</linearGradient>';
}

function definitions() {
  return `<svg class="alt-library" aria-hidden="true" width="0" height="0" xmlns="http://www.w3.org/2000/svg"><defs>
    ${gradient('steel', '526579 e9dec1 94a5a1 536976 445464 273745 112430 61747d 2b3d48')}
    ${gradient('face', 'fff5d6 acb6af 647986 293f50', false)}
    ${gradient('shine', 'fffff1 c2c9be 718898 bec7bd 566d77', false)}
    ${gradient('back', '0d1a21 102331 395162 1d2b3a 5e7477', false)}
    ${gradient('copper', '6d2818 ff9d44 ffce82 bb4c1b e77a31 a5411f 612515 9a421f 291810')}
    ${gradient('wire', 'ff923f ffca7e b84d1a f59c58 87311b 411b14', false)}
    <pattern id="alt-hatch" patternUnits="userSpaceOnUse" width="4" height="4">
      <path d="M0 4L4 0" stroke="#0b1721" stroke-opacity=".45" stroke-width=".9"/>
    </pattern>
    <g id="alt-head">
      ${ring(10, shade('back'))}${ring(8, shade('face'))}
      ${path('M-6 0L-3 -5H3L6 0L3 5H-3Z', shade('back'))}
    </g>
    <g id="alt-spoke">
      ${path('M45 -11Q84 -17 123 -13L123 12Q76 8 46 14Z', shade('face'), ink, 2)}
      ${path('M48 -8L120 -11L118 -7L50 -3Z', light, 'none')}
      ${path('M48 9L115 4L120 10L46 13Z', shade('back'))}
      ${use('head','translate(101 0)')}
    </g>
    <g id="alt-vent">
      ${path('M66 -6Q62 -6 60 -2L52 9Q82 0 112 4L112 -12Q85 -12 66 -6Z', shade('back'))}
      ${path('M64 3Q88 -6 109 0L109 -6Q82 -11 64 3Z', ink, 'none')}
      ${path('M62 9Q85 3 114 6L114 9Q82 5 62 12Z', light, 'none')}
    </g>
    <g id="alt-winding">
      ${path('M83 -10Q78 -18 92 -21L111 -15Q126 -12 123 1L110 18Q100 26 88 16L81 9Z', shade('wire'), '#451b11', 2)}
      ${repeat(7, i => path(`M${85 + i * 4} 12q-5 -18 8 -29`, 'none', i % 2 ? '#682614' : '#ffca73', i % 2 ? 1.7 : 1.1))}
      ${path('M83 7q11 -13 40 -12L122 4Q92 1 88 15Z', shade('wire'), '#582214')}
      ${path('M86 9q9 -12 37 -11', 'none', '#ffcf81', 1.5)}
    </g>
    <g id="alt-tooth">
      ${path('M76 -6H99V6H76Z', shade('face'))}
      ${path('M77 -4H97', 'none', light)}
    </g>
  </defs></svg>`;
}

function pulley() {
  return cylinder(-26, 52, 55, 'back')
    + repeat(6, i => grooves(-22 + i * 8, 52, 1, 1, ink, 5) + grooves(-21 + i * 8, 52, 1, 1, shade('steel'), 3))
    + cylinder(-32, 55, 7)
    + face(-32, ring(49, shade('back')) + ring(45, shade('hatch'), '#bccabb')
      + ring(36, shade('back'), ink, 4) + ring(27, shade('face')) + ring(19, shade('back')) + ring(14, ink, light));
}

function casing(front) {
  const radius = 130;
  const shell = cylinder(-38, radius, 76)
    + grooves(-31, radius, 2, 61, ink, 2)
    + grooves(-30, radius, 2, 61, light)
    + repeat(11, i => {
      const a = (i - 5) * .255;
      const x = round(Math.cos(a) * flatten * radius - 27);
      const y = round(Math.sin(a) * radius);
      const skew = round(-Math.sin(a) * flatten);
      return `<g transform="matrix(1 0 ${skew} ${round(Math.cos(a))} ${x} ${y})">
        <rect x="0" y="-11" width="53" height="22" rx="5" fill="#0b151a" stroke="#b8bfb3"/>
        ${path('M4 -6H48M4 -2H48M4 2H48', 'none', front ? '#a54f29' : '#536975', 1.6)}
        ${path('M4 9H49', 'none', '#788e95', 2)}
      </g>`;
    });
  const tabs = [-1, 1].map(side => `<g transform="scale(1 ${side})">
      ${path('M-84 100L-77 156Q-69 179 -57 179H-9Q5 175 8 159L23 108Z', shade('steel'), ink, 2)}
      ${path('M-88 86L-74 162Q-61 196 -41 162L-18 105Z', shade('shine'), ink, 2)}
      ${path('M-69 118L-64 134L-42 125', 'none', ink, 2)}
      ${face(-58, `<g transform="translate(0 153)">${ring(19, shade('back'))}${ring(13, ink, '#a1a99e', 2)}</g>`)}
    </g>`).join('');
  const base = face(-38, ring(127, shade('face'), '#eee7d0', 2) + ring(120, shade('back'))
    + ring(116, shade('hatch')) + ring(100, shade('back')) + ring(81, shade('face')) + ring(78, shade('hatch')));
  const plate = front
    ? face(-40, ring(121, shade('shine')) + ring(115, shade('face'), light, 1.5)
      + radial('vent', 24, 7.5) + radial('spoke', 6) + ring(58, shade('face'), light, 2))
    : face(-40, ring(119, shade('back')) + radial('spoke', 6) + ring(66, shade('back'))
      + ring(60, shade('hatch'), '#728b99', 2) + radial('vent', 12, 15) + ring(47, shade('steel')));
  const terminal = `<g transform="translate(99 -49)">${cylinder(-15, 22, 32, 'back')}${cylinder(16, 12, 26, 'copper')}${grooves(18, 12, 8, 3, ink)}</g>`;
  return (front ? '' : terminal) + shell + tabs + base + plate
    + cylinder(front ? -54 : -41, 47, front ? 15 : 4)
    + face(front ? -54 : -41, ring(41, shade('hatch'), light) + ring(37, shade('back'))
      + ring(33, shade('face')) + ring(27, shade('back')) + ring(22, shade('face')) + ring(16, ink));
}

function rotor() {
  const shaft = cylinder(-155, 15, 266)
    + cylinder(70, 23, 32, 'copper') + grooves(83, 23, 1, 1, ink, 5);
  const coil = cylinder(-47, 69, 96, 'copper')
    + grooves(-43, 69, 22, 4, '#763019', 1.8) + grooves(-42, 69, 22, 4, '#ff9642', .8);
  const claws = repeat(7, i => {
    const a = (i - 3) * Math.PI / 7;
    const x = round(Math.cos(a) * 52);
    const y = round(Math.sin(a) * 85);
    return `<g transform="matrix(${i % 2 ? -1 : 1} 0 ${round(-Math.sin(a) * flatten)} ${round(Math.cos(a))} ${x} ${y})">
      ${path('M-56 -22L-31 -22L28 -9L31 8L-31 22H-56Z', shade(i < 3 ? 'shine' : 'face'), ink, 2)}
      ${path('M-55 -20H-34L26 -7', 'none', light, 2)}
      ${path('M-52 12L28 4L28 8L-32 20H-52Z', shade('back'))}
      ${path('M-46 -16L20 -6L20 4L-46 11Z', shade('hatch'), 'none')}
    </g>`;
  });
  return shaft + cylinder(44, 79, 15) + coil + claws + cylinder(-59, 81, 16)
    + face(-59, ring(76, shade('hatch'), light) + ring(68, shade('back'))
      + repeat(7, i => `<g transform="rotate(${round(i * 360 / 7)})">${path('M28 -10L77 -21L79 15L35 13Z', shade('face'))}</g>`)
      + ring(47, shade('face')) + ring(39, shade('hatch')))
    + cylinder(-73, 33, 15) + cylinder(-155, 15, 83) + grooves(-148, 15, 14, 3, ink);
}

function stator() {
  return cylinder(25, 116, 23, 'copper', 'wire') + grooves(29, 116, 5, 4, '#81381b', 2)
    + cylinder(-28, 127, 64)
    + grooves(-24, 127, 14, 4, ink, 1.4) + grooves(-23, 127, 14, 4, '#9bacab', .6)
    + cylinder(-49, 117, 23, 'copper', 'wire') + grooves(-46, 117, 6, 4, '#81381b', 2)
    + face(-48, ring(93, shade('back')) + ring(79, ink, light, 1)
      + radial('winding', 24) + radial('tooth', 36) + ring(76, 'none', light, 2)
      + `<g transform="translate(26 0)">${ring(58, '#101e28', '#506674', 3)}</g>`);
}

// Drawing the near side of the stator last lets the rotor slide inside it.
const coil = [26, 194];
const assembly = [
  [94, 487, () => casing(false)],
  [...coil, () => `<g id="alt-coil">${stator()}</g>`],
  [22, -74, rotor],
  [...coil, () => `<defs><clipPath id="alt-rim"><path d="M-48 -76a47.1 76 0 0 1 0 152v124h248v-400H-48Z"/></clipPath></defs>
    <g clip-path="url(#alt-rim)">${use('coil')}</g>`],
  [-45, -362, () => casing(true)],
  [-131, -565, pulley],
];

function part([closed, open, draw]) {
  // Every piece has the same local coordinate space, even on the portrait layout.
  return `<svg class="alt-piece" data-closed="${closed}" data-open="${open}" aria-hidden="true" viewBox="${-200 - open} -200 400 400" xmlns="http://www.w3.org/2000/svg">${draw()}</svg>`;
}

function annotations(vertical) {
  // Leader lines and captions are redrawn, rather than rotated, on narrow screens.
  const size = vertical ? '720 1220' : '1320 550';
  const positions = vertical ? [
    [135, 1111, 310, 1160, 'Pulley'],
    [309, 949, 452, 1006, 'Front case'],
    [368, 686, 545, 745, 'Rotor'],
    [345, 384, 23, 490, 'Stator'],
    [537, 133, 124, 88, 'Rear case'],
  ] : [
    [108, 357, 37, 218, 'Pulley'],
    [264, 405, 50, 494, 'Front case'],
    [577, 242, 429, 100, 'Rotor'],
    [841, 343, 886, 473, 'Stator'],
    [1147, 132, 828, 57, 'Rear case'],
  ];
  const lines = positions.map(([x, y, tx, ty, label]) => {
    const end = ty + (ty < y ? 13 : vertical ? -31 : -24);
    const elbow = tx + (vertical ? 108 : 68);
    return `<g><path d="M${tx} ${end}H${elbow}L${x} ${y}" stroke="#f6ab6f" fill="none" stroke-width="1.5"/>
      <circle cx="${x}" cy="${y}" r="5" fill="#ff9b55" stroke="#141f27" stroke-width="2"/>
      <text x="${tx}" y="${ty}" fill="#f8f1dc">${label}</text></g>`;
  });
  return `<svg class="alt-notes alt-${vertical ? 'tall' : 'wide'}" viewBox="0 0 ${size}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${lines.join('')}</svg>`;
}

export function alternator() {
  return `<section class="alternator" id="inside-an-alternator" aria-labelledby="alternator-title">
    <div class="alt-wrap">
      <div class="alt-header"><h3 id="alternator-title">Inside an alternator</h3>
        <p>A car can be a lost cause and still have the part somebody needs to get to work.</p>
      </div>
      <div class="alt-stage" role="img" aria-label="Exploded illustration of an alternator. The pulley and front case come off to reveal the rotor, the copper windings of the stator and the rear case.">
        ${definitions()}
        <div class="alt-axis">${assembly.map(part).join('')}</div>
        ${annotations(false)}${annotations(true)}
      </div>
      <div class="alt-controls" hidden>
        <button type="button" id="alternator-toggle">Put it back</button>
        <label for="alternator-spread">Together</label>
        <input type="range" min="0" max="100" value="100" id="alternator-spread" aria-label="Separate alternator parts">
        <span aria-hidden="true">Apart</span>
      </div>
    </div>
  </section>`;
}
