// Run against a built preview. BASE_URL or the first argument can override the server.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const { chromium, webkit } = await import(process.env.PW_PATH ? pathToFileURL(process.env.PW_PATH).href : 'playwright');
const url = new URL('/story/#under-the-sink', process.argv[2] || process.env.BASE_URL || 'http://127.0.0.1:49831/');

async function checkLayout(page) {
  const problems = await page.locator('#under-the-sink').evaluate(root => {
    const nodes = [...root.querySelectorAll('.sink-cabinet, .sink-detail, button, [role=status]')];
    return [root, ...nodes].filter(el => {
      const bounds = el.getBoundingClientRect();
      return bounds.left < -1 || bounds.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1;
    }).map(el => el.outerHTML.slice(0, 75));
  });
  assert.deepEqual(problems, [], 'Overflow at ' + page.viewportSize().width + 'px: ' + problems);
}

// Read the actual SVG as it changes. No animation clock or production hooks are replaced.
function observe(root) {
  const parts = {};
  for (const el of root.querySelectorAll('[data-part]')) (parts[el.dataset.part] ??= []).push(el);
  const elements = name => parts[name];
  const attr = (name, key = 'transform') => elements(name)[0].getAttribute(key);
  const shown = name => Number(attr(name, 'opacity')) > .05;
  const pose = () => ['trap', 'bend', 'outlet', 'inlet', 'lift', 'band'].map(k => attr(k)).join('|');
  const initial = pose(), screw = attr('screw'), band = attr('band'), outlet = attr('outlet');
  const events = [];
  const previous = new Set();
  let lastMode;
  function record(name, on) {
    if (on && !previous.has(name)) events.push(name);
    if (on) previous.add(name);
    else previous.delete(name);
  }
  function sample() {
    const mode = root.dataset.mode;
    if (mode !== lastMode) previous.clear();
    lastMode = mode;
    if (mode === 'kick') {
      record('bump', elements('impact').every(el => Number(el.getAttribute('opacity')) > .1));
      record('leak', shown('seep'));
      record('tighten', shown('nut-mark'));
      if (shown('drip') && events.at(-1) === 'leak') events.push('drip');
    }
    if (mode === 'service') {
      record('loosen', elements('screw').every(el => el.getAttribute('transform') !== screw)
        && elements('band').every(el => el.getAttribute('transform') !== band));
      record('slide', attr('outlet') !== outlet);
      record('lower', elements('trap')[0].transform.baseVal.getItem(0).matrix.f > 1);
    }
    requestAnimationFrame(sample);
  }
  window.sinkProbe = { pose, initial, shown, events };
  sample();
}

