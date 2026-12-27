import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {preview} from '../game/node_modules/vite/dist/node/index.js'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'

const game=fileURLToPath(new URL('../game/',import.meta.url))
const dir=fileURLToPath(new URL('./test-results/',import.meta.url))
fs.mkdirSync(dir,{recursive:true})
const server=await preview({root:game,configFile:false,logLevel:'error',preview:{host:'127.0.0.1',port:0,strictPort:false}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
let browser
try{
 browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--disable-gpu']})
 for(const [width,height] of [[1366,800],[390,844],[320,690]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:width<600?'reduce':'no-preference'})
   p.setDefaultTimeout(5500)
   const issues=[]
   p.on('pageerror',e=>issues.push(e.message))
   p.on('response',r=>{if(r.status()>=400)issues.push(new URL(r.url()).pathname)})
   p.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(origin+'/'))issues.push('external asset')})
   const text=id=>p.locator('#'+id).innerText()
   const snap=async id=>{
      await p.screenshot({path:dir+'field-notes-'+width+'-'+id+'.jpg',quality:94,fullPage:true})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   }
   await p.goto(origin+'/lab/')
   await p.evaluate(()=>document.fonts.ready)
   assert.match(await text('outcome'),/Caught/)
   await snap('kite')
   // Frame timestamps are shared across callbacks. Simulate a click arriving
   // eight milliseconds after the current frame timestamp on a busy browser.
   if(width===1366)await p.evaluate(()=>{
      const original=window.requestAnimationFrame
      let pending
      window.requestAnimationFrame=callback=>{pending=callback;return 1}
      const frame=performance.now()-8
      try{document.querySelector('#throw').click()}
      finally{window.requestAnimationFrame=original}
      pending(frame)
   })
   for(const [n,expect] of [[549,/slack/],[550,/Caught/],[930,/Caught/],[931,/snapped/]]){
      await p.locator('[data-try="'+n+'"]').click()
      assert.match(await text('outcome'),expect)
   }
   await p.locator('[data-view=water]').click()
   const send=async i=>{
      await p.locator('#valves button').nth(i).click()
      await p.waitForFunction(()=>!document.querySelector('#waterStatus').textContent.includes('Pouring'))
      assert.match(await text('waterStatus'),/9.00 L/)
   }
   await send(0);await p.locator('#undo').click()
   await p.waitForFunction(()=>document.querySelector('#waterStatus').textContent.includes('0 moves'))
   for(const k of [0,1,0,2,1])await send(k)
   assert.match(await text('waterStatus'),/Balanced/)
   await snap('water')
   await p.locator('#reset').click()
   await p.locator('[data-view=bow]').click()
   assert.match(await text('delta'),/Inside limit/)
   await p.locator('#tall').click()
   assert.match(await text('delta'),/Outside limit/)
   await snap('bow')
   await p.locator('#align').click()
   assert.match(await text('delta'),/^0.00%/)
   assert.deepEqual(issues,[])
   console.log(width,'OK · boundaries, undo, conservation and camera')
   await p.close()
 }
}finally{if(browser)await browser.close();await server.close()}
