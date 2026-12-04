'use strict';

const WIDTH = 1200;
const HEIGHT = 520;
const [TOP, MID, LOW, FLOOR] = [145, 250, 353, 468];
const PLATE_Y = 438;
const PEPPER_TIME = 2.35;
const PEPPER_REACH = 146;
const PEPPER_SHOTS = 6;
const ENEMY_RETURN_TIME = .8;
const ENEMY_REGEN_TIME = 3;
const POINTS = { burger: 1000, knockout: 250, double: 750 };
const formatScore = new Intl.NumberFormat('en-US');
const FOOD = {
  base: { label: 'Bottom bun', w: 151, h: 49, plateHeight: 29, stack: 20, color: '#f5b765' },
  patty: { label: 'Patty', w: 152, h: 44, plateHeight: 23, stack: 16, color: '#cc9167' },
  tomato: { label: 'Tomato', w: 148, h: 39, plateHeight: 20, stack: 14, color: '#fa735a' },
  cheese: { label: 'Cheese', w: 155, h: 44, plateHeight: 18, stack: 10, color: '#ffcf5b' },
  top: { label: 'Brioche lid', w: 149, h: 61, plateHeight: 52, stack: 41, color: '#ffbb65' },
};
const STOPS = ['Home', 'Pass'];
const VILLAINS = { scrub: 'Scott', cart: 'Pickle' };
const CONDIMENTS = {
  ketchup: { label: 'Ketchup', points: 100, w: 24, h: 40, color: '#ff9a8a' },
  mustard: { label: 'Mustard', points: 150, w: 24, h: 40, color: '#ffe38b' },
  mayo: { label: 'Mayo', points: 200, w: 32, h: 32, color: '#aff0e2' },
};

