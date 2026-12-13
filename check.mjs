import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const baseURL='http://127.0.0.1:8787'
try {
 for(const width of [1280,390]){
  const p=await browser.newPage({baseURL,viewport:{width,height:width===390?844:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(7500)
  for(const [url,id] of [['/','home'],['/about/','about'],['/contact/','contact'],['/hypeyo/','work']]){
   assert.equal((await p.goto(url)).status(),200)
   await p.waitForSelector('#'+id+' h1')
   assert.equal(await p.locator('#wordmark svg').count(),7)
   assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://kaixuan-gong.github.io'+url)
   assert.equal(await p.locator('#projects .room').count(),5)
   assert.equal(await p.locator('#liftKeys, #descend, #ascend, #elevator').count(),0)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
   console.log(width,url,await p.title())
  }
  const track=p.locator('#projects')
  const atLevel=async n=>{
   await p.waitForFunction(level=>document.querySelector('#readout').textContent===level+'F',n)
   const room=p.locator('.room[data-level="'+n+'"]')
   assert.equal(await p.locator('#floorName').textContent(),await room.getAttribute('data-title'))
   assert.ok(await track.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   const note=await p.locator('.floor-note').boundingBox()
   const sheet=await p.locator('.exhibit').boundingBox()
   assert.ok(note && sheet && (note.x+note.width<sheet.x || note.y+note.height<sheet.y),'The marker must clear the sheet')
   console.log(width,n+'F',Math.round(sheet.width),Math.round(sheet.height))
  }
  assert.equal(await p.locator('#projects .room:visible').count(),5)
  assert.equal(await p.locator('#facadeLight').evaluate(el=>getComputedStyle(el).pointerEvents),'none')
  assert.equal(await p.locator('#trailer').evaluate(el=>el.paused && !el.autoplay),true)
  assert.equal(await p.locator('#tryHype').getAttribute('href'),'https://testflight.apple.com/join/m8MKSzBM')
  await atLevel(88)
  assert.equal(await p.locator('#hypeyo .handset').count(),0)
  assert.equal(await p.locator('#hypeyo video').count(),1)
  assert.ok(await p.locator('.cinema').evaluate(el=>Math.abs(el.clientWidth-el.parentElement.clientWidth)<2))
  for(const n of [70,52,34,16]){
   await p.locator('.room[data-level="'+n+'"]').evaluate(el=>el.scrollIntoView({block:'start'}))
   await atLevel(n)
   if(n===52){
    await p.click('#demoLive')
    await p.waitForSelector('#liveViewer[open] img[src$="hypeyo-live.jpg"]')
    await p.click('#liveViewer .exit')
    await p.click('#featureShow .feature:nth-child(3) h3 button')
    assert.equal(await p.locator('.feature-copy:visible').count(),1)
    await p.waitForSelector('#feature-detail-2 img[src$="hypeyo-group.png"]:visible')
    await p.click('#feature-detail-2 .photo-switch button:last-child')
    await p.waitForSelector('#feature-detail-2 img[src$="hypeyo-messages.jpg"]:visible')
    await atLevel(52)
   }
   if(n===34){
    await p.click('#fanMap .fan:last-child')
    assert.match(await p.locator('#fanStory').textContent(),/青禾/)
    await p.click('#presenceToggle')
    await p.waitForSelector('#fanMap.away')
   }
  }
  await p.click('#toRoof')
  await p.waitForFunction(()=>document.querySelector('#projects').scrollTop===0)
  await atLevel(88)
  await p.goto('/')
  await p.click('#home [data-go=about]')
  const ready=id=>p.waitForSelector('#world:not(.travelling) #'+id+':visible')
  await ready('about')
  await p.click('#about [data-go=work]')
  await ready('work')
  await p.goBack()
  await ready('about')
  await p.goForward()
  await ready('work')
  await atLevel(88)
  assert.deepEqual(errors,[])
  await p.close()
 }
 const plain=await browser.newPage({baseURL,javaScriptEnabled:false})
 await plain.goto('/hypeyo/')
 assert.equal(await plain.locator('.room:visible').count(),5)
 assert.equal(await plain.locator('.feature:visible').count(),5)
 assert.equal((await plain.goto('/missing-page')).status(),404)
 console.log('All scene and static reading checks passed')
} finally {await browser.close()}
