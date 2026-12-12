// Cartoon dollhouse. The floor and wall art is painted once per room.
// Objects are separate so the player can walk behind them and damage persists.
import {pen,ink,milk,cat,cats} from './cats.js'
import {W,H,origin,targets,guide} from './engine.js'
const wood='#ac6149',honey='#ec9c61',white='#fffdf0',blue='#80deeb',red='#fa5661',gold='#ffcf36'
const shade='rgba(56,28,62,.19)'
const schemes=[
  ['#fea85c','#ffda92','#edb273','#ffcc89'],
  ['#3fb9ac','#a0e8ce','#ffebbe','#f4c89b'],
  ['#579fe0','#9fdef6','#d2f1fc','#99dceb'],
  ['#ab77c9','#edc4e0','#e5a685','#f5c8a1'],
  ['#4ea291','#abdfc0','#ba835f','#de9e76'],
  ['#7583d9','#cad5fa','#e2e5fb','#bfcde6']
]
function floor(i){
  const layer=document.createElement('canvas'),d=1.5
  layer.width=(W+32)*d;layer.height=(H+40)*d
  const c=layer.getContext('2d')
  c.scale(d,d);c.translate(16,20)
  const {box:b,oval:o,path:p,line:l,at,grad}=pen(c)
  const [wall,light,a,z]=schemes[i]
  b(0,0,W,H,0,a,null)
  c.save();c.clip()
  if([1,2,5].includes(i)){
    for(let y=0;y<H;y+=55)for(let x=0;x<W;x+=55){
      b(x,y,55,55,1,(x+y)%110?a:z,'#fffbed9a',2)
      b(x+5,y+4,44,3,1,'#ffffff56',null)
      if(i===2)at(x,y,.785,1,1,()=>b(-6,-6,12,12,2,wall,null))
    }
  }else{
    for(let row=0;row<=13;row++)for(let col=-1;col<5;col++){
      const y=row*40,x=col*166-(row*57)%166
      b(x,y,166,40,2,(row+col)%3?a:z,'#93514178',1.7)
      b(x+3,y+2,160,3,2,'#fff4c857',null)
      at(x+18+(row*13+col*27)%76,y+15,0,.8,.8,()=>{
        l('M0 4 Q12 0 22 5 T69 5 M24 14 Q40 12 59 15','#88493632',2)
        if((row+col)%2)o(32,6,8,2.8,'#85433023')
      })
    }
  }
  if([1,2,4,5].includes(i)){
    const color=['','#f77969','#429ede','','#557a9e','#b684cf'][i]
    at(330,274,0,1,1,()=>{
      b(-142,-56,284,112,43,color,'#47355277',3)
      b(-134,-48,268,96,39,null,milk,3)
      for(let j=-2;j<=2;j++)at(j*45,0,.785,1,1,()=>{
        b(-12,-12,24,24,3,'#ffffff55',milk,2)
      })
    })
  }
  // Soft window light across floor planks.
  for(let x of [150,484])at(x,67,0,1,1,()=>{
    p('M-45 -5 H-5 L-89 214 H-148Z M2 -5 H45 L-16 214 H-80Z',grad(0,200,'#ffffcd59','#ffffcd00'),null)
  })
  c.restore()
  function north(x,width){
    at(x,0,0,1,1,()=>{
      b(1,1,width,72,5,shade,null)
      b(0,-8,width,70,4,wall,ink,4)
      b(0,2,width,50,0,light,null)
      for(let n=12;n<width-5;n+=20)b(n,3,7,48,0,'#ffffff38',null)
      b(0,49,width,13,3,milk,ink,3)
      b(-1,-11,width+2,19,5,wall,ink,4)
      b(4,-8,width-8,5,2,'#ffffff75',null)
    })
  }
  if(i<3)north(0,W)
  else{north(0,252);north(408,252)}
  for(let x of [145,505])at(x,27,0,1,1,()=>{
    b(-49,-27,98,57,6,white,ink,3)
    b(-42,-21,84,45,1,grad(-24,23,'#67c1fa','#ddfffa'),ink,2)
    o(-19,7,14,5,white);o(-23,4,6,7,white)
    o(22,22,20,10,'#79cf8d')
    l('M0 -20 V23 M-40 0 H40',white,4)
    for(let d of [-1,1])at(0,0,0,d,1,()=>{
      p('M22 -27 Q25 -5 40 9 L34 30 L56 30 L50 -27Z',i%2?'#ffb545':'#f6756d',ink,2.5)
      l('M34 -21 Q36 -4 44 3','#ffffff73',3);l('M40 9 H52',gold,5)
    })
    b(-56,-31,112,8,4,honey,ink,2.5)
  })
  // Family photos around the clock.
  if(i<3)at(330,29,0,1,1,()=>{
    o(0,0,19,19,milk,ink);l('M0 -11 V0 L9 5',ink,3)
    for(let d of [-1,1])at(d*58,-1,d*.08,1,1,()=>{
      b(-20,-17,40,34,3,honey);b(-16,-13,32,26,2,'#8fdfdb',ink,1.7)
      p('M-12 9 L-11 -8 L-5 -3 L5 -3 L11 -8 L12 9Z',d>0?'#fdad41':ink,ink,2)
      o(-4,3,2,2,white);o(5,3,2,2,white)
    })
  })
  function side(x,y,h){
    b(x-10,y+6,29,h,4,shade,null)
    b(x-11,y,22,h,4,wall,ink,4)
    b(x-7,y+2,6,h-6,2,light,null)
    b(x-11,y+h-12,22,15,4,milk,ink,3)
  }
  if(i%3===0)side(6,-8,H+9)
  else{side(0,-8,197);side(0,346,154)}
  if(i%3===2)side(W-6,-8,H+9)
  if(i>=3)b(0,H-16,W,24,4,wall,ink,4)
  return layer
}

