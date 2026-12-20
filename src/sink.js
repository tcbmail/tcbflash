// One clock drives both sides. Every frame can be rendered independently,
// including the still frames for reduced motion, replay and reset.
const clip = n => Math.min(1,Math.max(0,n));
const phase = (t,a,b) => clip((t-a)/(b-a));
function ease(t,a,b) {
  const f=phase(t,a,b);
  return f*f*(3-2*f);
}
const move=(x,y=0)=>`translate(${x} ${y})`;
const kickTime=9.76, serviceTime=3.6;
const start='Try the same sideways bump on both traps, or see how they come apart.';
const kicked='In this example, the drip returns after two tightenings. The sleeves flex and stay connected.';
const serviced='The J-bend comes off on the left. On the right, the welded trap and arm come out as one piece.';
const kickSteps=[
  [0,'Both traps get the same sideways bump.'],
  [.55,'One washer shifts off its seat. The two rubber sleeves give a little and settle back.'],
  [2.35,'The slip nut is tightened. The drip stops for now.'],
  [3.95,'Another bump. Another drip in the same spot on the cabinet floor.'],
  [5.8,'Tighten it again. The wood underneath is already swelling.'],
  [7.35,'The next knock shifts the same joint. Moisture spreads through the cabinet floor.'],
  [kickTime,kicked],
];
const serviceSteps=[
  [0,'The two bend nuts back off. On Ben’s side, all four stainless-steel bands loosen.'],
  [1.16,'The straight sleeve slides onto the wall pipe. The stepped sleeve can now slip off the tailpiece.'],
  [2.22,'Both traps lower clear of the sink. The wall tube stays behind on the left.'],
  [serviceTime,serviced],
];