const SHIFTS = [
  {
    name: 'First Ticket', spawn: [98, LOW],
    decks: [[100, 554, TOP], [678, 1109, TOP], [75, 1117, MID], [63, 1132, LOW], [45, 1155, FLOOR]],
    ladders: [[122, TOP, MID], [520, TOP, MID], [858, TOP, MID], [374, MID, LOW], [1051, MID, LOW], [113, LOW, FLOOR], [614, LOW, FLOOR], [1063, LOW, FLOOR]],
    orders: [{ name: 'Counter Classic', slots: [253, 253], recipe: ['base', 'patty', 'top'] }],
    stock: [['base', 253, LOW], ['patty', 253, MID], ['top', 253, TOP]],
    bonuses: [['ketchup', 460, MID]],
    scrub: { span: [220, 1047], row: LOW, start: 795, speed: 109, delay: 1.5 },
    tip: 'Walk across the whole bun to drop it.',
  },
  {
    name: 'Double Service', spawn: [91, LOW], pedal: 586,
    decks: [[80, 503, TOP], [713, 1119, TOP], [64, 1136, MID], [61, 1139, LOW], [45, 1155, FLOOR]],
    ladders: [[175, TOP, MID], [474, TOP, MID], [747, TOP, MID], [1043, TOP, MID], [122, MID, LOW], [602, MID, LOW], [1043, MID, LOW], [553, LOW, FLOOR], [1088, LOW, FLOOR], [104, LOW, FLOOR]],
    orders: [
      { name: 'Griddle Melt', slots: [279, 411], recipe: ['base', 'patty', 'cheese', 'top'] },
      { name: 'Red Stack', slots: [747, 879], recipe: ['base', 'patty', 'tomato', 'top'] },
    ],
    stock: [['base', 279, LOW], ['base', 747, LOW], ['patty', 279, MID], ['patty', 747, MID], ['cheese', 411, MID], ['tomato', 879, MID], ['top', 411, TOP, 'lids'], ['top', 879, TOP, 'lids']],
    bonuses: [['mustard', 960, FLOOR]],
    scrub: { span: [408, 699], row: LOW, start: 659, speed: 105, delay: 2.8 },
    cart: { start: 4, speed: 117, delay: 5, route: [[1043, MID], [715, MID], [1043, MID], [1043, TOP], [794, TOP], [1043, TOP]] },
    tip: 'Start both burgers at Home. The brass pedal moves them to Pass.',
  },
  {
    name: 'Late Seating', spawn: [96, LOW], pedal: 594,
    decks: [[103, 532, TOP], [680, 1126, TOP], [59, 1141, MID], [57, 519, LOW], [674, 1150, LOW], [45, 1155, FLOOR]],
    ladders: [[141, TOP, MID], [498, TOP, MID], [725, TOP, MID], [1051, TOP, MID], [116, MID, LOW], [476, MID, LOW], [690, MID, LOW], [1051, MID, LOW], [120, LOW, FLOOR], [481, LOW, FLOOR], [710, LOW, FLOOR], [1085, LOW, FLOOR]],
    orders: [
      { name: 'The Chrome', slots: [267, 423], recipe: ['base', 'patty', 'tomato', 'cheese', 'top'] },
      { name: 'Night Special', slots: [765, 921], recipe: ['base', 'cheese', 'patty', 'tomato', 'top'] },
    ],
    stock: [['base', 267, LOW], ['base', 765, LOW], ['patty', 267, MID], ['tomato', 423, LOW], ['cheese', 423, MID], ['cheese', 921, LOW], ['patty', 921, MID], ['tomato', 765, MID], ['top', 423, TOP, 'lids'], ['top', 921, TOP, 'lids']],
    bonuses: [['mayo', 1031, TOP]],
    scrub: { span: [349, 845], row: FLOOR, start: 752, speed: 123, delay: 2.5 },
    cart: { start: 3, speed: 125, delay: 4, route: [[1051, MID], [541, MID], [1051, MID], [1051, TOP], [765, TOP], [1051, TOP]] },
    tip: 'Read both tickets. Dropping onto an aligned ingredient knocks it loose.',
  },
  {
    name: 'Midnight Rush', spawn: [103, LOW], pedal: 573, pursuit: { range: 190, speed: 150, reaction: .44 },
    decks: [[89, 555, TOP], [691, 1115, TOP], [68, 1134, MID], [62, 1140, LOW], [45, 1155, FLOOR]],
    ladders: [[153, TOP, MID], [518, TOP, MID], [726, TOP, MID], [1057, TOP, MID], [123, MID, LOW], [580, MID, LOW], [1057, MID, LOW], [109, LOW, FLOOR], [549, LOW, FLOOR], [1090, LOW, FLOOR]],
    orders: [
      { name: 'Rush Melt', slots: [288, 433], recipe: ['base', 'patty', 'tomato', 'top'] },
      { name: 'House Special', slots: [756, 901], recipe: ['base', 'cheese', 'patty', 'top'] },
    ],
    stock: [['base', 288, LOW], ['base', 756, LOW], ['patty', 288, MID], ['cheese', 756, MID], ['tomato', 433, MID], ['patty', 901, LOW], ['top', 433, TOP, 'lids'], ['top', 901, TOP, 'lids']],
    bonuses: [['ketchup', 169, LOW], ['mustard', 983, MID]],
    scrub: { span: [375, 960], row: LOW, start: 865, speed: 123, delay: 3.3 },
    cart: { start: 4, speed: 126, delay: 4.3, route: [[1057, MID], [668, MID], [1057, MID], [1057, TOP], [783, TOP], [1057, TOP]] },
    tip: 'Watch for the chase labels. Use the upper racks to get away from Scott.',
  },
  {
    name: 'Split Ticket', spawn: [99, LOW], pedal: 587, pursuit: { range: 270, speed: 170, reaction: .28 },
    decks: [[82, 523, TOP], [705, 1138, TOP], [58, 1142, MID], [57, 527, LOW], [660, 1150, LOW], [45, 1155, FLOOR]],
    ladders: [[150, TOP, MID], [490, TOP, MID], [752, TOP, MID], [1059, TOP, MID], [112, MID, LOW], [494, MID, LOW], [684, MID, LOW], [1059, MID, LOW], [116, LOW, FLOOR], [497, LOW, FLOOR], [688, LOW, FLOOR], [1065, LOW, FLOOR]],
    orders: [
      { name: 'Switchback', slots: [243, 427], recipe: ['base', 'cheese', 'patty', 'top'] },
      { name: 'Turnaround', slots: [747, 931], recipe: ['base', 'patty', 'tomato', 'top'] },
    ],
    stock: [['base', 243, LOW], ['base', 747, LOW], ['cheese', 427, LOW], ['patty', 931, MID], ['patty', 243, MID], ['tomato', 747, MID], ['top', 427, TOP, 'lids'], ['top', 931, TOP, 'lids']],
    bonuses: [['mustard', 153, MID], ['mayo', 991, LOW]],
    scrub: { span: [332, 885], row: FLOOR, start: 815, speed: 132, delay: 2.6 },
    cart: { start: 3, speed: 133, delay: 4, route: [[1059, MID], [493, MID], [1059, MID], [1059, TOP], [786, TOP], [1059, TOP]] },
    tip: 'Build at Home, switch to Pass, then bring the plates back for the second fillings.',
  },
  {
    name: 'Last Call', spawn: [107, LOW], pedal: 606, pursuit: { range: 360, speed: 190, reaction: .15 },
    decks: [[102, 1123, TOP], [61, 1141, MID], [57, 541, LOW], [664, 1150, LOW], [45, 1155, FLOOR]],
    ladders: [[149, TOP, MID], [533, TOP, MID], [711, TOP, MID], [1073, TOP, MID], [121, MID, LOW], [522, MID, LOW], [683, MID, LOW], [1073, MID, LOW], [118, LOW, FLOOR], [516, LOW, FLOOR], [691, LOW, FLOOR], [1084, LOW, FLOOR]],
    orders: [
      { name: 'Midnight Stack', slots: [277, 448], recipe: ['base', 'patty', 'tomato', 'cheese', 'top'] },
      { name: 'Closing Special', slots: [763, 934], recipe: ['base', 'tomato', 'cheese', 'patty', 'top'] },
    ],
    stock: [['base', 277, LOW], ['base', 763, LOW], ['patty', 277, MID], ['tomato', 763, MID], ['tomato', 448, LOW], ['cheese', 448, MID], ['cheese', 934, LOW], ['patty', 934, MID], ['top', 448, TOP, 'lids'], ['top', 934, TOP, 'lids']],
    bonuses: [['ketchup', 581, TOP], ['mustard', 324, FLOOR], ['mayo', 644, MID]],
    scrub: { span: [290, 935], row: FLOOR, start: 801, speed: 140, delay: 2.1 },
    cart: { start: 3, speed: 140, delay: 3.7, route: [[1073, MID], [502, MID], [1073, MID], [1073, TOP], [623, TOP], [1073, TOP]] },
    tip: 'Time a drop to clear a lane. Two fillings can fall together when they share a rack column.',
  },
];

