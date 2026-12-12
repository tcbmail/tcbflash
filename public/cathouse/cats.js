// All portraits and running sprites share this little vector puppet. Units are local to its face.
export const cats = [
  ['Tippy','Belly Flop','Flatten everything nearby with one mighty belly.','The floor is a suggestion.','#ffbd42','#ff9b32','#d36628','#65ae90','#ff5350'],
  ['Spidy','Spider Cat','Leap over furniture and smash on landing.','Gravity has been blocked.','#92e0f9','#ff8044','#ba432a','#59c8fc','#2579da'],
  ['Charlie','Double Trouble','Score double points for 9 seconds.','Definitely has an alibi.','#ffc1cd','#ffb13c','#d66c1e','#9ccc59','#51a95b'],
  ['Fancy','Expensive Taste','Triple the points on fancy stuff for 12 seconds.','Only breaks designer.','#d7baff','#493743','#ff913e','#a6df75','#f4558b'],
  ['Socks','Slippery Socks','Skate around at super speed for 9 seconds.','No brakes. Four socks.','#98e7d3','#363448','#16192c','#69d6ce','#20bcb5'],
  ['Meany','Bad Attitude','Shred a wide area with every swipe for 9 seconds.','Has requested your manager.','#ff9d81','#3d3b51','#1d1d31','#ffc841','#e74c51'],
  ['Wheezy','Thunder Sneeze','Launch everything nearby into orbit.','Allergic to good behavior.','#c2df91','#af8a75','#5d4946','#81cffa','#45a9df'],
  ['Sam','Shadow Mode','Go invisible to Dad for 12 seconds.','Just a pair of eyes.','#aebafa','#34314b','#201c36','#ffdc41','#af72fa'],
  ['Barney','Bengal Berserker','Zoom and auto-smash for 7 seconds.','Powered by pure nonsense.','#ffcd71','#ef973b','#733b29','#7bd782','#318cff'],
  ['Claire','Master Thief','Get triple points on all thefts for 12 seconds.','Where did your wallet go?','#f4aedf','#edb465','#6a402e','#6ce0cf','#dc4297']
].map(([name,skill,desc,quip,bg,fur,stripe,eye,collar],id)=>({id,name,skill,desc,quip,bg,fur,stripe,eye,collar}))

export const ink='#251d37', milk='#fff5dc'
const paths=new Map()
export function pen(c){
  c.lineCap=c.lineJoin='round'
  function paint(fill,stroke,w,p){
    if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
    if(stroke&&w){c.strokeStyle=stroke;c.lineWidth=w;p?c.stroke(p):c.stroke()}
  }
  function path(d,fill,stroke=ink,w=4){
    let p=paths.get(d)
    if(!p){p=new Path2D(d);if(paths.size<800)paths.set(d,p)}
    paint(fill,stroke,w,p)
    return p
  }
  function oval(x,y,a,b,fill,stroke=null,w=3,angle=0){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);paint(fill,stroke,w)
  }
  function box(x,y,a,b,r,fill,stroke=ink,w=3){
    c.beginPath();c.roundRect(x,y,a,b,r);paint(fill,stroke,w)
  }
  function line(d,col=ink,w=3){path(d,null,col,w)}
  function grad(y1,y2,...colors){
    const g=c.createLinearGradient(0,y1,0,y2)
    colors.forEach((co,i)=>g.addColorStop(i/(colors.length-1),co))
    return g
  }
  function at(x,y,angle,sx,sy,fn){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);fn();c.restore()
  }
  return {oval,box,path,line,grad,at}
}

