import assert from 'node:assert/strict'
import {readFileSync, readdirSync, statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import {scale} from './scale.mjs'

const root='dist/grandmasgoodies/'
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const utf8=file=>readFileSync(file,'utf8').replaceAll('\r\n','\n')
const recipes=JSON.parse(utf8('cookbook/recipes_master.json'))
const manifest=JSON.parse(utf8('cookbook/images.json'))
const home=utf8(root+'index.html')
const pdf='downloads/Grandma_Graces_Goodies.pdf'
const expected=new Set(['book.svg','book.css','book.mjs','scale.mjs','index.html','about/index.html',pdf])
const requiredImages=new Map([
  ['grace.webp','308bc78e2312238c8ed61a91e1583e1ba944add03b725945547f69997d76bf69'],
  ['love.webp','ae10c625b163361850a1762e24fcc2f64f844ec57c570ee5e8bb8820a614bb6d']
])
assert.equal(hash(utf8('cookbook/recipes_master.json')),'9b3636035e20238063b83bb632855de1011174ad7ad6a7e07195c63623ea4ede')
assert.equal(hash(utf8('cookbook/frontmatter.json')),'b14670fb9392086804291057e173508fa75805576a40a12de8bc138390d8fe56')
assert.equal(hash(readFileSync(root+pdf)),'5fa1b6ecaeea74aff7ba82a9a97a7992142d9efa59b66adf4ba64525dec3c0c8')
assert.equal(recipes.length,102)
assert.equal(new Set(recipes.map(r=>r.category)).size,9)
assert.equal(new Set(recipes.map(r=>r.id)).size,102)
assert.equal(Object.keys(manifest).length,102)
assert.equal((home.match(/<article /g)||[]).length,102)
assert(!home.includes('Streakless Cleaner'))
let amounts=0
for(const r of recipes){
  const page='recipes/'+r.id+'/'
  expected.add(page+'index.html')
  const html=utf8(root+page+'index.html')
  assert(home.includes('href="/grandmasgoodies/'+page+'"'))
  assert(html.includes('href="https://tcbflash.com/grandmasgoodies/'+page+'"'))
  assert(html.includes('Page '+r.source_page+'<'))
  assert(html.includes('Download the full cookbook (PDF)') && html.includes('/grandmasgoodies/'+pdf))
  const contents=html.replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"')
  for(const s of [r.title,r.meta,...r.steps,...r.notes,r.grace_note].filter(Boolean))assert(contents.includes(s),r.id+' '+s)
  for(const s of r.ingredients){
    if(s.startsWith('[')){
      assert(contents.includes('<h3>'+s.slice(1,-1)+'</h3>'))
      continue
    }
    assert(contents.includes('<span>'+s+'</span>'),s)
    assert.equal(scale(s,1,r.id).text,s)
    for(const factor of [.5,2]){
      const result=scale(s,factor,r.id)
      if(result.manual)assert.equal(result.text,s)
      assert(!/NaN|Infinity|undefined/.test(result.text))
      for(const label of s.match(/\([^()]*-.*?\)|\d+-inch|\d+%|7-Up/g)||[])assert(result.text.includes(label),s)
    }
    amounts++
  }
  const entry=manifest[r.id]
  assert.equal(entry.review,'visually verified')
  assert(entry.source && entry.alt && ['supplied','cropped','generated'].includes(entry.status))
  assert.equal(entry.files.length,2)
  const card=home.split('id="card-'+r.id+'">')[1].split('</article>')[0]
  for(const [j,f] of entry.files.entries()){
    assert.equal(f,r.id+'-'+entry.sizes[j]+'.webp')
    assert(card.includes(f)&&html.includes(f)&&!requiredImages.has(f))
    requiredImages.set(f,entry.webHashes[j])
  }
}
assert.equal(new Set(requiredImages.values()).size,206)
for(const [file,expectedHash] of requiredImages){
  expected.add('images/'+file)
  const bytes=readFileSync(root+'images/'+file)
  assert.equal(hash(bytes),expectedHash,file)
  const image=sharp(bytes),meta=await image.metadata()
  assert.equal(meta.format,'webp')
  assert(!meta.exif&&!meta.xmp&&!meta.iptc)
  assert(meta.width>=250&&meta.height>100)
  await image.resize(32).raw().toBuffer()
}
const files=readdirSync(root,{recursive:true}).filter(f=>statSync(root+f).isFile()).map(f=>f.replaceAll('\\','/'))
assert.deepEqual(files.sort(),[...expected].sort())
for(const [s,f,want] of [
  ['1 (14-ounce) can',2,'2 (14-ounce) cans'],
  ['2 (10 3/4-oz) cans tomato soup',.5,'1 (10 3/4-oz) can tomato soup'],
  ['1 1/2 cups milk',.5,'3/4 cup milk'],
  ['1/3 cup sugar',2,'2/3 cup sugar'],
  ['6 1/2-7 cups flour',.5,'3 1/4–3 1/2 cups flour'],
  ['1/4-1/2 lb cheese',2,'1/2–1 lb cheese'],
  ['1 cup plus 2 Tbsp dry milk',.5,'1/2 cup plus 1 Tbsp dry milk'],
  ['1 baked 9-inch pie crust',2,'2 baked 9-inch pie crusts'],
  ['2 cups milk, plus 1 1/2 cups more',2,'4 cups milk, plus 3 cups more'],
  ['2 cups 2% milk',.5,'1 cup 2% milk'],
])assert.equal(scale(s,f).text,want)
for(const s of ['Salt to taste','1/2 cup chopped carrots (see note)','1 small jar Cheez Whiz or 1/4 lb Velveeta','350°F','9 × 13-inch pan','20 minutes','1 cup mashed bananas'])assert.deepEqual(scale(s,2,'banana-bread'),{text:s,manual:true})
console.log({cookbook:'PASS',recipes:recipes.length,categories:9,images:requiredImages.size,amounts,fullPdf:true,files:files.length})