const byId = id => document.getElementById(id);
const stage = byId('stage');
const dpad = byId('dpad');
const directionButtons = Array.from(dpad.querySelectorAll('button'));
const keys = new Set();
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sound = new DinerSound();
const scene = new DinerScene(stage);
let state;
let touchDirection = null;
let mode = 'intro';
let previousTime = 0;
let pepperHud = '';

function loadShift(index, startingScore = 0) {
  const shift = SHIFTS[index];
  const [x, y] = shift.spawn;
  const enemies = [{ kind: 'scrub', x: shift.scrub.start, y: shift.scrub.row, direction: -1, rest: 0, stun: 0, nextSound: 0, active: false }];
  if (shift.cart) {
    const [cx, cy] = shift.cart.route[shift.cart.start];
    enemies.push({ kind: 'cart', x: cx, y: cy, waypoint: (shift.cart.start + 1) % shift.cart.route.length, direction: -1, rest: .7, stun: 0, nextSound: 0, active: false });
  }
  state = {
    index, shift, time: 0, score: startingScore, startingScore, player: { x, y, direction: 1, ladder: null, ladderDirection: 0, climbLock: 0, stride: 0, move: 0, hit: 0, grace: 0 },
    orders: shift.orders.map((order, i) => ({ ...order, i, x: order.slots[0], filled: [], impact: 0, launch: 0 })),
    items: shift.stock.map(([kind, x, y, link], i) => ({ kind, i, x, row: y, y, link, phase: 'rack', marks: 0, time: 0, speed: 0 })),
    bonuses: shift.bonuses.map(([kind, x, y]) => ({ kind, x, y, collected: false })),
    enemies, rail: 0, railPosition: 0, railGoal: null, pedalDown: false, pepper: 0, pepperShots: PEPPER_SHOTS, puffs: [], sparks: [],
    lastStep: 0, lastRelease: 0, firstLanding: null, cleanCombo: false, clearIn: null, flash: null,
  };
  byId('shiftNumber').textContent = `Shift ${String(index + 1).padStart(2, '0')} / ${String(SHIFTS.length).padStart(2, '0')}`;
  byId('shiftName').textContent = shift.name;
  byId('shiftSteps').replaceChildren(...SHIFTS.map((_, i) => {
    const step = document.createElement('i');
    step.className = i < index ? 'finished' : i === index ? 'current' : '';
    return step;
  }));
  showScore();
  buildTickets();
  updateGuidance();
  updateMeter();
}

function showScore() { byId('score').textContent = formatScore.format(state.score); }

function award(points) {
  state.score += points;
  showScore();
}

function buildTickets() {
  byId('tickets').replaceChildren(...state.orders.map(order => {
    const ticket = document.createElement('div');
    ticket.className = 'ticket';
    ticket.innerHTML = `<div class="ticket-head"><strong></strong><span class="order-id"></span></div><div class="recipe"></div><div class="ticket-route" hidden></div>`;
    ticket.querySelector('strong').textContent = order.name;
    const recipe = ticket.querySelector('.recipe');
    order.recipe.forEach(kind => {
      const slot = document.createElement('span');
      slot.title = FOOD[kind].label;
      const img = new Image();
      img.src = `assets/${kind}.webp`;
      img.alt = FOOD[kind].label;
      slot.append(img);
      recipe.append(slot);
    });
    order.ticket = ticket;
    updateTicket(order);
    return ticket;
  }));
}

function updateTicket(order) {
  const done = order.filled.length === order.recipe.length;
  order.ticket.classList.toggle('done', done);
  order.ticket.querySelector('.order-id').textContent = done ? '✓ Served' : `${order.i === 0 ? 'A' : 'B'} · ${order.filled.length}/${order.recipe.length}`;
  Array.from(order.ticket.querySelector('.recipe').children).forEach((slot, i) => {
    slot.className = i < order.filled.length ? 'complete' : i === order.filled.length ? 'next' : '';
  });
}

function setTip(message) { byId('tip').textContent = message; }

function nextRack(order) {
  const kind = order.recipe[order.filled.length];
  const item = state.items.find(part => part.kind === kind && part.phase !== 'stacked' && order.slots.includes(part.x));
  return item ? { item, order, stop: order.slots.indexOf(item.x) } : null;
}

function targetFor(item) {
  if (!item) return null;
  return state.orders.map(nextRack).find(route => route?.item === item);
}

function rackBelow(item, y) {
  return state.items.filter(other => (other.phase === 'rack' || other.phase === 'held') && other.row > y + 12 && Math.abs(other.x - item.x) < 15).sort((a, b) => a.row - b.row)[0];
}

function dropRoute(item) {
  return targetFor(item) ?? targetFor(rackBelow(item, item.row));
}