function rug(c,it,t){
  const {box:b,oval:o,at,path:p,line:l}=pen(c)
  at(it.x,it.y,0,1,1,()=>{
    const color=it.room===0?'#ca4160':'#8664bf'
    for(let z of [-1,1])for(let j=-4;j<=4;j++)b(z*126-13,j*12-3,26,7,3,milk,'#98576b',1)
    b(-126,-66,252,132,23,color,ink,3)
    b(-120,-60,240,120,19,null,'#ffbb78',4)
    b(-111,-51,222,102,15,'#ffffff17','#ffdd98',2)
    p('M-85 0 L0 -39 L85 0 L0 39Z',color,'#ffcd82',3)
    p('M-57 0 L0 -24 L57 0 L0 24Z','#ffb367',null)
    for(let z of [-1,1])for(let j of [-1,1])at(z*90,j*32,.78,1,1,()=>b(-6,-6,12,12,1,'#ffda92',null))
    if(it.broken)at(0,0,0,Math.min(1,t*4),Math.min(1,t*4),()=>{
      p('M-42 0Q-62 -21 -15 -19Q5 -33 22 -14Q69 -12 44 5Q49 21 15 16Q-8 34 -27 15Q-63 16 -42 0Z','#a7cc39',ink,3)
      o(2,-1,15,10,'#ae7342',ink,2);o(-9,3,8,6,'#bf864d',ink,2)
      l('M-38 -8 Q-32 -13 -23 -11',milk,3)
      for(let j=-1;j<2;j++)o(j*34,-24-7*Math.sin(t*4+j),4,4,'#d8ed55',ink,2)
    })
  })
}

