import {build} from 'vite'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {readFile} from 'node:fs/promises'
import {digest, publish} from './output.mjs'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('../',import.meta.url))
const target=resolve(root,'dist')
const plan=new Map()
function put(file,body){
  assert.ok(!plan.has(file),'Duplicate output '+file)
  plan.set(file,body)
}
for(const [config,sub] of [['vite.tepic.mjs',''],['vite.mapa.mjs','mapa/']]){
  const source=await build({configFile:resolve(root,config),mode:'production',build:{write:false}})
  for(const entry of (Array.isArray(source)?source[0]:source).output){
    const name=sub+(entry.fileName==='mapa.html'?'index.html':entry.fileName)
    let content=entry.type==='chunk'?entry.code:entry.source
    if(name==='mapa/mapa.css'){
       content=String(content).replaceAll('./assets/fonts/','../assets/fonts/')
    }
    put(name,content)
  }
}
// The field notes have their own entry point. They import the actual
// simulation but do not import a rendering engine or ship with the website.
const notes=await build({root,base:'./',configFile:false,build:{
  write:false,copyPublicDir:false,target:'es2022',assetsInlineLimit:0,
  rolldownOptions:{input:resolve(root,'lab/index.html'),output:{entryFileNames:'assets/field-notes.js',assetFileNames:'assets/field-notes[extname]'}}
}})
for(const entry of (Array.isArray(notes)?notes[0]:notes).output){
  let data=entry.type==='chunk'?entry.code:entry.source
  if(entry.fileName==='assets/field-notes.css')data=String(data).replaceAll('url(../assets/fonts/','url(./fonts/')
  put(entry.fileName,data)
}
const list=JSON.parse(await readFile(resolve(root,'runtime-files.json'),'utf8'))
for(const [name,hash] of Object.entries(list)){
  const body=await readFile(resolve(root,'public',name))
  assert.equal(digest(body),hash,name)
  put(name,body)
}
for(const key of ['index.html','assets/orbits.glb','mapa/index.html','mapa/aventura.js','mapa/roam.js','mapa/orbits.glb','mapa/familia.glb','mapa/taller.glb','mapa/stage.js','mapa/gpu.js','lab/index.html','assets/field-notes.js','assets/field-notes.css'])assert.ok(plan.has(key),key)
// Keep the software license and the separate content notice with the player.
put('LICENSE.txt', await readFile(resolve(root,'../LICENSE')))
const notice = await readFile(resolve(root,'../NOTICE.md'),'utf8')
put('NOTICE.txt', notice.replaceAll('](game/public/', '](')
  .replaceAll('](LICENSE)', '](LICENSE.txt)')
  .replaceAll('](docs/', '](https://github.com/Transgenia/lend-me-the-wind-open/blob/main/docs/')
  .replaceAll('](game/package-lock.json)', '](https://github.com/Transgenia/lend-me-the-wind-open/blob/main/game/package-lock.json)')
  .replaceAll('](qa/package-lock.json)', '](https://github.com/Transgenia/lend-me-the-wind-open/blob/main/qa/package-lock.json)'))
const result=await publish(target,plan)
console.log('Player build ready in game/dist ·',Object.keys(result).length,'files')