function updateGuidance() {
  byId('railStatus').textContent = STOPS[state.rail];
  if (!state.index) {
    byId('railIndicator').classList.remove('rail-needed');
    setTip(state.shift.tip);
    return;
  }
  const routes = state.orders.map(nextRack).filter(Boolean);
  for (const order of state.orders) {
    const line = order.ticket.querySelector('.ticket-route');
    const route = routes.find(option => option.order === order);
    line.hidden = !route;
    if (!route) continue;
    const { item, stop } = route;
    line.textContent = `${item.phase === 'held' ? 'Ready' : FOOD[item.kind].label} · ${STOPS[stop]}`;
    line.classList.toggle('needs-rail', stop !== state.rail);
  }
  state.railGoal = routes.length && routes.every(route => route.stop !== state.rail) ? 1 - state.rail : null;
  byId('railIndicator').classList.toggle('rail-needed', state.railGoal !== null);
  if (state.railGoal !== null) {
    const nextStop = STOPS[state.railGoal];
    const layers = routes.map(({ item }) => FOOD[item.kind].label.toLowerCase());
    if (routes.every(({ item }) => item.phase === 'held')) {
      setTip(`Toppings ready. Step on the brass pedal downstairs to drop them at ${nextStop}.`);
    } else if (layers.length === 2 && layers[0] !== layers[1]) {
      setTip(`The ${layers.join(' and ')} are at ${nextStop}. Step on the brass pedal downstairs.`);
    } else {
      setTip(`Step on the brass pedal downstairs to move the plates to ${nextStop}.`);
    }
  } else if (routes.length === 2 && routes.every(({ item, stop }) => item.link && stop === state.rail)) {
    setTip('Both plates are lined up. Cross either linked lid to finish both orders.');
  } else if (routes.some(({ stop }) => stop !== state.rail)) {
    setTip('Each ticket shows its next layer and plate stop. The brass pedal switches stops.');
  } else {
    setTip(state.index === 1 && state.rail ? 'Cross the next filling on each ticket, then walk either linked lid.' : state.shift.tip);
  }
}

function callout(text, color = '#fff0d7', time = 1.7) { state.flash = { text, color, time }; }

function updateMeter() {
  const remaining = state.pepperShots;
  const percent = remaining ? Math.round((1 - state.pepper / PEPPER_TIME) * 100) : 0;
  const display = `${remaining}:${percent}`;
  if (pepperHud === display) return;
  pepperHud = display;
  const label = remaining ? `${remaining} left` : 'Empty';
  byId('pepperFill').style.transform = `scaleX(${percent / 100})`;
  byId('pepperGauge').setAttribute('aria-valuenow', percent);
  byId('pepperLabel').textContent = label;
  byId('pepperLabel').classList.toggle('empty', remaining === 0);
  byId('touchPepperStatus').textContent = label;
  byId('touchPepper').style.setProperty('--charge', `${percent}%`);
}

function focusStage() { stage.focus({ preventScroll: true }); }

function setMode(next) {
  mode = next;
  clearMovement();
  state.player.climbLock = 0;
  const active = next === 'playing';
  byId('overlay').hidden = active;
  byId('pause').disabled = !active && next !== 'paused';
  byId('pause').setAttribute('aria-label', next === 'paused' ? 'Resume game' : 'Pause game');
  byId('touchControls').inert = !active;
  if (active) {
    focusStage();
    return;
  }
  const views = {
    intro: ['The kitchen is open', 'Midnight\nshift.', 'Fill the tickets. Watch out for Scott the Evil Egg and Pickle.', 'Start shift'],
    paused: ['On break', 'Paused.', 'Your orders are right where you left them.', 'Resume'],
    clear: ['Order up!', 'Shift clear.', state.cleanCombo ? 'Both orders on one drop. That’s good service.' : 'The pass is clear. There’s another ticket coming in.', 'Next shift'],
    won: ['Closing time · All shifts clear', 'Last order\nserved.', `Final score ${formatScore.format(state.score)}. The Chrome Diner is closed for the night.`, 'Play again'],
  };
  const [kicker, title, description, action] = views[next];
  const small = next === 'paused' || next === 'clear';
  byId('modal').classList.toggle('small', small);
  byId('modal').classList.toggle('victory', next === 'won');
  byId('modalKicker').textContent = kicker;
  byId('modalTitle').replaceChildren(...title.split('\n').flatMap((line, i) => i ? [document.createElement('br'), line] : [line]));
  byId('modalText').textContent = description;
  byId('primary').textContent = action;
  byId('restartPaused').hidden = next !== 'paused';
  if (next !== 'intro') byId('primary').focus({ preventScroll: true });
}

function startShift(index, score = 0) {
  loadShift(index, score);
  setMode('playing');
  sound.play('start');
}

function restartShift() { startShift(state.index, state.startingScore); }

function togglePause() {
  if (mode === 'playing') setMode('paused');
  else if (mode === 'paused') setMode('playing');
}

byId('primary').addEventListener('click', () => {
  sound.wake();
  if (mode === 'intro' || mode === 'won') startShift(0);
  else if (mode === 'clear') startShift(state.index + 1, state.score);
  else if (mode === 'paused') setMode('playing');
});
byId('restartPaused').addEventListener('click', restartShift);
byId('pause').addEventListener('click', togglePause);
byId('mute').addEventListener('click', () => {
  sound.muted = !sound.muted;
  byId('mute').setAttribute('aria-pressed', sound.muted);
  byId('mute').setAttribute('aria-label', sound.muted ? 'Unmute sound' : 'Mute sound');
  byId('mute').title = sound.muted ? 'Unmute sound' : 'Mute sound';
  if (!sound.muted) { sound.wake(); sound.play('tick'); }
  if (mode === 'playing') focusStage();
});

