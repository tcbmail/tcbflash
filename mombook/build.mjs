import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync('mombook/'+name+'.json','utf8'))
const rows=read('recipes'), chapters=read('chapters'), images=read('images')
const familyNotes=read('family-notes')
const dishes=rows.filter(r=>r.kind==='recipe')
const extras=rows.filter(r=>r.kind==='notes'||(r.kind==='component'&&!r.parent_id))
const parts=r=>rows.filter(t=>t.parent_id===r.id)
const base='/mombook/', origin='https://tcbflash.com', out='dist'+base
const pdf=base+'downloads/use-them-with-my-love.pdf'
const route=r=>base+'recipes/'+r.id+'/'
const title='Use Them with My Love', subtitle='Linda’s Family Cookbook'
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icons={
  heart:'M12 21C9 18 2 13 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 5-7 10-10 13Z',
  download:'M12 2v13m-5-5 5 5 5-5M3 15v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',back:'M21 12H3m7-7-7 7 7 7',next:'M3 12h18m-7-7 7 7-7 7',
  print:'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM18 11h1',down:'M6 9l6 6 6-6',
  reset:'M4 4v6h6M4 10a8.4 8.4 0 1 1 .6 6',copy:'M9 8h11v13H9zM5 16H3V3h11v2',
  cook:'M6 17v-5a4 4 0 0 1 1-8 5.5 5.5 0 0 1 10 0 4 4 0 0 1 1 8v5zm0 0v4h12v-4M10 13v4m4-4v4',
  book:'M12 6Q7 2 1 4v15q6-2 11 1 5-3 11-1V4Q17 2 12 6v14',
  close:'M5 5l14 14M5 19 19 5'
}
const icon=name=>`<svg class="icon ${name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`
const mark=`<svg width="46" height="42" viewBox="0 0 48 44" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9" aria-hidden="true"><path d="M24 18Q16 11 5 12l-2 23q12-1 21 6 10-7 21-6l-2-23q-11-1-19 6v22M9 19q6 0 10 3m-10 3q6 0 10 3m10-6q4-3 10-3m-10 9q4-3 10-3"/><path fill="currentColor" d="M24 12c-12-6-5-14 0-8 5-6 12 2 0 8Z"/></svg>`
const brand=`<a class="brand" href="${base}">${mark}<span>${subtitle}</span></a>`
const download=`<a href="${pdf}" download class="button primary pdf">${icon('download')}<span>Download the full cookbook (PDF)</span></a>`
const header=`<a class="skip" href="#main">Skip to content</a>
<header><nav class="wrap" aria-label="Cookbook">${brand}
<a class="toc" href="${base}#recipes" aria-label="Browse and search recipes">${icon("search")}<span>Recipes</span></a><a class="letter" href="${base}from-mom/">From Mom</a>
<a class="favorites" href="${base}?favorites=1#recipes">${icon('heart')} Favorites<span id="count"></span></a>${download}</nav></header>
<p role="status" id="storage" hidden>Device storage is unavailable. Changes last until you leave this page.</p>`
const footer=`<footer><div class="wrap"><div>${brand}<p>Food pictures are AI-generated illustrations based on the recipes.</p></div><a href="${base}from-mom/">From Mom</a><a href="${base}reference/">Components &amp; notes</a>${download}</div></footer>`
mkdirSync(out,{recursive:true})
for(const f of ['book.css','book.js'])copyFileSync('mombook/'+f,out+f)
for(const [font,style,name] of [['newsreader','normal','serif'],['newsreader','italic','italic'],['dm-sans','normal','sans']]){
  const dir='node_modules/@fontsource-variable/'+font+'/'
  copyFileSync(dir+'files/'+font+'-latin-wght-'+style+'.woff2',out+name+'.woff2')
  copyFileSync(dir+'LICENSE',out+font+'-LICENSE.txt')
}
writeFileSync(out+'book.svg',mark.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" color="#a43928" '))
function page(path,heading,description,content,id=''){
  mkdirSync('dist'+path,{recursive:true})
  const photo=images[id||'cover'].files.at(-1)
  const url=origin+path
  writeFileSync('dist'+path+'index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(heading)}</title><meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#fffaf1"><link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(heading)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${origin+base}images/${photo.file}"><meta property="og:url" content="${url}">
<link rel="icon" href="${base}book.svg"><link rel="stylesheet" href="${base}book.css"><script defer src="${base}book.js"></script></head>
<body data-id="${id}">${header}<main id="main" class="wrap">${content}</main>${footer}<div id="toast" role="status"></div></body></html>`)
}
function photo(r,style){
  const id=r?.id||'cover'
  const [small,big]=images[id].files
  const dir=base+'images/'
  const alt=id==='r1297'?'Paper-thin fried strips in irregular shapes, drizzled with icing and colorful sprinkles':r?'Illustration of '+r.title:'Fresh rolls and coffee cake by a wooden recipe box in the kitchen window'
  const sizes=style==='tile'?'(max-width:560px) 94vw, (max-width:840px) 45vw, (max-width:1060px) 30vw, 285px':'(max-width:740px) 94vw, (max-width:1200px) 48vw, 620px'
  return `<img class="${style}" alt="${esc(alt)}" width="${big.width}" height="${big.height}" sizes="${sizes}" srcset="${dir+small.file} ${small.width}w, ${dir+big.file} ${big.width}w" src="${dir+small.file}" ${style==='tile'?'loading="lazy" decoding="async"':'fetchpriority="high"'}>`
}
const favorite=(r,full=false)=>`<button type="button" class="save ${full?'button':''}" data-save="${r.id}" aria-pressed="false" aria-label="Favorite ${esc(r.title)}">${icon('heart')}${full?'<span>Favorite</span>':''}</button>`
const credit=r=>r.credit?`<p class="credit">${esc(r.credit)}</p>`:''
const options=Object.entries(chapters).map(([id,label])=>`<option value="${id}">${esc(label)}</option>`).join('')
const searchable=r=>[r.title,r.credit,...(familyNotes[r.id]||[]),...r.sections.filter(s=>s.type==='ingredients'||!r.sections.some(t=>t.type==='ingredients')).flatMap(s=>s.items)].join(' ')
function card(r){
  const texts=[r,...parts(r)].map(searchable).join(' ')
  return `<article class="card" data-chapter="${r.chapter}" data-search="${esc(texts)}">
<a href="${route(r)}">${photo(r,'tile')}<p class="kicker">${esc(chapters[r.chapter])}</p><h3>${esc(r.title)}</h3>${credit(r)}</a>${favorite(r)}</article>`
}
const refLink=r=>`<a class="ref" data-chapter="${r.chapter}" data-search="${esc(searchable(r))}" href="${base}reference/#${r.id}"><span><small>${esc(chapters[r.chapter])}</small>${esc(r.title)}</span>${icon('next')}</a>`
const letter=`<p>This book was compiled from recipes collected from my mother (Ruth Rogers), my sister (Judy Lammers), my grandmother (Theresa Seibierisen Ellis), my mother-in-law (Grace Hornung), friends from over the years, family favorites from my recipe books, and some from my own imagination or an unknown or “unremembered” source. Some were just accidents.</p>
<p>I put these favorites together for my children, Kelly, Kimberly, Elaina and Ben, and for those others who are like my children, as well as some special friends. Some are basic; some more challenging.</p>
<p><em>Use them with my love.<br>Mom</em></p>`
page(base,title+' · '+subtitle,'Explore Linda’s family recipes, read her notes and download the full illustrated cookbook.',`
<section class="hero"><div><div class="overline"><i></i> Recipes gathered across generations</div>
<h1>Use Them <em>with My Love</em></h1>
<p>“I put these favorites together for my children, Kelly, Kimberly, Elaina and Ben, and for those others who are like my children, as well as some special friends.”</p>
<a class="more" href="${base}from-mom/">Read Mom’s letter ${icon('next')}</a></div>
<div class="cover">${photo(null,'front')}</div></section>
<section id="recipes" aria-labelledby="heading"><div class="tools">
<h2 id="heading">The recipes</h2>
<label class="searchbox">${icon('search')}<input id="search" type="search" autocomplete="off" aria-label="Search recipes, ingredients or contributors" placeholder="Search recipes, ingredients or contributors"></label>
<label class="select">${icon('book')}<select aria-label="Filter by chapter" id="chapter"><option value="">All chapters</option>${options}</select>${icon('down')}</label>
</div>
<div class="results"><p id="result" aria-live="polite">${dishes.length} recipes</p><button type="button" hidden id="clear">${icon('close')} Reset filters</button></div>
<div id="empty" hidden><h3>No recipes found</h3><p>Try a different ingredient or check the chapter you’ve chosen.</p><button class="button" id="again">Show all recipes</button></div>
<div class="grid">${dishes.map(card).join('')}</div>
<section id="extras"><h2>Components &amp; notes</h2><div class="refs">${extras.map(refLink).join('')}</div></section>
<a class="more" href="#recipes">Back to search ↑</a></section>`)
const back=`<a class="more back" href="${base}#recipes">${icon('back')} All recipes</a>`
page(base+'from-mom/','From Mom · '+title,'Linda’s dedication to her family and friends.',`${back}<article class="message"><div><h1>From Mom</h1>${letter}</div><div>${photo(null,'front')}<h2>About this edition</h2><p>The 194-page illustrated first draft preserves Linda’s collection and family notes. The food pictures are AI-generated illustrations based on the recipes. Original measures are retained where the manuscript is unclear. These recipes have not been kitchen-tested for this edition. Selected storage and handling directions have been updated, with references at the back of the book.</p>${download}</div></article>`)


function details(r){
  const bits=['yield','pan','oven','timing'].filter(k=>r[k]).map(k=>`<div><dt>${k}</dt><dd>${esc(r[k])}</dd></div>`)
  return bits.length?'<dl>'+bits.join('')+'</dl>':''
}
const paragraphs=arr=>arr.map(t=>'<p>'+esc(t)+'</p>').join('')
function checks(r,kind){
  let num=0
  return r.sections.filter(s=>s.type===kind).map((s,index)=>{
    const list=kind==='steps'?'ol':'ul'
    const label=s.heading===({steps:'Directions',ingredients:'Ingredients'})[kind]?'':`<h4>${esc(s.heading)}</h4>`
    return label+'<'+list+'>'+s.items.map((text,i)=>{
      const key=[r.id,kind,index,i].join('-')
      return `<li><label><input type="checkbox" data-key="${key}">${kind==='steps'?'<b>'+(++num)+'</b>':''}<span>${esc(text)}</span></label></li>`
    }).join('')+'</'+list+'>'
  }).join('')
}
function content(r){
  const notes=[...r.notes,...(familyNotes[r.id]||[])]
  const ing=checks(r,'ingredients'), steps=checks(r,'steps')
  const prose=r.sections.filter(s=>s.type==='prose').map(s=>`<h3>${esc(s.heading)}</h3>${paragraphs(s.items)}`).join('')
  return `<div class="bodycopy">${paragraphs(r.intro)}
  <div class="columns ${ing&&steps?'':'single'}">
  ${ing?'<div><h3>Ingredients</h3>'+ing+'</div>':''}
  ${steps?'<div><h3>Directions</h3>'+steps+'</div>':''}
  </div>${prose}
  ${notes.length?'<aside><h3>Notes</h3>'+paragraphs(notes)+'</aside>':''}</div>`
}
function component(r){
  return `<section class="component" id="${r.id}"><p class="kicker">${r.kind==='notes'?esc(chapters[r.chapter]):'Component'}</p>
  <h2>${esc(r.title)}</h2>${credit(r)}${details(r)}${content(r)}</section>`
}
const reset=`<button type="button" id="reset">${icon('reset')} Reset progress</button>`
const print=`<button class="button" id="print" type="button">${icon('print')} Print this recipe</button>`
const reference=read('reference')
page(base+'reference/','Components & notes · '+title,'Toppings, pastry, crusts, frostings, Mom’s kitchen notes and family extras.',`${back}
<h1>Components &amp; notes</h1><div class="refs">${extras.map(refLink).join('')}</div>
<div class="actions">${reset}<button class="button" id="print" type="button">${icon('print')} Print collection</button></div>
${extras.map(r=>component(r)+(r.chapter==='kitchen_notes'?`<section class="component bodycopy"><h2>${esc(reference.heading)}</h2>
<p>${esc(reference.intro)}</p><table>${reference.rows.map(([a,b])=>`<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</table>
${paragraphs(reference.notes)}<h3>References</h3>${reference.sources.map(([url,publisher,name])=>`<p><a class="more" href="${esc(url)}">${esc(publisher)} · ${esc(name)}</a></p>`).join('')}</section>`:'')).join('')}`)
for(const r of dishes){
  const attached=parts(r)
  const chapter=esc(chapters[r.chapter])
  const chapterUrl=base+'?chapter='+r.chapter+'#recipes'
  page(route(r),r.title+' · '+title,[r.title,r.credit,chapters[r.chapter],subtitle].filter(Boolean).join(' · '),`
  <div class="crumb">${back}<a class="more" href="#start">Jump to recipe ↓</a></div>
  <article class="dish">
    <div class="lead"><div>
    <a class="kicker" href="${chapterUrl}">${chapter}</a>
    <h1>${esc(r.title)}</h1>${credit(r)}${details(r)}
    <div class="actions">${favorite(r,true)}
    <button type="button" class="button" id="copy">${icon('copy')} Copy link</button>${print}</div>
    <input id="address" readonly aria-label="Recipe link to copy" hidden value="${origin+route(r)}">
    </div>${photo(r,'large')}</div>
    <div class="bar" id="start"><button class="button primary" id="cook" aria-pressed="false">${icon('cook')}<span>Cooking mode</span></button>
    <div class="adjust" hidden><button class="button" id="smaller" aria-label="Decrease text size">A−</button><button class="button" id="larger" aria-label="Increase text size">A+</button>
    <label><input type="checkbox" id="wake"> Keep screen awake</label></div>
    <span id="progress" role="status"></span>${reset}<span id="awake" role="status"></span></div>
    ${attached.length?'<nav class="parts" aria-label="Included components">'+attached.map(t=>`<a href="#${t.id}">${esc(t.title)} ↓</a>`).join('')+'</nav>':''}
    ${content(r)}${attached.map(component).join('')}
    <div class="end">${back}<a class="more" href="${base}reference/">Components &amp; notes ${icon('next')}</a></div>
  </article>`,r.id)
}
console.log('Built '+dishes.length+' Linda recipes with '+rows.filter(r=>r.kind==='component').length+' components.')
