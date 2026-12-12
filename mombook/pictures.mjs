// Local processing only. Source originals and prompts are kept outside the website.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { resolve, join } from 'node:path'
const sharp = createRequire(resolve('package.json'))('sharp')
const sources = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const output = resolve(process.argv[3] || '.')
const dest = join(output, 'public/mombook/images')
const manifest = join(output, 'mombook/images.json')
const images = existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')) : {}
const hash = data => createHash('sha256').update(data).digest('hex')
mkdirSync(dest, { recursive: true })
for (const [id,file] of Object.entries(sources)) {
  if (!/^(cover|r\d{4})$/.test(id)) throw Error('Unexpected id')
  if (!existsSync(file)) continue
  const bytes = readFileSync(file)
  const original = hash(bytes)
  if (images[id]?.original === original && images[id].files.every(f=>existsSync(join(dest,f.file)))) continue
  const meta = await sharp(bytes).metadata()
  const files = []
  for (const width of [480, Math.min(1280, meta.width)]) {
    const {data,info} = await sharp(bytes).rotate().resize({width,withoutEnlargement:true})
      .webp({quality:width===480?81:86,effort:5}).toBuffer({resolveWithObject:true})
    const file = id+'-'+width+'.webp'
    writeFileSync(join(dest,file),data)
    files.push({file,width:info.width,height:info.height,sha256:hash(data)})
  }
  images[id] = {original,files}
  writeFileSync(manifest,JSON.stringify(images,null,2)+'\n')
}
console.log(Object.keys(images).length+' responsive sets including cover')
