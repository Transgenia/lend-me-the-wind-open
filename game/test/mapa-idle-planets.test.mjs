import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {sail,firstLeg} from '../src/viento/sailing.js'
import {planetNames,planetMotion,chartMotion,streetMarks} from '../src/viento/idle-planets.js'
import {portOrbit,planetWeather} from '../src/viento/idle-planets-space.js'
import {paperOrbit,paperWeather} from '../src/viento/idle-planets-paper.js'

const event=(planet,progress=.41,weight=1,medium='water')=>Object.freeze({planet,progress,weight,medium})
const body=['x','y','roll','yaw','pitch','scale','cant','open']
const bounds=[.23,.30,.36,.73,.38,.09,.56,.59]
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' versus '+b)

test('24 different planetary performances include movement of the planet, not just the canopy',()=>{
  assert.equal(planetNames.length,24)
  assert.equal(new Set(planetNames).size,24)
  for(const medium of ['land','water','air','stars']){
    const bodies=new Set(),paths=new Set()
    for(let n=0;n<24;n++){
      const poses=[],tracks=[]
      let peak=0
      for(let k=1;k<100;k++){
        const u=k/100
        const motion=planetMotion(event(n,u,1,medium),n%9)
        const partial=planetMotion(event(n,u,.3,medium),n%9)
        for(const [index,key] of body.entries()){
          const base=key==='scale'?1:0,d=motion[key]-base
          assert.ok(Math.abs(d)<=bounds[index])
          near(partial[key]-base,.3*d)
          poses.push(d.toFixed(2))
          if(index<=5)peak=Math.max(peak,Math.abs(d))
        }
        for(const [j,m] of motion.marks.entries()){
          assert.ok(Math.abs(m.x)<2&&Math.abs(m.y)<1.5&&Math.abs(m.z)<1.8)
          assert.ok(m.radius>0&&m.radius<.22&&m.alpha>=0&&m.alpha<=1)
          near(partial.marks[j].alpha,m.alpha*.3)
          tracks.push(m.x.toFixed(2),m.y.toFixed(2))
        }
      }
      assert.ok(peak>.10,planetNames[n])
      bodies.add(poses.join());paths.add(tracks.join())
    }
    assert.equal(bodies.size,24)
    assert.equal(paths.size,24)
  }
  assert.equal(planetMotion(null,0),null)
  assert.equal(planetMotion(event(1,.5,0),0),null)
  assert.equal(planetMotion(event(0),-1),null)
})

test('the same motion responds to the current, crosswind and stellar drift',()=>{
  for(let n=0;n<24;n++){
    const poses=['water','air','stars'].map(medium=>planetMotion(event(n,.42,1,medium),3))
    assert.equal(new Set(poses.map(m=>body.map(k=>m[k]).join())).size,3)
  }
})

test('chart never opens a route, shows an undiscovered lamp or writes the actual helm',()=>{
  const first=firstLeg()
  assert.equal(chartMotion(first),null)
  first.idle=event(2)
  assert.equal(chartMotion(first).id,8)
  first.reveal={index:1,progress:.5}
  assert.equal(chartMotion(first),null)
  const mid=sail(1,[8,0,1],[],false,0,true)
  mid.idle=event(3)
  mid.x=mid.ports[0].x
  assert.ok(mid.ports[0].later)
  assert.equal(chartMotion(mid).id,7)
  const j=sail(8,[8],[],false,0,true)
  j.idle=event(1)
  j.x=.27
  const snapshot=JSON.stringify(j)
  for(let k=0;k<75;k++)assert.equal(chartMotion(j).id,3)
  assert.equal(JSON.stringify(j),snapshot)
  assert.equal(j.focus,-1)
  for(const port of j.ports){
    j.focus=port.id
    assert.equal(chartMotion(j).id,port.id)
    assert.notEqual(port.id,5)
  }
  j.ports=[]
  assert.equal(chartMotion(j),null)
})

test('3D chart transforms are absolute and release the blender holder and its ring on interruption',()=>{
  for(let id=0;id<9;id++){
    const node=new Group(),holder=new Group(),band=new Group()
    node.add(holder);holder.add(band)
    node.position.set(2,3,8);node.scale.setScalar(1.3)
    band.rotation.set(1.1,.2,-.21)
    const entry={node,holder,band},rest=band.rotation.clone()
    portOrbit(entry,null,.1,.2)
    assert.equal(node.children.length,1)
    for(let n=0;n<24;n++){
      const m=planetMotion(event(n),id)
      portOrbit(entry,m,.1,.2)
      const angles=holder.rotation.clone(),rings=band.rotation.clone()
      for(let i=0;i<10;i++)portOrbit(entry,m,.1,.2)
      assert.ok(angles.equals(holder.rotation)&&rings.equals(band.rotation))
      assert.deepEqual(node.position.toArray(),[2,3,8])
      assert.equal(node.scale.x,1.3)
      near(holder.position.x,m.x)
      near(holder.position.y,m.y)
      near(holder.scale.x,m.scale)
      assert.equal(node.children.length,2)
      assert.equal(entry.companions.children.length,3)
      for(const mark of entry.companions.children){
        assert.ok(mark.isMesh&&!mark.isSprite)
        assert.ok(mark.geometry.attributes.position.array.every(Number.isFinite))
      }
      portOrbit(entry,null,.17,.29)
      assert.equal(entry.companions.visible,false)
      assert.ok(rest.equals(band.rotation))
      assert.deepEqual(holder.position.toArray(),[0,0,0])
      assert.deepEqual(holder.scale.toArray(),[1,1,1])
      assert.deepEqual(holder.rotation.toArray(),[.03,.17,.29,'XYZ'])
    }
  }
})