function item(c,it,time){
  const {box:b,oval:o,at,path:p,line:l,grad:g}=pen(c)
  const {w,h,type,broken}=it,t=broken?time-it.at:0
  const q=Math.min(1,t*2.1),arc=Math.sin(q*Math.PI)
  const metal=g(-70,0,white,'#bedcf2'),timber=g(-46,24,'#ffca79',wood)
  const glass=g(-62,-14,'#ebffff','#66dce7')
  const fly=broken?Math.min(1,t*1.75):0,up=Math.sin(Math.PI*fly)*(it.launch?124:52)
  const furniture=['tree','plant','bed','sofa','washer','bath','bin','clothes']
  function table(){
    for(let d of [-1,1])b(d*(w/2-12)-5,-14,11,38,3,wood)
    b(-w/2,-34,w,43,6,wood)
    b(-w/2-3,-50,w+6,46,8,'#ffbb72')
    b(-w/2+2,-44,w-4,34,5,null,'#ffdf9e',3)
    o(0,-23,w*.39,9,shade)
  }
  function mess(x,y,color,count=9){
    at(x,y,0,1,1,()=>{
      for(let n=1;n<=count;n++){
        const a=n*5,r=23+(n*31)%45
        at(Math.cos(a)*q*r,Math.sin(a)*q*r*.51-up*.5,n+q*4,1,1,()=>{
          p('M-5 -6 L6 0 L-2 7Z',color,ink,1.65)
        })
      }
    })
  }
  function cloth(j,x,y){
    at(x,y,j*.53,.84,.84,()=>{
      p('M-9 -16 L-22 -11 L-16 1 L-10 -3 L-10 16 H10 V-3 L16 1 L22 -11 L9 -16 Q0 -4 -9 -16Z',[red,blue,gold,'#ac87ec',white][j%5],ink,3)
      l('M-6 10 H7',white,2)
    })
  }
  function splash(col){
    at(2,17,0,q,q,()=>{
      p('M-54 7 Q-82 -6 -36 -8Q-23 -30 10 -13Q48 -29 48 -8Q93 7 31 10Q18 28 -14 13Q-60 27 -54 7Z',col,ink,2)
      l('M-43 -3 L-25 -5 M9 9 L18 7',white,3)
    })
  }
  function bubbles(n){
    for(let j=0;j<n;j++){
      const r=6+(j*23)%16
      const x=Math.cos(j*7)*(25+j*2),y=Math.sin(j*7)*19-5-5*Math.sin(j+time*3)
      o(x,y,r,r,'#aeebffdf','#4485ac',2);o(x-r*.3,y-r*.4,r*.23,r*.17,white)
    }
  }
  if(type==='rug'){rug(c,it,t);return}
  c.save();c.translate(it.x,it.y)
  if(!broken||w)o(3,9,Math.max(20,w*.63),Math.max(9,h*.41),shade)
  if(w&&!furniture.includes(type))table()
  if(it.launch&&up&&furniture.includes(type)){c.translate(0,-up*.6);c.rotate(-.18*arc)}
  switch(type){
    case 'tree':
      if(broken)mess(9,8,gold,16)
      at(0,15,q*1.6,1,1,()=>{
        b(-14,-43,28,46,6,wood)
        for(let j=0;j<3;j++)at(0,-26-j*34,0,1-j*.16,1,()=>{
          p('M-62 0Q-30 -34 0 -73 Q27 -32 62 0 Q44 12 29 6 Q0 18 -21 7 Q-39 14 -62 0Z',j===0?'#188969':j===1?'#22ae72':'#49c478')
          l('M-45 -7 Q-14 2 36 -22',gold,3)
          for(let d=-1;d<=1;d++){
            o(d*27,-11+(j+d)%2*6,7,7,[red,blue,gold][(d+1+j)%3],ink,2)
            o(d*27-2,-13+(j+d)%2*6,2,2,white)
          }
        })
        star(c,0,-162,20,gold)
      })
      break
    case 'plant':
      if(broken){o(19*q,13,41*q,18*q,'#834732',ink,2);mess(22,11,wood)}
      at(-q*17,4,-q*1.66,1,1,()=>{
        for(let j=-2;j<=2;j++)at(0,-15,j*.62,1,1,()=>{
          p('M0 0 Q-30 -29 0 -67 Q25 -31 0 0Z',j%2?'#70cc56':'#37b471',ink,2.6)
          l('M0 0 L1 -46','#197959',2.3)
        })
        p('M-25 -22 H25 L18 9 Q0 18 -18 9Z','#f06c54')
        b(-28,-31,56,13,4,'#ff9f67');l('M-13 -10 L-10 1','#ffc290',4)
      })
      break
    case 'sofa':case 'bed':{
      const sofa=type==='sofa',color=sofa?'#4092a8':'#9560bf',light=sofa?'#65d6cc':'#ebb9fe'
      for(let d of [-1,1])b(d*74-9,13,18,27,4,wood)
      b(-w/2,-h*.92,w,h+22,18,color,ink,4)
      for(let z of [-1,1]){
        b(z*44-41,-h*.88,82,48,13,sofa?'#41bcb6':white)
        if(sofa)o(z*44,-47,4,4,color,ink,2)
      }
      b(-w/2+4,-36,w-8,h*.6+25,15,light,ink,3)
      if(sofa){
        l('M0 -34V33',color,3)
        for(let z of [-1,1]){
          b(z*90-14,-41,30,70,13,'#32aba9');b(z*90-14,-43,30,48,13,'#76e3ce')
          at(z*57,-27,z*.28,1,1,()=>{
            b(-20,-21,40,40,8,z>0?gold:'#ff867a')
            l('M-14 -9L-5 0L4 -9L14 0 M-14 3L-5 12L4 3L14 12',milk,3)
          })
        }
      }else{
        b(-87,-59,174,29,12,'#fbddfc')
        for(let d=-1;d<=1;d++)star(c,d*48,-1,12,white)
      }
      if(broken){
        for(let j=-1;j<2;j++)at(j*14,0,0,1,q,()=>{
          p('M-10 -36 L6 -13 L0 -10 L10 17 L-10 -6 L-5 -10Z',milk,ink,2.8)
        })
        mess(44,30,white,13)
      }
      break}
    case 'glass':case 'vase':case 'fish':case 'mug':case 'perfume':
      if(q<.92)at(q*48,-23+q*55-up*.4,q*3,1,1,()=>{
        if(type==='glass'||type==='mug'){
          if(type==='mug')o(16,-15,11,11,milk,ink)
          p('M-16 -36 H16 L12 0 Q0 6 -12 0Z',type==='glass'?glass:red)
          o(0,-35,16,5,type==='mug'?wood:blue,ink,2.5)
          l('M-9 -26L-7 -10',white,3)
        }else if(type==='vase'){
          p('M-14 -47H14 C5 -31 40 -15 14 3 H-14 C-40 -15 -5 -31 -14 -47Z','#758cff')
          b(-17,-52,34,10,4,gold);l('M-18 -14Q0 -2 18 -14',gold,5)
        }else if(type==='perfume'){
          b(-7,-49,14,20,4,gold);b(-19,-36,38,37,9,'#fd92c4');star(c,0,-18,9,milk)
        }else{
          o(0,-22,29,26,glass,ink);o(0,-45,21,6,blue,ink)
          p('M-9 -24 L-19 -32 V-15Z','#ff7740',ink,2)
          o(2,-22,13,9,'#ff9a21',ink,2);o(8,-24,2,2,ink)
        }
      })
      if(q>=.88){splash(type==='mug'?wood:blue);mess(22,19,type==='vase'?'#998eff':white,11)}
      break
    case 'remote':
      at(-q*75,-q*75,-.53+q*1.5,1,1,()=>{
        b(-12,-25,24,50,5,'#524a62');o(0,-14,5,5,red,ink,1.8)
        for(let j=0;j<6;j++)o(j%2*10-5,Math.floor(j/2)*8-3,2.4,2.4,j===4?blue:white)
      });break
    case 'tp':
      if(broken){
        c.save()
        c.setLineDash([318*q,500])
        const d='M8 -17 C34 13 -28 47 13 63 S121 60 69 113 S-11 95 4 165'
        l(d,ink,32);l(d,white,27);c.restore()
      }
      at(0,-31,0,broken?.48:1,broken?.48:1,()=>{
        b(-21,-15,42,45,6,white)
        b(7,0,24,41,2,white,ink,2)
        o(0,-13,21,10,white,ink);o(0,-13,9,4,wood,ink,2)
      });break
    case 'bath':
      b(-82,-38,164,69,19,metal,ink,4)
      b(-96,-61,192,68,29,white,ink,4)
      b(-85,-50,170,47,20,blue)
      l('M60 -51 V-67 Q60 -80 46 -80 Q36 -80 36 -65',ink,13)
      l('M60 -51 V-67 Q60 -80 46 -80 Q36 -80 36 -65','#99afbd',7)
      at(-18,-27,0,.8,.65,()=>bubbles(7))
      if(broken)at(0,24,0,q*1.6,q*1.5,()=>bubbles(25))
      break
    case 'chicken':case 'pizza':case 'toast':case 'cake':
      if(w){o(0,-24,w*.45,18,white,ink);o(0,-24,w*.36,12,'#ffe3b8','#8bb3cc',2)}
      if(broken)mess(0,-h*.45,honey)
      if(fly<1)at(12*fly,w?-29-up:-up,fly*5,1-fly,1-fly,()=>{
        if(type==='chicken'){
          o(0,-13,35,26,'#dd6730',ink)
          o(4,-22,24,14,'#ff9e3e');l('M-1 -30 Q6 -34 13 -30',milk,4)
          for(let d of [-1,1])at(23*d,-5,d*.64,1,1,()=>{
            p('M-6 -17V-32 Q-16 -42 0 -41 Q16 -42 6 -32 V-17Z',white,ink,2)
            p('M-6 -29 Q-28 0 0 2 Q28 -1 6 -29Z','#fb9438',ink,2.6)
          })
        }else if(type==='cake'){
          b(-31,-39,62,39,7,'#ff8fb5')
          b(-32,-23,64,10,3,white,ink,2);o(0,-38,32,12,milk,ink)
          for(let j of [-1,0,1])o(j*15,-42,6,7,red,ink,2)
        }else if(type==='pizza'){
          p('M-23 -19 Q-2 -28 25 -15 L-9 21Z',gold)
          l('M-21 -17 Q0 -26 22 -14',honey,6)
          for(let j=0;j<3;j++)o(j*10-11,j%2*13-9,5,5,red,ink,1.5)
        }else{
          p('M-17 -29 C-37 -55 37 -55 17 -29 L17 0 H-17Z','#ffdb81',wood,5)
          b(-8,-28,16,14,4,gold,ink,2)
        }
      });break
    case 'bin':
      at(0,3,-q*1.4,1,1,()=>{
        b(-23,-49,46,63,7,'#7789ac');b(-28,-53,56,11,4,metal)
        l('M-12 -33V1 M0 -33V1 M12 -33V1',ink,3)
      })
      if(broken)mess(15,9,'#9fca5e',14)
      break
    case 'milk':case 'soap':
      if(broken){if(type==='milk')splash(white);else at(0,2,0,q,q,()=>bubbles(16))}
      at(q*39,-23+q*42-up*.5,q*1.57,1,1,()=>{
        b(-10,-49,20,16,3,red);b(-17,-40,34,43,5,type==='milk'?white:'#48cda3')
        b(-17,-30,34,19,2,type==='milk'?blue:gold,ink,2);o(0,-21,6,6,white)
      });break
    case 'washer':
      b(-53,-83,106,106,9,metal)
      b(-53,-83,106,27,6,white)
      o(-33,-70,8,8,blue,ink);b(8,-76,32,12,2,ink);o(32,-70,3,3,'#51efae')
      o(0,-17,33,33,white,ink);o(0,-17,26,26,'#7592ba',ink)
      at(0,-17,time*(broken?12:1),.76,.76,()=>cloth(1,0,0))
      if(broken)at(8,12,0,q,q,()=>bubbles(20))
      break
    case 'clothes':
      p('M-45 -21 H45 L38 18 H-38Z','#f5ac59')
      for(let j=-3;j<=3;j++)b(j*10-2,-10,5,21,2,wood,null)
      if(!broken)for(let j=0;j<3;j++)b(-35+j*3,-34-j*12,70,15,6,[red,blue,gold][j])
      else for(let j=0;j<6;j++)cloth(j,Math.sin(j*7.5)*81*q,Math.cos(j*7.5)*38*q-up*(1+j*.16))
      break
    case 'sock':case 'duck':case 'slipper':case 'towel':
      if(fly<1)at(fly*24,-up,fly*5-.35,1-fly,1-fly,()=>{
        if(type==='sock'){
          p('M-5 -21 H16 V9 Q16 20 4 20 H-15 Q-31 8 -6 1Z',white)
          b(-7,-21,25,10,2,red);l('M-15 9 V16',red,5)
        }else if(type==='duck'){
          o(0,4,22,14,gold,ink);o(-10,-13,14,14,gold,ink);o(-23,-8,9,4,'#f68137',ink,2);o(-14,-15,3,3,ink)
        }else{
          b(-29,-13,58,28,12,type==='towel'?'#ed83ac':'#8d69c6')
          b(-21,-12,10,26,2,white,ink,2)
          if(type==='slipper')o(12,0,9,9,ink)
        }
      });break
    case 'pillow':
      if(!broken)b(-31,-17,62,37,12,white)
      else mess(0,0,white,22)
      break
    case 'alarm':
      at(q*44,-40+q*55-up,q*2,1,1,()=>{
        for(let d of [-1,1])o(d*14,-17,10,7,red,ink,3,d*.5)
        o(0,0,21,21,red,ink);o(0,0,16,16,milk,ink,2);l('M0 -10 V0 H9')
      });break
    case 'laptop':
      b(-45,-87,90,56,5,'#47435e')
      b(-39,-81,78,44,2,broken?red:'#78d7f1',ink,2)
      p('M-44 -30 H44 L54 -9 H-54Z',metal)
      for(let n=0;n<2;n++)for(let j=-4;j<=4;j++)b(j*9-3,n*8-26,7,5,1,'#354263',null)
      if(broken){at(0,-62,0,.16,.16,()=>cat(c,cats[7],time));mess(4,21,ink)}
      else{b(-29,-74,56,29,3,white,ink,2);l('M-22 -67 H20 M-22 -59 H11 M-22 -52 H20','#6572ad',2)}
      break
    case 'books':
      for(let j=0;j<4;j++)at(j*3+Math.cos(j*6.9)*q*56,j*-12*(1-q)-27+q*55-up,j*.04+q*j,1,1,()=>{
        b(-28,-9,56,14,3,[red,gold,blue,'#76cd70'][j])
        l('M-20 -2 H20',white,4)
      });break
    case 'printer':
      b(-27,-84,54,35,2,white);b(-39,-65,78,43,7,metal)
      b(-28,-48,58,15,2,ink);o(27,-56,4,4,'#4ada8c')
      b(-22,-41,44,26,2,white,ink,2)
      if(!broken)break
      // A broken printer spews paper like the tax pile below.
    case 'files':
      for(let j=0;j<(broken?10:3);j++)at(Math.cos(j*7)*q*76,Math.sin(j*7)*q*42-up,j*.13+q*j,.78,.78,()=>{
        b(-19,-24,38,48,2,white,ink,2.7)
        l('M-13 -12 H12 M-13 -4 H12 M-13 4 H8 M-13 12 H1','#8699bd',2)
      });break
    case 'yarn':
      if(broken)at(-12,0,0,q,q,()=>l('M0 0Q67 55 56 -14T-10 20T-67 -20Q-36 -53 29 -33','#b03167',6))
      at(-55*q,-up,q*6,1-q*.6,1-q*.6,()=>{
        o(0,0,21,21,'#fb669c',ink)
        l('M-20 0 Q-4 -3 3 -20 M-19 6 Q7 -1 11 -17 M-13 15 Q0 5 18 8 M-6 19 Q9 9 15 14','#ad306a',2.6)
      });break
  }
  c.restore()
}

