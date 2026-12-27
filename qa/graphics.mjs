// Run against a private, loopback preview of the compiled player.
// Failures are simulated on this test's own page, without changing GPU drivers.
import {chromium} from 'playwright-core'
import {preview} from '../game/node_modules/vite/dist/node/index.js'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'

const root=fileURLToPath(new URL('../game/',import.meta.url))
const out=fileURLToPath(new URL('./test-results/',import.meta.url))
fs.mkdirSync(out,{recursive:true})
const local=await preview({root,configFile:false,logLevel:'error',preview:{host:'127.0.0.1',port:0,strictPort:false}})
const origin='http://127.0.0.1:'+local.httpServer.address().port
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--mute-audio','--enable-gpu','--force-high-performance-gpu']})
const rows=[]
const cases=[
  ['no-gpu','','webgl'],
  ['no-adapter','?gpu=on','webgl'],
  ['no-3d','?gpu=on','paper'],
  ['paper','?view=paper&gpu=on','paper'],
  ['explicit-gl','?gpu=off','webgl'],
  ['compatibility','?camera=2.5&gpu=off','webgl'],
  ['recover','','webgpu']
]
try{
 for(const [name,q,expected] of cases){
   if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
   const p=await browser.newPage({viewport:{width:1280,height:720},serviceWorkers:'block'})
   const row={name,expected,errors:[],warnings:[],passed:false}
   rows.push(row)
   p.setDefaultTimeout(42000)
   p.on('response',r=>{if(r.status()>=400)row.errors.push(r.status())})
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,200)))
   p.on('console',e=>{
      if(e.type()==='error')row.errors.push(e.text().slice(0,900))
      if(e.type()==='warning'&&row.warnings.length<6)row.warnings.push(e.text().slice(0,150))
   })
   try{
     await p.addInitScript(test=>{
       if(test==='no-gpu'||test==='no-3d')Object.defineProperty(navigator,'gpu',{value:undefined})
       if(test==='no-3d'){
          const native=HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext=function(type,...args){
            return type==='webgl2'?null:native.call(this,type,...args)
          }
       }
       if(test==='no-adapter')Object.defineProperty(navigator,'gpu',{value:{requestAdapter:async()=>null}})
       if(test==='recover'&&window.GPUAdapter){
         const create=GPUAdapter.prototype.requestDevice
         GPUAdapter.prototype.requestDevice=async function(...params){
           const device=await create.apply(this,params)
           window.simulateGraphicsError=()=>{
             device.dispatchEvent(new GPUUncapturedErrorEvent('uncapturederror',{
                error:new GPUValidationError('Simulated rendering error')
             }))
           }
           return device
         }
       }
     },name)
     await p.goto(origin+'/'+q,{waitUntil:'domcontentloaded'})
     await p.locator('#begin').waitFor()
     const surface=p.locator('body > canvas').first()
     row.opening=await surface.getAttribute('data-graphics')
     assert.equal(row.opening,expected)
     if(expected!=='paper')assert.equal(await p.locator('#view').getAttribute('aria-pressed'),String(name!=='compatibility'))
     if(name==='recover'){
       await p.locator('#begin').click()
       await p.locator('#startStory').click()
       await p.locator('#skip').click()
       await p.waitForFunction(()=>document.body.innerText.includes('Walk right to the paper boat.'))
       row.beforeLoss=row.errors.length
       await p.evaluate(()=>window.simulateGraphicsError())
       await p.waitForFunction(()=>document.querySelector('canvas')?.dataset.graphics==='webgl')
       assert.match(await p.locator('#action').innerText(),/Walk right/)
       await p.keyboard.down('ArrowRight')
       try{await p.waitForFunction(()=>document.body.innerText.includes('Take the paper boat.'))}
       finally{await p.keyboard.up('ArrowRight')}
       row.resumedOnFoot=true
       await p.goto(origin+'/?pier=jacarandas',{waitUntil:'domcontentloaded'})
     }else await p.locator('#pier').click()
     const frame=p.frameLocator('#voyage'),body=frame.locator('body')
     await frame.locator('body[data-mode=sail]').waitFor()
     row.chart=await body.getAttribute('data-edition')
     assert.equal(row.chart,expected)
     assert.equal(await body.getAttribute('data-assist'),'explore')
     if(name==='recover'){
       const mark=await frame.locator('#ports .aligned').getAttribute('data-id')
       row.beforeSecondLoss=row.errors.length
       await body.evaluate(()=>window.simulateGraphicsError())
       await frame.locator('body[data-edition=webgl][data-mode=sail]').waitFor()
       assert.equal(await frame.locator('#ports .aligned').getAttribute('data-id'),mark)
       await frame.locator('#castOff').click()
       await frame.locator('body[data-sail=cross]').waitFor()
       row.resumedOnWater=true
     }
     assert.deepEqual(row.errors,[])
     row.passed=true
     console.log(name,row.opening,row.chart,'OK')
   }catch(e){
      row.failure=e.message.slice(0,370)
      await p.screenshot({path:out+'graphics-'+name+'.jpg'}).catch(()=>{})
      process.exitCode=1
      console.log(name,'failed',row.failure,row.errors)
   }finally{
     fs.writeFileSync(out+'graphics.json',JSON.stringify(rows,null,2)+'\n')
     await p.close()
   }
 }
}finally{await browser.close();await local.close()}
