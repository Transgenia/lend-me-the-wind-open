import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {drawing} from '../src/viento/collection.js'
import {keepsakes} from '../src/viento/keepsakes.js'
import {seatAt} from '../src/viento/seats.js'

test('Every saved find selects its own local illustration in the paper and journal views',async()=>{
  const seen=new Set()
  for(const [i,list] of keepsakes.entries())for(let j=0;j<list.length;j++){
    const art=drawing(i,1<<j)
    assert.ok(art.x>=0&&art.x<art.cols&&art.y>=0&&art.y<art.cols)
    const data=await readFile(new URL(art.url))
    assert.equal(data.toString('ascii',8,12),'WEBP')
    seen.add(JSON.stringify(art))
  }
  assert.equal(seen.size,24)
  assert.equal(drawing(6,1),undefined)
  assert.equal(drawing(0,0),undefined)
})

test('Workshop models embed their texture, stay small and retain triangle UVs',async()=>{
  const root=new URL('../src/oficios/',import.meta.url)
  const models=(await readdir(root)).filter(name=>name.endsWith('.glb'))
  assert.equal(models.length,14)
  for(const name of models){
    const file=await readFile(new URL(name,root))
    assert.equal(file.toString('ascii',0,4),'glTF')
    assert.equal(file.readUInt32LE(8),file.length)
    assert.ok(file.length<170*1024,name)
    const gltf=JSON.parse(file.toString('utf8',20,20+file.readUInt32LE(12)))
    assert.ok(gltf.buffers.every(b=>!b.uri))
    assert.ok(gltf.images.every(t=>!t.uri&&t.mimeType==='image/jpeg'))
    for(const mesh of gltf.meshes)for(const p of mesh.primitives){
      assert.ok(gltf.materials[p.material].pbrMetallicRoughness.baseColorTexture)
      assert.notEqual(p.attributes.TEXCOORD_0,undefined)
      assert.ok(gltf.accessors[p.indices].count<=3000*3)
    }
  }
})

test('The sail keeps twelve printable folds, a seated shadow and a fixed streamer seam',async()=>{
  globalThis.window={innerWidth:640}
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  const T=await import('three')
  const {cast,seatShade,bake}=await import('../src/art.js')
  const {shipFlag}=await import('../src/viento/ship-flag.js')
  const {hull}=cast(new T.Scene(),true)
  delete globalThis.window
  delete globalThis.document
  const folds=hull.children.filter(o=>o.geometry?.attributes.position.count===3)
  assert.equal(folds.length,12)
  for(const fold of folds){
    const {uv,color}=fold.geometry.attributes
    assert.equal(color.count,3)
    assert.equal(uv.count,3)
    assert.ok(uv.array.every(n=>n>=-1e-6&&n<=1.000001))
  }
  for(const right of [false,true]){
    const shadow=seatShade(hull,seatAt(right))
    assert.equal(shadow.material.depthWrite,false)
    assert.equal(shadow.geometry.attributes.position.count,6)
  }
  const {flag,flutter}=shipFlag(hull)
  const cloth=flag.children.find(o=>o.material?.isMeshLambertMaterial)
  const pos=cloth.geometry.attributes.position
  const first=pos.array.slice()
  flutter(.37)
  assert.ok(pos.array.every(Number.isFinite))
  assert.deepEqual(pos.array.slice(0,6),first.slice(0,6))
  assert.notDeepEqual(pos.array,first)
  flutter(0)
  assert.deepEqual(pos.array,first)
  const p=new T.Group()
  const tile=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({map:new T.Texture()}))
  p.add(tile,new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()))
  bake(p)
  assert.equal(tile.parent,p)
  assert.ok(tile.geometry.attributes.uv)
})