window.addEventListener('keydown', event => {
  const { code } = event;
  const arrow = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(code);
  if (arrow || (code === 'Space' && (mode === 'playing' || event.target.tagName !== 'BUTTON'))) event.preventDefault();
  if (code === 'Escape' && !event.repeat) togglePause();
  if (code === 'KeyR' && !event.repeat && mode !== 'intro') restartShift();
  if (mode !== 'playing') return;
  if (arrow) keys.add(code);
  if (code === 'Space' && !event.repeat) pepper();
});
const climbKey = code => code === 'ArrowUp' || code === 'ArrowDown';
const pressed = code => keys.has(code) || touchDirection?.code === code;

function clearMovement() {
  keys.clear();
  setTouchDirection(null);
}

window.addEventListener('keyup', event => {
  keys.delete(event.code);
  if (climbKey(event.code) && !pressed(event.code)) state.player.climbLock = 0;
});
window.addEventListener('blur', () => { clearMovement(); state.player.climbLock = 0; });
window.addEventListener('pagehide', clearMovement);
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'playing') setMode('paused'); });

function setTouchDirection(next) {
  const before = touchDirection;
  touchDirection = next;
  if (climbKey(before?.code) && !keys.has(before.code) && (before.pointerId !== next?.pointerId || before.code !== next?.code)) {
    state.player.climbLock = 0;
  }
  for (const button of directionButtons) button.toggleAttribute('data-held', button.dataset.key === next?.code);
}

function directionAt(x, y) {
  let direction = null;
  let nearest = 16;
  for (const button of directionButtons) {
    const box = button.getBoundingClientRect();
    const dx = Math.max(box.left - x, x - box.right, 0);
    const dy = Math.max(box.top - y, y - box.bottom, 0);
    const distance = Math.hypot(dx, dy);
    if (distance < nearest) {
      nearest = distance;
      direction = button.dataset.key;
    }
  }
  return direction;
}

dpad.addEventListener('pointerdown', event => {
  if (mode !== 'playing' || event.button !== 0) return;
  event.preventDefault();
  // The D-pad belongs to the latest thumb press. Pepper has its own pointer.
  setTouchDirection({ pointerId: event.pointerId, code: directionAt(event.clientX, event.clientY) });
  try {
    dpad.setPointerCapture(event.pointerId);
  } catch (error) {
    if (error.name !== 'NotFoundError') throw error;
  }
});
window.addEventListener('pointermove', event => {
  if (touchDirection?.pointerId !== event.pointerId) return;
  const code = directionAt(event.clientX, event.clientY);
  if (code !== touchDirection.code) setTouchDirection({ pointerId: event.pointerId, code });
});

function releaseTouchDirection(event) {
  if (touchDirection?.pointerId === event.pointerId) setTouchDirection(null);
}

window.addEventListener('pointerup', releaseTouchDirection, true);
window.addEventListener('pointercancel', releaseTouchDirection, true);
dpad.addEventListener('lostpointercapture', event => {
  if (event.target === dpad) releaseTouchDirection(event);
});
byId('touchPepper').addEventListener('pointerdown', event => {
  event.preventDefault();
  if (mode === 'playing') pepper();
});
for (const eventName of ['contextmenu', 'selectstart']) {
  byId('touchControls').addEventListener(eventName, event => event.preventDefault());
}

function platformAt(x, y) { return state.shift.decks.find(([left, right, row]) => y === row && left <= x && x <= right); }

function moveCook(dt) {
  const p = state.player;
  if (p.hit > 0) {
    p.hit = Math.max(0, p.hit - dt);
    if (p.hit === 0) {
      [p.x, p.y] = state.shift.spawn;
      p.direction = 1;
      p.ladder = null;
      p.ladderDirection = 0;
      p.climbLock = 0;
      p.grace = 2.1;
      p.move = 0;
    }
    return;
  }
  p.grace = Math.max(0, p.grace - dt);
  const horizontal = Number(pressed('ArrowRight')) - Number(pressed('ArrowLeft'));
  const vertical = Number(pressed('ArrowDown')) - Number(pressed('ArrowUp'));
  if (horizontal) p.direction = horizontal;
  const oldX = p.x;

  if (p.ladder) {
    const [x, top, bottom] = p.ladder;
    if (vertical) p.ladderDirection = vertical;
    const climb = vertical || (horizontal ? p.ladderDirection : 0);
    p.y = clamp(p.y + climb * 172 * dt, top, bottom);
    const nearEnd = p.y - top <= 24 ? top : bottom - p.y <= 24 ? bottom : null;
    const towardEnd = vertical < 0 ? top : bottom;
    const steppingOff = horizontal && nearEnd !== null && (!vertical || nearEnd === towardEnd) && platformAt(x + horizontal * 5, nearEnd);
    if (steppingOff || p.y === top || p.y === bottom) {
      p.y = steppingOff ? nearEnd : p.y;
      p.ladder = null;
      p.climbLock = vertical;
      p.grace = Math.max(p.grace, .3);
    }
    p.move = p.ladder ? climb : horizontal;
    if (climb) p.stride += dt * 10;
    return;
  }

  const deck = platformAt(p.x, p.y);
  if (deck) p.x = clamp(p.x + horizontal * 241 * dt, deck[0], deck[1]);
  if (p.x !== oldX) p.climbLock = 0;
  p.move = horizontal;
  if (vertical && vertical !== p.climbLock) {
    const near = state.shift.ladders.filter(([x, top, bottom]) => Math.abs(x - p.x) <= 28 && p.y === (vertical < 0 ? bottom : top));
    near.sort((a, b) => Math.abs(a[0] - p.x) - Math.abs(b[0] - p.x));
    if (near.length) {
      p.ladder = near[0];
      p.ladderDirection = vertical;
      p.x = p.ladder[0];
      p.y += vertical * 172 * dt;
      p.move = vertical;
      return;
    }
  }

  if (p.x !== oldX) {
    p.stride += dt * 15;
    if (state.time - state.lastStep > .19) {
      sound.play('step');
      state.lastStep = state.time;
    }
    for (const item of state.items) {
      if (item.phase !== 'rack' || item.row !== p.y) continue;
      const width = FOOD[item.kind].w;
      const left = item.x - width / 2 + 6;
      const part = (width - 12) / 5;
      const before = item.marks;
      for (let i = 0; i < 5; i++) {
        if (Math.max(oldX, p.x) >= left + part * i && Math.min(oldX, p.x) <= left + part * (i + 1)) item.marks |= 1 << i;
      }
      if (before !== item.marks) { item.pressedAt = state.time; sound.play('tick'); }
      if (item.marks === 31) walkRelease(item);
    }
    for (const bonus of state.bonuses) {
      if (bonus.collected || bonus.y !== p.y || Math.abs(bonus.x - p.x) > 22) continue;
      const condiment = CONDIMENTS[bonus.kind];
      bonus.collected = true;
      award(condiment.points);
      burst(bonus.x, bonus.y - 23, condiment.color, 14, 102);
      callout(`${condiment.label.toUpperCase()}  ·  +${condiment.points}`, condiment.color, 1.25);
      sound.play('bonus');
    }
  }
  const onPedal = state.shift.pedal !== undefined && p.y === FLOOR && Math.abs(p.x - state.shift.pedal) < 31;
  if (onPedal && !state.pedalDown) {
    state.rail = 1 - state.rail;
    const position = STOPS[state.rail];
    callout(`RAIL TO ${position.toUpperCase()}`, '#f9d693', 1.2);
    sound.play('rail');
    updateGuidance();
  }
  state.pedalDown = onPedal;
}

