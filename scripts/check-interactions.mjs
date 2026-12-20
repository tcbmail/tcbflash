// Run against a built local preview. Set BASE_URL or pass the URL as the first
// argument. PW_PATH optionally points to an existing playwright/index.mjs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { blocksFor, legacyDestinations, pages, plainBlock } from './editorial-pages.mjs';
import { chapters } from './cinema.mjs';

const base = new URL(process.argv[2] || process.env.BASE_URL || 'http://127.0.0.1:49829/');
const pw = await import(process.env.PW_PATH ? pathToFileURL(process.env.PW_PATH).href : 'playwright');
const url = path => new URL(path, base).href;
const tidy = text => text.trim().replace(/\s+/g, ' ');
const active = async (page, selector) => page.locator(selector).evaluate(el => document.activeElement === el);

async function open(browser, options, errors) {
  const page = await browser.newPage({ baseURL: base.href, ...options });
  page.setDefaultTimeout(8000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  // No navigation, submission or request should ever leave the preview.
  await page.route('**/*', route => {
    if (new URL(route.request().url()).origin === base.origin) return route.continue();
    errors.push('External request: ' + route.request().url());
    return route.abort();
  });
  await page.addInitScript(() => {
    const fake = {
      writes: [],
      async writeText(value) {
        if (this.blocked) throw new Error('Test clipboard unavailable');
        this.writes.push(value);
      },
    };
    Object.defineProperty(navigator, 'clipboard', { value: fake });
    window.testClipboard = fake;
  });
  return page;
}

async function touchDrag(page, range, from, to) {
  // Playwright's high-level touchscreen supports taps. CDP sends a real
  // touch sequence through Chromium's native range input for the drag.
  await range.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await range.boundingBox();
  const session = await page.context().newCDPSession(page);
  const send = (type, ratio) => session.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + width * ratio, y: y + height / 2 }],
  });
  await send('touchStart', from);
  for (let i = 1; i <= 8; i++) await send('touchMove', from + (to - from) * i / 8);
  await send('touchEnd');
  await session.detach();
}

async function menu(page) {
  const button = page.locator('.menu'), nav = page.locator('#main-nav');
  assert(await nav.isHidden());
  await button.tap();
  assert.equal(await button.getAttribute('aria-expanded'), 'true');
  assert(await nav.isVisible());
  await page.keyboard.press('Escape');
  assert(await nav.isHidden() && await active(page, '.menu'));
  await button.tap();
  await button.tap();
  assert(await nav.isHidden());
}

async function reel(page, chromium) {
  const slider = page.locator('.ruler input'), play = page.locator('.transport');
  assert.equal(await slider.inputValue(), '0');
  assert.equal(await page.locator('[data-scene]').count(), 9);
  if (chromium) {
    await touchDrag(page, slider, .03, .92);
    assert(Number(await slider.inputValue()) >= 8, 'Touch drag did not advance the reel');
  }
  await slider.press('Home');
  await slider.press('ArrowRight');
  assert.equal(await slider.inputValue(), '1');
  await slider.press('End');
  assert.equal(await slider.inputValue(), '9');
  await slider.press('Escape');
  assert(await page.locator('.title-frame h1').isVisible() && await active(page, '.transport'));
  await play.press('Enter');
  await page.getByRole('button', { name: 'Pause reel', exact: true }).waitFor();
  await page.waitForFunction(() => document.querySelector('.ruler input').value === '2');
  await play.tap();
  assert.equal(await play.getAttribute('aria-label'), 'Play reel');
  const paused = await page.locator('.timecode').textContent();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await page.locator('.timecode').textContent(), paused, 'Paused timecode advanced');
  for (const [i, [id, label, title, , path]] of chapters.entries()) {
    const frame = page.locator('[data-scene="' + (i + 1) + '"]');
    assert.equal(await frame.getAttribute('aria-label'), '0' + (i + 1) + ' ' + label + ' — ' + title);
    await frame.tap();
    assert.equal(await frame.getAttribute('aria-pressed'), 'true');
    assert.equal(await slider.getAttribute('aria-valuetext'), title);
    assert(await page.locator('.frame-label').isVisible(), 'Chapter image disclosure is hidden');
    assert.match(await page.locator('.frame-label').textContent(), /Illustration/i);
    assert.equal(await page.locator('.scene-copy h2').textContent(), title);
    assert.equal(await page.locator('.scene-copy .eyebrow').textContent(), label);
    assert.equal(await page.locator('.scene-copy a').evaluate(a => a.href), url(path));
    await page.waitForFunction(id => {
      const img = document.querySelector('.scenes img:last-child');
      return img?.src.includes('/' + id + '-') && img.naturalWidth > 240 && +getComputedStyle(img).opacity > 0;
    }, id);
  }
  await page.locator('.reset').tap();
  assert.equal(await slider.inputValue(), '0');
  assert(await active(page, '.title-frame .explore'));
  await page.locator('[data-scene="3"]').tap();
  await page.locator('.scene-copy .explore').tap();
  await page.waitForURL(url('/story/#london'));
  await page.locator('#london').waitFor();
}