export function initSink() {
  const root=document.querySelector('#under-the-sink');
  if(!root) return;
  const parts={};
  for(const el of root.querySelectorAll('[data-part]')) (parts[el.dataset.part]??=[]).push(el);
  function set(part,name,value) {
    const str=String(value);
    for(const el of parts[part]) if(el.getAttribute(name)!==str) el.setAttribute(name,str);
  }
  const transform=(k,v)=>set(k,'transform',v);
  const show=(k,v)=>set(k,'opacity',clip(v).toFixed(3));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const status=root.querySelector('[role=status]');
  const service=root.querySelector('[data-action=service]');
  let frame, mode='idle', begun, progress=0, damage=0, from=0, afterRefit=false;
  function say(str) {
    if(status.textContent!==str) status.textContent=str;
  }

  function draw(t,s) {
    // Each pulse strikes at the same height. The left seat can catch slightly
    // out of true on rebound. Both ends of the rigid body move together.
    const cycle=t>=7.35?7.35:t>=3.95?3.95:0;
    const u=t-cycle, hit=ease(u,.08,.19);
    const rebound=Math.max(0,u-.19);
    const flex=rebound<1.15?hit*Math.exp(-4.6*rebound)*Math.cos(13*rebound):0;
    const turn=cycle===0?2.35:cycle===3.95?1.85:Infinity;
    const tighten=Number.isFinite(turn)?ease(u,turn,turn+.78):0;
    const gap=ease(u,.19,.41)*(1-tighten);
    const dx=5.8*flex, dy=-1.7*flex;
    const unfasten=ease(s,.02,1.35);
    const slide=ease(s,1.22,2.17);
    const down=ease(s,2.16,2.94);
    const out=ease(s,2.88,serviceTime);
    const tx=dx-92*out, ty=dy+47*down+7*out;
    const bend=move(.52*dx-61*out,43*down+10*out)+' rotate('+(dx*.29-1.85*gap)+' 320 232)';

    transform('impact',move(34*hit-14));
    show('impact',ease(u,0,.07)-ease(u,.19,.42));
    show('flex-mark',hit-ease(u,.68,1.55));
    show('leak-mark',gap*(1-ease(u,1.25,1.85)));
    transform('bend',bend);
    transform('seat',move(.93*dx-3*gap,3*gap-.59*dx));
    transform('lift',move(0,-19*unfasten));
    transform('nut',move(0,-6*unfasten));
    transform('knurl',move(56*(tighten-unfasten)));
    show('nut-mark',Math.sin(Math.PI*tighten));
    transform('nut-mark','rotate('+(tighten*110-65)+' 202 151)');
    transform('trap',move(tx,ty));
    // Shear the vertical boot about the stationary tailpiece. The horizontal
    // boot is drawn in rotated coordinates, with its fixed end at local y=70.
    transform('inlet',move(-92*out,ty)+' skewX('+(Math.atan2(dx,60)*180/Math.PI)+')');
    transform('outlet',move(-dy,dx+45*slide)+' scale(1 '+(1-dx/70)+') skewX('+(Math.atan2(dy,70)*180/Math.PI)+')');
    transform('band','scale('+(1+.055*unfasten)+' 1)');
    transform('clamp',move(-2*unfasten));
    transform('screw','rotate('+(-720*unfasten)+')');
    show('clamp-mark',Math.sin(Math.PI*unfasten));
    show('shadow',.52-.52*down);

    // Magnified inlet sections follow the washer or the sleeve.
    parts.socket.forEach((el,i)=>el.setAttribute('transform',move((i?1:-1)*5*gap,72*down+6*gap)));
    transform('washer',move(0,-36*unfasten-72*down));
    show('seep',gap);
    transform('lower',move(0,92*down));
    transform('rubber',move(0,138*down)+' skewX('+(dx*.8)+')');
    transform('steel',move(4*unfasten));

    // A bead grows under the lip before falling under gravity. No extra
    // rain after a repair. Floor damage accumulates across the three knocks.
    const period=.88, time=Math.max(0,u-.34), bead=time%period;
    const falling=phase(bead,.49,.8), wet=gap*ease(time,0,.32);
    const scale=(.15+.85*ease(bead,0,.49))*wet;
    const growing=1-falling;
    show('drip',wet*(1-ease(bead,.78,.81)));
    transform('drip',move(173-2*gap*growing,165+209*falling**2)+' scale('+scale+' '+scale*(1+.18*falling)+')');
    const ripple=phase((time+.08)%period,0,.36);
    show('ripple',time>=.8?(1-ripple)*wet:0);
    transform('ripple','scale('+(ripple*1.65)+')');
    damage=Math.max(damage,ease(t,1.11,kickTime));
    show('stain',Math.sqrt(damage));
    transform('stain','scale('+(.34+.66*damage)+' '+(.6+.4*damage)+')');
    show('puddle',Math.max(ease(t,1.1,1.48),Math.min(damage*7,1)));
    transform('puddle','scale('+(.16+.84*Math.sqrt(damage))+')');
  }
  function tick(now) {
    const t=reduced.matches?Infinity:Math.max(0,(now-begun)/1000);
    const kicking=mode==='kick', refit=mode==='refit';
    const elapsed=kicking?Math.min(kickTime,t):0;
    progress=kicking?0:refit?Math.max(0,from-t):Math.min(serviceTime,from+t);
    draw(elapsed,progress);
    if(refit) say('The same parts go back into place.');
    else say((kicking?kickSteps:serviceSteps).filter(([at])=>at<=(kicking?elapsed:progress)).at(-1)[1]);
    if(kicking?elapsed<kickTime:refit?progress>0:progress<serviceTime) {
      frame=requestAnimationFrame(tick);
    } else if(refit) {
      if(afterRefit) play('kick');
      else { mode=root.dataset.mode='idle'; say(start); }
    }
  }
  function play(next,thenKick=false) {
    cancelAnimationFrame(frame);
    mode=root.dataset.mode=next;
    afterRefit=thenKick;
    service.textContent=mode==='service'?'Refit the drain':'Service the drain';
    if(mode==='idle') {
      progress=damage=0;
      draw(0,0);
      say(start);
      return;
    }
    from=progress;
    begun=performance.now();
    tick(begun);
  }
  const zoom=[...root.querySelectorAll('.sink-zoom')];
  function inspect(index) {
    root.dataset.detail=index<0?'':String(index);
    zoom.forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
  }
  zoom.forEach((button,i)=>{
    button.hidden=false;
    button.addEventListener('click',()=>inspect(root.dataset.detail===String(i)?-1:i));
  });
  root.querySelector('[data-action=reset]').addEventListener('click',()=>{inspect(-1); play('idle');});
  root.querySelector('[data-action=kick]').addEventListener('click',()=>progress?play('refit',true):play('kick'));
  service.addEventListener('click',()=>play(mode==='service'?'refit':'service'));
  reduced.addEventListener('change',()=>{ if(reduced.matches && mode!=='idle') {cancelAnimationFrame(frame);tick(performance.now());} });
  play('idle');
  root.querySelector('.sink-tools').hidden=false;
  root.querySelector('.sink-strip').hidden=false;
}