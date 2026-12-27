// Smoke test the compiled game with the same actions available to players.
// Run after npm run build in game/. Requires a local Chrome or Edge installation.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {createServer, preview} from '../game/node_modules/vite/dist/node/index.js'
import fs from 'node:fs'
const game=fileURLToPath(new URL('../game/',import.meta.url))
const dir=fileURLToPath(new URL('./test-results/',import.meta.url))
fs.mkdirSync(dir,{recursive:true})
const dev=process.argv.includes('--dev')
const nested=process.argv.includes('--nested')
assert.ok(!dev||!nested,'Run the development and nested builds separately')
const base=nested?'/small/planet/':'/'
const opts={root:game,base,configFile:false,logLevel:'error'}
const bind={host:'127.0.0.1',port:0,strictPort:false}
const server=dev?await createServer({...opts,server:{...bind,hmr:false}}):await preview({...opts,preview:bind})
if(dev)await server.listen()
const origin='http://127.0.0.1:'+server.httpServer.address().port
const start=origin+base
const label=dev?'dev-':nested?'nested-':''
const results=[]
const save=()=>fs.writeFileSync(dir+label+'runs.json',JSON.stringify(results,null,2)+'\n')
const channel=process.env.BROWSER_CHANNEL||'chrome'
let browser
try{
 browser=await chromium.launch({channel,headless:true,args:['--mute-audio','--enable-gpu','--force-high-performance-gpu']})
 const selected=process.argv.slice(2).filter(a=>!a.startsWith("--"))
 for(const view of selected.length?selected:['paper','webgl','auto']){
   assert.ok(['paper','webgl','auto'].includes(view))
   const paper=view==='paper'
   const config={viewport:{width:paper?390:1366,height:paper?844:768},hasTouch:paper,reducedMotion:paper?'reduce':'no-preference'}
   const p=await browser.newPage(config)
   const r={view,channel,passed:false,checks:[],errors:[],requests:0,badRequests:[]}
   results.push(r);save()
   p.setDefaultTimeout(30000)
   await p.route('**/*',route=>{
     const u=new URL(route.request().url())
     if(u.origin!==origin||!u.pathname.startsWith(base)||/\.(?:mp3|mp4|wav|vtt|m4a)$/i.test(u.pathname)){
       r.badRequests.push(u.pathname)
       return route.abort()
     }
     r.requests++
     return route.continue()
   })
   p.on('pageerror',e=>r.errors.push(e.message.slice(0,220)))
   p.on('response',resp=>{if(resp.status()>=400)r.errors.push(resp.status()+' '+new URL(resp.url()).pathname)})
   p.on('console',m=>{if(m.type()==='error')r.errors.push(m.text().slice(0,180))})
   const snap=async name=>{
      await p.screenshot({path:dir+label+view+'-'+name+'.jpg',quality:91})
      r.checks.push(name);save()
   }
   const until=t=>p.waitForFunction(s=>document.body.innerText.toLowerCase().includes(s),t)
   try{
     const query=paper?'?view=paper':view==='auto'?'?gpu=on':'?gpu=off'
     await p.goto(start+query,{waitUntil:'domcontentloaded'})
     await p.locator('#begin').waitFor()
     await snap('cover')
     if(!paper)await p.keyboard.press('v')
     await p.locator('#begin').click()
     const calm=p.locator('#calm')
     if(!await calm.isChecked())await p.locator('label:has(#calm)').click()
     await p.locator('#startStory').click()
     await p.locator('#skip').waitFor()
     await p.waitForTimeout(1400)
     await snap('story')
     await p.locator('#skip').click()
     await until('walk right to the paper boat')
     await p.keyboard.down('ArrowRight')
     try{await until('take the paper boat')}finally{await p.keyboard.up('ArrowRight')}
     await p.keyboard.down('Space');await p.waitForTimeout(240)
     await p.keyboard.down('ArrowRight')
     try{await until('ready to sail');await snap('bow')}
     finally{await p.keyboard.up('Space');await p.keyboard.up('ArrowRight')}
     const map=p.frameLocator('#voyage')
     await map.locator('body[data-mode=sail]').waitFor()
     const body=map.locator('body')
     r.edition=await body.getAttribute('data-edition')
     assert.equal(await body.getAttribute('data-assist'),'explore')
     if(paper)assert.equal(r.edition,'paper')
     if(view==='webgl')assert.equal(r.edition,'webgl')
     await snap('sailing')
     await map.locator('#castOff').click()
     await map.locator('body[data-mode=intro]').waitFor()
     assert.equal(await map.locator('#place').innerText(),'Tejados')
     await p.waitForTimeout(980);await snap('arrival')
     await map.locator('#skip').click()
     await map.locator('body[data-mode=roam]').waitFor()
     await p.waitForTimeout(720);await snap('walk')
     if(r.edition!=='paper'){
       await p.keyboard.press('f');await map.locator('#planetCamera').waitFor()
       await p.waitForTimeout(1430);await snap('orbit')
       await p.keyboard.press('f');await map.locator('#planetCamera').waitFor({state:'hidden'})
     }
     await p.keyboard.press('j')
     await map.locator('#panel[open]').waitFor()
     await snap('map')
     await map.locator('#close').click()
     await map.locator('#pause').click()
     assert.equal(await map.getByRole('button',{name:'Watch film'}).count(),0)
     assert.equal(await map.getByRole('button',{name:/Narration/}).count(),0)
     await map.getByRole('button',{name:'Credits and notices'}).click()
     for(const label of ['Credits','Three.js license','Inter license']){
       const href=await map.getByRole('link',{name:label,exact:true}).evaluate(a=>a.href)
       assert.ok(href.startsWith(start))
       const res=await p.request.get(href)
       assert.equal(res.status(),200)
       assert.match(await res.text(),/Transgenia|The MIT License|OPEN FONT LICENSE/i)
     }
     await map.locator('#close').click()
     await p.goto(start+query,{waitUntil:'domcontentloaded'})
     await p.locator('#pier').click()
     await map.locator('body[data-mode=sail]').waitFor()
     await snap('pier')
     assert.deepEqual(r.badRequests,[])
     assert.deepEqual(r.errors,[])
     r.passed=true
     console.log(view,r.edition,r.checks.length,'steps',r.requests,'local requests, no missing media')
   }catch(error){
     r.failure=error.message.slice(0,390)
     console.error(view,r.failure,r.errors.slice(0,2))
     await p.screenshot({path:dir+label+view+'-issue.jpg',quality:94}).catch(()=>{})
     process.exitCode=1
   }finally{save();await p.close()}
 }
}finally{
 if(browser)await browser.close()
 await server.close()
}
