"use strict";

function makeArt(canvas) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const twoPi = Math.PI * 2;
  const pictures = {};
  const ready = Promise.all(["toilet", "cowboy", "duck", "clog"].map((name) => {
    const image = new Image();
    pictures[name] = image;
    const loaded = new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
    });
    image.src = "assets/" + name + ".webp";
    return loaded;
  }));

  function oval(x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, twoPi);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function round(x, y, w, h, radius, color) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function shadow(x, y, w, h, strength = .26) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w, h);
    const shade = ctx.createRadialGradient(0, 0, .1, 0, 0, 1);
    shade.addColorStop(0, "rgba(61,38,28," + strength + ")");
    shade.addColorStop(1, "rgba(61,38,28,0)");
    oval(0, 0, 1, 1, shade);
    ctx.restore();
  }

  function ring(p, radius, tilt, fill) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, radius, radius * tilt, 0, 0, twoPi);
    ctx.fillStyle = fill >= 1 ? "#64e2dd21" : "#f8eed717";
    ctx.fill();
    ctx.strokeStyle = fill >= 1 ? "#0e7065ce" : "#486b62a8";
    ctx.lineWidth = 2;
    ctx.setLineDash(fill >= 1 ? [] : [8, 7]);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#fffdf3a6";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, radius - 3, (radius - 3) * tilt, 0, 0, twoPi);
    ctx.stroke();
    ctx.restore();
  }

  const matPattern = (() => {
    const texture = document.createElement("canvas");
    texture.width = 44;
    texture.height = 44;
    const brush = texture.getContext("2d");
    let seed = 923;
    for (let i = 0; i < 800; i++) {
      seed = (seed * 16807) % 2147483647;
      const x = seed % 44;
      seed = (seed * 16807) % 2147483647;
      brush.fillStyle = i % 2 ? "#e9fff326" : "#0d56362c";
      brush.fillRect(x, seed % 44, 1 + seed % 3, 1);
    }
    return ctx.createPattern(texture, "repeat");
  })();

  function mat({ x, y, w, h }) {
    shadow(x + w / 2 + 3, y + h / 2 + 8, w * .61, h * .70, .34);
    const woven = ctx.createLinearGradient(x, y, x + w, y + h);
    woven.addColorStop(0, "#96c0a7");
    woven.addColorStop(.54, "#78ae94");
    woven.addColorStop(1, "#59967e");
    round(x, y, w, h, 22, woven);
    round(x, y, w, h, 22, matPattern);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#efffdfac";
    ctx.beginPath();
    ctx.roundRect(x + 10, y + 10, w - 20, h - 20, 16);
    ctx.stroke();
    ctx.setLineDash([2, 4]);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#315a568a";
    ctx.beginPath();
    ctx.roundRect(x + 16, y + 16, w - 32, h - 32, 13);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function ripple(x, y, radius, tilt, angle, power, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, tilt);
    ctx.rotate(angle);
    ctx.globalAlpha = opacity;
    for (let i = 0; i < 3; i++) {
      const start = i * twoPi / 3;
      ctx.beginPath();
      for (let j = 0; j < 48; j++) {
        const a = j / 47;
        const r = 9 + radius * (.11 + a * .82);
        const phase = start + a * (3.0 + power * .075);
        const vx = Math.cos(phase) * r;
        const vy = Math.sin(phase) * r;
        if (j === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.lineCap = "round";
      ctx.lineWidth = 7 + power * .9;
      ctx.strokeStyle = "#13a5c9b5";
      ctx.stroke();
      ctx.lineWidth = 2 + power * .32;
      ctx.strokeStyle = "#b1ffff";
      ctx.stroke();
    }
    ctx.restore();
  }

  function wheel(x, y, radius, swivel) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(swivel);
    round(-2.1, -9, 4.2, 8, 1.6, "#8897a0");
    oval(0, 0, radius * .69, radius, "#24313a");
    oval(-.5, -.5, radius * .46, radius * .73, "#5f737a");
    oval(-.5, -1, radius * .27, radius * .38, "#cbd6d9");
    ctx.restore();
  }

  function toilet(p, clock, flash, dry, fill) {
    const image = pictures.toilet;
    const speed = Math.hypot(p.vx, p.vy);
    const t = flash?.age ?? 9;
    const snapAt = flash?.slamAt ?? 1;
    const crouch = t >= snapAt ? Math.max(0, 1 - (t - snapAt) / .24) : 0;
    const closing = t >= snapAt - .09 && t < snapAt + .22;
    const wobble = p.lean + Math.sin(clock * 29) * Math.min(speed / 200, 1) * .016;
    shadow(p.x + 7, p.y + 9, 59, 25, .44);
    ctx.save();
    ctx.translate(p.x, p.y - crouch * 5);
    ctx.rotate(wobble);
    wheel(-40, -1, 7, -wobble * 4 + .28);
    wheel(40, -3, 7, wobble * 4 - .28);
    const imgHeight = 129;
    const imgWidth = imgHeight * image.width / image.height;
    const clipBottom = .89;
    if (closing) {
      const tank = ctx.createLinearGradient(-43, -121, 39, -61);
      tank.addColorStop(0, "#fdfbff");
      tank.addColorStop(.7, "#e6ded9");
      tank.addColorStop(1, "#b5aead");
      round(-43, -109, 85, 54, 12, tank);
      round(-45, -111, 89, 14, 7, "#fbf4ec");
      const topCrop = .408;
      ctx.drawImage(image, 0, image.height * topCrop, image.width, image.height * (clipBottom - topCrop),
        -imgWidth / 2, 18 - imgHeight * (1 - topCrop), imgWidth, imgHeight * (clipBottom - topCrop));
      const bend = Math.min(1, Math.max(0, (t - snapAt + .09) / .1));
      oval(1, -48 - (1 - bend) * 14, 33, 18 + (1 - bend) * 17, "#c7c8ce");
      oval(0, -50 - (1 - bend) * 15, 33, 16 + (1 - bend) * 17, "#fffcf5");
      oval(-2, -54 - (1 - bend) * 15, 28, 11 + (1 - bend) * 15, "#f1eae6");
    } else {
      ctx.drawImage(image, 0, 0, image.width, image.height * clipBottom, -imgWidth / 2,
        18 - imgHeight, imgWidth, imgHeight * clipBottom);
    }
    wheel(-34, 13, 8, -wobble * 5 + Math.sin(clock * 34) * speed / 1200);
    wheel(35, 13, 8, wobble * 5 - Math.sin(clock * 34) * speed / 1200);
    if (t < .25 || dry > 0 || closing) {
      ctx.save();
      ctx.translate(-30, -80);
      ctx.rotate(t < .25 ? -.68 * Math.sin(Math.PI * Math.min(1, t / .25)) : Math.sin(dry * 72) * .27);
      round(-18, -2, 17, 4, 1.8, "#7a8d99");
      round(-17, -2, 16, 2, 1, "#fffafd");
      oval(0, 0, 5, 4, "#b0b5bd");
      ctx.restore();
    }
    if (t < snapAt - .10) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(4, -43, 25, 12, 0, 0, twoPi);
      ctx.clip();
      ripple(4, -43, 24, .54, -t * 19, (flash?.power ?? 1) * .5, .96);
      ctx.restore();
    }
    if (fill < 1 && !closing) {
      ctx.save();
      ctx.globalAlpha = .58;
      round(27, -98, 6, 23, 3, "#273b42");
      const level = Math.max(1, 20 * fill);
      round(28, -77 - level, 4, level, Math.min(2, level / 2), "#7ff5ff");
      ctx.restore();
    }
    ctx.restore();
  }

  function glint(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + size, y);
    ctx.quadraticCurveTo(x + 1, y + 1, x, y + size);
    ctx.quadraticCurveTo(x - 1, y + 1, x - size, y);
    ctx.quadraticCurveTo(x - 1, y - 1, x, y - size);
    ctx.quadraticCurveTo(x + 1, y - 1, x + size, y);
    ctx.fill();
  }

  function crown(x, y, size, angle, turn = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size * Math.max(.12, Math.abs(turn)), size);
    const gold = ctx.createLinearGradient(0, -16, 0, 13);
    gold.addColorStop(0, "#fffad2");
    gold.addColorStop(.45, "#ffdc57");
    gold.addColorStop(1, "#e3770e");
    ctx.beginPath();
    ctx.moveTo(-23, -8);
    ctx.lineTo(-12, -1);
    ctx.lineTo(-3, -15);
    ctx.lineTo(7, -1);
    ctx.lineTo(23, -10);
    ctx.lineTo(17, 14);
    ctx.quadraticCurveTo(0, 19, -17, 13);
    ctx.closePath();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "#7b3a20";
    ctx.lineJoin = "round";
    ctx.fillStyle = gold;
    ctx.fill();
    ctx.stroke();
    round(-17, 9, 34, 3, 1, "#ffe693");
    oval(0, 4, 4.3, 5.4, "#a5264e");
    oval(-1, 2, 1.9, 2.4, "#ffadb2");
    oval(-23, -9, 3.4, 3.4, "#ffef91");
    oval(-3, -15, 3.7, 3.7, "#fff4a7");
    oval(23, -10, 3.4, 3.4, "#ffdc68");
    ctx.restore();
  }

  function hat(id, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(id % 2 === 0 ? .24 : -.23);
    if (id % 3 === 0) {
      round(-11, -9, 22, 12, 6, "#3c6dbe");
      round(-13, -1, 26, 5, 2, "#82bcff");
      oval(0, -10, 4, 3.5, "#c7dcff");
    } else if (id % 3 === 1) {
      oval(0, 3, 16, 4, "#432454");
      round(-9, -10, 18, 13, 3.5, "#5a3270");
      round(-9, -1, 18, 3, 1, "#de70ab");
    } else {
      for (let i = 0; i < 5; i++) oval(Math.cos(i * 1.257) * 5, Math.sin(i * 1.257) * 5, 4.7, 4.7, "#fff3ec");
      oval(0, 0, 3.9, 3.9, "#f8ba49");
    }
    ctx.restore();
  }

  function character(e, clock, size = 1, spin = 0, frantic = false) {
    const boss = e.kind === "boss";
    const cowboy = e.kind === "cowboy";
    const image = pictures[cowboy ? "cowboy" : "clog"];
    const step = clock * (frantic ? 47 : boss ? 9 : 12) + e.phase;
    const bounce = Math.abs(Math.sin(step)) * (frantic ? 5 : boss ? 8 : 5);
    const walk = !e.surprise;
    if (!frantic) shadow(e.x + 3, e.y + 6, boss ? 60 : 32, boss ? 15 : 10, .4);
    ctx.save();
    ctx.translate(e.x, e.y - (walk ? bounce : 0));
    ctx.scale(size, size);
    ctx.rotate(spin + (walk ? Math.sin(step) * (frantic ? .17 : .076) : -.105));
    const imageHeight = boss ? 111 : cowboy ? 59 : 53;
    const imageWidth = imageHeight * image.width / image.height;
    const foot = 7;
    // The cropped legs are redrawn independently for a clear little waddle.
    const trunk = .88;
    ctx.drawImage(image, 0, 0, image.width, image.height * trunk,
      -imageWidth / 2, foot - imageHeight, imageWidth, imageHeight * trunk);
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1;
      const stepX = walk ? Math.sin(step) * sign * (frantic ? 5 : 3) : 0;
      const stepY = walk ? Math.cos(step) * sign * 2.5 : 0;
      const split = i ? .51 : 0;
      ctx.drawImage(image, image.width * split, image.height * trunk, image.width * .49, image.height * (1 - trunk),
        -imageWidth / 2 + imageWidth * split + stepX, foot - imageHeight * (1 - trunk) + stepY,
        imageWidth * .49, imageHeight * (1 - trunk));
    }
    if (!boss && !cowboy) hat(e.id, 4, -45);
    if (boss && (e.hits < 2 || e.surprise)) {
      if (!e.surprise) {
        const flick = Math.max(0, (e.hitFx ?? 0) - .04);
        crown(1, -imageHeight + 11 - flick * 10, 1, -.21 + flick * .5, Math.cos(flick * 13));
        if (flick) {
          glint(-38, -90, 12 * flick, "#fff5a0");
          glint(37, -105, 13 * flick, "#fff5a0");
        }
      } else {
        oval(-10, -59, 10.5, 13, "#fff9e7");
        oval(12, -61, 9.5, 12.5, "#fff9e7");
        oval(-7 + e.look * 3.7, -58, 4.8, 6.6, "#29191e");
        oval(15 + e.look * 3.7, -61, 4.7, 6.6, "#29191e");
        oval(9, -30, 8.6, 10, "#381818");
      }
    }
    ctx.restore();
  }

  function duck(d, clock, size = 1, spin = 0) {
    const image = pictures.duck;
    const rise = d.rise ?? 0;
    if (!d.caught) shadow(d.x + 4, d.y + 3, (29 + rise * .07) * size, 10 * size, .28);
    ctx.save();
    ctx.translate(d.x, d.y - rise);
    ctx.rotate(spin + Math.sin(clock * 6) * .09);
    ctx.scale(size, size);
    const h = 48;
    const w = h * image.width / image.height;
    ctx.drawImage(image, -w / 2, -h + 4, w, h);
    if (d.goggles) {
      ctx.rotate(-.20);
      round(-8, -27, 24, 3.5, 1, "#126983");
      oval(2, -26, 7.0, 7.3, "#094e62");
      oval(15, -28, 5.2, 6.0, "#094e62");
      oval(2, -26, 5.5, 5.6, "#69e5f5c7");
      oval(15, -28, 4.0, 4.6, "#7ae8f5b9");
      glint(1, -28, 2.7, "#fff");
    }
    ctx.restore();
  }

  function spawn(x, y, progress, tilt) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, progress * 1.55) * .88;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#287971";
    for (let i = 0; i < 2; i++) {
      const r = (7 + (progress * 37 + i * 15) % 35);
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * tilt * .52, 0, 0, twoPi);
      ctx.stroke();
    }
    glint(x, y - 7 - progress * 10, 7, "#fff8df");
    ctx.restore();
  }

  function textEffect(badge) {
    ctx.save();
    const scale = Math.min(1.05, .70 + Math.min(badge.age / .15, 1) * .35);
    ctx.translate(badge.x, badge.y - badge.age * 24);
    ctx.rotate(badge.angle);
    ctx.scale(scale, scale);
    ctx.globalAlpha = Math.min(1, (badge.life - badge.age) * 4);
    const size = badge.size;
    ctx.font = size + "px Lilita, Arial Black, sans-serif";
    ctx.lineJoin = "round";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = size * .18;
    ctx.strokeStyle = "#193d37";
    ctx.strokeText(badge.text, 1, 3);
    ctx.lineWidth = size * .095;
    ctx.strokeStyle = "#fff9e5";
    ctx.strokeText(badge.text, 0, 0);
    ctx.fillStyle = badge.color;
    ctx.fillText(badge.text, 0, 0);
    ctx.restore();
  }

  function particle(bit) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (bit.life - bit.age) * 4);
    if (bit.type === "confetti") {
      ctx.translate(bit.x, bit.y);
      ctx.rotate(bit.age * bit.spin);
      ctx.fillStyle = bit.color;
      ctx.fillRect(-bit.size / 2, -bit.size / 3, bit.size, bit.size * (.5 + .55 * Math.abs(Math.sin(bit.age * 7))));
    } else if (bit.type === "star") {
      glint(bit.x, bit.y, bit.size, bit.color);
    } else {
      oval(bit.x, bit.y, bit.size, bit.size * .83, bit.color);
      oval(bit.x - bit.size * .19, bit.y - bit.size * .28, bit.size * .32, bit.size * .31, "#fffefaaf");
    }
    ctx.restore();
  }

  function render(s, settings) {
    const { r, tilt, refill, matArea } = settings;
    const p = s.player;
    ctx.clearRect(0, 0, width, height);
    if (s.round >= 2) mat(matArea);
    ring(p, r, tilt, Math.min(1, s.tank / refill));
    if (s.flash && s.flash.age < s.flash.slamAt) {
      const f = s.flash;
      ripple(p.x, p.y - 3, r * (.79 + .30 * (1 - Math.min(1, f.age * 1.51))),
        tilt, -f.age * (7 + f.power * .82), f.power, Math.min(1, (f.slamAt - f.age) * 4));
    }
    if (s.spawnFx) for (const entry of s.spawnFx.spots) {
      spawn(entry[0], entry[1], 1 - s.spawnFx.left / .77, tilt);
    }
    if (s.crown) {
      const c = s.crown;
      shadow(c.x + 2, c.ground ?? c.y + 4, 22, 9, .2);
      crown(c.x, c.y, c.scale, c.angle);
    }
    const actors = s.enemies.filter((enemy) => !enemy.capture)
      .map((enemy) => ({ y: enemy.y, paint: () => character(enemy, s.clock, enemy.arrival) }));
    actors.push({ y: p.y, paint: () => toilet(p, s.clock, s.flash, s.dry, s.tank / refill) });
    if (!s.duck.caught) actors.push({ y: s.duck.y, paint: () => duck(s.duck, s.clock) });
    actors.sort((a, b) => a.y - b.y);
    for (const actor of actors) actor.paint();
    for (const e of s.enemies) if (e.capture) {
      character(e, s.clock, e.capture.scale, e.capture.rotation, !e.surprise);
    }
    if (s.duck.caught && s.duck.capture) duck(s.duck, s.clock, s.duck.capture.scale, s.duck.capture.rotation);
    for (const bit of s.bits) particle(bit);
    for (const badge of s.badges) textEffect(badge);
  }

  return { ready, render };
}
