import {scale} from './scale.mjs'
const $ = selector=>document.querySelector(selector)
const all = selector=>[...document.querySelectorAll(selector)]
const press = (el,active)=>el.setAttribute('aria-pressed',String(active))
const id = document.body.dataset.id
const key = 'grandmas-goodies.v1.'
let unavailable=false
function fallback(){
  unavailable=true
  $('#storage').hidden=false
}
function read(name,otherwise){
  try {
    const value=JSON.parse(localStorage.getItem(key+name))
    if (Array.isArray(otherwise)) return Array.isArray(value)?value:otherwise
    return typeof value==='string'?value:otherwise
  } catch { fallback(); return otherwise }
}
function write(name,value){
  try {localStorage.setItem(key+name,JSON.stringify(value));return true}
  catch {fallback();return false}
}
let favorites = new Set(read('favorites',[]))
function sync(){
  $('#saved-count').textContent=favorites.size?' ('+favorites.size+')':''
  for(const el of all('[data-save]'))press(el,favorites.has(el.dataset.save))
}
sync()
let update=()=>{}
for(const el of all('[data-save]')) el.onclick=()=>{
  const value=el.dataset.save
  if(!unavailable) favorites=new Set(read('favorites',[]))
  if(favorites.has(value))favorites.delete(value)
  else favorites.add(value)
  write('favorites',[...favorites])
  sync()
  update()
  if(el.closest('[hidden]')) $('#heading').focus()
}
function restoreFavorites(){
  if(unavailable)return
  favorites=new Set(read('favorites',[]))
  sync()
  update()
}
window.addEventListener('pageshow',event=>{if(event.persisted)restoreFavorites()})
window.addEventListener('storage',event=>{if(event.key===key+'favorites')restoreFavorites()})

if($('#grid')){
  const input=$('input[type=search]'), select=$('#category'), sort=$('#sort')
  const params=new URLSearchParams(location.search)
  const normalize=s=>s.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
  const cards=all('article').map(el=>{
    const title=el.querySelector('h3').textContent
    return {el,title,id:el.querySelector('button').dataset.save,terms:normalize(title+' '+el.dataset.ingredients)}
  })
  let saved=params.get('favorites')==='1'
  input.value=params.get('q')||''
  select.value=params.get('cat')||''
  if(select.selectedIndex<0)select.selectedIndex=0
  sort.value=params.get('sort')||''
  if(sort.selectedIndex<0)sort.selectedIndex=0
  function order(){
    const sorted=[...cards]
    if(sort.value)sorted.sort((a,b)=>a.title.localeCompare(b.title,'en')*(sort.value==='za'?-1:1))
    for(const card of sorted)$('#grid').append(card.el)
  }
  update=()=>{
    const q=input.value.trim(),category=select.value
    const terms=normalize(q).split(' ').filter(Boolean)
    let count=0
    for(const card of cards){
      const match=(!saved||favorites.has(card.id)) && (!category||category===card.el.dataset.category) &&
        (!q||terms.length>0 && terms.every(t=>card.terms.includes(t)))
      card.el.hidden=!match
      if(match)count++
    }
    for(const btn of all('[data-cat]'))press(btn,btn.dataset.cat===category)
    $('#heading').textContent=saved?'Favorites':'Recipe box'
    $('#total').textContent=count+(count===1?' recipe':' recipes')
    $('#empty').hidden=!!count
    $('#empty').textContent=saved&&!favorites.size?'Tap the heart on a recipe to save it here on this device.':'No recipes found. Try a different ingredient or clear the filters.'
    $('#filter-info').hidden=!(q||saved||category||sort.value)
    $('#filter-info span').textContent=[saved?'Saved in this browser only':'',q?'“'+q+'”':'',category?select.selectedOptions[0].text:''].filter(Boolean).join(' · ')
    const next=new URL(location.href)
    for(const [key,val] of Object.entries({q,cat:category,sort:sort.value,favorites:saved?'1':''})){
      if(val)next.searchParams.set(key,val)
      else next.searchParams.delete(key)
    }
    if(next.href!==location.href)history.replaceState(null,'',next)
  }
  order()
  update()
  input.oninput=update
  $('form').onsubmit=e=>{
    e.preventDefault()
    update()
    input.blur()
    $('#heading').focus({preventScroll:true})
    $('#recipes').scrollIntoView()
  }
  $('#clear').onclick=()=>{
    input.value=select.value=sort.value=''
    saved=false
    order()
    update()
    $('#heading').focus()
  }
  select.onchange=update
  sort.onchange=()=>{order();update()}
  for(const btn of all('[data-cat]'))btn.onclick=()=>{select.value=btn.dataset.cat;update()}
  $('.browse').onclick=()=>$('#clear').click()
}

