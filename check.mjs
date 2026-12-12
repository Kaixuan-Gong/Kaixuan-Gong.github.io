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
   assert.equal(await p.locator('#liftKeys button').count(),5)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
   console.log(width,url,await p.title())
  }
  for(const n of [70,52,34,16]){
   await p.click('#descend')
   await p.waitForSelector('.room[data-level="'+n+'"]:visible')
  }
  await p.click('#toRoof')
  await p.waitForSelector('#hypeyo:visible')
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
