'use strict'
const byId=id=>document.getElementById(id)
const all=selector=>Array.from(document.querySelectorAll(selector))
const prefix='linda.v1.'
const warn=()=>{byId('storage').hidden=false}
function read(key){
  try {
    const values=JSON.parse(localStorage.getItem(prefix+key)||'[]')
    return new Set(Array.isArray(values)?values:[])
  } catch {warn(); return new Set()}
}
function write(key,set){
  try {localStorage.setItem(prefix+key,JSON.stringify([...set]))} catch {warn()}
}
let timer
function message(text){
  clearTimeout(timer)
  byId('toast').textContent=text
  timer=setTimeout(()=>byId('toast').textContent='',2400)
}
let saved=read('favorites')
const saveButtons=all('[data-save]')
function refresh(){
  for(const el of saveButtons){
    const active=saved.has(el.dataset.save)
    el.setAttribute('aria-pressed',String(active))
    if(el.querySelector('span'))el.querySelector('span').textContent=active?'Saved':'Favorite'
  }
  byId('count').textContent=saved.size?' ('+saved.size+')':''
}
saveButtons.forEach(el=>el.addEventListener('click',()=>{
  const id=el.dataset.save
  if(saved.has(id))saved.delete(id)
  else saved.add(id)
  write('favorites',saved)
  refresh()
  message(saved.has(id)?'Added to favorites':'Removed from favorites')
  filter()
}))
refresh()
const normalize=text=>text.toLowerCase().normalize('NFD').replace(/\p{M}|['’]/gu,'').replace(/[^a-z0-9]+/g,' ').trim()
const entries=all('[data-search]').map(el=>({el,text:normalize(el.dataset.search),id:el.querySelector('button')?.dataset.save}))
const search=byId('search'),chapter=byId('chapter')
const favLink=document.querySelector('.favorites')
let favorites=false
function filter(){
  if(!search)return
  const terms=normalize(search.value).split(' ')
  let count=0,extra=0
  for(const {el,id,text} of entries){
    el.hidden=!!((chapter.value && el.dataset.chapter!==chapter.value)||(favorites&&!saved.has(id))||!terms.every(t=>text.includes(t)))
    if(!el.hidden){if(id)count++;else extra++}
  }
  byId('extras').hidden=!extra
  byId('empty').hidden=!!(count+extra)
  byId('empty').querySelector('h3').textContent=favorites&&!saved.size?'No favorites yet':'No results found'
  byId('empty').querySelector('p').textContent=favorites&&!saved.size?'Tap the heart on a recipe to save it on this device.':'Try another ingredient or reset your filters to see the whole collection.'
  byId('result').textContent=count+(count===1?' recipe':' recipes')+(extra&&(chapter.value||search.value)?' · '+extra+' more in components & notes':'')
  byId('heading').textContent=favorites?'Favorites':'The recipes'
  favLink.classList.toggle('selected',favorites)
  byId('clear').hidden=!favorites&&!chapter.value&&!search.value
  const params=new URLSearchParams()
  if(search.value)params.set('q',search.value)
  if(chapter.value)params.set('chapter',chapter.value)
  if(favorites)params.set('favorites','1')
  try {history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash)} catch {}
}
if(search){
  const url=new URL(location.href)
  search.value=url.searchParams.get('q')||''
  chapter.value=url.searchParams.get('chapter')||''
  if(!chapter.value)chapter.value=''
  favorites=url.searchParams.get('favorites')==='1'
  function clear(){
    search.value=chapter.value=''
    favorites=false
    filter()
    search.focus({preventScroll:true})
    byId('recipes').scrollIntoView()
  }
  search.addEventListener('input',filter)
  chapter.addEventListener('change',filter)
  byId('clear').onclick=byId('again').onclick=clear
  favLink.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    favorites=!favorites
    search.value=chapter.value=''
    filter()
    byId('recipes').scrollIntoView()
    search.focus({preventScroll:true})
  }
  filter()
}
window.addEventListener('storage',event=>{
  if(event.key===prefix+'favorites'||!event.key){saved=read('favorites');refresh();filter()}
})
window.addEventListener('pageshow',e=>{
  if(e.persisted&&byId('storage').hidden){saved=read('favorites');refresh();filter()}
})
const checks=all('input[data-key]')
if(checks.length){
  const key='progress.'+(document.body.dataset.id||'reference')
  const selected=read(key)
  const status=byId('progress')
  function update(){
    if(status)status.textContent=checks.filter(c=>c.checked).length+' of '+checks.length+' checked'
    byId('reset').disabled=!checks.some(c=>c.checked)
  }
  for(const input of checks){
    input.checked=selected.has(input.dataset.key)
    input.addEventListener('change',()=>{
      if(input.checked)selected.add(input.dataset.key)
      else selected.delete(input.dataset.key)
      write(key,selected)
      update()
    })
  }
  byId('reset').onclick=()=>{
    checks.forEach(c=>c.checked=false)
    selected.clear()
    write(key,selected)
    update()
    message('Progress cleared')
  }
  update()
}
if(byId('print'))byId('print').onclick=()=>window.print()
if(byId('copy'))byId('copy').onclick=async()=>{
  const field=byId('address')
  try {await navigator.clipboard.writeText(field.value);message('Recipe link copied')}
  catch {field.hidden=false;field.focus();field.select();message('Select Copy to share this link')}
}
if(byId('cook')){
  const cook=byId('cook'),wake=byId('wake'),note=byId('awake')
  let mode=false,size=22,lock=null,requesting=false
  const fallback='Screen wake is unavailable here. Use your device’s display settings.'
  function resize(delta){
    size=Math.min(34,Math.max(19,size+delta))
    document.body.style.setProperty('--reading',size+'px')
    byId('smaller').disabled=size===19
    byId('larger').disabled=size===34
  }
  byId('smaller').onclick=()=>resize(-2)
  byId('larger').onclick=()=>resize(2)
  wake.disabled=!navigator.wakeLock?.request
  async function updateWake(){
    const wanted=()=>mode&&wake.checked&&!document.hidden
    if(!wanted()){
      const old=lock
      lock=null
      note.textContent=mode&&wake.disabled?fallback:''
      if(old)await old.release().catch(()=>{})
      return
    }
    if(requesting||lock)return
    requesting=true
    try{
      const acquired=await navigator.wakeLock.request('screen')
      if(!wanted()){await acquired.release();return}
      lock=acquired
      note.textContent='Screen awake'
      lock.addEventListener('release',()=>{
        if(lock!==acquired)return
        lock=null
        if(!document.hidden&&mode){
          wake.checked=false
          note.textContent='Screen wake ended. Turn it on again if needed.'
        }
      })
    }catch{
      if(mode&&wake.checked){wake.checked=false;note.textContent=fallback}
    }finally{requesting=false}
  }
  wake.addEventListener('change',updateWake)
  document.addEventListener('visibilitychange',updateWake)
  window.addEventListener('pagehide',()=>{wake.checked=false;updateWake()})
  cook.onclick=()=>{
    mode=!mode
    document.body.classList.toggle('cooking',mode)
    cook.setAttribute('aria-pressed',String(mode))
    cook.querySelector('span').textContent=mode?'Exit cooking mode':'Cooking mode'
    document.querySelector('.adjust').hidden=!mode
    if(!mode)wake.checked=false
    resize(0)
    updateWake()
    window.scrollTo(0,0)
  }
  document.addEventListener('keydown',e=>{if(mode&&e.key==='Escape')cook.click()})
}
