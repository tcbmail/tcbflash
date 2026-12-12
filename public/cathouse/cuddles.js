// The arrest is a close-up with its own stage, so walls, furniture and the
// phone controls can never obscure the lift. Coordinates run from y=0 to 380.
import {cat,pen,ink,milk} from './cats.js'
const skin='#ffbc86', blush='#ef8962', blue='#448bd0', dark='#265c97', pink='#ff5068'
const smooth=(v,a,b)=>{
  const s=Math.max(0,Math.min(1,(v-a)/(b-a)))
  return s*s*(3-2*s)
}

function actors(c,k,t,lift){
  const {oval:o,box:b,path:p,line:l,at,grad}=pen(c)
  const heavy=k.id===0
  const reach=smooth(t,.11,.56),rise=smooth(t,lift,lift+.55)
  const failed=heavy?smooth(t,.55,.84)-smooth(t,.84,1.03):0
  const squeeze=smooth(t,lift+.5,lift+.85)
  const u=Math.max(0,t-lift-.53)
  const bounce=Math.sin(u*14)*Math.exp(-u*6)*15
  const swing=Math.sin(u*5)*squeeze
  const strain=heavy&&t>.51&&t<lift+.59
  const shake=strain?Math.sin(t*74)*2.7:0
  const squat=reach-rise
  const dx=-55+reach*43+rise*12+swing*5+shake
  const dy=100*squat-24*failed-bounce*.48+(heavy?9:3)*squeeze+shake
  const headY=76+dy, hipY=250+dy*.48
  const size=heavy?.86:.65
  const cx=65*(1-rise)+swing*11+shake
  const cy=362-size*122-rise*(362-size*122-207)-failed*23-bounce+shake
  const holding=t>lift+.17
  const yell=t>lift+.37&&t<lift+1.01
  const both=fn=>{for(const d of [-1,1])fn(d)}

  // Limbs have a dark outside stroke and a lighter fabric core.
  function limb(x,y,m,n,r,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(m,n)
    c.lineWidth=r+8;c.strokeStyle=ink;c.stroke()
    c.lineWidth=r;c.strokeStyle=color;c.stroke()
  }
  o(3,358,128,17,'#371b4950')
  if(!holding)o(cx,356,74*(1-rise),11*(1-rise),'#371b4940')
  both(d=>{
    const foot=-48+48*reach+d*(heavy?55:39)
    const knee=foot+d*(9+squat*36)
    limb(dx+24*d,hipY-10,knee,301+dy*.14,40,dark)
    limb(knee,301+dy*.14,foot,345,37,blue)
    at(foot,344,0,d,1,()=>{
      // Bunny slippers have seen some things.
      b(-25,-4,65,24,11,'#f3939c',ink,4)
      o(9,-18,6,16,'#ffced3',ink,3,-.49);o(23,-19,6,16,'#ffced3',ink,3,.25)
      o(20,0,22,16,'#ffced3',ink,3)
      o(12,-4,2.6,3,ink);o(28,-4,2.6,3,ink)
      l('M16 2 L20 5 L24 2',ink,2.5)
    })
  })
  at(dx,hipY,0,1,1-dy/230,()=>{
    b(-60,-133,120,145,28,grad(-125,0,'#72bbef',blue),ink,4)
    l('M-57 -5 H57 M0 -101 V-6',milk,3)
    p('M-41 -125 L-7 -81 L0 -103 L11 -81 L42 -125',dark,ink,3)
    for(let j=0;j<4;j++)o(10,-81+j*21,4,4,milk,ink,1.6)
  })
  // In the first beat Dad leans down. Tippy sinks back, Dad braces, then
  // both elbows swing in and the hands settle under the cat's belly.
  const hands=[]
  both(d=>{
    const shoulder=dx+d*51,sy=161+dy*.87
    const hx=(1-reach)*(dx+d*75)+reach*(cx+d*(size*(89-18*rise)+9*failed))
    const hy=(1-reach)*232+reach*(cy+size*(79+12*rise))
    const elbow=(shoulder+hx)/2+d*(31+12*rise),ey=(sy+hy)/2+29+squeeze*25
    limb(shoulder,sy,elbow,ey,33,blue)
    limb(elbow,ey,hx,hy,29,'#78baf1')
    hands.push({d,hx,hy})
  })
  at(dx,headY,.16*squat+.085*swing,1,1,()=>{
    both(d=>{o(d*59,7,15,19,skin,ink,4);o(d*61,9,6,9,blush)})
    b(-59,-56,118,119,39,grad(-57,60,'#ffcb98',skin,'#f59e71'),ink,4)
    p('M-58 4 Q-82 -36 -57 -54 Q-57 -79 -33 -68 Q-15 -88 5 -70 Q49 -87 55 -56 Q86 -34 54 -18 Q21 -14 5 -39 Q-12 -18 -40 -26 L-46 2Z','#784137',ink,5)
    l('M-46 -55 Q-34 -41 -17 -53 M-9 -57 Q21 -69 35 -47','#aa6450',6)
    both(d=>{
      o(d*40,28,12,6,'#ff856d')
      at(d*26,3,0,d,1,()=>{
        o(0,0,23,22,milk,ink,4)
        if(strain)l('M11 -9 L-5 0 L11 8',ink,5)
        else if(squeeze>.1)l('M-11 2 Q0 -13 11 2',ink,4.5)
        else{o(-2+reach*6*d,7,7,9,ink);o(-4+reach*6*d,4,2.5,3,'white')}
        l(strain?'M-8 -24 L10 -32':'M-10 -25 Q0 -31 9 -26',ink,4)
      })
    })
    l('M-5 0 H5',ink,5)
    if(strain)o(0,43,11,11,'#742c44',ink,3)
    else p('M-17 40 Q0 48 17 40 Q0 66 -17 40','#982f46',ink,3)
    p('M0 22 Q20 9 43 32 Q21 43 0 34 Q-21 43 -43 32 Q-20 9 0 22Z','#813d35',ink,4)
    o(0,17,14,10,'#fa9867',ink,3)
    if(strain)both(d=>{
      const a=(t*3+(d===1?.4:0))%1
      at((75+a*33)*d,-28-17*a+a*a*30,d*1.2,1,1,()=>{
        p('M0 -13 Q-17 12 0 12 Q17 12 0 -13','#68dafa',ink,3);o(-2,3,2.6,4,'white')
      })
    })
  })
  at(cx,cy,-.09*rise+.12*swing+.025*shake,size,size,()=>{
    cat(c,k,t,0,yell?'protest':t>.48?'held':'normal',false,Math.min(1,rise*1.45+failed*.33))
  })
  for(const {d,hx,hy} of hands)at(hx,hy,d*.31,d,1,()=>{
    if(d===1&&reach<.65)return // This hand passes behind the cat during the scoop.
    p('M14 -18 Q32 -3 18 17 L7 12 L8 -11Z',milk,ink,3)
    p('M13 -10 C12 -31 -2 -30 -4 -12 C-27 -24 -34 -5 -25 1 Q-30 12 -18 15 Q-13 25 7 19 Q22 14 13 -10Z',skin,ink,4)
    l('M-25 1 L-13 4 M-18 15 L-8 14',blush,3)
  })
  if(yell){
    at(cx+size*103,cy-17,-.22,1,1,()=>{
      l('M4 -6 L21 -13 M7 3 H28 M4 11 L19 22',ink,8)
      l('M4 -6 L21 -13 M7 3 H28 M4 11 L19 22','#fff061',4)
    })
  }
  if(strain){
    both(d=>at(dx+96*d,headY+28,0,d,1,()=>{
      l('M-5 -10 L10 -2 M-7 1 L7 11',ink,5)
    }))
  }
}
function heart(c,x,y,r,angle){
  const {at,path,line}=pen(c)
  at(x,y,angle,r,r,()=>{
    path('M0 20 C-44 -6 -14 -31 0 -13 C14 -31 44 -6 0 20Z',pink,ink,3.5)
    line('M-14 -5 Q-14 -11 -9 -11',milk,3.6)
  })
}