async function alternator(page, chromium) {
  const range = page.locator('#alternator-spread');
  await page.locator('.alt-stage').evaluate(el => el.scrollIntoView({ block: 'center' }));
  await page.waitForFunction(() => {
    const value = document.querySelector('#alternator-spread').valueAsNumber;
    return value > 0 && value < 100;
  });
  await page.waitForFunction(() => document.querySelector('#alternator-spread').value === '100');
  const pulley = page.locator('.alt-piece').last();
  const apart = await pulley.boundingBox();
  await page.locator('#alternator-toggle').tap();
  await page.waitForFunction(() => document.querySelector('#alternator-spread').value === '0');
  const together = await pulley.boundingBox();
  assert(Math.hypot(apart.x - together.x, apart.y - together.y) > 80, 'Pulley did not move');
  if (chromium) {
    await touchDrag(page, range, .03, .75);
    assert(Number(await range.inputValue()) > 60, 'Touch drag did not separate the parts');
  }
  await range.press('Home');
  await range.press('ArrowRight');
  assert.equal(await range.inputValue(), '1');
  await range.press('End');
  assert.equal(await range.getAttribute('aria-valuetext'), 'Apart');
}

async function editingRoom(page) {
  await page.goto('/');
  const cuts = [];
  for (const seconds of [1, 2]) {
    const button = page.locator('[data-cut="' + seconds + '"]');
    // Time the visible cut in the browser, independently of its timecode text.
    await button.evaluate(el => el.addEventListener('click', () => {
      const sample = document.querySelector('.sample');
      const start = performance.now();
      window.cutDuration = null;
      const observer = new MutationObserver(() => {
        if (!sample.classList.contains('river')) return;
        window.cutDuration = performance.now() - start;
        observer.disconnect();
      });
      observer.observe(sample, { attributes: true, attributeFilter: ['class'] });
    }, { once: true, capture: true }));
    await button.tap();
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    assert.match(await page.locator('.sample span').textContent(), /Focus/);
    if (seconds === 2) await page.locator('.shutter.snap').waitFor({ state: 'attached' });
    await page.locator('.sample.river').waitFor();
    cuts.push(await page.evaluate(() => window.cutDuration));
    assert.match(await page.locator('.sample span').textContent(), new RegExp('00:0' + seconds + '.*Cut'));
    assert.equal(await page.locator('.shutter.snap').count(), seconds - 1);
    assert(await page.locator('.sample picture:nth-child(2) img').isVisible());
    await page.locator('.verdict').filter({ hasText: seconds === 1 ? 'before the shutter' : 'Got the photo' }).waitFor();
  }
  assert(cuts[0] >= 975 && cuts[1] >= 1975 && cuts[1] - cuts[0] >= 500, 'Unexpected cut times in ms: ' + cuts);
  const steps = ['Photograph', 'Identify', 'Research', 'Price', 'List', 'Answer'];
  for (const [index, name] of steps.entries()) {
    const step = page.locator('.breakdown').getByRole('button', { name: '0' + (index + 1) + ' ' + name, exact: true });
    await step.tap();
    assert.equal(await step.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('.breakdown [aria-pressed="true"]').count(), 1);
    assert.equal(await page.locator('.breakdown strong').textContent(), name);
    assert.equal(await page.locator('.breakdown p span').textContent(), await step.getAttribute('data-detail'));
    assert.equal(await page.locator('.bench').getAttribute('data-step'), String(index));
  }
  await page.locator('.egg').tap();
  await page.locator('#tackle-box[open]').waitFor();
  await page.locator('#tackle-box button').tap();
  assert(await page.locator('#tackle-box').isHidden());
}

