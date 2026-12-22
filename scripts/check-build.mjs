import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';
import { chapters } from './cinema.mjs';
import { pages, blocksFor, plainBlock, legacyDestinations, escapeHtml, headingAliases } from './editorial-pages.mjs';

const root = path.resolve('dist');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const integrity = JSON.parse(await readFile('content/editorial-integrity.json', 'utf8'));
const cinema = JSON.parse(await readFile('content/cinema-assets.json', 'utf8'));
const cinemaFiles = new Set();
const responsiveWidths = new Map();
const normalize = text => text.replace(/\s+/g, ' ').trim();
const decode = text => text.replace(/<[^>]*>/g, '').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"');
const pageHtml = new Map();
const titles = new Set();
let checkedBlocks = 0;
let checkedPaths = 0;
let checkedCandidates = 0;

// Keep new derivatives separate from the supplied, byte-locked photographs.
const socialFile = 'social-card.jpg';
const cinemaNames = Object.keys(cinema).filter(name => name !== socialFile).sort();
assert(Object.hasOwn(cinema, socialFile) && cinemaNames.length, 'Incomplete cinema manifest');
assert.deepEqual((await readdir(path.join(root, 'assets/cinema'))).sort(), cinemaNames, 'Missing or unexpected cinema asset');
for (const [name, asset] of Object.entries(cinema)) {
  const isSocial = name === socialFile;
  assert(isSocial || /^[a-z0-9][a-z0-9_.-]*\.(webp|avif)$/i.test(name), 'Invalid cinema filename: ' + name);
  assert(isSocial ? asset.kind === 'social' : ['illustration', 'photograph', 'portrait'].includes(asset.kind), 'Unexpected asset kind: ' + name);
  const relative = isSocial ? name : 'assets/cinema/' + name;
  const bytes = await readFile(path.join(root, relative));
  assert.equal(hash(bytes), asset.sha256, 'Cinema asset changed: ' + relative);
  const meta = await sharp(bytes).metadata();
  const mime = isSocial ? 'image/jpeg' : 'image/' + path.extname(name).slice(1).toLowerCase();
  assert.equal(meta.mediaType, mime, 'Incorrect format: ' + relative);
  assert.deepEqual([meta.width, meta.height], [asset.width, asset.height], 'Incorrect dimensions: ' + relative);
  assert(!meta.exif && !meta.xmp && !meta.iptc, 'Private image metadata: ' + relative);
  cinemaFiles.add(relative);
  if (!isSocial) responsiveWidths.set('/' + relative, meta.width);
}

