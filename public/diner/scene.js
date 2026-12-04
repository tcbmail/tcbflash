'use strict';

class DinerScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.back = document.createElement('canvas');
    this.back.width = 1200;
    this.back.height = 520;
    this.images = {};
    for (const name of ['kitchen', 'base', 'patty', 'tomato', 'cheese', 'top', 'cook', 'scrub', 'cart', 'ketchup', 'mustard', 'mayo']) {
      const image = new Image();
      image.addEventListener('load', () => { this.backShift = null; });
      image.src = `assets/${name}.webp`;
      this.images[name] = image;
    }
    this.size = { w: 1200, h: 520 };
    new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      this.compact = width < 620;
      this.size = { w: Math.round(width * scale), h: Math.round(height * scale) };
    }).observe(canvas);
  }

  draw(state) {
    const c = this.ctx;
    const resized = this.canvas.width !== this.size.w || this.canvas.height !== this.size.h;
    if (mode !== 'playing' && this.lastMode === mode && this.lastState === state && this.backShift === state.shift && !resized) return;
    this.lastState = state;
    this.lastMode = mode;
    if (resized) {
      this.canvas.width = this.size.w;
      this.canvas.height = this.size.h;
    }
    c.setTransform(this.size.w / WIDTH, 0, 0, this.size.h / HEIGHT, 0, 0);
    if (this.backShift !== state.shift) this.paintKitchen(state.shift);
    c.drawImage(this.back, 0, 0);
    this.drawSteam(state.time);
    this.drawLadderCue(state);
    this.drawLinks(state);
    for (const item of state.items) this.drawPath(state, item);
    this.drawRail(state);
    for (const item of state.items) this.drawStock(state, item);
    for (const bonus of state.bonuses) this.drawBonus(state, bonus);
    for (const enemy of state.enemies) this.drawEnemy(state, enemy);
    this.drawCook(state);
    this.drawEffects(state);
    if (state.flash?.time > 0) this.drawCallout(state.flash);
  }

  paintKitchen(shift) {
    const c = this.back.getContext('2d');
    this.backShift = shift;
    c.fillStyle = '#192322';
    c.fillRect(0, 0, WIDTH, HEIGHT);
    const kitchen = this.images.kitchen;
    if (kitchen.naturalWidth) c.drawImage(kitchen, 0, 0, WIDTH, HEIGHT);
    const shade = c.createLinearGradient(0, 0, 0, HEIGHT);
    shade.addColorStop(0, '#0a161669');
    shade.addColorStop(.30, '#111f1c21');
    shade.addColorStop(.69, '#0d181846');
    shade.addColorStop(1, '#09141561');
    c.fillStyle = shade;
    c.fillRect(0, 0, WIDTH, HEIGHT);
    const edge = c.createRadialGradient(600, 259, 288, 600, 250, 664);
    edge.addColorStop(0, '#0d171700');
    edge.addColorStop(1, '#0a1210a0');
    c.fillStyle = edge;
    c.fillRect(0, 0, WIDTH, HEIGHT);

    if (shift.cart) {
      const [x] = shift.cart.route[0];
      c.fillStyle = '#0d1718b8';
      c.fillRect(x - 47, TOP - 53, 94, MID - TOP + 57);
      for (const offset of [-43, 43]) {
        c.fillStyle = '#69b6b078';
        c.fillRect(x + offset, TOP - 56, 2, MID - TOP + 58);
        c.fillStyle = '#141e1d';
        c.fillRect(x + offset + 2, TOP - 56, 4, MID - TOP + 58);
      }
      label(c, 'SERVICE LIFT', x, TOP - 63, '#b8e0d4', 10);
    }
    for (const [x, top, bottom] of shift.ladders) this.paintLadder(c, x, top, bottom);
    for (const [left, right, row] of shift.decks) this.paintDeck(c, left, right, row);
  }

  paintDeck(c, left, right, y) {
    const w = right - left;
    const isFloor = y === FLOOR;
    c.fillStyle = '#091313ad';
    rounded(c, left + 5, y + 6, w, 16, 3);
    c.fill();
    const chrome = c.createLinearGradient(0, y - 5, 0, y + 16);
    for (const [stop, color] of [[0, '#46514c'], [.19, '#89948a'], [.24, '#edede0'], [.36, '#a3aea4'], [.40, '#4c5d59'], [.51, '#788981'], [.72, '#3d514e'], [.86, '#223433'], [1, '#101b1c']]) chrome.addColorStop(stop, color);
    c.fillStyle = chrome;
    rounded(c, left - 3, y - 5, w + 6, 20, 4);
    c.fill();
    c.fillStyle = '#e4e9db65';
    c.fillRect(left, y + 1, w, 1);
    c.fillStyle = '#111b1b9e';
    c.fillRect(left + 1, y + 11, w - 2, 2);
    for (let x = left + 13; x < right - 6; x += 62) {
      c.fillStyle = '#e9e7d06a';
      c.fillRect(x, y + 8, 2.4, 1.4);
      c.fillStyle = '#202e2b';
      c.fillRect(x + 25, y - 1.5, 8, 1);
    }
    for (const x of [left - 4, right - 6]) {
      c.fillStyle = isFloor ? '#8b7654' : '#847757';
      rounded(c, x, y - 2, 10, 13, 2); c.fill();
      c.fillStyle = '#eed6a3'; c.fillRect(x + 2, y + 1, 6, 1);
      c.fillStyle = '#584b37'; c.fillRect(x + 3, y + 6, 4, 2);
    }
  }

  paintLadder(c, x, top, bottom) {
    c.fillStyle = '#080d0bc5';
    c.fillRect(x - 17, top + 3, 38, bottom - top - 3);
    for (let y = top + 13; y < bottom; y += 14) {
      c.fillStyle = '#211b13';
      c.fillRect(x - 19, y + 2, 37, 5);
      const rung = c.createLinearGradient(0, y - 2, 0, y + 5);
      rung.addColorStop(0, '#f4d3a1'); rung.addColorStop(.44, '#bd8c56'); rung.addColorStop(1, '#533f2e');
      c.fillStyle = rung;
      rounded(c, x - 16, y - 2, 32, 6, 1.5); c.fill();
    }
    for (const left of [x - 22, x + 15]) {
      const metal = c.createLinearGradient(left, 0, left + 7, 0);
      metal.addColorStop(0, '#392f23'); metal.addColorStop(.30, '#a3774c'); metal.addColorStop(.53, '#ffe1ad'); metal.addColorStop(1, '#6b5036');
      c.fillStyle = metal;
      rounded(c, left, top - 4, 7, bottom - top + 5, 2); c.fill();
    }
  }

  drawSteam(time) {
    const c = this.ctx;
    for (let i = 0; i < 5; i++) {
      const life = (time * .23 + i * .2) % 1;
      const x = 85 + Math.sin(life * 7 + i) * (6 + 28 * life);
      const y = 283 - life * 63;
      const r = 5 + life * 18;
      const vapor = c.createRadialGradient(x, y, 1, x, y, r);
      vapor.addColorStop(0, `rgba(231,216,180,${.12 * (1 - life)})`);
      vapor.addColorStop(1, '#eadcc800');
      c.fillStyle = vapor;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  drawLadderCue(state) {
    const c = this.ctx;
    const p = state.player;
    if (p.ladder || p.hit > 0 || mode !== 'playing') return;
    const deck = platformAt(p.x, p.y);
    if (state.railGoal !== null && deck) {
      const down = state.shift.ladders.filter(([x, top]) => top === p.y && x >= deck[0] && x <= deck[1]);
      down.sort(([a], [b]) => Math.abs(a - p.x) - Math.abs(b - p.x));
      if (down.length && Math.abs(down[0][0] - p.x) < 175) {
        tag(c, this.compact ? '↓' : '↓ TO PEDAL', down[0][0], p.y + 29, '#302312', '#ffe0a0', this.compact ? 19 : 11);
        return;
      }
    }
    for (const [x, top, bottom] of state.shift.ladders) {
      if ((p.y !== top && p.y !== bottom) || Math.abs(x - p.x) > 39) continue;
      const y = p.y === top ? p.y + 21 : p.y - 15;
      c.fillStyle = '#202522'; c.strokeStyle = '#ebcb94'; c.lineWidth = 1;
      rounded(c, x - 11, y - 10, 22, 20, 4); c.fill(); c.stroke();
      label(c, p.y === top ? '↓' : '↑', x, y + .5, '#ffe5b8', 15);
    }
  }

  drawLinks(state) {
    const linked = state.items.filter(item => item.link && item.phase === 'rack');
    if (linked.length !== 2) return;
    const c = this.ctx;
    const [left, right] = linked;
    const y = left.row - FOOD[left.kind].h - 15;
    const ready = state.rail === 1 && state.orders.every(order => order.filled.length === order.recipe.length - 1);
    const ink = ready ? '#aeffe0' : '#e3ab68bf';
    c.strokeStyle = ink;
    c.lineWidth = ready ? 2.5 : 1.5;
    c.beginPath(); c.moveTo(left.x, y + 11); c.lineTo(left.x, y); c.lineTo(right.x, y); c.lineTo(right.x, y + 11); c.stroke();
    for (const x of [left.x, right.x]) { c.fillStyle = ink; circle(c, x, y + 10, 3); }
    tag(c, ready ? (this.compact ? 'WALK EITHER LID' : 'BOTH BURGERS READY · WALK EITHER LID') : 'LINKED LIDS', (left.x + right.x) / 2, y, '#172321', ink, this.compact ? 16 : 11);
  }

  drawPath(state, item) {
    if (!['rack', 'held', 'release', 'fall'].includes(item.phase)) return;
    const c = this.ctx;
    const route = dropRoute(item);
    const queued = item.phase === 'held';
    const waiting = route && (queued || (item.phase === 'rack' && route.stop !== state.rail));
    const where = waiting ? { kind: 'waiting', y: stackTop(route.order), target: route.order } : landing(item);
    if (where.y <= item.y + 3) return;
    const p = state.player;
    const followsGoal = waiting && route.stop === state.railGoal;
    const near = item.phase !== 'rack' || item.marks !== 0 || (p.y === item.row && Math.abs(p.x - item.x) < 129);
    const ink = where.kind === 'plate' ? '#abefdb' : waiting ? '#ffda8a' : where.kind === 'rack' ? '#f6cb90' : '#ffc1a0';
    c.save();
    c.globalAlpha = near || followsGoal ? .87 : where.kind === 'miss' ? .12 : .26;
    c.strokeStyle = ink;
    c.lineWidth = near || followsGoal ? (this.compact ? 2.5 : 1.7) : 1;
    c.setLineDash([3, waiting ? 4 : 7]);
    c.beginPath(); c.moveTo(item.x, item.y + 7); c.lineTo(item.x, where.y - 5); c.stroke();
    c.setLineDash([]);
    c.beginPath(); c.moveTo(item.x - 5, where.y - 5); c.lineTo(item.x, where.y); c.lineTo(item.x + 5, where.y - 5); c.stroke();
    if ((near || followsGoal) && mode === 'playing') {
      const labelText = waiting ? `${queued && !this.compact ? 'READY · ' : ''}${STOPS[route.stop].toUpperCase()}` : where.kind === 'rack' ? 'KNOCKS LOOSE' : where.kind === 'plate' ? `PLATE ${where.target.i === 0 ? 'A' : 'B'}` : where.kind === 'wrong' ? 'WRONG LAYER' : 'NO PLATE';
      tag(c, labelText, item.x + 62, Math.max(item.y + 21, where.y - 18), '#15201fec', ink, this.compact ? 14 : 10);
    }
    c.restore();
  }

  drawRail(state) {
    const c = this.ctx;
    for (const order of state.orders) {
      const [left, right] = order.slots;
      const id = order.i === 0 ? 'A' : 'B';
      for (const y of [447, 456]) {
        const chrome = c.createLinearGradient(0, y, 0, y + 5);
        chrome.addColorStop(0, '#bab7a3'); chrome.addColorStop(.32, '#637069'); chrome.addColorStop(1, '#252d29');
        c.fillStyle = chrome;
        rounded(c, left - 98, y, right - left + 196, 5, 2.5); c.fill();
      }
      for (const [i, x] of (state.index ? order.slots : order.slots.slice(0, 1)).entries()) {
        const current = state.rail === i;
        const target = !current && nextRack(order)?.stop === i;
        c.fillStyle = current || target ? '#f7ce85' : '#9b9680';
        c.fillRect(x - 1, 461, 2, 11);
        if (!current) {
          c.fillStyle = target ? '#efa95222' : '#dbd4af0b';
          c.strokeStyle = target ? '#ffcf78' : '#b2aa8d9e';
          c.lineWidth = this.compact ? 2.6 : 1.7;
          c.setLineDash([5, 5]);
          ellipse(c, x, PLATE_Y, 89, 8); c.fill(); c.stroke();
          c.setLineDash([]);
        }
        tag(c, `${id} · ${STOPS[i].toUpperCase()}`, x, 491, current ? '#43301cf2' : '#171f1ded', target || current ? '#ffe1a3' : '#b8bab0', this.compact ? 16 : 11);
      }
      const impact = order.impact > 0 && !prefersReducedMotion ? Math.sin(order.impact / .27 * Math.PI) * 3.5 : 0;
      const y = PLATE_Y + impact;
      c.fillStyle = '#080e0cb5'; ellipse(c, order.x, y + 8, 95, 10); c.fill();
      const enamel = c.createLinearGradient(0, y - 11, 0, y + 8);
      enamel.addColorStop(0, '#fffae6'); enamel.addColorStop(.45, '#dedbd0'); enamel.addColorStop(.60, '#a6b5ab'); enamel.addColorStop(.75, '#e4e2d9'); enamel.addColorStop(1, '#7e8b81');
      c.fillStyle = enamel; ellipse(c, order.x, y, 93, 10); c.fill();
      c.strokeStyle = '#314a47'; c.lineWidth = 1.9; ellipse(c, order.x, y - .4, 82, 6); c.stroke();
      c.strokeStyle = '#f0dfba'; c.lineWidth = 1; ellipse(c, order.x, y - 1, 77, 5); c.stroke();
      let stackY = y - 1;
      for (const part of order.filled) {
        const food = FOOD[part.kind];
        this.sprite(part.kind, order.x, stackY, food.w * .95, food.plateHeight);
        stackY -= food.stack;
      }
      if (order.filled.length === order.recipe.length) tag(c, '✓ SERVED', order.x, 416 - (y - stackY), '#162d27f7', '#adf6db', 11);
    }
    if (state.shift.pedal === undefined) return;
    const x = state.shift.pedal;
    const y = FLOOR + (state.pedalDown ? 4 : 0);
    if (state.railGoal !== null) {
      const halo = c.createRadialGradient(x, y - 4, 17, x, y - 4, 74);
      halo.addColorStop(0, '#ffbd4f85'); halo.addColorStop(1, '#ffbd4f00');
      c.fillStyle = halo;
      c.fillRect(x - 74, y - 78, 148, 108);
      c.strokeStyle = '#fff1b0'; c.lineWidth = this.compact ? 3 : 2;
      rounded(c, x - 49, y - 20, 98, 29, 4); c.stroke();
    }
    c.fillStyle = '#1c2018'; rounded(c, x - 46, FLOOR - 2, 92, 13, 3); c.fill();
    const bronze = c.createLinearGradient(0, y - 17, 0, y + 5);
    bronze.addColorStop(0, '#fff0ab'); bronze.addColorStop(.26, '#d6a453'); bronze.addColorStop(.65, '#8a562d'); bronze.addColorStop(.75, '#bd8d4e'); bronze.addColorStop(1, '#5c3b26');
    c.fillStyle = bronze;
    c.beginPath(); c.moveTo(x - 36, y - 16); c.lineTo(x + 36, y - 16); c.lineTo(x + 44, y + 1); c.lineTo(x - 44, y + 1); c.closePath(); c.fill();
    for (let k = -26; k <= 26; k += 9) { c.fillStyle = '#79512d'; c.fillRect(x + k, y - 13, 2, 9); }
    const pedalLabel = state.railGoal !== null ? `STEP FOR ${STOPS[state.railGoal].toUpperCase()}` : 'RAIL PEDAL';
    tag(c, pedalLabel, x, 491, state.railGoal !== null ? '#6b4515' : '#392a1ceb', '#ffdc92', this.compact ? 16 : 11);
  }

  drawStock(state, item) {
    if (item.phase === 'stacked') return;
    const c = this.ctx;
    const food = FOOD[item.kind];
    const w = food.w;
    const rack = item.phase === 'rack' || item.phase === 'release' || item.phase === 'held';
    if (rack) {
      c.fillStyle = '#0d1312b3'; ellipse(c, item.x, item.row - 4, w / 2 + 2, 7); c.fill();
    }
    c.save();
    c.translate(item.x, item.y - (rack ? 5 : 0));
    if (item.phase === 'return') c.globalAlpha = clamp(1 - item.time / .32, 0, 1);
    const push = item.pressedAt === undefined ? 0 : Math.max(0, 1 - (state.time - item.pressedAt) / .19);
    if (!prefersReducedMotion && rack) {
      if (item.kind === 'tomato') c.rotate(Math.sin(state.time * 57) * push * .052);
      if (item.kind === 'base' || item.kind === 'top') c.scale(1 + push * .039, 1 - push * .21);
      if (item.phase === 'release') {
        const t = item.time / .19;
        if (item.kind === 'cheese') { c.translate(0, -7 * Math.sin(t * Math.PI)); c.rotate(t * .14); }
        else { c.translate(0, -5 * Math.sin(t * Math.PI)); c.scale(1 + .045 * t, 1 - .095 * t); }
      }
    }
    if (item.phase === 'fall' && !prefersReducedMotion) c.rotate(Math.sin(item.y * .042 + item.i) * .037);
    this.sprite(item.kind, 0, 0, w, food.h);
    c.restore();
    if (!rack) return;
    const segment = (w - 12) / 5;
    for (let i = 0; i < 5; i++) {
      const x = item.x - w / 2 + 6 + segment * i + 2;
      const done = item.marks & (1 << i);
      c.fillStyle = done ? item.phase === 'held' ? '#ffce70' : '#fff0bb' : '#192725';
      c.strokeStyle = done ? '#ffce82' : '#e7be8bba';
      c.lineWidth = .85;
      rounded(c, x, item.row - 4.5, segment - 4, 5.5, 2); c.fill(); c.stroke();
    }
  }

  sprite(name, x, y, w, h) {
    const img = this.images[name];
    if (img.naturalWidth) this.ctx.drawImage(img, x - w / 2, y - h, w, h);
  }

  drawBonus(state, bonus) {
    if (bonus.collected) return;
    const c = this.ctx;
    const { w, h, color, label, points } = CONDIMENTS[bonus.kind];
    const bob = prefersReducedMotion ? 0 : 2.4 * Math.sin(state.time * 4 + bonus.x);
    const y = bonus.y - 4 + bob;
    c.fillStyle = '#111b17ac';
    ellipse(c, bonus.x, bonus.y, w * .74, 4); c.fill();
    c.save();
    c.shadowColor = color;
    c.shadowBlur = 6;
    this.sprite(bonus.kind, bonus.x, y, w, h);
    c.restore();
    tag(c, this.compact ? `+${points}` : `${label.toUpperCase()} +${points}`, bonus.x, y - h - 9, '#1d2620ed', color, this.compact ? 16 : 11);
  }

  drawCook(state) {
    const c = this.ctx;
    const p = state.player;
    const item = state.items.find(food => food.phase === 'rack' && food.row === p.y && Math.abs(p.x - food.x) < FOOD[food.kind].w * .49);
    const lift = item ? Math.min(25, FOOD[item.kind].h * .46) * Math.min(1, (FOOD[item.kind].w * .51 - Math.abs(p.x - item.x)) / 23) : 0;
    const bob = p.move && !prefersReducedMotion ? Math.sin(p.stride * 2) * 2.2 : 0;
    c.save();
    c.translate(p.x, p.y - lift + bob);
    if (p.hit > 0) { c.rotate(.18 * p.direction); c.globalAlpha = .47 + .25 * Math.sin(p.hit * 30); }
    else if (p.grace > 0 && !prefersReducedMotion) c.globalAlpha = .69 + .28 * Math.sin(p.grace * 22) ** 2;
    c.fillStyle = '#080e0c91'; ellipse(c, 0, 1, 28, 5); c.fill();
    c.scale(p.direction, 1);
    c.rotate(p.move && !p.ladder && !prefersReducedMotion ? Math.sin(p.stride) * .036 : 0);
    const h = p.ladder && !prefersReducedMotion ? 74 + Math.sin(p.stride) * 3 : 76;
    c.shadowColor = '#fbe8b950'; c.shadowBlur = 6;
    this.sprite('cook', 0, 0, p.ladder ? 54 : 60, h);
    c.restore();
    if (state.index === 0 && state.firstLanding === null && mode === 'playing' && p.x < 170) tag(c, 'COOK', p.x, p.y - 89, '#152723', '#aff4db', 11);
  }

  drawEnemy(state, enemy) {
    if (!enemy.active) return;
    const c = this.ctx;
    const scrub = enemy.kind === 'scrub';
    const y = enemy.y - 1;
    const w = 78;
    const h = scrub ? 84 : 88;
    c.save(); c.translate(enemy.x, y);
    if (enemy.recovery) {
      this.drawRecoveringEnemy(enemy, w, h);
      c.restore();
      return;
    }
    if (!prefersReducedMotion && !enemy.stun && !enemy.rest) c.translate(0, Math.sin(state.time * 23) * .8);
    c.fillStyle = '#090e0c81'; ellipse(c, 0, 0, w * .58, 6); c.fill();
    c.scale(enemy.direction, 1);
    c.shadowColor = scrub ? '#ff682759' : '#48f5d76f'; c.shadowBlur = 8;
    this.sprite(enemy.kind, 0, 0, w, h);
    c.restore();
    let marker = VILLAINS[enemy.kind].toUpperCase();
    if (scrub && !this.compact && !enemy.stun) marker += ' · EVIL EGG';
    if (enemy.stun) {
      marker = this.compact ? 'STALLED' : `${marker} · STALLED`;
    } else if (enemy.chasing) {
      marker = `${VILLAINS[enemy.kind].toUpperCase()} · CHASE ${enemy.direction > 0 ? '›' : '‹'}`;
    } else if (enemy.rest) {
      const next = scrub ? null : state.shift.cart.route[enemy.waypoint];
      const glyph = next && next[1] !== enemy.y ? (next[1] < enemy.y ? '↑' : '↓') : enemy.direction > 0 ? '›' : '‹';
      marker += ` ${glyph}`;
    }
    const ink = enemy.stun ? '#ffe4a6' : enemy.chasing ? '#ff987a' : scrub ? '#ffc190' : '#b7f492';
    tag(c, marker, enemy.x, y - h - 7, '#172622f2', ink, this.compact ? 15 : 11);
  }

  drawRecoveringEnemy(enemy, w, h) {
    const c = this.ctx;
    const elapsed = enemy.recovery.elapsed;
    const transit = elapsed < ENEMY_RETURN_TIME;
    const count = Math.max(1, Math.ceil(ENEMY_RETURN_TIME + ENEMY_REGEN_TIME - elapsed));
    const name = VILLAINS[enemy.kind].toUpperCase();
    c.save();
    if (!transit) {
      c.strokeStyle = '#a5f2d9af';
      c.lineWidth = 2;
      ellipse(c, 0, 1, w * .64, 8); c.stroke();
    } else if (!prefersReducedMotion) {
      const arc = Math.sin(elapsed / ENEMY_RETURN_TIME * Math.PI);
      c.translate(0, -20 * arc);
      c.rotate(.19 * arc);
    }
    c.globalAlpha = transit ? .66 : .37;
    c.scale(enemy.direction, 1);
    this.sprite(enemy.kind, 0, 0, w, h);
    c.restore();
    tag(c, transit ? `${name} · KO` : `${name} · REGEN ${count}`, 0, -h - 10, '#172622f2', transit ? '#ffcf8c' : '#a5f2d9', this.compact ? 15 : 11);
  }

  drawEffects(state) {
    const c = this.ctx;
    for (const puff of state.puffs) {
      const fade = 1 - puff.time / .44;
      for (let i = 0; i < 19; i++) {
        const x = puff.x + puff.direction * (15 + Math.min(puff.time * (240 + i * 24), PEPPER_REACH)) + Math.sin(i * 12) * 8;
        const y = puff.y + Math.sin(i * 6.6) * (5 + puff.time * 42);
        c.globalAlpha = Math.max(0, fade) * .50;
        c.fillStyle = i % 3 === 0 ? '#f4d590' : '#e9ddd0';
        circle(c, x, y, 2 + i % 4 * 1.35);
      }
      c.globalAlpha = 1;
    }
    for (const spark of state.sparks) {
      c.globalAlpha = Math.min(1, spark.time * 2.4);
      c.fillStyle = spark.color;
      c.fillRect(spark.x, spark.y, spark.time > .3 ? 3 : 2, 2);
    }
    c.globalAlpha = 1;
  }

  drawCallout(flash) {
    const c = this.ctx;
    c.globalAlpha = Math.min(1, flash.time * 3);
    tag(c, flash.text, WIDTH / 2, 27, '#12201eee', flash.color, 15);
    c.globalAlpha = 1;
  }
}

function ellipse(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
function rounded(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

function label(c, text, x, y, ink, size) {
  c.fillStyle = ink;
  c.font = `700 ${size}px Consolas, monospace`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, x, y + .5);
}

function tag(c, text, x, y, face, ink, size) {
  c.font = `700 ${size}px Consolas, monospace`;
  const w = c.measureText(text).width + (size >= 13 ? 25 : 15);
  const h = size + (size >= 13 ? 13 : 7);
  c.fillStyle = face;
  c.strokeStyle = ink;
  c.lineWidth = .75;
  rounded(c, x - w / 2, y - h / 2, w, h, 4); c.fill(); c.stroke();
  label(c, text, x, y, ink, size);
}