async function writingAndPress(page) {
  await page.goto('/writing/');
  await page.locator('#essays a').first().tap();
  for (const path of ['/carmen/', '/vision/', '/hour/']) {
    await page.waitForURL(url(path));
    await page.waitForFunction(() => document.querySelector('.reading-line')?.getBoundingClientRect().width === 0);
    await page.locator('.interlude').evaluate(el => el.scrollIntoView());
    await page.waitForFunction(() => {
      const ratio = document.querySelector('.reading-line').getBoundingClientRect().width / innerWidth;
      return ratio > .2 && ratio < .9;
    });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForFunction(() => document.querySelector('.reading-line').getBoundingClientRect().width > .98 * innerWidth);
    if (path !== '/hour/') await page.locator('.essay .next').tap();
  }
  await page.goto('/press/');
  assert.equal(await page.locator('.press a[href^="mailto:"]').getAttribute('href'), 'mailto:info@tcbflash.com');
  assert(await page.evaluate(() => !!window.testClipboard && navigator.clipboard === window.testClipboard));
  const copy = page.locator('#copy-bio');
  await copy.tap();
  assert.deepEqual(await page.evaluate(() => window.testClipboard.writes), [(await page.locator('#press-bio').textContent()).trim()]);
  assert.match(await page.locator('#copy-status').textContent(), /copied/);
  await page.evaluate(() => { window.testClipboard.blocked = true; });
  await copy.press('Enter');
  assert.match(await page.locator('#copy-status').textContent(), /available to select/);
}

async function reducedAndBookmarks(page, chromium) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('[data-scene="4"]').tap();
  assert.equal(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length), 0);
  await page.goto('/story/#inside-an-alternator');
  const range = page.locator('#alternator-spread');
  assert.equal(await range.inputValue(), '100');
  await page.locator('#alternator-toggle').tap();
  assert.equal(await range.inputValue(), '0');
  const checks = Object.entries(legacyDestinations).filter(([key]) => chromium || ['work', 'history', 'contact', 'waverly'].includes(key));
  for (const [hash, target] of checks) {
    await page.goto('/#' + hash, { waitUntil: 'commit' });
    const destination = new URL(target, base);
    await page.waitForURL(destination.href);
    if (destination.hash) {
      await page.waitForFunction(() => {
        const node = document.querySelector(location.hash);
        if (!node) return false;
        const rect = (node.closest('h2') || node).getBoundingClientRect();
        return rect.bottom > 0 && rect.top < innerHeight;
      });
    }
  }
  return checks.length;
}

async function staticPages(page) {
  let count = 0;
  for (const { path, file } of pages) {
    await page.goto(path);
    assert(await page.locator('h1').isVisible());
    assert(await page.locator('#main-nav').isVisible());
    if (path === '/') assert(await page.locator('.deck').isHidden());
    if (path === '/story/') {
      assert(await page.locator('.alt-controls').isHidden());
      assert(await page.locator('.alt-stage').isVisible());
      assert.equal(await page.locator('[data-retained-block]:visible').count(), 2);
    }
    if (path === '/press/') assert(await page.locator('#copy-bio').isHidden());
    if (file) {
      const source = await readFile(new URL('../content/' + file, import.meta.url), 'utf8');
      const blocks = page.locator('[data-copy-block]');
      assert.deepEqual((await blocks.allTextContents()).map(tidy), blocksFor(source).map(plainBlock).map(tidy));
      assert.equal(await page.locator('[data-copy-block]:visible').count(), await blocks.count());
      count += await blocks.count();
    } else assert.equal(await page.locator('#essays a').count(), 3);
  }
  return count;
}

async function run(engine) {
  const browser = await pw[engine].launch();
  const chromium = engine === 'chromium', errors = [];
  const viewport = chromium ? { width: 390, height: 844 } : { width: 1440, height: 900 };
  try {
    const page = await open(browser, { viewport, hasTouch: true }, errors);
    await page.goto('/');
    if (chromium) await menu(page);
    console.log(engine, 'Checking navigation, chapter reel and alternator');
    await reel(page, chromium);
    await alternator(page, chromium);
    console.log(engine, 'Checking editing room, job, essays, press and bookmarks');
    await editingRoom(page);
    await writingAndPress(page);
    const bookmarks = await reducedAndBookmarks(page, chromium);
    await page.close();
    console.log(engine, 'Checking all seven routes without JavaScript');
    const fallback = await open(browser, { viewport, javaScriptEnabled: false }, errors);
    const staticBlocks = await staticPages(fallback);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ engine, result: 'PASS', bookmarks, staticBlocks }));
  } finally {
    await browser.close();
  }
}

for (const engine of ['chromium', 'webkit']) await run(engine);