// Vite emits paths relative to each HTML document, including nested pages.
function checkSourceSets(html, pagePath) {
  for (const match of html.matchAll(/\b(?:image)?srcset\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    const descriptors = new Set();
    let unit;
    const list = match[1] ?? match[2] ?? match[3];
    for (const candidate of list.split(',')) {
      const [src, descriptor = '1x', ...extra] = candidate.trim().split(/\s+/);
      const label = pagePath + ' -> ' + candidate.trim();
      assert(src && !extra.length && /^(?:[1-9]\d*w|(?:\d*\.)?\d+x)$/.test(descriptor), 'Invalid srcset: ' + label);
      const url = new URL(src, 'https://tcbflash.com' + pagePath);
      assert(url.origin === 'https://tcbflash.com' && !url.username && !url.password && responsiveWidths.has(url.pathname), 'Unknown srcset asset: ' + label);
      unit ??= descriptor.at(-1);
      assert.equal(descriptor.at(-1), unit, 'Mixed srcset units: ' + label);
      const value = Number(descriptor.slice(0, -1));
      assert(value > 0 && !descriptors.has(value), 'Invalid or repeated srcset size: ' + label);
      if (descriptor.endsWith('w')) assert.equal(value, responsiveWidths.get(url.pathname), 'Incorrect srcset width: ' + label);
      descriptors.add(value);
      checkedCandidates++;
    }
  }
}

for (const page of pages) {
  const markdownBytes = page.file ? await readFile(path.join('content', page.file)) : null;
  if (markdownBytes) assert.equal(hash(markdownBytes), integrity.copy[page.file], 'Supplied copy changed: ' + page.file);
  const expected = markdownBytes ? blocksFor(markdownBytes.toString('utf8')).map(plainBlock) : [];
  const html = await readFile(path.join(root, page.output), 'utf8');
  pageHtml.set(page.path, html);
  const actual = [...html.matchAll(/<(h1|h2|p)\b[^>]*data-copy-block="(\d+)"[^>]*>([\s\S]*?)<\/\1>/g)];
  assert.equal(actual.length, expected.length, 'Missing copy block: ' + page.key);
  for (let index = 0; index < expected.length; index++) {
    assert.equal(Number(actual[index][2]), index);
    assert.equal(normalize(decode(actual[index][3])), normalize(expected[index]), 'Copy mismatch: ' + page.key + '/' + index);
    checkedBlocks++;
  }
  const title = decode(html.match(/<title>([^<]+)<\/title>/)[1]);
  assert.equal(title, page.title);
  assert(!titles.has(title), 'Duplicate title');
  titles.add(title);
  assert.equal(html.match(/name="description" content="([^"]+)"/)[1], escapeHtml(page.description), 'Incorrect page description');
  assert(html.includes('<link rel="canonical" href="https://tcbflash.com' + page.path + '">'), 'Incorrect canonical URL');
  assert(/name="robots" content="noindex, follow"/.test(html), 'Draft indexing guard missing');
  assert(!/Download portrait|cleared for use|beautifulbullshit\.com|datePublished|private-review|ben-hornung-portrait-2019/i.test(html));
  for (const aliases of Object.values(headingAliases[page.key] ?? {})) {
    for (const alias of aliases) assert(html.includes('id="' + alias + '"'), 'Old section anchor missing: ' + alias);
  }
}

// Ben approved one replacement in the Story. Keep the original byte check on
// everything around it, in addition to checking the complete revised source.
{
  const revision = integrity.waverlyRevision;
  const story = await readFile('content/02-story.md', 'utf8');
  const passage = blocksFor(story).slice(11, 21).join('\n\n');
  assert.equal(hash(passage), revision.approvedPassageSha256, 'Waverly passage changed');
  assert.equal(hash(story.replace(passage, revision.replacedParagraph)), revision.previousStorySha256,
    'Story changed outside the approved Waverly passage');
  const html = pageHtml.get('/story/');
  const panel = html.indexOf('id="under-the-sink"');
  assert(panel > html.indexOf('data-copy-block="16"') && panel < html.indexOf('data-copy-block="17"'));
  const cabinets = [...html.matchAll(/class="sink-cabinet"/g)];
  assert.equal(cabinets.length, 2);
  assert(cabinets.every(({index}) => index > html.indexOf('data-copy-block="18"') &&
    index < html.indexOf('data-copy-block="19"')), 'Comparison is out of narrative order');
  const dusk = html.indexOf('id="seventeen-years-later"');
  assert(dusk > html.indexOf('data-copy-block="20"') && dusk < html.indexOf('data-copy-block="21"'));
  assert.equal(html.match(/\bdata-window\b/g)?.length, 128, 'One window per apartment');
  assert(html.includes((128 * 365 * 17).toLocaleString('en-US') + ' possible apartment-nights'));
  const archive = html.match(/class="dusk-archive" src="([^"]+)"/);
  assert(archive && new URL(archive[1], 'https://tcbflash.com/story/').href ===
    'https://tcbflash.com/assets/photos/waverly.webp', 'Use the original 2009 photograph');
  assert(!html.includes('cloudinary.com'), 'The reference photographs must stay private');
  assert.equal(html.match(/href="https:\/\/www\.waverlyms\.com\/apartments\/ms\/bay-saint-louis\/gallery"/g)?.length, 1);
  for (const size of [320, 640]) for (const format of ['avif', 'webp']) {
    assert.equal(cinema['monument-' + size + '.' + format]?.kind, 'illustration');
  }
  for (const size of [720, 1200, 1838]) for (const format of ['avif', 'webp']) {
    assert.equal(cinema['courtyard-' + size + '.' + format]?.kind, 'illustration');
  }
}

for (const [file, expectedHash] of Object.entries(integrity.retainedCopy)) {
  const bytes = await readFile(path.join('content', file));
  assert.equal(hash(bytes), expectedHash, 'Retained chronology changed');
  const expected = blocksFor(bytes.toString('utf8')).map(plainBlock);
  const actual = [...pageHtml.get('/story/').matchAll(/<(h2|p)\b[^>]*data-retained-block="(\d+)"[^>]*>([\s\S]*?)<\/\1>/g)];
  assert.deepEqual(actual.map(block => normalize(decode(block[3]))), expected.map(normalize));
  assert(pageHtml.get('/story/').indexOf('data-retained-copy=') > pageHtml.get('/story/').lastIndexOf('data-copy-block='));
}
for (const route of ['/carmen/', '/vision/', '/hour/']) assert(pageHtml.get('/writing/').includes('href="' + route + '"'), 'Writing index missing essay');

