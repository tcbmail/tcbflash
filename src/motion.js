const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const find=(s,root=document)=>root.querySelector(s);
const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const pad=n=>String(n).padStart(2,'0');

// Images stay out of the initial load. Keep a decoded frame until its successor is ready.
function reel(root){
  const chapters=JSON.parse(root.dataset.chapters),deck=find('.deck'),tracks=find('.tracks');
  const slides=find('.scenes'), copy=find('.scene-copy'), title=find('.title-frame');
  const time=find('.timecode'), slider=find('input',deck), frames=all('[data-scene]'), play=find('.transport');
  let index=0, playing=false, start=0, frame=0, version=0, position=0;
  const duration=4000;
  function renderTime(ms){
    time.textContent='00:'+pad(Math.floor(ms/1000))+':'+pad(Math.floor(ms%1000*24/1000));
  }
  function display(n){
    const ticket=++version;
    index=n;
    slider.value=n;
    position=Math.max(0,n-1)*duration;
    renderTime(position);
    tracks.style.setProperty('--head',n ? ((n-.5)*100/9)+'%':'0%');
    frames.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i+1)));
    title.hidden=!!n;
    copy.hidden=!n;
    root.classList.toggle('in-reel',!!n);
    find('.frame-label').textContent=n?'Illustration':'Prologue';
    slider.setAttribute('aria-valuetext',n?chapters[n-1][2]:'Opening portrait');
    if(!n){slides.replaceChildren();return}
    const [id,label,name,detail,href]=chapters[n-1];
    find('.eyebrow',copy).textContent=label;
    find('h2',copy).textContent=name;
    find('.teaser',copy).textContent=detail;
    find('a',copy).href=href;
    const img=new Image();
    img.alt='';
    const source=document.createElement('source');
    const picture=document.createElement('picture');
    const prefix='/assets/cinema/'+id+(window.innerWidth<600?'-720':'-1600');
    source.type='image/avif';
    source.srcset=prefix+'.avif';
    img.src=prefix+'.webp';
    picture.append(source,img);
    function reveal(){
      if(ticket!==version)return;
      const previous=slides.lastElementChild;
      slides.append(picture);
      requestAnimationFrame(()=>requestAnimationFrame(()=>img.classList.add('current')));
      if(previous)setTimeout(()=>previous.remove(),reduced.matches?0:560);
      if(!reduced.matches) find('h2',copy).animate([{clipPath:'inset(0 35% 0 0)'},{clipPath:'inset(0)'}],{duration:430,easing:'ease-out'});
    }
    img.decode().then(reveal,()=>{if(ticket===version){const fallback=frames[n-1].firstElementChild.cloneNode();fallback.classList.add('current');slides.replaceChildren(fallback)}});
  }
  function tick(now){
    if(!playing)return;
    const elapsed=Math.max(0,now-start);
    const chapter=1+Math.floor(elapsed/duration);
    if(chapter>chapters.length){pause();display(0);return}
    if(index!==chapter)display(chapter);
    position=elapsed;
    renderTime(elapsed);
    tracks.style.setProperty('--head',Math.min(100,elapsed*100/(9*duration))+'%');
    frame=requestAnimationFrame(tick);
  }
  function pause(){
    cancelAnimationFrame(frame);
    playing=false;
    play.classList.remove('playing');
    play.setAttribute('aria-label','Play reel');
    find('.deck-label').textContent='Play reel';
  }
  play.addEventListener('click',()=>{
    if(playing){pause();return}
    playing=true;
    play.classList.add('playing');
    play.setAttribute('aria-label','Pause reel');
    find('.deck-label').textContent='Pause reel';
    start=performance.now()-position;
    frame=requestAnimationFrame(tick);
  });
  slider.addEventListener('input',()=>{pause();display(slider.valueAsNumber)});
  frames.forEach((b,i)=>b.addEventListener('click',()=>{pause();display(i+1)}));
  find('.reset').addEventListener('click',()=>{pause();display(0);find('.explore',title).focus({preventScroll:true})});
  root.addEventListener('keydown',e=>{if(e.key==='Escape'){pause();display(0);play.focus()}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)pause()}).observe(root);
  deck.hidden=false;
}

