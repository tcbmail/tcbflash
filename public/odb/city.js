// An original pixel skyline. Separate the printed layers from the moving train and birds.
(()=>{
const canvas=document.getElementById('city'), screen=canvas.getContext('2d')
let ctx=screen, seed=995
const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
const black='#29190f',dark='#653313',mid='#b15b1c',haze='#df8123',light='#ffae35',sun='#ffe07b'
function rect(x,y,w,h,c=black){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function line(a,b,x,y,c=black){let n=Math.max(Math.abs(x-a),Math.abs(y-b),1);for(let j=0;j<=n;j++)rect(a+(x-a)*j/n,b+(y-b)*j/n,1,1,c)}
function layer(draw){let el=document.createElement('canvas');el.width=350;el.height=105;ctx=el.getContext('2d');draw();ctx=screen;return el}
function tower(x,y,w,c,windows=true){
rect(x,y,w,105-y,c)
if(!windows)return
const color=c===black?dark:mid
rect(x,y,w,1,c);rect(x+1,y+2,1,100,color)
for(let a=x+3;a<x+w-1;a+=3)for(let b=y+3;b<104;b+=4){
const r=rand(10)
if(r>2)rect(a,b,rand(2)+1,2,r>8?light:color)
}}
function tank(x,y,w){
for(let k=0;k<=w;k++)line(x+k,y,x+Math.floor(w/2),y-4)
rect(x-1,y,w+3,1);rect(x+1,y,w-1,10);rect(x+2,y+1,1,8,dark);rect(x+4,y+1,1,8,dark)
line(x+1,y+10,x+1,y+18);line(x+w-1,y+10,x+w-1,y+18);line(x+1,y+10,x+w-1,y+17);line(x+w-1,y+10,x+1,y+17)
}
const skyline=layer(()=>{
for(let y=-29;y<=29;y++){
let r=Math.round(Math.sqrt(29*29-y*y));if(y>3&&y%5===0)continue
rect(222-r,44+y,2*r+1,1,sun)
}
for(const [x,y,w] of [[24,50,45],[55,52,28],[90,25,53],[118,23,16],[183,33,33],[192,31,13],[254,19,53],[269,17,16],[305,23,20],[75,64,40],[152,42,19]]){
rect(x,y,w,1,'#ffda76');rect(x+w/4,y-1,Math.round(w/3),1,'#ffd06a')
}
for(let i=0;i<3;i++){
let x=2+i*24
while(x<350){let w=rand(13)+4, y=98-Math.floor(Math.min(1,x/127)*(rand(29)+20))+i*9
if(rand(3)==0)rect(x+2,y-3,3,4,[haze,mid,dark][i])
if(rand(5)==0)rect(x+2,y-10,1,12,[haze,mid,dark][i])
tower(x,y,w,[haze,mid,dark][i],false);x+=w+rand(3)}
}
for(let [x,y,w] of [[94,67,13],[107,55,16],[123,68,14],[135,40,17],[151,51,13],[165,64,12],[198,50,12],[209,57,12],[223,67,16],[240,54,15],[290,44,22],[307,55,15]])tower(x,y,w,dark)
rect(137,37,11,4,dark);rect(141,31,1,8,dark);rect(145,32,1,8,dark)
rect(112,51,8,5,dark);rect(114,48,2,7,dark)
for(let [x,y,w] of [[75,78,14],[94,87,11],[118,69,12],[139,65,16],[151,58,16],[161,69,9],[169,41,26],[174,31,16],[176,24,12],[179,20,6],[195,69,17],[218,83,15],[226,74,18],[249,82,19],[278,63,11],[296,71,20],[320,49,25]])tower(x,y,w,black)
rect(181,7,2,16);rect(181,3,1,7);rect(179,19,6,4)
for(let x=176;x<190;x+=3)rect(x,34,1,34,mid)
for(let x=175;x<=189;x+=7)rect(x,37,1,38)
rect(152,55,11,3);rect(160,50,1,7);rect(329,35,2,15);rect(334,38,2,12);rect(331,32,4,1);rect(324,34,11,1)
tank(304,54,10)
for(let x=0;x<350;x+=2){let h=rand(7)+2;rect(x,105-h,2,h)}
// Suspension cables, archways, and lower deck
for(let x=20;x<351;x++){
const h=x<68?61-23*((x-20)/48)**2:x<270?38+21*Math.sin((x-68)/202*Math.PI)**.8:38+25*Math.sin((x-270)/170*Math.PI)**.8
rect(x,h,1,2);rect(x,h+4,1,1,dark);if(x%5===0)rect(x,h,1,Math.max(1,Math.round(80-h)),dark)
}
for(let x of [68,270]){
rect(x-9,36,19,6);rect(x-10,35,21,2);rect(x-9,32,4,4);rect(x+6,32,4,4)
for(let a of [-9,-1,7])rect(x+a,39,3,63)
for(let a of [-6,2]){line(x+a,45,x+a+2,42);line(x+a+2,42,x+a+4,45)}
rect(x-9,71,19,7);rect(x-10,73,21,2);rect(x-11,96,23,9);rect(x-9,37,1,34,dark)
}
for(let k=0;k<33;k++){rect(k,104-Math.floor(k*.93),1,Math.floor(k*.93)+1);if(k%3===0)rect(k,104-Math.floor(k*.75),1,2,dark)}rect(10,79,340,4);rect(10,85,340,1)
for(let x=10;x<350;x+=6){line(x,82,x+3,85);line(x+3,85,x+6,82)}
})
const front=layer(()=>{
for(let [x,y,w] of [[0,101,30],[12,98,19],[25,92,22],[46,100,25],[58,95,20],[79,87,26],[102,93,16],[117,85,32],[143,94,30],[172,89,15],[186,81,24],[209,93,26],[242,90,18],[275,91,21],[290,82,28],[313,74,25],[333,66,19]])tower(x,y,w,black)
tank(87,71,11);tank(318,49,15)
rect(306,79,11,4);rect(345,45,2,21);rect(340,48,9,1);rect(340,51,9,1)
for(let n=0;n<45;n++)rect(rand(350),101+rand(4),rand(6)+2,1,dark)
})
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let last=-100
function paint(t){
if(!reduce.matches)requestAnimationFrame(paint)
if(t-last<75)return
last=t
ctx.clearRect(0,0,350,105);ctx.drawImage(skyline,0,0)
let x=Math.floor((t*.015+103)%520)-125
for(let i=0;i<4;i++){
let a=x+i*30;rect(a,72,29,7);rect(a+2,71,23,1);rect(a+29,77,1,2)
for(let j=2;j<27;j+=4)rect(a+j,73,3,2,light)
}
ctx.drawImage(front,0,0);ctx.clearRect(0,0,11,90);rect(11,77,5,16);rect(16,85,6,8);rect(12,79,1,6,mid)
for(let [x,y,k] of [[41,28,1],[54,24,0],[45,19,3],[83,36,2],[99,31,0]]){
let a=Math.floor((x+t*.004)%420)-12,b=y+Math.round(Math.sin(k+t/940)*2),d=Math.round(Math.sin(t/210+k)*1.6)
line(a-3,b-d,a,b+1);line(a,b+1,a+3,b-d)
}
}
paint(0)
reduce.addEventListener('change',()=>{if(!reduce.matches)requestAnimationFrame(paint)})
})()