for (const page of pages) {
  const html = pageHtml.get(page.path);
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const value = match[1];
    if (value.startsWith('mailto:')) { assert.equal(value, 'mailto:info@tcbflash.com'); continue; }
    if (page.key === 'story' && match[0].startsWith('href=') &&
        value === 'https://www.waverlyms.com/apartments/ms/bay-saint-louis/gallery') continue;
    if (value.startsWith('https://')) { assert(['https://flashforce.ai/', 'https://tcbflash.com' + page.path].includes(value), 'Unexpected external destination'); continue; }
    const url = new URL(value, 'https://tcbflash.com' + page.path);
    let target = path.join(root, url.pathname);
    if (url.pathname.endsWith('/')) target = path.join(target, 'index.html');
    assert((await stat(target)).isFile(), 'Missing destination: ' + page.path + ' -> ' + value);
    if (url.hash) {
      const destination = await readFile(target, 'utf8');
      assert(destination.includes('id="' + url.hash.slice(1) + '"'), 'Missing anchor: ' + value);
    }
    checkedPaths++;
  }
  for (const imageTag of html.matchAll(/<img\b[^>]+>/g)) {
    const src = imageTag[0].match(/src="([^"]+)"/)[1];
    const imagePath = path.join(root, new URL(src, 'https://tcbflash.com' + page.path).pathname);
    const meta = await sharp(imagePath).metadata();
    assert.equal(Number(imageTag[0].match(/width="(\d+)"/)[1]), meta.width);
    assert.equal(Number(imageTag[0].match(/height="(\d+)"/)[1]), meta.height);
  }
}
for (const [oldHash, target] of Object.entries(legacyDestinations)) {
  const url = new URL(target, 'https://tcbflash.com');
  const html = pageHtml.get(url.pathname);
  assert(html, 'Legacy destination missing: ' + oldHash);
  if (url.hash) assert(html.includes('id="' + url.hash.slice(1) + '"'), 'Legacy anchor missing: ' + oldHash);
}
// The reel requests its full-resolution frames on demand. Check those assets
// and chapter destinations in addition to the ordinary static links above.
assert.equal(chapters.length, 9);
assert.equal(new Set(chapters.map(chapter => chapter[0])).size, chapters.length);
for (const [id, , , , href] of chapters) {
  for (const width of [720, 1600]) for (const format of ['avif', 'webp']) {
    assert.equal(cinema[id + '-' + width + '.' + format]?.kind, 'illustration', 'Missing chapter art: ' + id);
  }
  const target = new URL(href, 'https://tcbflash.com');
  assert.equal(target.origin, 'https://tcbflash.com');
  assert(pageHtml.get(target.pathname)?.includes('id="' + target.hash.slice(1) + '"'), 'Missing chapter anchor: ' + href);
}
const images = (await readdir(path.join(root, 'assets/photos'))).sort();
assert.deepEqual(images, Object.keys(integrity.images).sort(), 'Unexpected layout media in deployable tree');
for (const [name, expectedHash] of Object.entries(integrity.images)) {
  const file = path.join(root, 'assets/photos', name);
  assert.equal(hash(await readFile(file)), expectedHash, 'Supplied image changed: ' + name);
  const metadata = await sharp(file).metadata();
  assert(!metadata.exif && !metadata.xmp && !metadata.iptc, 'Private image metadata');
  responsiveWidths.set('/assets/photos/' + name, metadata.width);
}
for (const [pagePath, html] of pageHtml) checkSourceSets(html, pagePath);
assert(checkedCandidates > 0, 'No responsive image sources in editorial pages');
const games = [
  {
    path: 'cathouse',
    images: [],
    files: [
      'index.html', 'style.css', 'game.js', 'cats.js', 'menu.js', 'engine.js', 'house.js', 'sound.js', 'cuddles.js',
      'paw.svg', 'pattern.svg', 'check.svg', 'dm-sans-latin-wght-normal.woff2', 'dm-sans-LICENSE.txt',
      'lilita.woff2', 'lilita-LICENSE.txt',
    ],
  },
  {
    path: 'diner',
    images: ['base', 'burger', 'cart', 'cheese', 'cook', 'ketchup', 'kitchen', 'mayo', 'mustard', 'patty', 'scrub', 'tomato', 'top'],
    files: ['index.html', 'diner.css', 'game.js', 'scene.js', 'sound.js'],
  },
  {
    path: 'toilet',
    images: ['bathroom', 'clog', 'cover', 'cowboy', 'duck', 'toilet'],
    files: [
      'index.html', 'style.css', 'art.js', 'audio.js', 'game.js',
      'assets/dm-sans.woff2', 'assets/dm-sans-LICENSE.txt', 'assets/lilita.woff2', 'assets/lilita-LICENSE.txt',
    ],
  },
];
const gameImages = new Set(games.flatMap(game => game.images.map(name => game.path + '/assets/' + name + '.webp')));
const cookbookImages = new Set(['grace.webp','love.webp',...Object.values(JSON.parse(await readFile('cookbook/images.json','utf8'))).flatMap(row => row.files)].map(file => 'grandmasgoodies/images/' + file));
const lindaImages = new Set(Object.values(JSON.parse(await readFile('mombook/images.json','utf8'))).flatMap(row => row.files.map(f => 'mombook/images/' + f.file)));
const gameFiles = Object.fromEntries(games.map(game => [game.path, []]));
const allFiles = await readdir(root, { recursive: true });
for (const file of allFiles) {
  const absolute = path.join(root, file);
  if (!(await stat(absolute)).isFile()) continue;
  assert(!/\.(zip|md|map|env|log|png)$/i.test(file), 'Private/source artifact in build: ' + file);
  assert(!/START-HERE|NOTES|Reading-Edition|private-review|fireplace-review|river-review|IMG_\d/i.test(file));
  const relative = file.replaceAll('\\', '/');
  const game = relative.split('/')[0];
  if (Object.hasOwn(gameFiles, game)) gameFiles[game].push(relative);
  assert(!/(^|\/)(\.private|review|originals?|\.git)(\/|$)|\.(heic|tiff?|psd|raw|dng)$|(?:cinema-assets|editorial-integrity)\.json$/i.test(relative), 'Private/source asset in build: ' + relative);
  if (/\.(jpe?g|webp|avif)$/i.test(relative)) {
    assert(cinemaFiles.has(relative) || relative.startsWith('assets/photos/') || gameImages.has(relative) || cookbookImages.has(relative) || lindaImages.has(relative), 'Unexpected image in build: ' + relative);
  }
  if (gameImages.has(relative)) {
    const metadata = await sharp(absolute).metadata();
    assert.equal(metadata.format, 'webp', 'Invalid game image: ' + relative);
    assert(!metadata.exif && !metadata.xmp && !metadata.iptc, 'Private game image metadata: ' + relative);
  }
  if (file.endsWith('.css')) {
    const css = await readFile(absolute, 'utf8');
    for (const font of css.matchAll(/url\(([^)]+)\)/g)) assert((await stat(path.resolve(path.dirname(absolute), font[1].replace(/["']/g, '')))).isFile());
  }
}
for (const game of games) {
  const prefix = game.path + '/';
  const expected = [...game.files.map(file => prefix + file), ...[...gameImages].filter(file => file.startsWith(prefix))];
  const files = gameFiles[game.path];
  assert.deepEqual(files.sort(), expected.sort(), 'Unexpected or missing game output: ' + game.path);
  const html = await readFile(path.join(root, prefix, 'index.html'), 'utf8');
  const baseHref = html.match(/<base href="([^"]+)">/)?.[1];
  assert(html.indexOf('<base ') < html.search(/<(link|script)\b/), 'Game base must precede resource references: ' + game.path);
  const resources = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)].map(match => match[1]).filter(reference => reference !== baseHref);
  assert.equal(baseHref, '/' + prefix, 'Game assets must resolve under ' + prefix + ' without a trailing slash in the page URL');
  for (const route of ['/' + game.path, '/' + prefix]) {
    const origin = 'https://tcbflash.com';
    const base = new URL(baseHref, new URL(route, origin));
    for (const reference of resources) {
      const resource = new URL(reference, base);
      assert(resource.origin === origin && files.includes(resource.pathname.slice(1)), 'Broken game asset on ' + route + ': ' + reference);
    }
  }
}
await import('./check-cathouse.mjs');
const social = await sharp(path.join(root, 'social-card.jpg')).metadata();
assert.equal(social.width, 1200); assert.equal(social.height, 630);
assert(pageHtml.get('/press/').includes('id="press-bio"'), 'Selectable short bio missing');
assert(!(await readdir(path.join(root, 'press'))).some(file => file !== 'index.html'), 'Standalone press asset in build');
console.log(JSON.stringify({ result: 'PASS', pages: pages.length, verbatimCopyBlocks: checkedBlocks, ordinaryLinkAndAssetPaths: checkedPaths, legacyBookmarks: Object.keys(legacyDestinations).length, unchangedSuppliedImages: images.length, cinemaFiles: cinemaFiles.size, responsiveCandidates: checkedCandidates, dinerFiles: gameFiles.diner.length, toiletFiles: gameFiles.toilet.length, unapprovedEditorialDrafts: true }));
