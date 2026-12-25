const $=id=>document.getElementById(id),canvas=$('scene'),c=canvas.getContext('2d'),pi=Math.PI,tau=2*pi,{sin,cos,abs,sqrt,min,max}=Math
const data=[
['ORIGINAL','#b2ff0a','#08090b','Классический сладкий вкус с лёгкой кислинкой.'],
['MANGO LOCO','#35dcff','#0883a8','Сочный манго и тропический фруктовый микс.'],
['PIPELINE PUNCH','#ff93b4','#e73760','Маракуйя, апельсин и розовая гуава.'],
['ULTRA WHITE','#e1edff','#ddd','Лёгкий цитрусовый вкус без сахара.'],
['ULTRA VIOLET','#c697ff','#532283','Тёмный виноград с тонкой цитрусовой нотой.'],
['PACIFIC PUNCH','#ffab69','#d6b893','Фруктовый пунш с вишней, ананасом и цитрусами.'],
['ULTRA PARADISE','#92ff38','#68b81a','Киви, лайм и свежая огуречная нота.'],
['ULTRA RED','#ff3e4d','#b70519','Ягодный микс с освежающей кислинкой.']]
let W,H,D,mobile,idx=0,pos=0,page=0,zoom=0,clock=0,last=0,spin=0,paused=false,drag=null,hits=[],auto=0,offset=0
const atlas=new Image(),maps=[]
function textures(){
for(let i=0;i<8;i++){
let a=document.createElement('canvas');a.width=960;a.height=720;let b=a.getContext('2d'),[name,col,bg]=data[i]
b.fillStyle=bg;b.fillRect(0,0,960,720)
let sx=[0,309,622,935][i%4],sy=i<4?0:627
b.drawImage(atlas,sx+3,sy+4,301,614,316,0,328,720)
b.fillStyle='#111214';b.fillRect(0,0,305,720);b.fillRect(655,0,305,720)
if(i){
 b.save();b.translate(316,0);b.scale(-1,1);b.drawImage(a,317,0,62,720,0,0,70,720);b.restore()
 b.save();b.translate(644,0);b.scale(-1,1);b.drawImage(a,581,0,62,720,-70,0,70,720);b.restore()
}
b.textAlign='center'
for(let x of [0,960]){
b.fillStyle=col;b.fillRect(x-154,0,2,720);b.fillRect(x+154,0,2,720)
b.font='25px Impact, sans-serif';b.fillText('MONSTER   /   ENERGY',x,72)
b.fillStyle='white';b.font='44px Impact,sans-serif';b.fillText(name,x,145,262)
b.fillStyle=col;b.fillText('500 ML',x,245);b.fillRect(x-115,267,230,2)
b.fillStyle='white';b.font='bold 13px Arial';b.fillText('UNLEASH THE BEAST!',x,304)
for(let j=0;j<10;j++){b.fillStyle='#ccc';b.fillRect(x-106,333+j*9,180+30*cos(j),3)}
b.fillStyle='white';b.fillRect(x-95,474,190,102);b.fillStyle='#111';for(let j=0;j<54;j++)b.fillRect(x-88+j*3.26,480,1.1+1.6*abs(sin(j*11)),80)
b.fillStyle='white';b.font='20px Impact,sans-serif';b.fillText('MONSTER ENERGY',x,643)
}
for(let x of [228,732]){b.save();b.translate(x,360);b.rotate(-pi/2);b.fillStyle=col;b.font='64px Impact,sans-serif';b.fillText('UNLEASH THE ENERGY',0,22,610);b.restore()}
// Bake tiny condensation beads into the label once at startup.
for(let j=0;j<520;j++){
 let x=Math.random()*960,y=Math.random()*720,r=.45+Math.random()**5*4
 b.fillStyle='#0003';b.beginPath();b.arc(x,y,r,0,tau);b.fill()
 b.fillStyle='#ffffff99';b.beginPath();b.arc(x-r*.29,y-r*.43,r*.28,0,tau);b.fill()
 b.fillStyle='#ffffff4a';b.beginPath();b.arc(x+r*.15,y+r*.45,r*.33,0,tau);b.fill()
}
maps.push(a)
}}
function gradient(x,y,X,Y,stops){let g=c.createLinearGradient(x,y,X,Y);stops.forEach(([p,s])=>g.addColorStop(p,s));return g}
function oval(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
function lid(y,k,ang,color,metal){
c.save();c.translate(0,y);c.scale(.92,.92*k)
oval(0,0,1,1,metal);oval(0,0,.955,.955,'#eee');oval(0,0,.926,.926,'#484e52');oval(0,0,.895,.895,metal);oval(0,0,.84,.84,'#777')
oval(0,0,.82,.82,gradient(-.5,-.7,.5,.8,[[0,'#666b6f'],[.38,'#e9eeee'],[1,'#91999b']]))
c.rotate(ang);oval(0,.39,.36,.30,'#343738');oval(.01,.37,.34,.282,'#b2b8b9')
c.fillStyle='#0006';c.beginPath();c.roundRect(-.236,-.56,.49,.81,.21);c.fill()
c.fillStyle=color;c.beginPath();c.roundRect(-.245,-.62,.49,.81,.21);c.moveTo(.155,-.385);c.arc(0,-.385,.155,0,tau);c.fill('evenodd')
oval(0,0,.088,.088,'#525859');oval(-.01,-.014,.077,.077,'#eee');oval(0,0,.055,.055,'#999');c.restore()
}
function can(i,x,y,r,roll,k,ang){
c.save();c.translate(x,y);c.rotate(roll);c.scale(r,r)
let l=2.61*sqrt(1-k*k),metal=gradient(-1,0,1,0,[[0,'#18181d'],[.07,'#eee'],[.16,'#626569'],[.34,'#fbffff'],[.55,'#76777a'],[.76,'#dddedf'],[.87,'white'],[1,'#474951']])
oval(0,l,.92,.92*k+.04,metal)
c.beginPath();c.moveTo(-.91,-l);c.lineTo(.91,-l);c.lineTo(1,-l+.22);c.lineTo(1,l-.17);c.lineTo(.91,l);c.ellipse(0,l,.91,.91*k,0,0,pi);c.lineTo(-1,l-.17);c.lineTo(-1,-l+.22);c.closePath();c.fillStyle=data[i][2];c.fill()
c.save();c.clip()
let n=min(440,Math.ceil(r*D*1.8)),step=2/n
for(let j=0;j<n;j++){
let u=j*step-1,v=u+step*.5,z=sqrt(1-v*v),s=((.5+(Math.asin(v)-ang)/tau)%1+1)%1*960,w=min(55,step*153/z)
c.drawImage(maps[i],max(0,min(960-w,s-w*.5)),0,w,720,u,-l+k*z-.016,step+1/(r*D),2*l+.03)
}
c.fillStyle=gradient(-1,0,1,0,[[0,'#000d'],[.035,'#fffa'],[.073,'#fff2'],[.14,'#0007'],[.32,'#0001'],[.49,'#fff0'],[.74,'#0003'],[.865,'#0009'],[.93,'#fff4'],[.96,'#fffb'],[1,'#1119']]);c.fillRect(-1,-4,2,8)
for(let sign of [-1,1]){
c.beginPath();c.ellipse(0,sign*(l-.12),.972,k*.97+.045,0,0,pi);c.strokeStyle=sign<0?'#ffffff52':'#0006';c.lineWidth=.065;c.stroke()
}
c.restore()
for(let yy of [-l,l]){c.beginPath();c.ellipse(0,yy,.916,k*.916,0,0,pi);c.strokeStyle=metal;c.lineWidth=.07;c.stroke()}
lid(-l,k,ang,data[i][1],metal);c.restore()
}
function resize(){W=innerWidth;H=innerHeight;mobile=W<=H;D=gpu?min(.65,960/W):min(devicePixelRatio,1.15);fitGPU();canvas.width=W*D;canvas.height=H*D;c.setTransform(D,0,0,D,0,0);ui()}
const wrap=x=>(x%8+8)%8
function ui(){
let i=wrap(idx),[name,col,,desc]=data[i];document.body.style.setProperty('--a',col)
$('fog').style.rotate=page?'-14deg':'0deg';$('fog').style.scale=page?1.54:1
$('shine').style.opacity=page?.34:.73
let title=$('title');if(title.textContent!==name&&title.animate)title.animate([{translate:'0 44%',opacity:0},{translate:'0 0',opacity:1}],{duration:400,easing:'ease-out'})
title.textContent=name;title.style.transform='none';let scale=min(1.05,W*.84/title.offsetWidth)
title.style.transform='translate(-50%,-50%) skew(-11deg) scaleX('+scale+')';title.style.opacity=page?0:1
$('info').style.opacity=page?1:0;$('back').style.display=page?'block':'none'
$('head').textContent=[name,name,'MONSTER','500 ML',name][page]
$('tag').textContent='0'+(i+1)+'   /   MONSTER ENERGY'
$('copy').textContent=[desc,desc,'Три царапины на банке — фирменный знак Monster Energy.','Пол-литра в алюминиевой банке с цветным ключом.',desc][page]
$('num').textContent='0'+(page||i+1);$('total').textContent=page?'04':'08';$('bar').style.width=(page?page/4:(i+1)/8)*100+'%'
$('action').innerHTML=(page===4?'Все вкусы':page?'Далее':'Подробнее')+'<span>→</span>'
}
function go(p){page=(p+5)%5;auto=0;ui()}
function move(d){if(page)go(page+d);else{idx+=d;ui()}}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);$('action').onclick=()=>go(page+1)
$('view').onclick=()=>go(1);$('all').onclick=$('back').onclick=()=>go(0);$('logo').onclick=()=>{idx=8*Math.round(pos/8);go(0)}
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'Ⅱ';$('pause').ariaLabel=paused?'Продолжить':'Пауза';$('fog').style.animationPlayState=paused?'paused':'running'}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
let wheel=0
onwheel=e=>{if($('about').open||performance.now()<wheel||abs(e.deltaY)+abs(e.deltaX)<4)return;wheel=performance.now()+380;move(Math.sign(abs(e.deltaX)>abs(e.deltaY)?e.deltaX:e.deltaY))}
onkeydown=e=>{if($('about').open)return;if(e.key==='Escape')go(0);if(['ArrowRight','ArrowDown'].includes(e.key))move(1);if(['ArrowLeft','ArrowUp'].includes(e.key))move(-1);if(e.key==='Enter'&&e.target===document.body)go(page+1)}
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){offset=e.clientX-drag[0];if(page)spin+=(e.movementX||0)*.014}canvas.style.cursor=drag?'grabbing':pick(e)?'pointer':'grab'}
function pick(e){return hits.find(([x,y,r])=>abs(e.clientX-x)<r*1.32&&abs(e.clientY-y)<r*2.75)}
canvas.onpointerup=e=>{if(!drag)return;let dy=e.clientY-drag[1],dx=offset;drag=null;offset=0
if(page&&abs(dx)>abs(dy)&&abs(dx)>10)return
if(max(abs(dy),abs(dx))>28)move(-Math.sign(abs(dy)>abs(dx)?dy:dx))
else if(!page){let h=pick(e);if(h){if(h[3]===idx)go(1);else{idx=h[3];ui()}}}else go(page+1)}
canvas.onpointercancel=()=>{offset=0;drag=null}
