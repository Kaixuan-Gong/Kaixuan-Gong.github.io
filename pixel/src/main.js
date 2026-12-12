const original=document.documentElement.cloneNode(true)
$$('#edited-text, #scenery canvas:not(#reveal)',original).forEach(n=>n.parentNode.removeChild(n))
let music=false,audio,bgm,beat=0
function note(midi,delay=0,length=.16,gain=.024,timbre='square'){
 if(!music||!audio||document.hidden||$$('video').some(video=>!video.paused && !video.hidden))return
 const osc=audio.createOscillator(),env=audio.createGain(),t=audio.currentTime+delay
 osc.type=timbre;osc.frequency.value=440*2**((midi-69)/12)
 env.gain.setValueAtTime(.00001,t);env.gain.linearRampToValueAtTime(gain,t+.013)
 env.gain.exponentialRampToValueAtTime(.0001,t+length)
 osc.connect(env);env.connect(audio.destination);osc.start(t);osc.stop(t+length+.025)
}
function sfx(type){
 const seq={star:[81,88],up:[64,67,71,76],down:[76,71,67],sky:[69,73,76,81,85,88],tap:[75]}[type]
 seq.forEach((n,i)=>note(n,i*.072,.15,.022))
}
function melody(){
 const lead=[76,0,79,81,83,0,79,0,76,0,74,0,72,0,74,0,76,0,79,81,86,0,84,0,83,0,79,0,76,0,0,0]
 const bass=[48,55,45,53,48,50,43,43]
 const n=beat%32,b=bass[Math.floor(n/4)]
 if(n%2===0)note(b,0,1,.055,'triangle')
 if(n%4===1)note(b+19,0,.44,.023,'triangle')
 if(lead[n])note(lead[n]-(night?12:0),0,.47,.013,'triangle')
 beat++
}
function toggleAudio(){
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)return
 if(!audio)audio=new Audio()
 music=!music
 if(music){audio.resume();sfx('up');melody();bgm=setInterval(melody,229)}
 else{clearInterval(bgm);audio.suspend()}
 setIcon($('#sound span'),music?'sound':'mute')
 const label=music?'关闭音乐':'开启音乐'
 $('#sound').setAttribute('aria-label',label);$('#sound').setAttribute('aria-pressed',music)
 $('#sound').title=label+' (M)'
}
function closeMenu(){$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false);setIcon($('#menu span'),'menu')}
$('#menu').onclick=()=>{
 const open=$('nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',open)
 setIcon($('#menu span'),open?'close':'menu')
}
$('#sound').onclick=toggleAudio
$('#light').onclick=e=>dissolve(e.clientX,e.clientY)
buildTower()
initContacts()
for(const el of $$('[data-go]'))el.onclick=event=>{
 if(el instanceof HTMLAnchorElement){
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button)return
  event.preventDefault()
 }
 travel(el.dataset.go)
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))closeMenu()})
function clock(){
 $('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Shanghai',hour12:false})
}
const editor={
 active:false,
 key:'kaixuan-edits:'+location.pathname+':'+(document.documentElement.dataset.editVersion||'base'),
 load(){
  let data={}
  try{data=JSON.parse(localStorage.getItem(this.key)||'{}')}catch{}
  $$('#edited-text').forEach(node=>{data={...JSON.parse(node.textContent),...data}})
  for(const el of $$('[data-edit-id]')){const value=data[el.dataset.editId];if(typeof value==='string')el.textContent=value}
 },
 data(){return Object.fromEntries($$('[data-edit-id]').map(el=>[el.dataset.editId,el.textContent]))},
 save(){try{localStorage.setItem(this.key,JSON.stringify(this.data()))}catch{}},
 toggle(){
  if(this.active)this.save()
  this.active=!this.active;document.body.classList.toggle('editing',this.active)
  $('.edit-toggle').textContent=this.active?'完成':'编辑'
  $$('[data-edit-id]').forEach(el=>el.contentEditable=this.active?'plaintext-only':'false')
 },
 async export(){
  const clone=original.cloneNode(true)
  clone.dataset.editVersion='export-'+Date.now()
  const data=this.data()
  for(const el of $$('[data-edit-id]',clone)){el.textContent=data[el.dataset.editId];el.contentEditable='false'}
  const saved=document.createElement('script')
  saved.type='application/json';saved.id='edited-text';saved.textContent=JSON.stringify(data).replaceAll('<','\\u003c')
  $('body',clone).prepend(saved)
  try{
   await Promise.all($$('img[src],source[srcset],video[src]',clone).map(async el=>{
    const attr=el.tagName==='SOURCE'?'srcset':'src',src=el.getAttribute(attr)
    if(src.startsWith('data:'))return
    const response=await fetch(src)
    if(!response.ok)throw Error('asset')
    const blob=await response.blob()
    const uri=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob)})
    el.setAttribute(attr,uri)
   }))
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob(['<!doctype html>\n',clone.outerHTML],{type:'text/html;charset=utf-8'}));a.download='Kaixuan-HypeYo.html';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }catch{alert('图片或视频暂时无法打包。请从在线页面或单文件版导出。')}
 }
}
$('.edit-toggle').onclick=()=>editor.toggle()
document.addEventListener('focusout',e=>{
 if(editor.active&&e.target.hasAttribute?.('data-edit-id'))editor.save()
})
$('#exportHtml').onclick=()=>editor.export()

