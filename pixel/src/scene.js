const world=$('#world'), scenery=$('#scenery'), air=$('#air'),sky=air.getContext('2d'),reveal=$('#reveal'),curtain=$('#curtain')
let view='home',night=false,changing=false,w=0,h=0,mx=0,my=0,dx=0,dy=0,fx=[]
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const sparks=Array.from({length:82},()=>[Math.random(),Math.random(),rand(0,6.28),rand(.5,1.4)])
const leaves=Array.from({length:17},()=>[Math.random(),rand(0,6.28),rand(.6,1.55),rand(8,17)])
const far=document.createElement('canvas')
far.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mask-image:linear-gradient(transparent 43%,black 54%)'
scenery.insertBefore(far,reveal)
function redrawCity(){
 const img=$(night?'#night img':'#day img')
 far.style.display=(view==='home'&&w/h>1.4&&w/h<=2&&!reduce.matches)?'block':'none'
 if(!img.complete||!img.naturalWidth||far.style.display==='none')return
 far.width=img.naturalWidth;far.height=img.naturalHeight
 const c=far.getContext('2d')
 c.drawImage(img,0,0)
 // Feather the boundary in the distant buildings before the parapet begins.
 c.globalCompositeOperation='destination-in'
 c.scale(far.width,far.height)
 const fade=c.createLinearGradient(.395,0,.54,0)
 fade.addColorStop(0,'#000');fade.addColorStop(1,'transparent');c.fillStyle=fade;c.fillRect(0,0,1,1)
}
function resize(){
 w=world.clientWidth;h=world.clientHeight
 for(const c of [air,reveal,curtain,$('#field')]){c.width=w;c.height=h}
 redrawCity()
 updateCityLayout()
 $('#pet').style.top=w/h>2? (54-8*w/h/1.78)+'%':''
}
for(const img of $$('#scenery img'))img.addEventListener('load',redrawCity)
addEventListener('resize',resize)
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||reduce.matches||view==='game'||changing)return
 mx=e.clientX/w-.5;my=e.clientY/h-.5
})
document.documentElement.addEventListener('pointerleave',()=>{mx=0;my=0})
function twinkle(x,y,r,c='#fff'){
 x=Math.round(x);y=Math.round(y);r=Math.max(1,Math.round(r))
 sky.fillStyle=c;sky.fillRect(x-r,y-1,2*r,2);sky.fillRect(x-1,y-r,2,2*r)
 if(r>4)sky.fillRect(x-2,y-2,4,4)
}
function burst(x,y,n=16,style='star'){
 if(reduce.matches)return
 for(let i=0;i<n;i++){const a=rand(-Math.PI,Math.PI),v=rand(30,150)
 fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-70,t:0,life:rand(.55,1.14),style,c:['#fff9b6','#fff','#ffd83a','#a1f4ff','#ffbbaa'][i%5]})}
 if(fx.length>180)fx.splice(0,fx.length-180)
}
function birds(t){
 // Each silhouette has a separate wing phase and follows the lead bird.
 const speed=(t*.034+.39)%1
 const unit=clamp(Math.round(w/680),1,3)
 for(let j=0;j<5;j++){
  let x=w*(-.12+speed*1.32)-Math.abs(2-j)*unit*15,y=h*(.18+.035*Math.cos(t*.49)+(j-2)*.021)
  sky.fillStyle='#143472'
  const phase=Math.round(Math.sin(t*5.2+j*3)*2)
  for(let i=-3;i<=3;i++)sky.fillRect(Math.round(x+i*unit),Math.round(y+Math.round(Math.abs(i)*phase/3)*unit),unit+1,unit)
 }
}
function animLeaves(t){
 for(const [start,phase,speed,duration] of leaves.slice(0,w<700?8:17)){
  const p=(t/duration+start)%1
  const x=w*(1.19-1.32*p)+Math.sin(t*1.4+phase)*27
  const y=h*(p*(.7+speed*.23)+.096*Math.sin(p*6+phase)+.1*Math.cos(phase))
  sky.save();sky.translate(Math.round(x),Math.round(y));sky.rotate(Math.round((t*2*speed+phase)*3)/3)
  sky.scale(speed,Math.cos(t*2+phase)*speed)
  sky.globalAlpha=.84
  sky.fillStyle=night?'#519ab0':'#42983b';sky.fillRect(-4,-2,8,5);sky.fillRect(-6,0,3,3);sky.fillRect(3,-3,3,3)
  sky.fillStyle=night?'#a5dad1':'#bde242';sky.fillRect(-4,0,5,2);sky.fillRect(0,-2,4,2)
  sky.restore()
 }
}
function atmosphere(t,dt){
 dx+=(mx-dx)*.065;dy+=(my-dy)*.065
 if(view!=='game'){
  scenery.style.transform='translate('+(-dx*22)+'px,'+(-dy*14)+'px) scale(1.024)'
  far.style.transform='translateX('+(dx*18)+'px)'
  $('.hero').style.translate=(dx*9)+'px '+(dy*6)+'px'
 }
 sky.clearRect(0,0,w,h)
 if(view==='home'&&night){
  for(const [x,y,phase,s] of sparks){
   sky.globalAlpha=Math.max(0,Math.cos(t*s*2.2+phase))
   if(y<.67)twinkle(x*w,y*h*.71,3*s,'#ebf4ff')
   else twinkle(x*w+8*Math.sin(t+phase),h*(.74+.26*(y-.67)/.33)+12*Math.cos(t*s),3*s,'#ffde75')
  }
  const m=t%5.4
  if(m<1.2){
   for(let i=0;i<38;i++){
    const q=m-i*.006;sky.globalAlpha=clamp((1-i/38)*Math.sin(m/1.2*Math.PI),0,1)
    twinkle(w*(.85-q*.54),h*(.04+q*.33),i?1:4)
   }
  }
  sky.globalAlpha=1
 }
 if(view==='home'){
  if(!night)birds(t)
  animLeaves(t);drawFestival(t)
 }else if(destinations[view]){
  animateLandmark(t)
 }
 fx=fx.filter(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=154*dt
  const f=1-p.t/p.life
  if(f<=0)return false
  sky.globalAlpha=clamp(f*2,0,1)
  if(p.style==='love')pixelDraw(sky,'heart',p.x,p.y,f>.7?2:1)
  else twinkle(p.x,p.y,6*f,p.c)
  return true})
 sky.globalAlpha=1
}
let previous=0,elapsed=0
function render(time){
 requestAnimationFrame(render)
 if(time-previous<1000/48&&view!=='game')return
 const dt=Math.min((time-previous)/1000,.05);previous=time;elapsed+=dt
 if(!reduce.matches)atmosphere(elapsed,dt)
 else{sky.clearRect(0,0,w,h);scenery.style.transform='';$('.hero').style.translate=''}
 if(view==='game')playFrame(dt)
}
function animate(ms,paint){
 return new Promise((done,reject)=>{
  if(reduce.matches){paint(1);return done()}
  let start
  function frame(now){if(start===undefined)start=now;const p=Math.min((now-start)/ms,1);try{paint(p)}catch(e){reject(e);return}if(p>=1)done();else requestAnimationFrame(frame)}
  requestAnimationFrame(frame)
 })
}
async function dissolve(x,y){
 if(changing||view!=='home')return
 changing=true
 const img=$(night?'#day img':'#night img'),b=$('#light')
 try{
  await img.decode()
  const c=reveal.getContext('2d'),size=Math.max(10,Math.round(w/92)),cx=x||.93*w,cy=y||60
  const tiles=[],max=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy))
  for(let j=0;j<h;j+=size)for(let i=0;i<w;i+=size){
   tiles.push([i,j,Math.hypot((cx-i),(cy-j))/max+rand(-.04,.04)])
  }
  const rect=img.getBoundingClientRect(),frame=scenery.getBoundingClientRect()
  let left=(rect.left-frame.left)*w/frame.width,top=(rect.top-frame.top)*h/frame.height,rw=rect.width*w/frame.width,rh=rect.height*h/frame.height
  if(w/h>2){rh=rw*img.naturalHeight/img.naturalWidth;top=(h-rh)*.54}
  sfx('sky')
  await animate(960,p=>{
   c.clearRect(0,0,w,h)
   const f=p*p*(3-2*p)*1.16-.065
   c.save();c.beginPath()
   for(const [i,j,d] of tiles)if(d<=f)c.rect(i,j,size,size)
   c.clip();c.drawImage(img,left,top,rw,rh);c.restore()
   c.fillStyle='#fff9c280'
   for(const [i,j,d] of tiles)if(Math.abs(d-f)<.014)c.fillRect(i,j,size,size)
  })
  night=!night;world.toggleAttribute('data-night',night)
  redrawCity();c.clearRect(0,0,w,h)
  setIcon($('span',b),night?'sun':'moon')
  const label=night?'切换到白天':'切换到夜晚'
  b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',night);b.title=label+' (N)'
 }finally{changing=false}
}
let pets=0,barkTimeout
$('#pet').onclick=()=>{
 const r=$('#pet').getBoundingClientRect()
 burst(r.left+r.width*.45,r.top,9,'love')
 $('.player').classList.add('pet')
 setTimeout(()=>$('.player').classList.remove('pet'),900)
 $('#woof').textContent=['汪！','再摸一下？',reduce.matches?'喜欢你！':'抬头看！'][pets++%3]
 if(pets%3===0&&!reduce.matches){if(!night&&!changing)dissolve(r.left,r.top).then(celebrate);else celebrate()}
 sfx('star');clearTimeout(barkTimeout);barkTimeout=setTimeout(()=>$('#woof').textContent='',2100)
}
world.addEventListener('pointerdown',e=>{
 if(view!=='home'||e.target.closest('button,[contenteditable],nav')||changing)return
 burst(e.clientX,e.clientY,night?36:15);sfx('tap')
})