function star(c,x,y,r,fill){
  const {at,path}=pen(c)
  at(x,y,0,r/15,r/15,()=>path('M0 -16 L5 -6 L16 -5 L8 3 L10 14 L0 9 L-10 14 L-8 3 L-16 -5 L-5 -6Z',fill,ink,2.6))
}
function dad(c,g){
  const {x,y,face,moving}=g.dad,t=g.elapsed,alert=g.investigate>0
  const {oval:o,box:b,path:p,line:l,at}=pen(c)
  const skin='#f6b380',hair='#774139',pjs='#4077ac',foot=moving?Math.sin(t*13)*6:0
  o(x+2,y+2,31,10,shade)
  at(x,y-Math.abs(foot*.55),0,face,1,()=>{
    for(let d of [-1,1])at(d*12,foot*d,0,1,1,()=>{
      b(-9,-38,18,37,6,'#345681')
      b(-10,-9,25,14,7,'#985f58')
    })
    b(-26,-84,52,59,13,pjs)
    l('M0 -64V-29 M-25 -32H24',milk,2)
    for(let d of [-1,1])at(d*26,-67,d*.2+foot*.055,1,1,()=>{
      o(0,26,9,11,skin,ink);b(-9,-8,18,31,8,pjs);l('M-6 16 H6',milk,2)
    })
    for(let j=-1;j<=1;j++)o(6,j*9-45,2,2,milk)
    at(3,-94,Math.sin(t*5)*.055,1,1,()=>{
      o(-26,4,9,11,skin,ink);b(-28,-29,58,60,21,skin)
      p('M-27 1 Q-47 -28 -29 -36 Q-31 -50 -16 -41 Q-5 -54 5 -43 Q25 -51 30 -35 Q45 -25 30 -14 Q14 -12 3 -23 Q-6 -12 -17 -15 L-20 2Z',hair,ink,3.5)
      l('M-22 -30 Q-8 -23 4 -34','#ab6550',4)
      for(let j of [-1,1]){
        o(5+j*14,-1,12,11,white,ink);o(7+j*14,0,4,6,ink)
        if(alert)at(6+j*14,-14,-j*.33,1,1,()=>l('M-8 0H8',ink,4))
      }
      l('M2 -2 H8')
      if(alert)o(6,21,5,6,'#90334a',ink,2)
      p('M6 10 Q16 4 27 15 Q16 20 6 15 Q-4 20 -14 15 Q-4 4 6 10Z',hair,ink,2)
      o(6,8,7,5,'#ee9169',ink,2)
    })
    if(alert){o(4,-161,16,17,red,ink);l('M4 -170V-159',white,5);o(4,-152,2.8,2.8,white)}
  })
}
function vacuum(c,g){
  const {x,y,face}=g.bot,t=g.elapsed
  const {at,oval:o,box:b,line:l}=pen(c)
  o(x,y+3,34,13,shade)
  at(x,y,0,face,1,()=>{
    at(23,-6,t*7,1,.65,()=>{
      l('M-18 0H18 M0 -18V18','#434363',5)
    })
    o(0,-8,30,19,'#514967',ink)
    o(0,-16,30,19,'#8f9ab8',ink)
    o(0,-18,19,12,'#5d5d84',ink,2)
    o(0,-19,6,4,g.repel?red:'#61fcd0',ink,2)
    b(-14,-7,30,9,4,ink,null)
    for(let d of [-1,1])o(d*7+2,-3,2.8,2.8,'#8eeefb')
  })
}
function player(c,g){
  const {p,k,elapsed:t}=g,{at,oval:o,path,line}=pen(c)
  const lift=g.jump?Math.sin(g.active/.58*Math.PI)*114:g.stun?5*Math.abs(Math.sin(t*17)):0
  const flop=k.id===0?Math.sin(g.active/.55*Math.PI):0
  o(p.x,p.y+5,30,11,shade)
  if(g.grace>0){
    const radius=52+Math.sin(t*7)*2
    o(p.x,p.y-31,radius,radius,'#9dfff858','#1c7883',5)
    o(p.x,p.y-31,radius,radius,null,'#98fff7',3)
    lineHalo(c,p,radius,g.grace)
  }
  if(g.active)o(p.x,p.y,42,17,'#fff59177',white,2.6)
  c.save()
  if(g.hiding||g.active&&k.id===7)c.globalAlpha=.53
  at(p.x,p.y-lift,(g.stun?Math.sin(t*30)*.17:0),p.face===1?-1:1,1,()=>{
    const scale=k.id===0?.316:.303
    at(0,-scale*122+flop*17,p.moving?Math.sin(t*16)*.06:0,scale*(1+flop*.47),scale*(1-flop*.46),()=>{
      cat(c,k,t,p.moving?1:0,g.swipe?'swat':g.sitting?'sit':'normal')
    })
    if(g.swipe>.1)at(-29,-32,.3,1,1,()=>line('M-12 -22 Q-39 -4 -13 16 M-21 -25 Q-48 -4 -22 20',white,3.3))
  })
  c.restore()
  if(g.sitting&&!g.active){
    o(p.x,p.y-81+Math.sin(t*5)*3,18,5,null,ink,6)
    o(p.x,p.y-81+Math.sin(t*5)*3,18,5,null,gold,3)
  }else if(!g.active)at(p.x,p.y-lift-88+Math.sin(t*5)*3,0,1,1,()=>path('M-10 -5H10L0 6Z','#ff5370',ink,3))
}

