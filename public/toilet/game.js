"use strict";

(() => {
  const byId = (id) => document.getElementById(id);
  const machine = byId("machine");
  const board = byId("board");
  const play = byId("play");
  const pauseButton = byId("pause");
  const muteButton = byId("mute");
  const overlay = byId("overlay");
  const dialogAction = byId("dialog-action");
  const pad = byId("pad");
  const flushButton = byId("flush");
  const tankLabel = byId("tank-label");
  const tankFill = byId("tank-fill");
  const touchTank = byId("touch-tank");
  const inRange = byId("in-range");
  const bestCount = byId("best-count");
  const hint = byId("hint");
  const announcement = byId("announcement");
  const roundSteps = document.querySelector(".round-steps");
  const padButtons = [...pad.querySelectorAll("button")];
  const sound = makeSounds();
  const art = makeArt(board);

  const RADIUS = 130;
  const TILT = .83;
  const REFILL = 2.04;
  const MAT = { x: 568, y: 327, w: 233, h: 124 };
  const field = { left: 49, right: 911, top: 177, bottom: 608 };
  const titles = ["The Cowboy", "The Pileup", "King Clog"];
  const waves = [
    { round: 1, spots: [[156, 233], [238, 225], [330, 242], [724, 234], [803, 248]] },
    { round: 2, spots: [[163, 264], [195, 345], [794, 240], [842, 319]] },
    { round: 2, spots: [[158, 488], [226, 538], [305, 559], [719, 545], [793, 514], [854, 468]] },
    { round: 3, spots: [[157, 264], [249, 218], [759, 225], [840, 288], [491, 231, "boss"]] },
  ];
  const directions = new Set(["ArrowUp", "ArrowLeft", "ArrowRight", "ArrowDown"]);
  const keys = new Set();
  const padPointers = new Map();
  const flushPointers = new Set();
  const touch = matchMedia("(any-pointer: coarse), (max-width: 600px)");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const recordKey = "dylans-turbo-toilet-best";
  const muteKey = "dylans-turbo-toilet-muted";
  let best = Number(readSetting(recordKey)) || 0;
  let muted = readSetting(muteKey) === "true";
  let s;
  let mode = "menu";
  let pausedMode;
  let assetsReady = false;
  let priorTime = performance.now();
  let pressedFlushOnKeyboard = false;

  const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
  const distance = (x, y, target) => Math.hypot(target.x - x, (target.y - y) / TILT);
  const random = (a, b) => a + Math.random() * (b - a);
  const water = ["#59dffa", "#11a6d5", "#a8f9fc", "#ffffff", "#53babb"];
  const party = ["#ffcc43", "#5ef6d8", "#5ad4ff", "#ff8ab3", "#fff1af", "#8ee4a0"];

  function readSetting(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function saveSetting(key, value) {
    try { localStorage.setItem(key, String(value)); } catch { /* Play remains available in private contexts. */ }
  }

  function setText(node, value) {
    if (node.textContent !== String(value)) node.textContent = value;
  }

  function updateSoundButton() {
    sound.mute(muted);
    muteButton.setAttribute("aria-pressed", String(muted));
    setText(byId("mute-label"), muted ? "Sound off" : "Sound on");
  }

  function screen(next) {
    mode = next;
    machine.dataset.screen = next;
    pauseButton.hidden = next === "menu" || next === "victory";
    setText(pauseButton.lastElementChild, next === "paused" ? "Resume" : "Pause");
    pauseButton.firstElementChild.className = next === "paused" ? "play-icon" : "pause-icon";
    overlay.hidden = next !== "paused" && next !== "victory";
  }

  function newGame() {
    s = {
      round: 0, max: 0, clock: 0, serial: 0, bits: [], badges: [], display: "", displayFor: 0,
      celebration: 0,
    };
    byId("menu").hidden = true;
    byId("game").hidden = false;
    startRound(1);
    sound.start();
    priorTime = performance.now();
  }

  function startRound(number) {
    const goggles = s.duck?.goggles ?? false;
    Object.assign(s, {
      round: number, time: 0, tank: REFILL, flash: null, dry: 0, bump: 0,
      enemies: [], player: { x: 459, y: 390, vx: 0, vy: 0, lean: 0 },
      duck: { x: number === 1 ? 306 : 698, y: number === 1 ? 414 : 216, rise: 0, goggles },
      wave: 0, delay: number === 1 ? Infinity : .95, spawnFx: null, crown: null,
      first: number === 1, clear: 0, badges: [],
    });
    if (s.first) addEnemy(531, 399, "cowboy", true);
    clearControls();
    screen("playing");
    roundSteps.setAttribute("aria-label", "Round " + number + " of 3");
    [...roundSteps.children].forEach((i, j) => {
      i.className = j + 1 === number ? "current" : j + 1 < number ? "done" : "";
    });
    setText(byId("round-title"), titles[number - 1]);
    setText(announcement, "Round " + number + ". " + titles[number - 1]);
    s.display = "";
    s.displayFor = 0;
    if (number === 2) say("The bathmat is slippery!", 2.8);
    if (number === 3) say("King Clog takes 3 good flushes!", 3.7);
    board.focus({ preventScroll: true });
    hud();
  }

  function addEnemy(x, y, kind = "poop", instant = false) {
    const id = s.serial++;
    s.enemies.push({
      x, y, kind, id, phase: (id * 2.41) % 6.283, hits: 0, hitFx: 0,
      arrival: instant ? 1 : .28, dx: 0, dy: 0, look: 0,
    });
  }

  function say(message, length = 1.7) {
    s.display = message;
    s.displayFor = length;
    setText(announcement, message);
  }

  function groupInRange() {
    return s.enemies.filter((e) => !e.capture && distance(s.player.x, s.player.y, e) <= RADIUS);
  }

  function hud() {
    const ready = s.tank >= REFILL;
    const first = s.first && !s.enemies[0]?.capture;
    setText(tankLabel, ready ? "Tank ready" : "Refilling…");
    tankFill.style.transform = "scaleX(" + Math.min(1, s.tank / REFILL).toFixed(3) + ")";
    tankLabel.parentElement.classList.toggle("ready", ready);
    tankLabel.parentElement.classList.toggle("empty", !ready);
    flushButton.classList.toggle("refilling", !ready);
    flushButton.classList.toggle("tutorial", Boolean(first && ready && mode === "playing"));
    setText(touchTank, ready ? "Ready" : "Refilling");
    setText(inRange, groupInRange().length);
    setText(bestCount, s.max);
    const copy = first && ready ? (touch.matches ? "Tap FLUSH!" : "Press Space to flush!") : s.displayFor > 0 ? s.display : "";
    hint.hidden = !copy || mode === "victory" || mode === "paused";
    if (copy) setText(hint, copy);
    hint.classList.toggle("is-first", first);
  }

  function newBadge(text, x, y, size, color, life = 1) {
    const safeInset = Math.min(255, text.length * size * .27);
    s.badges.push({
      text, x: clamp(x, safeInset + 6, board.width - safeInset - 6), y: clamp(y, 118, 573),
      size, color, life, age: 0, angle: random(-.07, .07),
    });
  }

  function burst(type, x, y, amount, kick = 1) {
    if (reduceMotion.matches) amount = Math.ceil(amount / 3);
    for (let i = 0; i < amount; i++) {
      const angle = random(0, Math.PI * 2);
      const strength = random(27, 165) * kick;
      const palette = type === "water" ? water : party;
      s.bits.push({
        type, x, y, age: 0, life: type === "confetti" ? random(1.6, 3.5) : random(.25, .83),
        vx: Math.cos(angle) * strength, vy: Math.sin(angle) * strength - (type === "confetti" ? 90 : 38),
        size: random(2.5, type === "water" ? 6 : 11), color: palette[i % palette.length], spin: random(-9, 9),
      });
    }
  }

  function startCapture(e, time, delay = 0) {
    const p = s.player;
    e.capture = {
      age: 0, delay, duration: time, radius: distance(p.x, p.y, e),
      angle: Math.atan2((e.y - p.y) / TILT, e.x - p.x), rotation: 0, scale: 1,
    };
  }

  function hitKing(e) {
    const p = s.player;
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    const length = Math.max(1, Math.hypot(dx, dy));
    e.hits++;
    e.hitFx = .85;
    if (e.hits === 3) {
      e.surprise = true;
      e.look = Math.sign(p.x - e.x);
      if (s.crown) {
        s.crown.zip = { fromX: s.crown.x, fromY: s.crown.y, age: 0 };
      }
      newBadge("UH-OH!", e.x, e.y - 140, 43, "#ffc744", .86);
      say("King Clog is going down!");
      sound.crown(2);
      return;
    }
    const pushX = length <= 1 ? 1 : dx / length;
    e.dx = pushX * (e.hits === 1 ? 187 : 250);
    e.dy = dy / length * (e.hits === 1 ? 150 : 205);
    if (e.hits === 2) {
      const side = e.x > 568 ? -1 : 1;
      s.crown = {
        x: e.x, y: e.y - 96, nearX: e.x, nearY: e.y - 96,
        farX: clamp(e.x + side * 162, 67, 880), farY: clamp(e.y - 28, 192, 573),
        age: 0, scale: 1, angle: 0, ground: e.y,
      };
    }
    burst("star", e.x, e.y - 92, 17, 1);
    newBadge(e.hits === 1 ? "CROWN SPIN!" : "CROWN OFF!", e.x, e.y - 138, 41, "#ffcd55", 1.12);
    say(e.hits === 1 ? "King Clog • 2 flushes to go" : "King Clog • 1 flush to go", 2);
    sound.crown(e.hits);
  }

  function flush() {
    if (mode !== "playing") return;
    if (s.tank < REFILL) {
      s.dry = .28;
      sound.dry();
      newBadge("RATTLE!", s.player.x, s.player.y - 109, 29, "#ffe6ab", .56);
      return;
    }
    const p = s.player;
    const targets = groupInRange();
    const king = targets.find((e) => e.kind === "boss");
    if (king) hitKing(king);
    const catches = targets.filter((e) => e.kind !== "boss" || e.hits === 3);
    catches.sort((a, b) => distance(p.x, p.y, a) - distance(p.x, p.y, b));
    let finish = .46;
    catches.forEach((enemy, i) => {
      const delay = enemy.surprise ? .25 : 0;
      const time = .49 + Math.min(.29, i * .051);
      startCapture(enemy, time, delay);
      enemy.capture.note = i;
      finish = Math.max(finish, time + delay);
    });
    const duck = s.duck;
    if (!duck.caught && !duck.jump && distance(p.x, p.y, duck) <= RADIUS) {
      duck.caught = true;
      startCapture(duck, .63);
      finish = Math.max(finish, .63);
    }
    const amount = catches.length;
    const power = Math.max(amount, king ? 3 : 1);
    s.flash = { age: 0, power, amount, slamAt: finish + .045, shut: false };
    s.tank = 0;
    s.max = Math.max(s.max, amount);
    if (s.max > best) {
      best = s.max;
      saveSetting(recordKey, best);
    }
    burst("water", p.x, p.y - 48, 9 + power * 3, .65 + power * .09);
    sound.flush(power);
    if (amount >= 2) setText(announcement, amount + " poops in one flush!");
  }

  function capturePosition(e, dt) {
    const c = e.capture;
    c.age += dt;
    if (c.age < c.delay) return false;
    const t = clamp((c.age - c.delay) / c.duration, 0, 1);
    const spin = c.angle - t * (7 + t * 2.4);
    const radius = c.radius * (1 - t) ** .94;
    e.x = s.player.x + Math.cos(spin) * radius;
    e.y = s.player.y + Math.sin(spin) * radius * TILT - t * 40;
    c.scale = Math.max(.015, 1 - t ** (e.surprise ? 1.75 : 2.1));
    c.rotation = -t * (e.surprise ? 4.1 : 2.8);
    return t >= 1;
  }

  function updateDuck(dt) {
    const d = s.duck;
    if (d.caught) {
      if (!capturePosition(d, dt)) return;
      const side = s.player.x > 594 ? -1 : 1;
      d.caught = false;
      d.capture = null;
      d.goggles = true;
      d.jump = {
        fromX: s.player.x, fromY: s.player.y - 43, age: 0,
        toX: clamp(s.player.x + side * 184, 58, 896),
        toY: clamp(s.player.y + 33, 197, 576),
      };
      sound.squeak();
      newBadge("SQUEAK!", s.player.x + side * 111, s.player.y - 118, 32, "#ffda64", .91);
      return;
    }
    if (d.jump) {
      const j = d.jump;
      j.age += dt;
      const t = Math.min(1, j.age / .59);
      d.rise = Math.sin(Math.PI * t) * 112;
      d.x = j.fromX + (j.toX - j.fromX) * t;
      d.y = j.fromY + (j.toY - j.fromY) * t;
      if (t >= 1) {
        burst("water", d.x, d.y, 9, .48);
        d.jump = null;
      }
      return;
    }
    d.x = clamp(d.x + Math.sin(s.clock * 1.5) * 13 * dt, 59, 895);
    d.y = clamp(d.y + Math.cos(s.clock * 1.1) * 10 * dt, 201, 575);
  }

  function updateCrown(dt) {
    const c = s.crown;
    if (!c) return;
    if (c.zip) {
      const zip = c.zip;
      zip.age += dt;
      const t = Math.min(1, zip.age / .55);
      c.x = zip.fromX + (s.player.x - zip.fromX) * t;
      c.y = zip.fromY + (s.player.y - 42 - zip.fromY) * t - Math.sin(t * Math.PI) * 43;
      c.angle += 13 * dt;
      c.scale = 1 - t;
      if (t >= 1) {
        burst("star", c.x, c.y, 9, .58);
        s.crown = null;
      }
      return;
    }
    c.age += dt;
    const t = Math.min(1, c.age / .68);
    c.x = c.nearX + (c.farX - c.nearX) * t;
    c.ground = c.nearY + (c.farY - c.nearY) * t;
    c.y = c.ground - Math.sin(t * Math.PI) * 86;
    c.angle = .35 + t * Math.PI * 4;
  }

  function updateWaves(dt) {
    if (!Number.isFinite(s.delay)) return;
    s.delay -= dt;
    const index = s.round === 1 ? 0 : s.round === 2 ? 1 + s.wave : 3;
    const wave = waves[index];
    if (s.delay <= .77 && !s.spawnFx) {
      s.spawnFx = { left: .77, spots: wave.spots };
      if (s.round === 2 && s.wave === 1) say("Six more incoming! Get them together.", 2.7);
    }
    if (s.spawnFx) s.spawnFx.left = Math.max(0, s.delay);
    if (s.delay > 0) return;
    s.wave++;
    for (const [x, y, kind] of wave.spots) addEnemy(x, y, kind);
    s.delay = s.round === 2 && s.wave === 1 ? 7.6 : Infinity;
    s.spawnFx = null;
  }

  function directionDown(key) {
    return keys.has(key) || [...padPointers.values()].includes(key);
  }

  function movePlayer(dt) {
    const p = s.player;
    const x = Number(directionDown("ArrowRight")) - Number(directionDown("ArrowLeft"));
    const y = Number(directionDown("ArrowDown")) - Number(directionDown("ArrowUp"));
    const dx = Math.max(1, Math.hypot(x, y));
    const onMat = s.round >= 2 && p.x >= MAT.x && p.x <= MAT.x + MAT.w && p.y >= MAT.y && p.y <= MAT.y + MAT.h;
    const responsiveness = 1 - Math.exp(-dt * (onMat ? 7 : 21));
    p.vx += (x * 282 / dx - p.vx) * responsiveness;
    p.vy += (y * 249 / dx - p.vy) * responsiveness;
    p.x = clamp(p.x + p.vx * dt, field.left, field.right);
    p.y = clamp(p.y + p.vy * dt, field.top, field.bottom);
    p.lean += (p.vx * .00054 + x * .051 - p.lean) * Math.min(1, dt * 12);
  }

  function moveEnemy(e, dt) {
    const p = s.player;
    const boss = e.kind === "boss";
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const length = Math.max(.01, Math.hypot(dx, dy));
    const pace = boss ? 61 : e.kind === "cowboy" ? 43 : 72 + (e.id % 4) * 7;
    let nudgeX = 0;
    let nudgeY = 0;
    for (const neighbor of s.enemies) {
      if (neighbor === e || neighbor.capture) continue;
      const nx = e.x - neighbor.x;
      const ny = e.y - neighbor.y;
      const near = Math.max(1, Math.hypot(nx, ny));
      const personalSpace = boss || neighbor.kind === "boss" ? 49 : 35;
      if (near < personalSpace) {
        const away = (personalSpace - near) * 3.6;
        nudgeX += nx / near * away;
        nudgeY += ny / near * away;
      }
    }
    const steer = Math.sin(s.clock * 7 + e.phase) * 12;
    e.x = clamp(e.x + (dx / length * pace - dy / length * steer + nudgeX + e.dx) * dt,
      field.left + 5, field.right - 5);
    e.y = clamp(e.y + (dy / length * pace * TILT + dx / length * steer + nudgeY + e.dy) * dt,
      field.top + (boss ? 55 : 0), field.bottom);
    const friction = Math.exp(-dt * 4.7);
    e.dx *= friction;
    e.dy *= friction;
    e.arrival = Math.min(1, e.arrival + dt * 4.4);
    e.hitFx = Math.max(0, e.hitFx - dt);
    if (length < (boss ? 42 : 24) && s.bump <= 0 && !s.first) {
      s.bump = 1.08;
      const impact = boss ? 103 : 76;
      const fromX = length < 1 ? 1 : dx / length;
      p.vx += fromX * impact;
      p.vy += dy / length * impact * .8;
      p.x = clamp(p.x + fromX * 8, field.left, field.right);
      p.y = clamp(p.y + dy / length * 7, field.top, field.bottom);
      e.dx = -fromX * 84;
      e.dy = -dy / length * 84;
      sound.bump();
      if (!s.flash || s.flash.shut) newBadge("PFFT!", p.x + 41, p.y - 39, 26, "#e0f6a2", .54);
    }
  }

  function updateEffects(dt) {
    for (const bit of s.bits) {
      bit.age += dt;
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.vy += (bit.type === "confetti" ? 86 : 139) * dt;
    }
    for (const badge of s.badges) badge.age += dt;
    s.bits = s.bits.filter((bit) => bit.age < bit.life);
    s.badges = s.badges.filter((badge) => badge.age < badge.life);
    s.displayFor = Math.max(0, s.displayFor - dt);
  }

  function slam() {
    const f = s.flash;
    const p = s.player;
    f.shut = true;
    sound.lid(f.power >= 4);
    if (f.amount >= 5) {
      newBadge("KA-WHOOOSH!", p.x, p.y - 139, 63, "#ffce41", 1.34);
      newBadge(f.amount + " IN ONE FLUSH!", p.x, p.y + 55, 42, "#70e8e0", 1.39);
      burst("confetti", p.x, p.y - 64, 42, 1.4);
      burst("water", p.x, p.y - 58, 29, 1.3);
    } else if (f.amount >= 2) {
      newBadge(f.amount + (f.amount >= 3 ? "× WHOOSH!" : "× PLOP!"), p.x, p.y - 139, 49, "#87f6fa", 1.18);
      burst("water", p.x, p.y - 54, 17, 1);
    } else if (f.amount === 1) {
      newBadge("PLOP!", p.x, p.y - 125, 44, "#b5fff3", .9);
    } else if (f.power < 3 && !s.duck.jump) {
      newBadge("SPLASH!", p.x, p.y - 118, 31, "#b5fff3", .75);
    }
  }

  function advanceRound() {
    clearControls();
    s.clear = 1.55;
    if (s.round < 3) {
      screen("cleared");
      say("Round " + s.round + " cleared!", 1.65);
      sound.clear();
      burst("confetti", 131, 285, 25, 1.13);
      burst("confetti", 833, 285, 25, 1.13);
    } else {
      screen("victory");
      roundSteps.setAttribute("aria-label", "All 3 rounds cleared");
      roundSteps.lastElementChild.className = "done";
      hint.hidden = true;
      s.celebration = 0;
      configDialog("Dylan, you flushed King Clog!", "Play Again", true);
      sound.victory();
      burst("confetti", 152, 290, 59, 1.54);
      burst("confetti", 811, 290, 59, 1.54);
    }
  }

  function updatePlay(dt) {
    s.tank = Math.min(REFILL, s.tank + dt);
    s.bump = Math.max(0, s.bump - dt);
    s.dry = Math.max(0, s.dry - dt);
    movePlayer(dt);
    updateWaves(dt);
    updateDuck(dt);
    updateCrown(dt);
    s.enemies = s.enemies.filter((e) => {
      if (!e.capture) {
        moveEnemy(e, dt);
        return true;
      }
      if (!capturePosition(e, dt)) return true;
      sound.plop(e.capture.note);
      burst("water", s.player.x, s.player.y - 42, e.kind === "boss" ? 23 : 8, e.kind === "boss" ? 1.25 : .65);
      if (s.first) {
        s.first = false;
        s.delay = 1.16;
        say("Here comes the gang!", 2.25);
      }
      return false;
    });
    if (s.flash) {
      s.flash.age += dt;
      if (!s.flash.shut && s.flash.age >= s.flash.slamAt) slam();
      if (s.flash.age > s.flash.slamAt + .49) s.flash = null;
    }
    const needed = s.round === 2 ? 2 : 1;
    if (s.wave === needed && s.enemies.length === 0 && !s.flash) advanceRound();
    if (s.round === 2 && s.wave === 1 && !s.enemies.length) s.delay = Math.min(s.delay, 1.55);
  }

  function tick(time) {
    const dt = clamp((time - priorTime) / 1000, 0, .034);
    priorTime = time;
    if (s && assetsReady && mode !== "menu" && mode !== "paused") {
      s.clock += dt;
      updateEffects(dt);
      if (mode === "playing") updatePlay(dt);
      else if (mode === "cleared") {
        if ((s.clear -= dt) <= 0) startRound(s.round + 1);
      } else if (mode === "victory") {
        const previous = s.celebration;
        s.celebration += dt;
        s.tank = Math.min(REFILL, s.tank + dt);
        if (s.celebration < 6 && Math.floor(previous * 2) < Math.floor(s.celebration * 2)) {
          burst("confetti", random(88, 870), 125, 12, 1.26);
        }
      }
      hud();
      art.render(s, { r: RADIUS, tilt: TILT, refill: REFILL, matArea: MAT });
    }
    requestAnimationFrame(tick);
  }

  function configDialog(title, action, won) {
    setText(byId("dialog-title"), title);
    setText(byId("action-label"), action);
    byId("results").hidden = !won;
    byId("victory-duck").hidden = !won;
    if (won) {
      setText(byId("run-best"), s.max);
      setText(byId("record"), best);
    }
    dialogAction.focus({ preventScroll: true });
  }

  function pause() {
    if (mode !== "playing" && mode !== "cleared") return;
    pausedMode = mode;
    clearControls();
    screen("paused");
    hint.hidden = true;
    configDialog("Paused", "Resume", false);
  }

  function resume() {
    if (mode !== "paused") return;
    clearControls();
    sound.unlock();
    priorTime = performance.now();
    screen(pausedMode);
    hud();
    board.focus({ preventScroll: true });
  }

  function clearControls() {
    keys.clear();
    pressedFlushOnKeyboard = false;
    for (const pointer of padPointers.keys()) {
      if (pad.hasPointerCapture(pointer)) pad.releasePointerCapture(pointer);
    }
    for (const pointer of flushPointers) {
      if (flushButton.hasPointerCapture(pointer)) flushButton.releasePointerCapture(pointer);
    }
    padPointers.clear();
    flushPointers.clear();
    updatePad();
    flushButton.classList.remove("pressed");
  }

  function updatePad() {
    for (const b of padButtons) b.classList.toggle("pressed", directionDown(b.dataset.direction));
  }

  function depressPad(e) {
    const at = document.elementFromPoint(e.clientX, e.clientY);
    const target = at?.closest("[data-direction]");
    padPointers.set(e.pointerId, target && pad.contains(target) ? target.dataset.direction : "");
    updatePad();
  }

  function releasePad(e) {
    if (padPointers.delete(e.pointerId)) updatePad();
  }

  pad.addEventListener("pointerdown", (e) => {
    if (mode !== "playing" || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    pad.setPointerCapture(e.pointerId);
    depressPad(e);
  });
  pad.addEventListener("pointermove", (e) => {
    if (padPointers.has(e.pointerId)) depressPad(e);
  });
  for (const eventName of ["pointerup", "pointercancel", "lostpointercapture"]) {
    pad.addEventListener(eventName, releasePad);
  }

  flushButton.addEventListener("pointerdown", (e) => {
    if (mode !== "playing" || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    flushButton.setPointerCapture(e.pointerId);
    const firstPress = flushPointers.size === 0;
    flushPointers.add(e.pointerId);
    flushButton.classList.add("pressed");
    if (firstPress) flush();
  });

  function releaseFlush(e) {
    flushPointers.delete(e.pointerId);
    if (!flushPointers.size) flushButton.classList.remove("pressed");
  }

  flushButton.addEventListener("pointermove", (e) => {
    if (flushPointers.has(e.pointerId) && !flushButton.contains(document.elementFromPoint(e.clientX, e.clientY))) {
      releaseFlush(e);
    }
  });
  for (const eventName of ["pointerup", "pointercancel", "lostpointercapture"]) {
    flushButton.addEventListener(eventName, releaseFlush);
  }
  flushButton.addEventListener("click", (e) => {
    if (e.detail === 0) flush();
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Escape" && mode !== "menu" && mode !== "victory") {
      e.preventDefault();
      if (!e.repeat) {
        if (mode === "paused") resume();
        else pause();
      }
      return;
    }
    if (e.code === "Tab" && !overlay.hidden) {
      e.preventDefault();
      dialogAction.focus();
      return;
    }
    if (mode === "menu" || mode === "victory") return;
    if (directions.has(e.code)) {
      e.preventDefault();
      if (mode === "playing" && !e.repeat) {
        keys.add(e.code);
        updatePad();
      }
    }
    if (e.code === "Space" && (mode !== "paused" || e.target === board)) {
      if (e.target === muteButton || e.target === pauseButton) return;
      e.preventDefault();
      if (mode === "playing" && !e.repeat && !pressedFlushOnKeyboard) {
        pressedFlushOnKeyboard = true;
        flush();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") pressedFlushOnKeyboard = false;
    if (keys.delete(e.code)) updatePad();
  });
  window.addEventListener("blur", () => {
    clearControls();
    pause();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearControls();
      pause();
    }
  });

  play.addEventListener("click", () => {
    sound.unlock();
    newGame();
  });
  dialogAction.addEventListener("click", () => {
    if (mode === "victory") {
      sound.unlock();
      newGame();
    } else resume();
  });
  muteButton.addEventListener("click", () => {
    muted = !muted;
    updateSoundButton();
    saveSetting(muteKey, muted);
    if (mode === "playing") {
      if (!muted) sound.unlock();
      board.focus({ preventScroll: true });
    }
  });
  pauseButton.addEventListener("click", () => {
    if (mode === "paused") resume();
    else pause();
  });

  updateSoundButton();
  art.ready.then(() => {
    assetsReady = true;
  }).catch(() => {
    play.disabled = true;
    setText(play, "Reload to play");
  });
  requestAnimationFrame(tick);
})();
