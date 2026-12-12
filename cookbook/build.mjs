import {readFileSync, writeFileSync, mkdirSync, copyFileSync} from 'node:fs'
const data = name => JSON.parse(readFileSync('cookbook/'+name+'.json','utf8'))
const recipes = data('recipes_master'), images = data('images'), front = data('frontmatter')
const categories = [...new Set(recipes.map(r=>r.category))]
const labels = ['Breads & breakfast','Main dishes','Soups','Sides','Salads','Pies & desserts','Cakes','Cookies & bars','Pantry']
const base = '/grandmasgoodies/'
const out = 'dist'+base
const site = 'https://tcbflash.com'
const url = r=>base+'recipes/'+r.id+'/'
const pdf = base+'downloads/Grandma_Graces_Goodies.pdf'
const esc = text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths = {
 book:'M12 6Q7 2 1 4v15q6-2 11 1 5-3 11-1V4Q17 2 12 6v14 M4 8q3-.5 5 1m-5 3q3-.5 5 1M15 9q2-1.5 5-1m-5 5q2-1.5 5-1',
 heart:'M12 21C9 18 2 13 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 5-7 10-10 13Z',
 download:'M12 2v13m-5-5 5 5 5-5M3 15v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 back:'M21 12H3m7-7-7 7 7 7',next:'M3 12h18m-7-7 7 7-7 7',
 print:'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM18 11h1',
 close:'M5 5l14 14M5 19 19 5',down:'M6 9l6 6 6-6',reset:'M4 4v6h6M4 10a8.4 8.4 0 1 1 .6 6',
}
const icon = name=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
const sprig = `<svg class="sprig" viewBox="0 0 65 32" fill="currentColor" aria-hidden="true"><path d="M2 26Q30 5 62 16" stroke="currentColor" fill="none" stroke-width="1.5"/><path d="M12 20Q10 7 24 3Q23 14 12 20M20 16Q31 15 39 26Q26 26 20 16M30 13Q37 1 49 2Q44 12 30 13M42 13Q58 7 64 17Q54 20 42 13M7 23Q17 20 23 30Q11 31 7 23"/></svg>`
const download = `<a class="pdf btn" download href="${pdf}">${icon('download')}<span>Download the full cookbook (PDF)</span><small>36 MB</small></a>`
const brand = `<a class="brand" href="${base}">${icon('book')}Grandma’s Goodies</a>`
const header = `<a class="skip" href="#main">Skip to content</a>
<header class="top"><nav class="wrap">${brand}<a class="searchlink" href="${base}#search" aria-label="Search recipes">${icon('search')}</a><a href="${base}#recipes">Recipes</a><a href="${base}about/">About Grace</a><a href="${base}?favorites=1#recipes" class="favorites">${icon('heart')} Favorites<span id="saved-count"></span></a>${download}</nav></header>
<div role="status" id="storage" hidden>Browser storage is unavailable. Changes will only last on this page.</div>`
const sign=`<img class="sign" src="${base}images/love.webp" alt="Do hope you enjoy this! With my Love, Grandma Grace">`
const portrait=`<img class="portrait" src="${base}images/grace.webp" alt="Grace Hornung smiling in her burgundy blouse, from the family photograph" width="740" height="1010">`
const footer = `<footer><div class="wrap">${brand}<a href="${base}about/">Grace’s story &amp; credits</a><a href="${base}about/#guidance">Kitchen reference</a>${download}</div></footer>`
function page(path,title,description,html,pic='grace.webp',id=''){
  const dest='dist'+path
  mkdirSync(dest,{recursive:true})
  writeFileSync(dest+'index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#fffaf1"><link rel="canonical" href="${site+path}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${site+base}images/${pic}"><meta property="og:url" content="${site+path}">
<link rel="icon" href="${base}book.svg"><link rel="stylesheet" href="${base}book.css"><script type="module" src="${base}book.mjs"></script></head>
<body data-id="${id}">${header}<main id="main">${html}</main>${footer}</body></html>`)
}
function food(r,kind='card'){
  const {files,sizes,alt}=images[r.id]
  const measure = {hero:'(max-width: 760px) 85vw, 540px',card:'(max-width: 580px) 95vw, (max-width: 880px) 45vw, 360px',dish:'(max-width: 760px) 100vw, 510px'}
  return `<img class="food" ${kind==='card'?'loading="lazy"':'fetchpriority="high"'} decoding="async" alt="${esc(alt)}" src="${base}images/${files[1]}" srcset="${files.map((f,i)=>base+'images/'+f+' '+sizes[i]+'w').join(', ')}" sizes="${measure[kind]}">`
}
function save(r){
  return `<button class="save" data-save="${r.id}" aria-label="Favorite ${esc(r.title)}" aria-pressed="false">${icon('heart')}</button>`
}
function card(r){
  return `<article data-category="${categories.indexOf(r.category)}" data-ingredients="${esc(r.ingredients.join(' '))}" id="card-${r.id}">
<a href="${url(r)}">${food(r)}<div class="caption"><span class="kicker">${esc(r.category)}</span><h3>${esc(r.title)}</h3></div></a>${save(r)}</article>`
}
const rolls=recipes.find(r=>r.id==='cinnamon-rolls')
const home=`<section class="cover"><div class="wrap">
<div class="welcome"><div class="kicker">${sprig}From the kitchen of Grace Hornung</div>
<h1>Grandma’s <br><em>Goodies</em></h1>
<p>102 family recipes from Iowa, gathered by Grandma Grace in December 2001.</p>
<form role="search" action="${base}#recipes">${icon('search')}<input type="search" id="search" name="q" aria-label="Search by recipe or ingredient" placeholder="Search by recipe or ingredient"><button aria-label="Search recipes">${icon('next')}</button></form>
<a class="browse" href="#recipes">Browse all recipes ${icon('down')}</a></div>
<div class="album"><div class="napkin"></div>
<a class="bake" aria-label="Cinnamon Rolls" href="${url(rolls)}">${food(rolls,'hero')}</a>
<a class="snapshot" aria-label="Read Grace’s introduction" href="${base}about/">${portrait}${sign}</a></div>
</div></section>
<section id="recipes" class="wrap">
<div class="line"><h2 tabindex="-1" id="heading">Recipe box</h2><span role="status" id="total">102 recipes</span>
<label class="sorting">Sort by <select id="sort"><option value="">Book order</option><option value="az">A to Z</option><option value="za">Z to A</option></select></label></div>
<div class="tabs" aria-label="Recipe categories" role="group"><button data-cat="" aria-pressed="true">All recipes</button>${categories.map((c,i)=>`<button data-cat="${i}" title="${esc(c)}" aria-label="${esc(c)}" aria-pressed="false">${esc(labels[i])}</button>`).join('')}</div>
<label class="mobile-filter">Category <select id="category"><option value="">All recipes</option>${categories.map((c,i)=>`<option value="${i}">${esc(c)}</option>`).join('')}</select></label>
<div id="filter-info" hidden><span></span><button id="clear">${icon('reset')} Clear all</button></div>
<div id="empty" hidden></div>
<div id="grid">${recipes.map(card).join('\n')}</div></section>`
page(base,'Grandma’s Goodies · Grace Hornung’s Family Cookbook','Search 102 recipes from Grace Hornung’s Iowa kitchen and download the complete family cookbook.',home,images[rolls.id].files[1])

const back=`<a class="back" href="${base}#recipes">${icon('back')} All recipes</a>`
const noteLinks={'cinnamon-rolls':'frosting-for-cinnamon-rolls','german-chocolate-cake':'coconut-pecan-frosting','coconut-pecan-frosting':'german-chocolate-cake','frosting-for-cinnamon-rolls':'cinnamon-rolls'}
for(const r of recipes){
  const related=recipes.find(other=>other.id===noteLinks[r.id])
  const html=`<div class="wrap recipe">
  <div class="crumbs">${back}<a href="${base}?cat=${categories.indexOf(r.category)}#recipes">${esc(r.category)}</a></div>
  <div class="dish">
    ${food(r,'dish')}
    <div class="summary">
      <span class="kicker">${sprig} Original book · Page ${esc(r.source_page)}</span>
      <h1>${esc(r.title)}</h1>
      <p class="meta">${esc(r.meta)}</p>
      <div class="actions"><button id="cook" class="btn">${icon('book')} Cooking mode</button>${save(r)}<button class="outline" id="print">${icon('print')} Print</button></div>
    </div>
  </div>
  <div class="cookbar" hidden><div class="wrap"><strong>${esc(r.title)}</strong>
    <label id="wake-box" hidden><input id="wake" type="checkbox"> Stay awake</label>
    <button id="exit">${icon('close')} Exit</button></div><div id="wake-status" role="status"></div></div>
  <div class="method">
  <section class="ingredients" id="ingredients">
    <div class="line"><h2>Ingredients</h2><button class="reset" id="reset">${icon('reset')} Reset checks</button></div>
    <div class="scale" role="group" aria-label="Batch size">
    <button data-scale="0.5" aria-pressed="false">½ Half</button><button data-scale="1" aria-pressed="true">1× Original</button><button data-scale="2" aria-pressed="false">2× Double</button></div>
    <p id="batch" role="status" hidden></p>
    ${r.ingredients.map((s,i)=>s.startsWith('[')?`<h3>${esc(s.slice(1,-1))}</h3>`:
      `<label><input type="checkbox" value="${i}"><span>${esc(s)}</span><small hidden>Adjust manually</small></label>`).join('\n')}
    ${related?`<a class="related" href="${url(related)}">${esc(related.title)} ${icon('next')}</a>`:''}
  </section>
  <section class="directions" id="directions"><h2>Directions</h2>
    <p class="warning" id="warning" hidden>Original-batch directions and cooking details. Adjust amounts in the steps separately. Pan size, cooking times and temperatures don’t scale with quantities. Follow the storage guidance as written.</p>
    <ol>${r.steps.map(s=>`<li tabindex="-1">${esc(s)}</li>`).join('\n')}</ol>
    <div id="detail">
    ${r.grace_note?`<aside><h3>From Grace</h3><p>${esc(r.grace_note)}</p></aside>`:''}
    ${r.notes.length?`<div class="edit"><h3>Editor’s notes</h3>${r.notes.map(s=>`<p>${esc(s)}</p>`).join('')}</div>`:''}
    <a class="guide" href="${base}about/#guidance">Modern kitchen &amp; food storage guidance ${icon('next')}</a>
    </div>
  </section></div>
  <section class="personal"><h2><label for="note">My cooking notes</label></h2>
    <p>Notes, favorites and checkmarks stay in this browser on this device.</p>
    <textarea id="note" rows="4" placeholder="What would you like to remember?"></textarea>
    <div class="line"><label><input type="checkbox" id="include"> Include my notes when printing</label><span id="saved" role="status"></span></div>
  </section>
  <section id="printed" hidden><h3>My cooking notes</h3><p></p></section>
  <div class="end">${back}${download}</div>
  <div class="stepper" hidden><button id="prev" aria-label="Previous step">${icon('back')}</button>
    <div><span id="progress" role="status"></span><progress max="${r.steps.length}" value="1"></progress></div>
    <button id="next">Next ${icon('next')}</button>
    <button id="jump">Ingredients</button></div>
  </div>`
  page(url(r),r.title+' · Grandma’s Goodies',r.title+' from Grace Hornung’s cookbook, original page '+r.source_page+'. '+r.meta,html,images[r.id].files[1],r.id)
}

const reference=front.map(({title,paragraphs},i)=>`<section ${i===1?'id="guidance"':''}>
<h2>${esc(title)}</h2>${paragraphs.map(p=>`<p>${esc(p).replace(/https:\/\/.+$/,href=>`<a href="${href}">Read source ↗</a>`)}</p>`).join('')}</section>`).join('')
page(base+'about/','From Grandma Grace · Grandma’s Goodies','Grace Hornung’s original introduction, family photograph and the kitchen guide for this edition.',`
<div class="wrap about">${back}<div class="letter"><figure>${portrait}<figcaption>Grace Hornung</figcaption></figure>
<div><div class="kicker">${sprig} December 2001</div><h1>From Grandma Grace</h1>
<p>I was born in Hubbard, Iowa and lived in Hardin County all my life, mainly in Iowa Falls. After Grandpa and I were married we lived in Hubbard a few years where Connie and Dave were born. We then moved to Alden where we were living when Ron was born.</p>
<p>I have always loved to cook and bake and my aunts told me I was baking bread and biscuits when I was 10. It was a necessity later with three hungry kids.</p>
<p>I cooked at school 28 years and then retired, but not from cooking and baking at home. My recipes are just plain, nothing gourmet. I have had fun taking things to the fairs and have quite a few blue ribbons.</p>
<p>Happy Cooking!</p>${sign}</div></div>
<div class="reference">${reference}</div></div>`)

for(const file of ['book.css','book.mjs','scale.mjs'])copyFileSync('cookbook/'+file,out+file)
writeFileSync(out+'book.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path stroke="#80273d" fill="#fff9ed" stroke-width="1.8" d="${paths.book}"/></svg>`)
console.log('Cookbook built with '+recipes.length+' individual recipes.')