if(id){
  const checks=all('.ingredients input')
  const checked=new Set(read('checked.'+id,[]))
  for(const el of checks){
    el.checked=checked.has(el.value)
    el.onchange=()=>{
      if(el.checked)checked.add(el.value)
      else checked.delete(el.value)
      write('checked.'+id,[...checked])
    }
  }
  $('#reset').onclick=()=>{
    for(const el of checks)el.checked=false
    checked.clear()
    write('checked.'+id,[])
  }
  const originals=checks.map(el=>el.nextElementSibling.textContent)
  for(const btn of all('[data-scale]'))btn.onclick=()=>{
    const factor=Number(btn.dataset.scale)
    for(const other of all('[data-scale]'))press(other,btn===other)
    let manual=0
    checks.forEach((el,i)=>{
      const result=scale(originals[i],factor,id)
      el.nextElementSibling.textContent=result.text
      el.parentElement.querySelector('small').hidden=!result.manual
      manual+=Number(result.manual)
    })
    $('#warning').hidden=$('#batch').hidden=factor===1
    $('#batch').textContent=(factor===2?'Double':'Half')+' batch. '+(manual?'Flagged lines keep the original wording. Adjust them by hand. ':'')
    const hint=document.createElement('span')
    hint.textContent='Choose Original to reset.'
    $('#batch').append(hint)
  }

  const note=$('#note')
  note.value=read('note.'+id,'')
  function printNote(){
    $('#printed').hidden=!$('#include').checked||!note.value.trim()
    $('#printed p').textContent=$('#printed').hidden?'':note.value
  }
  note.oninput=()=>{
    $('#saved').textContent=write('note.'+id,note.value)?'Saved on this device':'Couldn’t save on this device'
    printNote()
  }
  $('#include').checked=false
  $('#include').onchange=printNote
  window.addEventListener('beforeprint',printNote)
  $('#print').onclick=()=>window.print()

  const wake=$('#wake')
  let lock=null, request=0
  const cooking=()=>document.body.classList.contains('cooking')
  $('#wake-box').hidden=!navigator.wakeLock?.request
  async function wakeChange(){
    const current=++request
    $('#wake-status').textContent=''
    if(lock){const old=lock;lock=null;await old.release().catch(()=>{})}
    if(!cooking()||!wake.checked||document.hidden)return
    try{
      const next=await navigator.wakeLock.request('screen')
      if(current!==request){await next.release();return}
      lock=next
      next.addEventListener('release',()=>{
        if(lock!==next)return
        lock=null
        if(!document.hidden){
          wake.checked=false
          $('#wake-status').textContent='Screen wake ended. Your normal timeout applies.'
        }
      })
    }catch{
      wake.checked=false
      $('#wake-status').textContent='Couldn’t keep the screen on. Your normal timeout applies.'
    }
  }
  wake.onchange=wakeChange
  document.addEventListener('visibilitychange',()=>{if(wake.checked)wakeChange()})
  window.addEventListener('pagehide',()=>{wake.checked=false;wakeChange()})
  const steps=all('ol li')
  let step=0
  function displayStep(scroll){
    steps.forEach((el,i)=>{
      if(i===step)el.setAttribute('aria-current','step')
      else el.removeAttribute('aria-current')
    })
    $('#progress').textContent='Step '+(step+1)+' of '+steps.length
    $('progress').value=step+1
    $('#prev').disabled=step===0
    $('#next').firstChild.nodeValue=step===steps.length-1?'Finish ':'Next '
    $('#jump').textContent='Ingredients'
    if(scroll){
      const target=step===0&&!$('#warning').hidden?$('#warning'):steps[step]
      target.scrollIntoView({block:'start'})
    }
  }
  function mode(on){
    document.body.classList.toggle('cooking',on)
    $('.cookbar').hidden=$('.stepper').hidden=!on
    if(on){
      step=0
      $('#exit').focus({preventScroll:true})
      displayStep(true)
    }else{
      wake.checked=false
      wakeChange()
      $('#cook').focus({preventScroll:true})
      $('.dish').scrollIntoView()
    }
  }
  $('#cook').onclick=()=>mode(true)
  $('#exit').onclick=()=>mode(false)
  $('#prev').onclick=()=>{if(step>0){step--;displayStep(true)}}
  $('#next').onclick=()=>{
    if(step===steps.length-1)return mode(false)
    step++
    displayStep(true)
  }
  $('#jump').onclick=()=>{
    if($('#jump').textContent==='Ingredients'){
      $('#ingredients').scrollIntoView()
      $('#jump').textContent='Back to step'
    }else displayStep(true)
  }
  document.addEventListener('keydown',e=>{if(cooking()&&e.key==='Escape')mode(false)})
}
