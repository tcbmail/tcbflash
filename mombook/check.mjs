import assert from 'node:assert/strict'
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import sharp from 'sharp'

const base='/mombook/', root='dist'+base
const bytes=f=>readFileSync(root+f)
const data=name=>JSON.parse(readFileSync('mombook/'+name+'.json','utf8'))
const sha=b=>createHash('sha256').update(b).digest('hex')
const recipes=data('recipes'),chapters=data('chapters'),images=data('images'),family=data('family-notes')
const dishes=recipes.filter(r=>r.kind==='recipe')
const counts={recipe:187,component:19,notes:2}
for(const [kind,n] of Object.entries(counts))assert.equal(recipes.filter(r=>r.kind===kind).length,n,kind)
assert.equal(recipes.length,new Set(recipes.map(r=>r.id)).size)
assert.equal(Object.keys(chapters).length,11)
assert.deepEqual(Object.keys(images).sort(),['cover',...dishes.map(r=>r.id)].sort())
const pdf='downloads/use-them-with-my-love.pdf'
assert.equal(sha(bytes(pdf)),'74c3b468f37e683719538327613e59126740929d90ac7335fbe63aa1e042bde7')
const expected=new Set([pdf,'book.svg','book.css','book.js','serif.woff2','italic.woff2','sans.woff2','newsreader-LICENSE.txt','dm-sans-LICENSE.txt'])
const originals=new Set(),web=new Set()
function page(path=''){
  const file=path+'index.html'
  expected.add(file)
  const html=bytes(file).toString()
  assert(html.includes('href="https://tcbflash.com'+base+path+'"'))
  assert(html.includes('href="'+base+pdf+'"')&&html.includes('Download the full cookbook (PDF)'))
  assert(!/internal_notes|source_start|r2232|Dippy Amber|clarity_overrides|editorial_note|unresolved questions|QA report|\.zip\b|file:\/\/|localhost|[A-Z]:\\/i.test(html))
  return html
}
const home=page(),ref=page('reference/')
assert(page('from-mom/').includes('Ruth Rogers'))
assert.equal((home.match(/class="card"/g)||[]).length,dishes.length)
for(const [id,entry] of Object.entries(images)){
  assert.equal(entry.files.length,2)
  assert(!originals.has(entry.original))
  originals.add(entry.original)
  for(const f of entry.files){
    assert.equal(f.file,id+'-'+f.width+'.webp')
    const name='images/'+f.file
    expected.add(name)
    const buf=bytes(name)
    assert.equal(sha(buf),f.sha256)
    assert(!web.has(f.sha256))
    web.add(f.sha256)
    const meta=await sharp(buf).metadata()
    assert(meta.format==='webp'&&meta.width===f.width&&meta.height===f.height&&meta.width>meta.height&&!meta.exif&&!meta.xmp&&!meta.iptc)
    await sharp(buf).resize(32).raw().toBuffer()
    assert(home.includes(base+name))
  }
}
let lines=0
const pages=new Map()
for(const r of dishes){
  const url='recipes/'+r.id+'/'
  const html=page(url)
  pages.set(r.id,html)
  const card=home.split('href="'+base+url+'"')[1]?.split('</article>')[0]
  assert(card)
  for(const f of images[r.id].files)assert(card.includes(f.file)&&html.includes(f.file))
  const keys=[...html.matchAll(/data-key="([^"]+)"/g)].map(m=>m[1])
  assert.equal(keys.length,new Set(keys).size)
  assert(keys.length>0)
}
for(const r of recipes){
  assert(Object.hasOwn(chapters,r.chapter))
  const raw=r.kind==='recipe'?pages.get(r.id):r.parent_id?pages.get(r.parent_id):ref
  if(r.kind!=='recipe')assert(raw.includes('id="'+r.id+'"'))
  const text=raw.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&')
  const fields=[r.title,r.credit,r.pan,r.oven,r.timing,r.yield,...r.intro,...r.notes,...(family[r.id]||[]),...r.sections.flatMap(s=>[s.heading,...s.items])]
  for(const field of fields.filter(Boolean)){
    assert(text.includes(field),r.id+' missing '+field)
    lines++
  }
}
const files=readdirSync(root,{recursive:true}).filter(f=>statSync(root+f).isFile()).map(f=>f.replaceAll('\\','/'))
assert.deepEqual(files.sort(),[...expected].sort())
for(const f of files.filter(f=>f.endsWith('.html'))){
  const text=bytes(f).toString()
  for(const [,url] of text.matchAll(/(?:href|src)="(\/[^"]+)"/g)){
    assert(url.startsWith(base))
    const path=url.split(/[?#]/)[0].slice(base.length)
    assert(expected.has(path===''||path.endsWith('/')?path+'index.html':path),url)
  }
}
console.log({linda:'PASS',counts,verifiedTextFields:lines,uniqueDishes:originals.size-1,responsiveFiles:web.size,fullPdf:true,files:files.length})