function demo(){
  const sample=find('.sample'),verdict=find('.verdict'),camera=find('.shutter');
  let timers=[];
  function after(ms,fn){timers.push(setTimeout(fn,ms))}
  find('.demo').hidden=false;
  all('[data-cut]').forEach(b=>b.addEventListener('click',()=>{
    timers.forEach(clearTimeout);timers=[];
    all("img",sample).forEach(i=>i.loading="eager");
    const late=b.dataset.cut==='2';
    sample.hidden=false;
    sample.classList.remove('river');
    camera.classList.remove('snap');
    verdict.textContent='';
    all('[data-cut]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    find('span',sample).textContent='00:00 · Focus';
    after(late?2000:1000,()=>{
      sample.classList.add('river');
      find('span',sample).textContent=late?'00:02 · Cut':'00:01 · Cut';
    });
    after(1500,()=>{
      if(!late)return;
      camera.classList.add('snap');
      find('span',sample).textContent='00:01:12 · Shutter';
    });
    after(2450,()=>{
      verdict.textContent=late?'Got the photo. Now you can go fishing.':'You left before the shutter clicked.';
    });
    after(4900,()=>{sample.hidden=true});
  }));
}

function job(){
  const controls=all('.breakdown button'), bench=find('.bench'), picture=find('img',bench);
  const positions=[[0,0,1],[3,-6,1.62],[0,0,1.2],[12,-7,1.38],[0,0,1],[-9,8,1.3]];
  function set(i){
    controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    const [x,y,s]=positions[i];
    picture.style.transform='translate('+x+'%,'+y+'%) scale('+s+')';
    bench.dataset.step=i;
    find(".breakdown .progress").style.setProperty("--percent",((i+1)*100/controls.length)+"%");
    find('.breakdown strong').textContent=controls[i].dataset.label;
    find('.breakdown p span').textContent=controls[i].dataset.detail;
  }
  find('.breakdown').hidden=false;
  controls.forEach((b,i)=>b.addEventListener('click',()=>set(i)));
}

// Expanding ellipses, dragged slightly downstream, taper out after each cast.
function river(surface){
  const canvas=find('canvas',surface),ctx=canvas.getContext('2d');
  if(!ctx)return;
  let raf;
  function cast(x,y){
    if(reduced.matches)return;
    cancelAnimationFrame(raf);
    canvas.width=surface.clientWidth;canvas.height=surface.clientHeight;
    const start=performance.now();
    function paint(now){
      const t=(now-start)/1000;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      for(let i=0;i<6;i++){
        const a=(t-i*.19)/3.2;
        if(a<=0||a>1)continue;
        const r=Math.sqrt(a)*Math.min(175,canvas.width*.25);
        ctx.strokeStyle='rgba(255,225,162,'+(.86*(1-a)**2)+')';
        ctx.lineWidth=1.4;
        ctx.beginPath();ctx.ellipse(x+20*a,y+6*a,r,r*.19,0,0,Math.PI*2);ctx.stroke();
      }
      if(t<4.3&&!reduced.matches)raf=requestAnimationFrame(paint);
    }
    raf=requestAnimationFrame(paint);
  }
  new IntersectionObserver(([entry],o)=>{
    if(entry.isIntersecting){cast(surface.clientWidth*.63,surface.clientHeight*.63);o.disconnect()}
  },{threshold:.4}).observe(surface);
  surface.addEventListener('pointerdown',e=>{
    const rect=surface.getBoundingClientRect();
    cast(e.clientX-rect.left,Math.max(rect.height*.58,e.clientY-rect.top));
  });
}
export function initFilm(){
  if(find('.opening')){reel(find('.opening'));demo();job();river(find('.water'))}
  const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('shown');reveal.unobserve(e.target)}
  }),{threshold:.16});
  all('[data-watch]').forEach(el=>reveal.observe(el));
  const line=find('.reading-line');
  if(line){
    const update=()=>{line.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,find('.essay').offsetHeight-innerHeight))+')'};
    update();
    addEventListener('scroll',update,{passive:true});addEventListener('resize',update);
  }
}