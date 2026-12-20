import { sink, fitting } from './sink.mjs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { pages, copyPages, blocksFor, renderBlock, escapeHtml, slug, headingAliases } from './editorial-pages.mjs';

import { photo, mark, arrow, opening, parts, cuttingRoom, cover, network } from './cinema.mjs';
import { alternator } from './alternator.mjs';

const root = process.cwd();
const essayKeys = ['carmen', 'vision', 'hour'];
const titles = {};
for (const page of copyPages) titles[page.key] = blocksFor(await readFile(path.join(root, 'content', page.file), 'utf8'))[0].slice(2);
const chronologyFile = 'story-chronology.md';
const chronology = blocksFor(await readFile(path.join(root, 'content', chronologyFile), 'utf8'));
function renderCopyBlock(key, block, index, className = '') {
  const aliases = headingAliases[key]?.[slug(block.replace(/^#{1,2} /, ''))] ?? [];
  const html = renderBlock(block, index, className);
  const anchors = aliases.map(id => '<span id="' + id + '" aria-hidden="true"></span>').join('');
  return anchors ? html.replace(/^(<h[12][^>]*>)/, '$1' + anchors) : html;
}
const minutes = {};
for (const page of copyPages) minutes[page.key] = Math.ceil((await readFile(path.join(root,'content',page.file),'utf8')).split(/\s+/).length / 220);
function shell(page, body) {
  const navigation = [['story','My story'],['writing','Writing'],['company','FlashForce'],['press','Contact']];
  const items = navigation.map(([key,label])=>{
    const current = page.key===key || (key==='writing' && essayKeys.includes(page.key));
    return `<a href="${key==='company'?'https://flashforce.ai/':'/'+key+'/'}"${current?' aria-current="'+(key===page.key?'page':'true')+'"':''}>${label}${['company','press'].includes(key)?arrow:''}</a>`;
  }).join('');
  const chrome = `
  <header class="mast"><a href="/" class="brand" aria-label="Ben Hornung, home">${mark}</a>
    <button class="menu" type="button" aria-controls="main-nav" aria-expanded="false" hidden>Menu <i></i></button>
    <nav id="main-nav" aria-label="Main">${items}</nav>
  </header>
  <main id="main-content">${body}</main>
  <footer class="closing">
    <a class="signature" href="/">Ben Hornung</a>
    <a class="inbox" href="mailto:info@tcbflash.com">info@tcbflash.com ${arrow}</a>
    <div class="credits">
      <span>TCBFlash &nbsp; / &nbsp; Missouri</span>
      <button class="egg" type="button" hidden aria-label="Open the tackle box"><svg viewBox="0 0 48 28" width="44" height="26" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 12Q15-1 36 12Q15 25 3 12ZM35 12l10-6v12l-10-6M12 17v4a4 4 0 0 1-8 0l2 1M28 16v5a4 4 0 0 0 8 0l-2 1"/><circle cx="10" cy="11" r="1.5"/></svg></button>
      <a href="#page-top">Back to top ${arrow}</a>
    </div>
    <dialog id="tackle-box" aria-label="Dress code"><form method="dialog"><button type="submit">Close ×</button></form>${photo('tackle','A feather jig on a tropical shirt','500px')}<p>Dress code for the river.</p><small>Illustration</small></dialog>
  </footer>
  </body>\n</html>\n`;
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>' + escapeHtml(page.title) + '</title>\n<meta name="description" content="' + escapeHtml(page.description) + '">\n<meta name="robots" content="noindex, follow">\n<meta name="theme-color" content="#07141e">\n<link rel="canonical" href="https://tcbflash.com' + page.path + '">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="stylesheet" href="/src/site.css">\n<link rel="preload" href="/assets/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>\n<meta property="og:type" content="website">\n<meta property="og:title" content="' + escapeHtml(page.title) + '">\n<meta property="og:description" content="' + escapeHtml(page.description) + '">\n<meta property="og:url" content="https://tcbflash.com' + page.path + '">\n<meta property="og:image" content="https://tcbflash.com/social-card.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="Ben Hornung beside a fireplace">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="' + escapeHtml(page.title) + '">\n<meta name="twitter:description" content="' + escapeHtml(page.description) + '">\n<meta name="twitter:image" content="https://tcbflash.com/social-card.jpg">\n<script type="module" src="/src/site.js"></script>\n</head>\n<body id="page-top" class="' + page.key + '-page">\n<a class="skip-link" href="#main-content">Skip to main content</a>\n' + chrome;
}

function essays(index=false) {
  const subjects=['AI at work','Music & making things','Work & wages'];
  return `<nav aria-label="Essays" id="essays" class="library">${essayKeys.map((id,i)=>
    `<a href="/${id}/">${cover(id,index && i===0)}<span class="byline">0${i+1} &nbsp; / &nbsp; ${escapeHtml(subjects[i])} &nbsp; · &nbsp; ${minutes[id]} min</span><span class="essay-name">${titles[id]}${arrow}</span></a>`
  ).join('')}</nav>`;
}
function homeBody(blocks) {
  const b=(n,cls='')=>renderCopyBlock('home',blocks[n],n,cls);
  return `<div data-editorial-copy="home">
  ${opening(b(0))}
  <section class="edit spread" id="edit">
    <div class="editorial"><p class="eyebrow">Ames, Iowa</p><h2>The editing room</h2>${b(1)}${b(2)}${b(3,'outlinks')}</div>
    ${cuttingRoom()}
  </section>
  <section class="business spread">
    ${parts()}
    <div class="editorial"><p class="eyebrow">FlashForce &nbsp; / &nbsp; An AI workforce</p>${b(4)}${b(5)}${b(6)}
      <a class="text-link" href="https://flashforce.ai/">Visit FlashForce ${arrow}</a>
    </div>
  </section>
  <section class="publication"><div class="thinking">${b(7)}${b(8)}${b(9)}</div>${essays()}</section>
  <section class="off-duty" data-watch>
    <div class="water">${photo('fishing','Illustrated view from a riverbank below a dam, near sunrise')}<canvas aria-hidden="true"></canvas><small>River study &nbsp; / &nbsp; Illustration</small></div>
    <div class="bank"><div>${b(10)}${b(11)}</div>
      <figure>${photo('river','Ben wearing sunglasses beside a tree-lined river','(min-width: 860px) 27vw, 80vw')}<figcaption>From the archive &nbsp; / &nbsp; Location unspecified.</figcaption></figure>
    </div>
  </section>
  <section class="contact">${b(12)}<div>${b(13)}${b(14,'outlinks')}</div></section>
  </div>`;
}
function storyBody(blocks) {
  const b=(n,cls='')=>renderCopyBlock('story',blocks[n],n,cls);
  const copy=(...ns)=>`<div class="column">${ns.map(n=>b(n)).join('')}</div>`;
  const scene=(n,id,label,alt)=>`<div class="chapter" data-watch>${photo(id,alt)}<div><p class="eyebrow">${label}</p>${b(n)}</div><small>Editorial illustration</small></div>`;
  const plate=(id,alt,caption,extra='')=>`<figure class="print ${extra}">${photo(id,alt,'(min-width: 860px) 40vw, 90vw')}<figcaption>${caption}</figcaption></figure>`;
  return `<article class="biography" data-editorial-copy="story">
    <div class="first chapter" data-watch>${photo('iowa','Illustrated Iowa cornfields at dusk','100vw',true)}
      <div><p class="eyebrow">My story &nbsp; / &nbsp; Ben Hornung</p>${b(0)}</div><small>Editorial illustration</small></div>
    <nav class="contents" aria-label="Chapters">${[['ames','Iowa'],['london','London'],['the-computer-years','Citrix'],['what-lasted-on-the-gulf-coast','Gulf Coast'],['cars-mostly-in-pieces','Salvage'],['why-i-came-back','FlashForce'],['a-few-dates','Dates']].map(([id,t],i)=>`<a href="#${id}"><span>0${i+1}</span> ${t}</a>`).join('')}</nav>
    <section class="spread growing" id="ames"><div><p class="eyebrow">Ames, Iowa</p>${b(1,'initial')}</div>${network()}</section>
    <section class="spread travel" id="london">${plate('london','A red double-decker bus on a London street at dusk','London, 1998 &nbsp; / &nbsp; Editorial recreation')}<div>${b(2)}${b(3)}</div></section>
    <section>${scene(4,'citrix','Fort Lauderdale &nbsp; / &nbsp; Citrix','Illustrated turn-of-the-century computer lab')}${copy(5,6,7,8)}</section>
    <section>${scene(9,'coast','Bay St. Louis, Mississippi','Illustration of tools and timber framing in the sun')}<div class="column">${b(10)}</div>
      <div class="cabinet-story">
        <div class="cabinet-title">${b(11)}${fitting()}</div>
        <div class="cabinet-reading">${b(12)}${b(13)}${b(14)}${b(15,'cabinet-aside')}${b(16)}</div>
      </div>
      ${sink(b(17,'sink-quote'),b(18))}
      <div class="column cabinet-return">${b(19)}${b(20)}</div>
      <div class="spread waverly">${plate('waverly','The Waverly name set in tile','The Waverly, Bay St. Louis, Mississippi · 2009.')}<div>${b(21)}</div></div>
    </section>
    <section>${scene(22,'yard','Ten Motors &amp; Junkyarder','Illustration of sunlit trucks in a salvage yard')}
      <div class="spread salvage"><div>${b(23)}<div id="parts-desk">${b(24)}</div></div>
      <div class="stack">${plate('salvage','Ben beside weathered salvage equipment','In the salvage yard · 2019.')}${plate('package','A wrapped part on a scale','Ready to ship · 2016.')}</div></div>
      ${alternator()}
    </section>
    <section>${scene(25,'office','Missouri &nbsp; / &nbsp; FlashForce','Illustrated office in a small workshop')}
      <div class="spread return">${plate('computer','Ben at a computer in 2008','At the keyboard · 2008.')}<div>${b(26)}${b(27)}${b(28)}
      <a class="text-link" href="/carmen/">The eleven o’clock test ${arrow}</a></div></div>
    </section>
    <section class="chronology" data-retained-copy="${chronologyFile}">${chronology.map((block, i) => renderBlock(block, i).replace('data-copy-block=', 'data-retained-block=')).join('')}</section>
  </article><a href="/writing/" class="next">Read the essays ${arrow}</a>`;
}
function pressBody(blocks) {
  const b=n=>renderCopyBlock('press',blocks[n],n);
  return `<article class="press" data-editorial-copy="press">
    <div class="press-top"><div><p class="eyebrow">Ben Hornung &nbsp; / &nbsp; Press</p>${b(0)}${b(1)}</div>
    <figure>${photo('silver','Black-and-white portrait of Ben Hornung','(min-width: 760px) 34vw, 80vw',true)}</figure></div>
    <div class="boilerplate"><section>${b(2)}${b(3).replace('<p ', '<p id="press-bio" ')}
      <div class="bio-tools"><button id="copy-bio" type="button" hidden>Copy short bio</button><p id="copy-status" role="status"></p></div></section>
      <section>${b(4)}${b(5)}</section></div>
    </article>`;
}
function articleBody(page,blocks) {
  if(page.key==='story') return storyBody(blocks);
  if(page.key==='press') return pressBody(blocks);
  const i=essayKeys.indexOf(page.key), next=essayKeys[(i+1)%3];
  return `<article class="essay" data-editorial-copy="${page.key}">
    <div class="reading-line" aria-hidden="true"></div>
    <header class="essay-top"><div><a class="eyebrow" href="/writing/">Writing &nbsp; / &nbsp; Essay 0${i+1}</a>${renderBlock(blocks[0],0)}
      <p>By Ben Hornung &nbsp; · &nbsp; ${minutes[page.key]} min read</p></div>${cover(page.key,true)}</header>
    <div class="column">${blocks.slice(1).map((b,j)=>renderBlock(b,j+1,j===0?'initial':'')+(j===Math.floor(blocks.length/2)-1?`<div class="interlude">${photo(['office','studio','workshop'][i],'','(min-width: 960px) 900px, 100vw')}<small>Editorial illustration</small></div>`:'')).join('')}</div>
    <a href="/${next}/" class="next"><span><small>Next essay</small>${titles[next]}</span>${arrow}</a></article>`;
}
function writingBody(){
  return `<article class="journal"><div class="journal-heading"><h1 id="writing">Writing</h1><p>Essays by <em>Ben Hornung</em></p></div>${essays(true)}</article>`;
}
for (const page of pages) {
  const blocks = page.file ? blocksFor(await readFile(path.join(root, 'content', page.file), 'utf8')) : [];
  const html = shell(page, page.key === 'home' ? homeBody(blocks) : page.key === 'writing' ? writingBody() : articleBody(page, blocks));
  await mkdir(path.dirname(path.join(root, page.output)), { recursive: true });
  await writeFile(path.join(root, page.output), html);
}
await writeFile(path.join(root, 'public/robots.txt'), 'User-agent: *\nDisallow: /\n');
await writeFile(path.join(root, 'public/sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + pages.map(p => '<url><loc>https://tcbflash.com' + p.path + '</loc></url>').join('') + '</urlset>\n');
console.log('Generated seven static pages: six supplied editorial drafts, a writing index, and the retained Story chronology.');