function lineHalo(c,p,r,grace){
  c.beginPath();c.arc(p.x,p.y-31,r,-Math.PI/2,Math.PI*2*grace/3-Math.PI/2)
  c.strokeStyle=white;c.lineWidth=4;c.stroke()
}
function effect(c,f,zoom){
  const t=f.age/f.life,{at,oval:o,line}=pen(c)
  c.save()
  c.globalAlpha=Math.min(1,4-4*t)
  if(f.kind==='score'){
    const sz=Math.max(21,19/zoom)
    c.font=sz+'px Lilita';c.textAlign='center';c.lineWidth=sz*.24
    c.strokeStyle=ink;c.fillStyle=f.color
    const y=f.y-22-64*Math.sqrt(t)
    c.strokeText(f.text,f.x,y);c.fillText(f.text,f.x,y)
  }else if(f.kind==='ring')o(f.x,f.y,t*f.text,t*f.text*.76,null,f.color,11-9*t)
  else if(f.kind==='dust')o(f.x,f.y,9*t+3,9*t+3,'#fff9e8a1')
  else if(f.kind==='slash')at(f.x,f.y,t*2,1,1,()=>line('M-12 -21 Q14 -12 15 11',milk,5))
  else{
    const size=f.kind==='blast'?2.25:1
    for(let j=0;j<13;j++){
      const angle=j*2.4,dx=Math.cos(angle)*t*(37+j*5),dy=t*Math.sin(angle)*69+t*t*167-t*152
      at(f.x+dx*size,f.y+dy*size,t*j,1,1,()=>{
        if(j%3===0)star(c,0,0,9*(1-t),gold)
        else o(0,0,3,6,[red,white,blue,gold][j%4],ink,1.4)
      })
    }
  }
  c.restore()
}
const floors=[]
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
// Only draw the visible rooms, then sort all moving and solid objects by depth.
export function render(canvas,g,touch){
  const c=canvas.getContext('2d'),vw=canvas.clientWidth,vh=canvas.clientHeight
  const dpr=Math.min(2,window.devicePixelRatio||1,Math.sqrt(3000000/(vw*vh)))
  const width=Math.round(vw*dpr),height=Math.round(vh*dpr)
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const {p,elapsed:t}=g
  const tall=vh>vw*1.14
  const zoom=tall?Math.min(vw/448,vh/680):Math.min(vw/839,vh/(touch?451:596),2.1)
  const w=vw/zoom,h=vh/zoom
  const marginX=touch&&!tall?91:28,marginY=touch&&tall?Math.max(93,182/zoom-62):touch?115:72
  const shake=g.force*17
  const left=clamp(p.x-w/2,-marginX,3*W-w+marginX)+Math.sin(t*85)*shake
  const top=clamp(p.y-h*(touch?(tall?.39:.51):.505),-marginY,2*H-h+(touch?(tall?Math.max(200,185/zoom):104):65))+Math.cos(t*87)*shake
  c.setTransform(dpr*zoom,0,0,dpr*zoom,-left*dpr*zoom,-top*dpr*zoom)
  c.fillStyle='#383458';c.fillRect(left-5,top-5,w+10,h+10)
  for(let i=0;i<6;i++){
    const [x,y]=origin(i)
    if(x>left+w+15||y>top+h+20||x+W<left-15||y+H<top-20)continue
    floors[i]??=floor(i)
    c.drawImage(floors[i],x-16,y-20,W+32,H+40)
  }
  const visible=g.items.filter(it=>it.x>left-172&&it.x<left+w+164&&it.y>top-170&&it.y<top+h+196)
  const under=it=>it.type==='rug'||(!it.w&&it.broken)
  for(const it of visible)if(under(it))item(c,it,t)
  const layers=visible.filter(it=>!under(it)).map(it=>({y:it.y+it.h*.37,draw:()=>{
    const obscured=it.w&&p.y<it.y&&it.y-p.y<it.height+16&&Math.abs(p.x-it.x)<it.w/2+22
    if(obscured)c.globalAlpha=.51
    item(c,it,t)
    c.globalAlpha=1
  }}))
  layers.push({y:g.bot.y,draw:()=>vacuum(c,g)})
  if(!g.capture)layers.push({y:g.dad.y,draw:()=>dad(c,g)},{y:g.jump?2000:p.y,draw:()=>player(c,g)})
  layers.sort((a,b)=>a.y-b.y).forEach(layer=>layer.draw())
  if(g.capture)return
  const near=targets(g)[0],{oval:o,at,path}=pen(c)
  for(const it of visible){
    if(it.broken)continue
    const selected=near===it
    const y=it.y-it.height-19+Math.sin(t*4+it.x)*3
    if(!selected&&Math.hypot(it.x-p.x,y-p.y+43)<48)continue
    if(selected){
      at(it.x,y,0,1,1,()=>{
        path('M-6 10 H6 L0 23Z',ink,ink,2)
        o(0,0,16,16,'#ff5961',ink,3)
      })
    }
    star(c,it.x,y,selected?11:9,selected?white:gold)
  }
  if(!near&&!g.jump&&g.elapsed>2){
    const goal=guide(g)
    if(goal){
      const angle=Math.atan2(goal.y-p.y,goal.x-p.x)
      at(p.x,p.y-27,angle,1,1,()=>{
        at(63+Math.sin(t*6)*4,0,0,1,1,()=>{
          path('M-8 -12 L10 0 L-8 12 L-3 0Z',gold,ink,3)
        })
      })
    }
  }
  for(const f of g.effects)effect(c,f,zoom)
  if(g.active&&g.k.id===7){
    o(p.x,p.y-29,44,55,null,'#b085f9',3)
  }
  return near
}