async function check(engine, mobile) {
  const browser = await engine.launch(), errors = [];
  const viewport = mobile ? {width: 390, height: 844} : {width: 1440, height: 900};
  async function visit(javaScriptEnabled) {
    const page = await browser.newPage({ viewport, javaScriptEnabled, hasTouch: mobile, reducedMotion: 'reduce' });
    page.setDefaultTimeout(18000);
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => new URL(route.request().url()).origin === url.origin ? route.continue() : route.abort());
    await page.goto(url.href);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('#under-the-sink .sink-cabinet:visible').count(), 2);
    assert.equal(await page.locator('#under-the-sink [data-action]:visible').count(), javaScriptEnabled ? 3 : 0);
    await checkLayout(page);
    return page;
  }
  try {
    const fallback = await visit(false);
    assert.equal(await fallback.locator('[data-part="band"]').count(), 4);
    await fallback.close();

    const page = await visit(true);
    const root = page.locator('#under-the-sink');
    for (const width of mobile ? [320, 375, 430, 390] : [768, 1024, 1920, 1440]) {
      await page.setViewportSize({ width, height: viewport.height });
      await checkLayout(page);
    }
    const use = action => {
      const button = root.locator('[data-action="' + action + '"]');
      return mobile ? button.tap() : button.press('Enter');
    };
    const mode = () => root.getAttribute('data-mode');
    const box = part => root.locator('[data-part="' + part + '"]').boundingBox();
    if (mobile) {
      const buttons = root.locator('.sink-zoom');
      for (const index of [0, 1]) {
        const zoom = buttons.nth(index);
        const normal = await zoom.boundingBox();
        await zoom.tap();
        assert.equal(await zoom.getAttribute('aria-pressed'), 'true');
        assert((await zoom.boundingBox()).width > normal.width);
        await checkLayout(page);
        if (index === 0) await zoom.tap();
        else await use('reset');
        assert.equal(await root.locator('.sink-cabinet:visible').count(), 2);
      }
    }
    await root.evaluate(observe);
    assert.equal(await root.locator('[data-part="screw"]').count(), 4);
    assert.equal(await root.locator('[data-part="impact"]').count(), 2);

    // Reduced motion supplies the final poses for comparison with normal playback.
    const before = await box('trap'), bend = await box('bend');
    await use('kick');
    assert(await page.evaluate(() => ['stain', 'puddle', 'seep'].every(sinkProbe.shown)));
    await use('service');
    const removed = await page.evaluate(() => sinkProbe.pose());
    const after = await box('trap');
    assert(after.y > before.y && after.x < before.x && (await box('bend')).y > bend.y);
    await checkLayout(page);
    await use('service');
    assert.equal(await mode(), 'idle');
    assert(await page.evaluate(() => sinkProbe.pose() === sinkProbe.initial && sinkProbe.shown('stain')));
    await use('reset');
    assert(await page.evaluate(() => !sinkProbe.shown('stain') && !sinkProbe.shown('puddle')));

    // WebKit can acknowledge the preference before existing MediaQueryLists
    // deliver the change. Wait for the same signal used by the drawing.
    await page.evaluate(() => {
      const preference = matchMedia('(prefers-reduced-motion: reduce)');
      preference.addEventListener('change', event => { sinkProbe.motionReady = !event.matches; }, {once:true});
    });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForFunction(() => sinkProbe.motionReady);
    await page.evaluate(() => { sinkProbe.events.length = 0; });
    await use('kick');
    await page.waitForFunction(() => Number(document.querySelector('[data-part="stain"]').getAttribute('opacity')) >= .99);
    const events = await page.evaluate(() => sinkProbe.events.slice());
    const cycle = ['bump', 'leak', 'drip'];
    assert.deepEqual(events, [...cycle, 'tighten', ...cycle, 'tighten', ...cycle]);
    await use('reset');
    await use('service');
    await page.waitForFunction(pose => sinkProbe.pose() === pose, removed);
    const service = await page.evaluate(() => sinkProbe.events.filter(e => ['loosen', 'slide', 'lower'].includes(e)));
    assert.deepEqual(service, ['loosen', 'slide', 'lower']);
    await use('service');
    await page.locator('#under-the-sink[data-mode="idle"]').waitFor();
    assert(await page.evaluate(() => sinkProbe.pose() === sinkProbe.initial));

    // A kick during removal must first refit the trap. Reset cancels a fresh removal.
    await use('service');
    await page.waitForFunction(() => sinkProbe.pose() !== sinkProbe.initial);
    await use('kick');
    await page.locator('#under-the-sink[data-mode="kick"]').waitFor();
    await use('service');
    await page.waitForFunction(() => sinkProbe.pose() !== sinkProbe.initial);
    await use('reset');
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    assert.equal(await mode(), 'idle');
    assert(await page.evaluate(() => sinkProbe.pose() === sinkProbe.initial && !sinkProbe.shown('seep')));
    assert.deepEqual(errors, []);
    console.log(engine.name(), 'PASS', { viewport, events, service });
  } finally {
    await browser.close();
  }
}

await check(chromium, true);
await check(webkit, false);