function walkRelease(item) {
  const target = dropRoute(item);
  if (item.link && !state.orders.some(order => {
    const route = nextRack(order);
    return route?.item.link === item.link && route.stop === state.rail;
  })) {
    item.marks = 0;
    callout(state.railGoal !== null ? `MOVE PLATES TO ${STOPS[state.railGoal].toUpperCase()}` : 'FINISH THE FILLINGS FIRST', '#f9d693');
    return;
  }
  if (target && target.stop !== state.rail && !item.link) {
    item.phase = 'held';
    item.heldStop = target.stop;
    sound.play('tick');
    callout(`READY AT ${STOPS[target.stop].toUpperCase()} · USE THE PEDAL`, '#f9d693');
    updateGuidance();
    return;
  }
  release(item);
}

function release(item, launch = ++state.lastRelease) {
  const group = item.link ? state.items.filter(other => other.link === item.link && other.phase === 'rack') : [item];
  for (const part of group) {
    part.phase = 'release';
    part.time = 0;
    part.marks = 31;
    part.launch = launch;
  }
  sound.play('release');
}

function stackTop(order) {
  return PLATE_Y - order.filled.reduce((height, part) => height + FOOD[part.kind].stack, 0);
}

function landing(item, y = item.y) {
  const lower = rackBelow(item, y);
  if (lower) return { kind: 'rack', y: lower.row - FOOD[lower.kind].h + 3, target: lower };
  const order = state.orders.find(candidate => Math.abs(candidate.x - item.x) <= 31);
  if (order) return { kind: order.recipe[order.filled.length] === item.kind ? 'plate' : 'wrong', y: stackTop(order), target: order };
  return { kind: 'miss', y: FLOOR - 1 };
}

function serve(item, order) {
  item.phase = 'stacked';
  order.filled.push(item);
  order.impact = .27;
  burst(order.x, item.y, FOOD[item.kind].color, 16, 94);
  sound.play('land');
  updateTicket(order);
  if (state.index) updateGuidance();
  if (state.firstLanding === null) {
    state.firstLanding = state.time;
    if (state.index === 0) {
      callout('BUN DOWN', '#ffd397');
      setTip('Bun down. Keep right to the first ladder, then climb to the patty.');
    }
  }
  if (state.index === 0 && item.kind === 'patty') setTip('Patty down. Finish with the brioche lid on the top rack.');
  if (order.filled.length !== order.recipe.length) return;
  order.launch = item.launch;
  award(POINTS.burger);
  const burgerPoints = `+${formatScore.format(POINTS.burger)}`;
  sound.play('bell');
  if (state.orders.every(other => other.filled.length === other.recipe.length)) {
    state.cleanCombo = state.orders.length === 2 && state.orders.every(other => other.launch === order.launch);
    setTip(state.orders.length === 2 ? 'Both orders served.' : 'Order served.');
    if (state.cleanCombo) {
      award(POINTS.double);
      sound.play('combo');
    }
    callout(state.cleanCombo ? `DOUBLE SERVICE!  ·  +${POINTS.double} BONUS` : `ORDER UP!  ·  ${burgerPoints}`, '#a5f2d9', 2.2);
    state.clearIn = 1.45;
  } else {
    callout(`${order.name.toUpperCase()} SERVED  ·  ${burgerPoints}`, '#a5f2d9');
  }
}