let festival=0,shows=[]
function celebrate(){
 if(reduce.matches||!['home','contact'].includes(view))return
 const palace=view==='contact'
 const border=palace ? frameRects.get('contact').height : h
 festival=elapsed+7;shows=[]
 for(let i=0;i<11;i++){
  const heart=i===2||i===6||i===10
  const x=palace ? w*(compactRoute.matches ? (heart ? .55 : rand(.15,.85)) : (heart ? .364 : rand(.10,.435))) : w*(heart?(w<h?.5:.63):rand(.13,.9))
  const y=palace ? border*(heart ? .26 : rand(.16,.41)) : h*(heart?(w<h?.51:.22):rand(.14,.48))
  const radius=Math.min(w,h)*(heart?.105:rand(.048,.125))
  const points=[]
  for(let s=0;s<72;s++){
   const a=Math.PI*2*s/72,scale=rand(.83,1.17)
   const dx=heart?Math.pow(Math.sin(a),3):Math.sin(a)*scale
   const dy=heart?-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16:Math.cos(a)*scale
   points.push([dx*radius,dy*radius,rand(.66,1)])
  }
  shows.push({start:elapsed+i*.48,x,y,points,color:heart?'#ff6380':['#fff3ab','#94f6ff','#ffafee','#97ffa8'][i%4],played:false})
 }
}
function drawFestival(t){
 if(t>=festival||!['home','contact'].includes(view))return
 const launch=(view==='contact'?frameRects.get('contact').height:h)*.76
 sky.save()
 sky.globalCompositeOperation='lighter'
 for(const f of shows){
  const a=t-f.start
  if(a<0||a>1.95)continue
  if(a<.55){
   for(let j=0;j<12;j++){
    const s=Math.max(0,a/.55-j*.019)
    sky.globalAlpha=1-j/12
    twinkle(f.x+Math.sin(s*13)*2,f.y+(launch-f.y)*(1-s)**2,j?1:5,'#ffcf67')
   }
   continue
  }
  if(!f.played){note(60+Math.round(f.y/h*18),0,.31,.025,'triangle');f.played=true}
  const q=(a-.55)/1.4
  for(const [x,y,d] of f.points){
   if(q>=d)continue
   for(let b=0;b<4;b++){
    const v=Math.max(0,q-b*.014),m=1-Math.pow(1-v,5)
    sky.globalAlpha=(1-q/d)*(1-b/4)
    const size=b?2:4
    sky.fillStyle=b?f.color:'#fffce9'
    sky.fillRect(Math.round(f.x+x*m),Math.round(f.y+y*m+v*v*58),size,size)
   }
  }
 }
 sky.restore()
}