export function cat(c,k,time=0,walk=0,pose='normal',portrait=false,dangle=1){
  const {oval:o,path:p,line:l,grad:g,at}=pen(c)
  const {id:i,fur:f,stripe:s,eye,collar}=k
  const big=i===0, orange=i<3, tux=i===4||i===5, spot=i>=8, dark=i===7, fancy=i===3
  const bib=dark?'#504a68':tux?'#fffdf3':milk
  const beat=Math.sin(time*(big?13:19))*walk, sit=pose==='sit'
  const held=pose==='held'||pose==='protest',kick=Math.sin(time*12)
  const yelling=pose==='protest'
  const flip=fn=>{for(let z of [-1,1])at(0,0,0,z,1,()=>fn(z))}
  const shadow='rgba(104,38,55,.20)'
  const light=orange?'#ffcf64':spot?'#ffd889':i===6?'#d0af89':fancy?'#68515c':'#504c66'
  // Tail, back paws, belly, bib and little front mittens.
  at(59,held?96:85,held?dangle*(.85+.67*Math.sin(time*9)):Math.sin(time*3)*.17,1,1,()=>{
    const d='M0 14 Q61 16 64 -25 Q66 -48 51 -52'
    l(d,ink,38);l(d,f,28)
    l('M64 -28 Q66 -48 51 -52',i===4?bib:s,27)
    l('M44 2 L49 0 M24 11 L27 10',s,26)
  })
  c.save()
  c.translate(0,sit?10:0);c.scale(big?1.19:i===1?.87:1,sit?.9:1)
  if(held){
    // Each leg pivots at its own hip. The kicking feet show little pink toe beans.
    flip(z=>at(54-14*dangle,93,-.24+z*kick*.52,1,.34+.66*dangle,()=>{
      const length=big?61:74
      l('M0 0 V58',ink,39);l('M0 0 V58',f,30)
      o(0,length-7,20,24,bib,ink,4)
      o(0,length-13,10,8,'#f59997',ink,2)
      for(let toe=-1;toe<=1;toe++)o(toe*9,length+1,3.6,4,'#f59997',ink,1.3)
    }))
  }else flip(z=>o(62,102+beat*z*6,24,19,f,ink,5,.1))
  const body=p('M-57 5 C-113 72 -91 120 0 119 C91 120 113 72 57 5Z',g(24,125,f,f,s),ink,5)
  c.save();c.clip(body)
  flip(()=>{
    p('M86 48 Q38 55 86 64 M87 71 Q51 75 86 84',s,null)
    if(spot)for(let j=0;j<4;j++)o(56+j%2*13,50+j*12,7,6,s)
  })
  o(0,93,60,42,bib);o(0,42,85,29,shadow)
  if(big)l('M-5 94 Q0 100 6 94','#efa369',3)
  c.restore()
  c.restore()
  flip(z=>at((big?47:36),100+beat*z*9+(sit?5:0),-.1,1,1,()=>{
    if(held){c.translate(big?32:24,-35);c.rotate(-1.06+z*kick*.34)}
    if(pose==='swat'&&z===1){c.translate(49,-69);c.rotate(-1.1)}
    p('M-17 -22 Q-27 19 -11 22 Q18 28 19 12 Q21 -3 13 -19',f,ink,4)
    p('M-19 5 Q-1 -9 18 4 Q25 25 0 24 Q-23 24 -19 5',bib,ink,4)
    l('M-7 22 L-6 16 M6 22 L6 16',ink,2.4)
  }))
  at(0,55,0,1,1,()=>{
    p('M-59 -19 Q0 -2 59 -19 L52 0 Q0 21 -52 0Z',collar,ink,4)
    if(i===4||i===8){
      flip(()=>p('M0 9 Q38 -22 31 25 Q25 32 0 9',collar,ink,4));o(0,10,10,10,collar,ink)
    }else if(i===9){
      for(let j=-4;j<=4;j++)o(j*10,10-j*j*.6,6,6,'#fffef8',ink,2)
    }else if(i===5)p('M-37 3 L3 35 L41 0',collar,ink)
    else{
      o(0,16,12,12,'#ffba20',ink,3);o(-3,12,4,3,'#fff5a0')
      l('M-10 20 L10 20 M0 20 V26',ink,2.6)
    }
  })
  at(0,(sit?13:0)+Math.sin(time*2.8)*1.8-Math.abs(beat*4),beat*.085+(portrait?[-.075,.08,-.09,.08,.04,-.05,-.06,.08,.08,-.1][i]:0),big?1.11:i===1?.95:1,big?1.03:1,()=>{
    // A continuous outline keeps the ears part of the silhouette.
    const d='M-72 -14 Q-81 -55 -75 -86 Q-73 -95 -61 -90 Q-36 -79 -23 -65 Q0 -71 23 -65 Q38 -81 63 -91 Q77 -96 77 -78 Q79 -49 71 -14 C94 30 58 54 0 54 C-58 54 -94 30 -72 -14Z'
    const head=p(d,g(-84,55,light,f,f),ink,5)
    c.save();c.clip(head)
    if(fancy){
      p('M-80 -33 L-79 -96 L-37 -77 Q-47 -33 -29 -39 Q-8 -30 -22 -5 Q-46 -16 -46 20 L-88 28 M-5 -75 Q29 -31 4 -19 Q-8 13 28 21 L41 57 L-3 61 Q-22 30 -4 0 Q-26 -21 -27 -76',s,null)
      o(65,23,16,9,s)
    }
    if(tux||!dark){
      if(tux)p(i===4?'M-9 0 Q3 -85 11 -1 L39 21 L-42 22':'M-12 24 Q1 -22 12 24 L38 40 L-31 40',bib,null)
      p('M-88 22 Q-54 37 -20 13 Q0 4 20 13 Q54 37 88 22 L90 63 H-90Z',bib,null)
    }
    if(!tux&&!dark&&!fancy){
      flip(()=>{
        p('M85 -8 Q43 -5 81 6 M80 10 Q40 8 73 21 M17 -72 Q15 -28 34 -69',s,null)
        if(spot){
          for(let [x,y,r] of [[45,-43,7],[60,-24,5],[29,-33,5],[49,27,4],[18,-52,5]]){
            o(x,y,r,r*.87,s);if(r>5)o(x+1,y,r*.55,r*.42,'#ba6e38')
          }
        }
      })
      p('M-9 -70 Q-1 -19 10 -70',s,null)
    }
    p('M-84 8 Q-53 75 83 19 L90 60 H-90Z',shadow,null)
    c.restore();l(d,ink,5)
    flip(z=>{
      p('M39 -57 Q51 -71 65 -76 Q69 -62 64 -35 Q53 -50 39 -57','#f48791',ink,3)
      p('M53 -45 L68 -56 L65 -33',i===3&&z<0?s:f,null)
      l('M60 -76 L63 -78',milk,2)
    })
    if(i===1||i===2||i===8||i===6)p('M-14 -65 Q-2 -77 -19 -86 Q6 -87 10 -74 L21 -80 L16 -65',f,ink,4)
    if(i===1){
      p('M-71 -29 Q0 -60 71 -29 L70 -44 Q0 -74 -71 -44Z',collar,ink,3)
      p('M0 -56 L-9 -44 L0 -37 L9 -44Z',milk,null)
    }
    if(i===9||fancy)at(46,-58,.38,1,1,()=>{
      if(i===9)flip(()=>p('M0 0 Q33 -31 23 11 Q13 18 0 0',collar,ink,3))
      else for(let j=0;j<5;j++)at(0,0,j*1.256,1,1,()=>o(0,-12,8,11,'#ff87b3',ink,2.5))
      o(0,0,8,8,fancy?'#ffe159':'#ff92be',ink)
    })
    if(i===7)p('M5 -51 A12 12 0 1 0 15 -34 Q-3 -32 5 -51','#f9dd69',null)
    const blink=!held&&(time+i*.37)%4.53>4.39
    flip(z=>{
      const pale=dark||tux||fancy?'#fff2dc':ink
      l('M58 12 L91 5 M61 21 L94 25 M59 28 L82 39',ink,3.6)
      l('M58 12 L75 8 M61 21 L77 23 M59 28 L70 33',pale,2)
      o(48,18,11,6,orange?'#ff7974':'#fa8491',null,0,-.17)
      at(32,i===1?1:-3,0,big?1.12:1,1,()=>{
        if(held){
          if(yelling)l('M13 -9 L-9 4 L14 11',pale,5)
          else{
            const lid=p('M-17 2 L17 -9 C20 21 -15 27 -17 2Z',eye,ink,3.5)
            c.save();c.clip(lid)
            o(z*Math.sin(time*5)*7,1,8,13,ink);o(-2,4,2.6,2.6,'white')
            c.restore()
          }
          l('M-16 -5 L16 -18',pale,5)
        }else if(blink||(i===2&&z===1)||pose==='sit'||(i===6&&pose==='swat'))l('M-14 2 Q-2 -14 14 2',pale,5)
        else{
          o(0,0,17,19,eye,ink,3.5)
          o(-1*z,-2,big||i===8?15:12,16,'#201931')
          o(-5*z,-9,5.8,6,'white');o(5*z,4,2.9,3,'#fff8ee')
          if(i===9||fancy)l('M13 -10 Q19 -9 20 -16 M9 -15 L13 -21',ink,3.6)
        }
        if(i===5&&!held)l('M-19 -8 L18 -21','#16152c',10)
        else if(big)l('M-1 -28 Q-7 -29 -11 -24','#954324',3.4)
        else if(i===8)l('M-11 -27 Q0 -34 9 -28',s,4)
        if(i===6){o(0,2,23,23,'#bfefff27',ink,4);l('M-9 2 L9 2 M-15 -9 L-10 -14','#fff8ed',2)}
      })
    })
    if(i===6)l('M-9 -6 Q0 -13 9 -6',ink,4)
    if(!dark){o(-9,18,14,11,bib);o(9,18,14,11,bib)}
    if(yelling){
      o(0,30,15,12,'#79263f',ink,3)
      o(0,35,9,5,'#ff9396')
      p('M-11 23 L-8 30 L-4 21 M11 23 L8 30 L4 21',milk,null)
    }else if(!held&&([2,8,1].includes(i)||pose==='swat')){
      p('M-12 22 Q0 16 12 22 Q10 42 0 42 Q-12 42 -12 22','#652439',ink,3)
      o(0,33,7,6,'#ff8394')
    }
    if(!yelling)l(held||i===5?'M-14 29 Q-9 21 0 22 Q9 21 14 29':'M-15 21 Q-10 30 0 20 Q9 30 15 21',dark?milk:ink,3.3)
    p('M-6 14 Q-10 7 0 8 Q10 7 6 14 L0 20Z','#ff8890',ink,2.7)
    if(big&&portrait&&Math.sin(time*2)>.8)o(1,28,4,4,'#ff8b91',ink,1.7)
  })
}
