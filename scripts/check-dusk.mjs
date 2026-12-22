// Run against a built preview. Pass its URL as the first argument or set BASE_URL.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const { chromium, webkit } = await import(process.env.PW_PATH ? pathToFileURL(process.env.PW_PATH).href : 'playwright');
const url = new URL('/story/#seventeen-years-later', process.argv[2] || process.env.BASE_URL || 'http://127.0.0.1:49833/');
const sign = '[src$="/assets/photos/waverly.webp"]';
const widths = [375, 390, 430, 768, 1024, 1440, 1920];

async function layout(page) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
    const overflow = await page.locator(url.hash).evaluate(root => {
      const nodes = [root, ...root.querySelectorAll('[data-courtyard], [data-nights], button, details')];
      return document.documentElement.scrollWidth > innerWidth + 1 || nodes.some(node => {
        const rect = node.getBoundingClientRect();
        return rect.left < -1 || rect.right > innerWidth + 1;
      });
    });
    assert(!overflow, 'Horizontal overflow at ' + width + 'px');
  }
}

async function check(engine, mobile) {
  const browser = await engine.launch(), errors = [];
  const viewport = mobile ? {width: 390, height: 844} : {width: 1440, height: 900};
  const use = button => mobile ? button.tap() : button.press('Enter');
  async function visit(javaScriptEnabled, reducedMotion = 'reduce') {
    const page = await browser.newPage({viewport, javaScriptEnabled, hasTouch: mobile, reducedMotion});
    page.setDefaultTimeout(12000);
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => new URL(route.request().url()).origin === url.origin ? route.continue() : route.abort());
    // Start normal playback at the top so the waiting state can be checked before scrolling.
    await page.goto(reducedMotion === 'reduce' ? url.href : new URL(url.pathname, url).href);
    await page.evaluate(() => document.fonts.ready);
    const root = page.locator(url.hash), nights = root.locator('[data-nights]');
    assert.equal(await nights.locator('[data-window]').count(), 128);
    const photo = root.locator('[data-courtyard] img' + sign);
    const dusk = root.locator('[data-courtyard] .dusk-paint img');
    const replay = root.locator('[data-relight]');
    return { page, root, nights, photo, dusk, replay };
  }

  try {
    const fallback = await visit(false);
    assert.equal(await fallback.root.locator('button:visible').count(), 0);
    assert.equal(await fallback.nights.locator('[data-window]:visible').count(), 128);
    for (const img of [fallback.photo, fallback.dusk]) {
      await img.scrollIntoViewIfNeeded();
      assert(await img.isVisible());
      await img.evaluate(image => image.decode());
    }
    const disclosure = fallback.root.locator('details').filter({hasText: '794,240'});
    if (!(await disclosure.evaluate(el => el.open))) await use(disclosure.locator('summary'));
    assert.match(await disclosure.innerText(), /794,240/);
    await fallback.page.close();

    const reduced = await visit(true);
    for (const year of [2009, 2026]) {
      const button = reduced.root.locator('[data-courtyard] button[data-year="' + year + '"]');
      await use(button);
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      assert.equal(await reduced.root.locator('button[data-year][aria-pressed="true"]').count(), 1);
      const image = year === 2009 ? reduced.photo : reduced.dusk;
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(img => img.decode());
      // The lettering in the photo lines up with a separate painted sign.
      await reduced.page.waitForFunction(({selector, year, sign}) => {
        function visible(el) {
          if (!el.getBoundingClientRect().width) return false;
          for (; el; el = el.parentElement) {
            const style = getComputedStyle(el);
            if (style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
          }
          return true;
        }
        const images = [...document.querySelectorAll(selector + ' [data-courtyard] img')];
        const face = images.find(img => img.matches(sign));
        const frame = face.closest('.dusk-screen').getBoundingClientRect().width;
        const portion = face.getBoundingClientRect().width / frame;
        return visible(face) === (year === 2009) && (year === 2009 ? portion > .6 : portion < .4)
          && images.filter(img => img !== face).length === 2
          && images.filter(img => img !== face).every(img => visible(img) === (year === 2026) && img.naturalWidth > 0);
      }, {selector: url.hash, year, sign});
    }
    await reduced.nights.scrollIntoViewIfNeeded();
    await reduced.root.locator('[data-nights][data-state="lit"]').waitFor();
    await layout(reduced.page);
    await reduced.page.close();

    const {page, nights, root, replay} = await visit(true, 'no-preference');
    assert.equal(await nights.getAttribute('data-state'), 'waiting');
    await page.goto(url.href);
    await root.locator('[data-courtyard][data-scene="2026"]').waitFor();
    await page.waitForFunction(() => {
      const scene = document.querySelector('.dusk-paint');
      return Number(getComputedStyle(scene).opacity) === 1 &&
        Number(getComputedStyle(document.querySelector('.dusk-archive')).opacity) === 0;
    });
    await nights.evaluate(el => el.scrollIntoView({block: 'center', behavior: 'instant'}));
    for (const repeat of [false, true]) {
      if (repeat) await use(replay);
      await root.locator('[data-nights][data-state="lighting"]').waitFor();
      await page.waitForFunction(() => {
        const lights = [...document.querySelectorAll('[data-window] svg')];
        const visible = lights.filter(light => Number(getComputedStyle(light).opacity) > .7);
        return visible.length > 0 && visible.length < 128;
      });
      await root.locator('[data-nights][data-state="lit"]').waitFor();
      assert.equal(await nights.locator('[data-window]:visible').count(), 128);
      assert(await nights.locator('[data-window] svg').evaluateAll(lights =>
        lights.length === 128 && lights.every(light => Number(getComputedStyle(light).opacity) === 1)));
    }
    assert.deepEqual(errors, []);
    console.log(engine.name(), 'PASS', { viewport, widths, windows: 128, replay: true });
  } finally {
    await browser.close();
  }
}

await check(chromium, true);
await check(webkit, false);