const routePaths={home:'/',about:'/about/',work:'/hypeyo/',contact:'/contact/'}
function viewFromPath(path){
 const clean=path.replace(/\/+$/,'')||'/'
 return ({'/':'home','/about':'about','/hypeyo':'work','/contact':'contact'})[clean]||'home'
}
const routeData=JSON.parse($('#route-metadata').textContent)
function updateRouteHead(view){
 const data=routeData[view]
 if(!data)return
 document.title=data.title
 const description=$('meta[name="description"]')
 if(description)description.content=data.description
 const canonical=$('link[rel="canonical"]')
 if(canonical)canonical.href=data.canonical
 const set=(selector,value,attribute='content')=>{const node=$(selector);if(node)node.setAttribute(attribute,value)}
 set('meta[property="og:title"]',data.title)
 set('meta[property="og:description"]',data.description)
 set('meta[property="og:url"]',data.canonical)
 set('meta[property="og:image"]',data.image)
 set('meta[property="og:image:alt"]',data.alt)
 set('meta[name="twitter:image:alt"]',data.alt)
 set('meta[name="twitter:title"]',data.title)
 set('meta[name="twitter:description"]',data.description)
 set('meta[name="twitter:image"]',data.image)
 $('#structured-data').textContent=JSON.stringify(data.schema).replaceAll('<','\\u003c')
}
function replaceHeading(node,tagName){
 if(!node||node.tagName.toLowerCase()===tagName)return node
 const next=document.createElement(tagName)
 for(const attr of node.attributes)next.setAttribute(attr.name,attr.value)
 while(node.firstChild)next.append(node.firstChild)
 node.replaceWith(next)
 return next
}
function setMainHeading(view){
 const targets={
  home:$('.hero h1,.hero h2'),
  about:$('.pass-top h1,.pass-top h2'),
  work:$('#roomTitle'),
  contact:$('.letter h1,.letter h2')
 }
 for(const [key,selector] of Object.entries(targets))replaceHeading(selector,key===view?'h1':'h2')
}
let pendingHistory=false
function syncHistoryView(){
 if(changing){pendingHistory=true;return}
 pendingHistory=false
 const target=viewFromPath(location.pathname)
 if(liveViewer.open)liveViewer.close()
 if(target!==view)travel(target,{syncHistory:false})
}
addEventListener('popstate',syncHistoryView)
addEventListener('keydown',e=>{
 const key=e.key.toLowerCase()
 if(e.metaKey||e.ctrlKey){if(key==='s'&&editor.active){e.preventDefault();editor.save()}return}
 if(e.isComposing||e.altKey||liveViewer.open)return
 if(e.target.tagName==='VIDEO'&&key!=='escape')return
 if(key==='escape'&&(document.fullscreenElement||$$('video').some(video=>video.webkitDisplayingFullscreen)))return
 if(e.target.isContentEditable){
  if(key==='escape'){e.preventDefault();e.target.blur();editor.save()}
  return
 }
 if(key==='e'&&view!=='game'){editor.toggle();return}
 if(changing)return
 if(key==='escape'){
  if(view==='work' && elevator.classList.contains('open')){closeStops();$('#showStops').focus();return}
  if($('nav').classList.contains('open')){closeMenu();return}
  if(view==='game')endGame()
  travel('home');return
 }
 if(key==='m'&&!e.repeat)toggleAudio()
 if(view==='game'){held.add(e.key);return}
 if(view==='home'&&key==='n')dissolve()
 if(view==='work'&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();goToFloor(clamp(selected+(e.key==='ArrowLeft'?-1:1),0,projects.length-1),true)
 }
})
paintIcons();logo();editor.load();clock();setInterval(clock,1000);resize();requestAnimationFrame(render)

if(document.body.dataset.startView!=='home')updateView(document.body.dataset.startView)
