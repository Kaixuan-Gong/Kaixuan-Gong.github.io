const field=$('#field'),gc=field.getContext('2d'),round=$('#round')
let running=false,total=0,left=30,cool=0,runner=.5,aim=.5,stars=[],collected=[],bounce=0,high=0
const held=new Set()
try{high=Number(localStorage.getItem('rooftop-best'))||0}catch{}
function endGame(){running=false;held.clear();stars=[];collected=[];gc.clearRect(0,0,w,h)}
function initGame(){
 endGame();round.hidden=false;total=0;left=30
 $('#score').textContent='0';$('#timer').textContent='30 s'
 $('h2',round).textContent='天台接星星'
 $('p',round).textContent='左右拖动或按方向键，帮小柴接住落下的星星。你有 30 秒！'
 $('#start').textContent='开始游戏';$('#best').textContent=high?'最高纪录  '+high+' 颗':''
}
$('#start').onclick=()=>{
 if(running)return
 endGame();running=true;total=0;left=30;cool=0;runner=aim=.5;bounce=0;round.hidden=true
 $('#score').textContent='0';field.focus();sfx('up')
}
function follow(e){if(running){aim=e.clientX/w;e.preventDefault()}}
field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);follow(e)}
field.onpointermove=e=>{if(e.pointerType==='mouse'||field.hasPointerCapture(e.pointerId))follow(e)}
addEventListener('keyup',e=>held.delete(e.key))
addEventListener('blur',()=>held.clear())
function playFrame(dt){
 if(!running||document.hidden)return
 gc.clearRect(0,0,w,h)
 const scale=clamp(Math.floor(Math.min(w/125,h/130)),3,6),y=h-Math.max(12,h*.05)-scale*8
 const landing=y-5*scale
 left-=dt;cool-=dt;bounce=Math.max(0,bounce-dt*5)
 $('#timer').textContent=Math.ceil(left)+' s'
 const axis=Number(held.has('ArrowRight')||held.has('d'))-Number(held.has('ArrowLeft')||held.has('a'))
 if(axis)aim=runner+axis*dt*.86
 aim=clamp(aim,scale*9/w,1-scale*9/w)
 runner+=clamp(aim-runner,-dt*1.25,dt*1.25)
 if(cool<=0){stars.push({x:rand(.064,.936),y:.03,v:rand(.33,.43)+(30-left)*.006});cool=rand(.52,.79)-.009*(30-left)}
 gc.fillStyle='#142448d4';gc.fillRect(0,y+scale*7,w,h)
 gc.fillStyle='#a1b4dd';gc.fillRect(0,y+scale*7,w,4)
 stars=stars.filter(star=>{
  star.y+=star.v*dt
  const px=star.x*w,py=star.y*h
  if(Math.abs(py-landing)<scale*6&&Math.abs(px-runner*w)<scale*12){
   total++;$('#score').textContent=total;sfx('star');bounce=1;collected.push({x:px,y:py,t:0});return false
  }
  pixelDraw(gc,'star',px,py,Math.max(2,scale-2));return py<h+25
 })
 collected=collected.filter(p=>{
  p.t+=dt;gc.font='bold 22px monospace';gc.fillStyle='#ffec82'
  gc.fillText('+1',p.x-12,p.y-65*p.t-32)
  return p.t<.48
 })
 pixelDraw(gc,'shiba',runner*w,y-Math.sin(bounce*Math.PI)*16,scale)
 if(left<=0){
  endGame();sfx('up');round.hidden=false
  $('h2',round).textContent='接到了 '+total+' 颗星星！'
  $('p',round).textContent=total>high?'新纪录！天台上最亮的星，今天归你了。':'小柴已经准备好再跑一圈了。'
  high=Math.max(total,high);try{localStorage.setItem('rooftop-best',high)}catch{}
  $('#best').textContent='最高纪录  '+high+' 颗';$('#start').textContent='再玩一局';$('#start').focus()
 }
}
$('#playGame').onclick=()=>travel('game')
$('#quit').onclick=$('#back').onclick=()=>{endGame();travel('home')}