export function drawCuddle(canvas,g){
  const {age:t,lift}=g.capture
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  c.clearRect(0,0,w,h);c.save()
  const z=w/440
  c.translate(w/2,0);c.scale(z,z)
  const {at,oval:o,path:p}=pen(c)
  const intro=.76+.24*smooth(t,0,.21)+.06*Math.sin(Math.PI*smooth(t,0,.35))
  at(0,191,0,intro,intro,()=>{
    o(0,3,171,171,ink,ink,7)
    o(0,0,168,168,'#ffa346',milk,7)
    c.save();c.clip()
    for(let j=0;j<16;j++)at(0,0,j*Math.PI/8+t*.26,1,1,()=>{
      p('M0 0 L-22 -183 H22 Z','#ffdb53',null)
    })
    c.restore()
    o(0,0,154,154,null,'#fff8c178',3)
    at(0,-190,0,1,1,()=>actors(c,g.k,t,lift))
    for(let j=0;j<6;j++){
      const sign=j%2?1:-1
      const a=(t-lift-.42-j*.085)
      if(a>0){
        const u=a%1.46
        const scale=(.62+j%3*.23)*Math.min(1,u*7,(1.46-u)*4)
        heart(c,sign*(109+j%3*20+18*Math.sin(u*3)),52-u*159,scale,sign*(.13+u*.28))
      }
    }
    for(let j=0;j<5;j++){
      const a=j*1.25+t*.19,r=7+3*Math.sin(t*7+j)
      at(Math.cos(a)*183,Math.sin(a)*157,a,r/10,r/10,()=>{
        p('M0 -16 Q1 -2 12 0 Q1 2 0 16 Q-1 2 -12 0 Q-1 -2 0 -16Z',milk,ink,2)
      })
    }
  })
  c.restore()
}
export function custodyPortrait(canvas,k){
  const c=canvas.getContext('2d')
  c.clearRect(0,0,canvas.width,canvas.height)
  c.save();c.translate(canvas.width/2,6);c.scale(.73,.73)
  actors(c,k,2.1,.74)
  heart(c,93,47,.88,.27);heart(c,-101,91,.65,-.23)
  c.restore()
}