function updateFood(dt) {
  for (const item of [...state.items].sort((a, b) => b.y - a.y)) {
    if (item.phase === 'release') {
      item.time += dt;
      if (item.time >= .19) {
        item.phase = 'fall';
        item.speed = 145;
      }
    } else if (item.phase === 'fall') {
      item.speed += 2200 * dt;
      const nextY = item.y + item.speed * dt;
      const hit = landing(item);
      hitEnemiesWithDrop(item, Math.min(nextY, hit.y));
      if (nextY < hit.y) { item.y = nextY; continue; }
      item.y = hit.y;
      if (hit.kind === 'rack') {
        release(hit.target, item.launch);
        hit.target.phase = 'fall';
        hit.target.speed = item.speed * .88;
        item.speed *= .82;
        burst(item.x, hit.y, '#fac68b', 8, 74);
        sound.play('knock');
      } else if (hit.kind === 'plate') {
        serve(item, hit.target);
      } else {
        item.phase = 'return';
        item.time = 0;
        burst(item.x, hit.y, '#dbae84', 10, 77);
        sound.play('knock');
        if (state.railGoal === null) setTip(hit.kind === 'wrong' ? 'Check the next ingredient on that ticket. This one will return.' : 'The drop missed its plate. It will return to the rack.');
        callout(hit.kind === 'wrong' ? 'WRONG LAYER' : 'PLATE OUT OF LINE', '#ffc498', 1.45);
      }
    } else if (item.phase === 'return') {
      item.time += dt;
      if (item.time > .83) Object.assign(item, { y: item.row, phase: 'rack', marks: 0, time: 0 });
    }
  }
}

function hitEnemiesWithDrop(item, bottom) {
  if (bottom <= item.y) return;
  const reach = FOOD[item.kind].w / 2 + 18;
  for (const enemy of state.enemies) {
    if (!enemy.active || enemy.recovery || Math.abs(enemy.x - item.x) >= reach) continue;
    if (item.y >= enemy.y - 8 || bottom < enemy.y - 67) continue;
    enemy.recovery = { elapsed: 0, fromX: enemy.x, fromY: enemy.y };
    enemy.stun = 0;
    enemy.chasing = false;
    enemy.alert = 0;
    award(POINTS.knockout);
    burst(enemy.x, enemy.y - 50, FOOD[item.kind].color, 22, 142);
    callout(`${VILLAINS[enemy.kind].toUpperCase()} KNOCKED OUT  ·  +${POINTS.knockout}`, '#ffd490', 1.4);
    sound.play('knockout');
  }
}

function regenerateEnemy(enemy, dt) {
  const recovery = enemy.recovery;
  recovery.elapsed += dt;
  const progress = Math.min(1, recovery.elapsed / ENEMY_RETURN_TIME);
  const slide = 1 - (1 - progress) ** 2;
  const centerY = enemy.kind === 'scrub' ? state.shift.scrub.row : MID;
  enemy.x = recovery.fromX + (WIDTH / 2 - recovery.fromX) * slide;
  enemy.y = recovery.fromY + (centerY - recovery.fromY) * slide;
  if (recovery.elapsed < ENEMY_RETURN_TIME + ENEMY_REGEN_TIME) return;
  enemy.recovery = null;
  enemy.wakeUntil = state.time + .55;
  enemy.rest = 0;
  enemy.direction = 1;
  if (enemy.kind === 'cart') enemy.waypoint = 0;
  enemy.nextSound = state.time + 1.15;
  burst(enemy.x, enemy.y - 21, '#a5f2d9', 14, 104);
  sound.play('regen');
}

function pepper() {
  const p = state.player;
  if (state.pepper > 0 || p.hit > 0) return;
  if (!state.pepperShots) {
    callout('OUT OF PEPPER', '#ffc498', 1.1);
    return;
  }
  const horizontal = Number(pressed('ArrowRight')) - Number(pressed('ArrowLeft'));
  if (horizontal) p.direction = horizontal;
  state.pepper = PEPPER_TIME;
  state.pepperShots--;
  updateMeter();
  state.puffs.push({ x: p.x, y: p.y - 29, direction: p.direction, time: 0, hit: new Set() });
  sound.play('pepper');
}

function updatePepper(dt) {
  state.pepper = Math.max(0, state.pepper - dt);
  for (const puff of state.puffs) {
    puff.time += dt;
    if (puff.time > .36) continue;
    const reach = Math.min(PEPPER_REACH, 24 + puff.time * 690);
    for (const enemy of state.enemies) {
      const distance = (enemy.x - puff.x) * puff.direction;
      if (!enemy.active || enemy.recovery || puff.hit.has(enemy) || distance < -5 || distance > reach || Math.abs(enemy.y - (puff.y + 29)) > 33) continue;
      puff.hit.add(enemy);
      enemy.stun = 2.65;
      burst(enemy.x, enemy.y - 28, '#f8dc9c', 13, 96);
      sound.play('stall');
      if (state.railGoal === null) setTip(`${VILLAINS[enemy.kind]} stalled. ${state.pepperShots} Pepper ${state.pepperShots === 1 ? 'shot' : 'shots'} left this shift.`);
    }
  }
  state.puffs = state.puffs.filter(puff => puff.time < .44);
  updateMeter();
}

