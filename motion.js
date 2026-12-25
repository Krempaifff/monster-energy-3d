const sparks=Array.from({length:86},()=>[Math.random()*tau,Math.random(),Math.random()*2])
function frame(now){
if(!document.hidden)meter(now)
let dt=min(.05,(now-last)/1000);last=now
if(!paused){clock+=dt;if(demo)playShow(dt);else if(page&&!drag&&page<4){auto+=dt;if(auto>3.4)go(page+1)}}
const t=clock,space=mobile?W*.455:min(.194*W,.44*H),target=idx-(page?0:offset/space)
pos+=(target-pos)*(1-Math.exp(-dt*11))
zoom+=(page-zoom)*(1-Math.exp(-dt*5.8))
if(!page&&zoom>1)zoom=1
let q=min(1,zoom),detail=max(0,1-abs(zoom-2)),top=max(0,1-abs(zoom-3)),i=wrap(idx)
let X=W*(mobile?.5:.5+.177*q),Y=H*(mobile?.51+.1*q:.523),R=min(H*.102,W*(mobile?.17:.068)),a=data[i][1]
if(gpu)gpu.clear()
let fx=!gpu||now-lastFX>=32
if(fx){lastFX=now;c.clearRect(0,0,W,H)
for(let [u,v,b] of sparks){
let f=(v+t*(.045+.055*q))%1,x=cos(u)*W*f*.72,y=sin(u)*H*f*.58
c.globalAlpha=sin(f*pi)*(.36+.54*q);c.strokeStyle=b>1?'#fff':a;c.lineWidth=.5+b*.57;c.beginPath();c.moveTo(X+x,Y+y);c.lineTo(X+x*(1.004+.024*q),Y+y*(1.004+.024*q));c.stroke()
}
c.globalAlpha=1
for(let k=0;k<3;k++){
c.save();c.translate(X,Y);c.rotate(.45*sin(t*.62+k*2));c.scale(1,.21+.12*q);c.strokeStyle=k===0?'white':a;c.shadowColor=a;c.shadowBlur=4;c.globalAlpha=.5;c.lineWidth=1.5+q*2;c.beginPath();c.arc(0,0,(1-q)*W*(.48+k*.06)+q*R*(2.2+k*.48),t*.83+k*2,t*.83+k*2+1.65);c.stroke();c.restore()
}
}
hits.length=0
let list=order
for(let delta of list){let j=Math.round(pos)+delta;
let d=j-pos,h=abs(d),p=wrap(j),focus=Math.exp(-d*d*2.1),z=(idx===j?q:0),phase=t*1.3+j*2.5
let x=W*.5+d*space*(1+q*1.25)+(X-W*.5)*z,y=Y+sin(phase)*H*(.03+.035*(1-focus))+H*(.13*detail+.39*top)*z
let r=R*(.61+.14*Math.exp(-h*.5)+.25*focus+z*(.16+.55*detail+(mobile?.82:1.33)*top))
if(x<-r*2||x>W+r*2)continue
c.globalAlpha=idx===j?1:max(0,1-q*1.7)
if(!c.globalAlpha)continue
if(fx){c.save();c.translate(x,H*(.824+.012*cos(phase)));c.scale(1,.16);let g=c.createRadialGradient(0,0,0,0,0,r*2.1);g.addColorStop(0,'#000e');g.addColorStop(1,'#0000');oval(0,0,r*2.1,r*2.1,g);c.restore()}
let roll=.115*sin(phase*.74)+.22*(1-focus)*sin(j*2+t*.61)+.17*sin(d*3)
let ang=.22*sin(phase*.52)+d*.22+z*(spin+zoom*tau+detail*pi+((!paused&&drag)?0:.16*sin(t)))
let k=.085+.06*cos(phase)+.74*top*z
if(gpu)gpu.draw(p,x,y,r,roll,k,ang,c.globalAlpha)
else can(p,x,y,r,roll,k,ang)
hits.unshift([x,y,r,j])
}
c.globalAlpha=1;requestAnimationFrame(frame)
}

const surface=$('models'),order=[-4,4,-3,3,-2,2,-1,1,0]
let gpu=null,lastFX=-100,quality=1,start=0,frames=0,previous=0,adaptive=true
function fitGPU(){
 if(!gpu)return
 let scale=min(devicePixelRatio,1.65,sqrt(2200000/(W*H)))*quality
 surface.width=Math.round(W*scale);surface.height=Math.round(H*scale)
}
function meter(now){
 if(!start){start=now;return}
 frames++
 if(now-start<1000)return
 let fps=Math.round(frames*1000/(now-start))
 if(gpu&&adaptive&&previous){
  let old=quality
  if(fps<168&&previous<168&&(quality===1||fps>previous*1.06))quality=max(.72,quality-.14)
  else if(fps>194&&previous>194)quality=min(1,quality+.14)
  if(quality!==old)fitGPU()
 }
 $('stats').textContent=fps+' FPS'
 $('stats').title=(gpu?'WebGL 2':'Canvas 2D')+' · '+Math.round(quality*100)+'% · '+(adaptive?'Авто':'Полное разрешение')
 previous=fps;frames=0;start=now
}
$('stats').onclick=()=>{adaptive=!adaptive;quality=1;fitGPU();$('stats').textContent=adaptive?'AUTO':'100%'}
document.addEventListener('visibilitychange',()=>{start=frames=previous=0;last=performance.now()})
let demo=!matchMedia('(prefers-reduced-motion: reduce)').matches,elapsed=0,stepIndex=0
const show=[[1.3,1],[2.12,2],[2.9,3],[3.6,4],[4.35,5],[5.08,6],[5.75,7],[6.4,8],[7.65,8,1],[9.4,8,2],[10.95,8,3],[12.6,8,4],[14.8,8,0]]
function demoUI(){$('demo').textContent=demo?'■  Демо':'▷  Демо';$('demo').setAttribute('aria-pressed',String(demo))}
function playShow(dt){
 elapsed+=dt
 let item=show[stepIndex]
 if(elapsed<item[0])return
 idx=item[1];go(item[2]||0)
 if(++stepIndex===show.length){stepIndex=0;elapsed=0;idx-=8;pos-=8}
}
function manual(e){
 if(!demo||e.target.closest('#demo,#pause,#full,#stats'))return
 demo=false;demoUI()
}
for(let ev of ['pointerdown','wheel','keydown'])window.addEventListener(ev,manual,{capture:true,passive:true})
$('demo').onclick=()=>{demo=!demo;if(demo){idx=pos=spin=elapsed=stepIndex=0;go(0);if(paused)$('pause').click()}demoUI()}
surface.addEventListener('webglcontextlost',e=>{e.preventDefault();gpu=null;surface.hidden=true;resize()})
surface.addEventListener('webglcontextrestored',()=>{gpu=renderer(surface);surface.hidden=false;resize()})
onresize=resize;resize();demoUI()
atlas.onload=()=>{
 textures()
 try{gpu=renderer(surface)}catch(error){console.warn(error)}
 if(gpu)surface.classList.add('active')
 resize();requestAnimationFrame(frame)
}
atlas.src='atlas.png'