test('street, room and orbital weather stays in frame and leaves terrain, cameras and triggers untouched',()=>{
  const scene=new Group(),globe=new Group(),cam=new PerspectiveCamera(39,1,.1,300)
  globe.position.set(0,-6,0);scene.add(globe)
  const update=planetWeather(scene,4)
  update(null,cam)
  assert.equal(scene.children.length,1)
  for(const aspect of [.46,1,1.777,2.4]){
    cam.aspect=aspect;cam.updateProjectionMatrix()
    cam.position.set(2,4,6);cam.lookAt(0,.62,0);cam.updateMatrixWorld()
    const before=cam.matrixWorld.clone()
    for(let n=0;n<24;n++)for(let step=1;step<20;step++){
      const idle=event(n,step/20,1,'land')
      update(idle,cam,null,step%2===0)
      scene.updateMatrixWorld()
      for(const mark of scene.children[1].children){
        if(!mark.visible)continue
        const p=mark.getWorldPosition(new Vector3()).project(cam)
        assert.ok(Math.abs(p.x)<.79&&p.y>.09&&p.y<.71)
      }
      for(const mark of streetMarks(planetMotion(idle,4),aspect)){
        assert.ok(Math.abs(mark.x)<.76*aspect&&mark.y>.12&&mark.y<.66)
      }
    }
    assert.ok(cam.matrixWorld.equals(before))
  }
  cam.position.set(2,4,32)
  update(event(18),cam,globe)
  scene.updateMatrixWorld()
  for(const mark of scene.children[1].children){
    const r=mark.getWorldPosition(new Vector3()).distanceTo(globe.position)
    assert.ok(r>8.8&&r<9.8)
  }
  assert.deepEqual(globe.position.toArray(),[0,-6,0])
  assert.equal(globe.children.length,0)
  update(null,cam)
  assert.equal(scene.children[1].visible,false)
  assert.equal(scene.children.length,2)
})

test('2D fronts, backs and street weather restore the canvas with no paint during inactivity fadeout',()=>{
  const stack=[],seen=new Set()
  let calls=0
  const finite=(...coords)=>assert.ok(coords.every(Number.isFinite))
  const c={globalAlpha:.77,fillStyle:'#abc',translate:finite,rotate:finite,scale:finite,
    save(){stack.push([this.globalAlpha,this.fillStyle])},
    restore(){[this.globalAlpha,this.fillStyle]=stack.pop()},
    beginPath(){},moveTo:finite,lineTo:finite,closePath(){},
    fill(){assert.ok(this.globalAlpha>0&&this.globalAlpha<=.77);calls++;seen.add(this.fillStyle)}
  }
  paperWeather(c,null,2,390,860)
  paperWeather(c,event(3,.5,0),1,390,860)
  assert.equal(calls,0)
  for(let id=0;id<9;id++)for(let n=0;n<24;n++){
    const idle=event(n,.33),m=planetMotion(idle,id)
    const previous=calls
    paperOrbit(c,m,26,true);paperOrbit(c,m,26,false)
    assert.ok(calls>previous)
    paperWeather(c,idle,id,390,860)
    assert.equal(stack.length,0)
    assert.equal(c.globalAlpha,.77)
    assert.equal(c.fillStyle,'#abc')
  }
  assert.ok(seen.size>10)
})

test('the walkable body itself performs all 24 motions without moving the player anchor',async()=>{
  const {movingGround}=await import('../src/viento/idle-planets-space.js')
  const {paperGround}=await import('../src/viento/idle-planets-paper.js')
  const {carrier,pose}=movingGround(new Group(),4,6)
  const world=new Group(),walker=new Group()
  carrier.add(world,walker);world.position.y=-6
  walker.position.set(.12,.2,.19)
  const base=walker.position.clone()
  for(const wide of [false,true]){
    const patterns=new Set(),cutouts=new Set()
    for(let k=0;k<24;k++){
      const history=[],paper=[]
      const c={translate:(...a)=>paper.push(...a),scale:(...a)=>paper.push(...a),rotate:a=>paper.push(a)}
      for(const u of [.17,.3,.46,.55,.69,.84]){
        const cue=event(k,u,1,'land')
        pose(cue,wide);world.updateWorldMatrix(true,false)
        history.push(...world.matrixWorld.elements.map(a=>a.toFixed(5)))
        paperGround(c,cue,4,1280,720)
        assert.ok(walker.position.equals(base))
      }
      patterns.add(history.join(','));cutouts.add(paper.map(a=>a.toFixed(5)).join(','))
      pose(null);carrier.updateMatrix()
      assert.ok(carrier.matrix.equals(new Group().matrix))
    }
    assert.equal(patterns.size,24);assert.equal(cutouts.size,24)
  }
})