function pursueCook(enemy, spec, dt) {
  const pursuit = state.shift.pursuit;
  if (!pursuit) return false;
  const p = state.player;
  const rack = platformAt(enemy.x, enemy.y);
  const distance = Math.abs(p.x - enemy.x);
  const withinArea = !spec.span || (spec.span[0] <= p.x && p.x <= spec.span[1]);
  const inSight = !p.ladder && !p.hit && rack && rack === platformAt(p.x, p.y) && withinArea;
  if (!inSight || distance > pursuit.range + (enemy.chasing ? 45 : 0)) {
    enemy.alert = 0;
    enemy.chasing = false;
    return false;
  }
  enemy.alert = (enemy.alert ?? 0) + dt;
  if (enemy.alert < pursuit.reaction) return false;
  if (!enemy.chasing) sound.play('chase');
  enemy.chasing = true;
  enemy.rest = 0;
  const dx = p.x - enemy.x;
  if (dx) enemy.direction = Math.sign(dx);
  const step = pursuit.speed * dt;
  enemy.x += clamp(dx, -step, step);
  return true;
}

function updateEnemies(dt) {
  const p = state.player;
  for (const enemy of state.enemies) {
    const scrub = enemy.kind === 'scrub';
    const spec = state.shift[enemy.kind];
    if (!enemy.active) {
      const since = scrub && state.index === 0 ? state.firstLanding : 0;
      if (since === null || state.time - since < spec.delay) continue;
      enemy.active = true;
      enemy.nextSound = state.time + 1.35;
      sound.play(scrub ? 'scrub' : 'cart');
      if (scrub && state.index === 0) {
        callout('SCOTT THE EVIL EGG', '#ffc190', 2);
        setTip('Drop food on Scott the Evil Egg to knock him out, or stall him with Pepper.');
      }
    }
    if (enemy.recovery) {
      regenerateEnemy(enemy, dt);
      continue;
    }
    enemy.stun = Math.max(0, enemy.stun - dt);
    if (enemy.stun > 0) {
      enemy.chasing = false;
      enemy.alert = 0;
      continue;
    }
    enemy.rest = Math.max(0, enemy.rest - dt);
    if (!pursueCook(enemy, spec, dt) && enemy.rest === 0) {
      if (scrub) {
        enemy.x += spec.speed * enemy.direction * dt;
        if (enemy.x <= spec.span[0] || enemy.x >= spec.span[1]) {
          enemy.x = clamp(enemy.x, ...spec.span);
          enemy.direction *= -1;
          enemy.rest = .58;
          sound.play('scrub');
        }
      } else {
        const [x, y] = spec.route[enemy.waypoint];
        const dx = x - enemy.x;
        if (dx) {
          enemy.direction = Math.sign(dx);
          const step = spec.speed * dt;
          enemy.x += clamp(dx, -step, step);
        } else {
          const step = spec.speed * dt * .75;
          enemy.y += clamp(y - enemy.y, -step, step);
        }
        if (enemy.x === x && enemy.y === y) {
          enemy.waypoint = (enemy.waypoint + 1) % spec.route.length;
          enemy.rest = .46;
          sound.play('cart');
        }
      }
    }
    if (state.time >= enemy.nextSound && enemy.rest === 0) {
      enemy.nextSound = state.time + (scrub ? 1.8 : 2.6);
      sound.play(scrub ? 'motor' : 'rattle');
    }
    if (state.clearIn === null && state.time >= (enemy.wakeUntil ?? 0) && !p.ladder && p.grace === 0 && p.hit === 0 && Math.abs(p.x - enemy.x) < 30 && Math.abs(p.y - enemy.y) < 19) {
      p.hit = .62;
      burst(p.x, p.y - 26, '#ffc58b', 16, 110);
      callout('BACK ON YOUR FEET', '#ffd1a1', 1.3);
      if (state.railGoal === null) setTip('Back at the start of the rack. Your burgers are safe.');
      sound.play('bump');
    }
  }
}

function burst(x, y, color, count, energy) {
  for (let i = 0; i < count; i++) {
    const angle = i / count * Math.PI * 2;
    const speed = energy * (.38 + Math.random() * .62);
    state.sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 43, color, time: .26 + Math.random() * .25 });
  }
}

function update(dt) {
  state.time += dt;
  if (state.flash) state.flash.time -= dt;
  moveCook(dt);
  state.railPosition += clamp(state.rail - state.railPosition, -dt * 2.75, dt * 2.75);
  for (const order of state.orders) {
    order.x = order.slots[0] + (order.slots[1] - order.slots[0]) * state.railPosition;
    order.impact = Math.max(0, order.impact - dt);
  }
  if (state.rail === state.railPosition) {
    const ready = state.items.filter(item => item.phase === 'held' && item.heldStop === state.rail);
    for (const item of ready) {
      if (!ready.some(other => other.x === item.x && other.row < item.row)) release(item);
    }
  }
  updateFood(dt);
  updatePepper(dt);
  updateEnemies(dt);
  for (const spark of state.sparks) {
    spark.time -= dt;
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vy += 206 * dt;
  }
  state.sparks = state.sparks.filter(spark => spark.time > 0);
  if (state.clearIn !== null) {
    state.clearIn -= dt;
    if (state.clearIn <= 0) {
      const victory = state.index === SHIFTS.length - 1;
      setMode(victory ? 'won' : 'clear');
      if (victory) sound.play('victory');
    }
  }
}

function frame(now) {
  if (previousTime && mode === 'playing') update(Math.min((now - previousTime) / 1000, .034));
  previousTime = now;
  scene.draw(state);
  requestAnimationFrame(frame);
}

loadShift(0);
setMode('intro');
requestAnimationFrame(frame);
