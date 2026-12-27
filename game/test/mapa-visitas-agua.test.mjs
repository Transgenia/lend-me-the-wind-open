import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,PerspectiveCamera,Vector3} from 'three'
import {waterVisits} from '../src/viento/visits/water.js'
import {paintWaterVisit} from '../src/viento/visits/water-paper.js'
import {waterPose,waterTrack,flukePoint,wing,turtlePaddle} from '../src/viento/visits/water-paths.js'
import {encounters,flightVisits} from '../src/viento/visits/rhythm.js'
import {helmFrame} from '../src/viento/helm-frame.js'
import {projectedKeel} from '../src/viento/visits/anchor.js'

const captures=[[.28,.48,.71],[.31,.46,.62],[.31,.653,.74],[.19,.46,.77],[.31,.49,.72]]
const cue=(index,progress,extra={})=>{
  const duration=encounters.water[index][1]
  return Object.freeze({index,progress,elapsed:duration*progress,duration,medium:'water',
    boatX:.5,boatY:.63,boatWidth:.28,roll:.055,steer:.24,pass:'behind',weight:1,...extra})
}
const actor=(index,p)=>waterPose(cue(index,p),16/9).animals[0]
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' versus '+b)

test('the water score respects the canal reveal, solo voyage, motion setting and landfall',()=>{
  const clock=flightVisits(),track=waterTrack()
  for(const restriction of [{solo:true},{reveal:{index:2}},{still:true},{leg:'arrive'},{trial:{}}]){
    const j=Object.freeze({medium:'water',leg:'choose',...restriction})
    for(let k=0;k<120;k++)assert.equal(clock(.1,j),null)
  }
  assert.equal(track(null,1),null)
  assert.equal(track(cue(2,.3,{medium:'air'}),1),null)
  assert.equal(track(cue(0,.3,{weight:0}),1),null)
  const first=track(cue(3,.26,{boatX:.23}),1)
  const next=track(cue(3,.51,{boatX:.76}),1)
  assert.equal(first.dir,next.dir)
  track(null,1)
  assert.equal(track(cue(3,.26,{boatX:.76}),1).dir,-first.dir)
})

test('the mullet split around the hull, rejoin, and take turns breaking the surface',()=>{
  const school=p=>waterPose(cue(0,p),16/9).animals
  const width=fish=>Math.max(...fish.map(a=>a.y))-Math.min(...fish.map(a=>a.y))
  const mid=school(.48)
  assert.equal(mid.length,9)
  assert.ok(mid.some(a=>a.y<.59)&&mid.some(a=>a.y>.69))
  assert.ok(width(mid)>width(school(.12))+.04)
  assert.ok(width(mid)>width(school(.88))+.04)
  assert.ok(school(.28)[1].height>.35&&school(.478)[6].height>.35&&school(.716)[5].height>.35)
})

test('wood stork feet touch the water together, leave rings and lift clear again',()=>{
  const approach=actor(1,.296),contact=actor(1,.46),exit=actor(1,.71)
  for(const toe of contact.toes)close(toe.y+contact.height,0)
  assert.ok(approach.toes.every(toe=>toe.y+approach.height>.28))
  assert.ok(exit.toes.every(toe=>toe.y+exit.height>.65))
  assert.ok(contact.rings.length>=2&&exit.rings.length===0)
  assert.ok(exit.power>contact.power)
  assert.notDeepEqual(wing(approach,1,1,0),wing(exit,1,1,0))
})

test('the humpback exhales before raising the notched flukes, the turtle breathes and the pelican folds before entry',()=>{
  const breath=actor(2,.287),tail=actor(2,.74)
  assert.ok(breath.blow>.98&&breath.fluke===0)
  assert.ok(tail.fluke>.99&&tail.blow===0&&tail.height<0)
  const notch=flukePoint(tail,1,0,0),tip=flukePoint(tail,1,1,0)
  assert.ok(tip[1]>notch[1]+.3)
  for(const side of [-1,1])for(const t of [.488,.961])assert.ok(flukePoint(actor(2,t),side,1,0)[1]<0)
  const turtle=actor(3,.445)
  assert.ok(turtle.breath>.98&&actor(3,.8).breath===0)
  assert.notDeepEqual(turtlePaddle(turtle,1,1),turtlePaddle(actor(3,.54),1,1))
  const glide=actor(4,.31),entry=actor(4,.49),float=actor(4,.72)
  assert.ok(glide.height>1&&entry.height<0&&float.height>-.07)
  assert.ok(glide.fold===0&&entry.fold===1&&entry.pitch<-.92)
  assert.ok(entry.splash>.7&&entry.rings.length>=2&&float.splash===0)
})

test('two reusable Three meshes use the current camera and the physical lagoon plane without changing the boat',()=>{
  const scene=new Scene(),boat=new Group(),hull=new Group(),bow=new Group()
  scene.add(boat);boat.add(hull);hull.add(bow)
  bow.name='BowGrip';bow.position.set(.14,.046,0);hull.scale.setScalar(11.4)
  const apply=waterVisits(scene),project=projectedKeel(hull)
  apply(null);assert.equal(scene.children.length,1)
  let skin,wash
  for(const [w,profile] of [[16/9,0],[390/844,1],[16/9,1]]){
    const frame=helmFrame(w,profile),cam=new PerspectiveCamera(frame.fov,w,.08,123)
    cam.position.set(0,frame.rise*frame.distance+.063,frame.distance)
    cam.lookAt(0,cam.position.y-frame.distance*Math.tan(frame.tilt),0)
    boat.position.y=.063;boat.scale.setScalar(frame.scale)
    const start=boat.position.clone(),heading=cam.quaternion.clone()
    for(const [index,times] of captures.entries()){
      for(const progress of times){
        const data=Object.freeze(project(cue(index,progress,{weight:.79}),cam))
        apply(data,cam,boat)
        const root=scene.children[1],objects=root.children
        assert.equal(root.visible,true);assert.equal(objects.length,2)
        skin??=objects[0];wash??=objects[1]
        assert.equal(objects[0],skin);assert.equal(objects[1],wash)
        for(const mesh of objects){
          assert.ok(mesh.isMesh&&mesh.material.depthTest&&!mesh.material.map)
          const {drawRange,attributes}=mesh.geometry
          assert.ok(drawRange.count<=attributes.position.count)
          assert.equal(drawRange.count%3,0)
          for(const attr of Object.values(attributes)){
            const used=attr.array.subarray(0,attr.itemSize*drawRange.count)
            assert.ok(used.every(Number.isFinite))
          }
        }
        close(skin.material.opacity,.79)
        const point=new Vector3(),geometry=skin.geometry
        let visible=0,highest=1
        for(let k=0;k<geometry.drawRange.count;k+=3){
          point.fromBufferAttribute(geometry.attributes.position,k)
          if(point.y<=0)continue
          point.project(cam)
          if(Math.abs(point.x)>1)continue
          highest=Math.min(highest,.5-.5*point.y)
          visible++
        }
        if(!(index===4&&progress===.49))assert.ok(visible>0,'lost visitor '+index+' at '+progress)
        assert.ok(highest>.30,'visitor in the chart label band')
        if(index===1&&progress===.46){
          const attr=wash.geometry.attributes.position
          assert.ok(wash.geometry.drawRange.count>0)
          const samples=[]
          for(let j=0;j<wash.geometry.drawRange.count;j+=9)samples.push(attr.getY(j))
          assert.ok(samples.every(y=>y>=0&&y<.022),'stork ripples above the lagoon')
        }
      }
      apply(null);assert.equal(scene.children[1].visible,false)
    }
    assert.ok(start.equals(boat.position)&&heading.equals(cam.quaternion))
  }
  assert.equal(scene.children.length,2)
})

test('the paper edition clips at the waterline, separates the two shoal layers and restores its ink',()=>{
  let fills=0,clips=0
  const stack=[]
  const finite=(...coordinates)=>assert.ok(coordinates.every(Number.isFinite))
  const c={
    globalAlpha:.88,lineWidth:1,fillStyle:'#abc',strokeStyle:'#def',lineCap:'butt',lineJoin:'miter',
    save(){stack.push([this.globalAlpha,this.lineWidth,this.fillStyle,this.strokeStyle,this.lineCap,this.lineJoin])},
    restore(){[this.globalAlpha,this.lineWidth,this.fillStyle,this.strokeStyle,this.lineCap,this.lineJoin]=stack.pop()},
    beginPath(){},moveTo:finite,lineTo:finite,ellipse:finite,scale:finite,rotate:finite,
    closePath(){},translate:finite,stroke(){},rect:finite,clip(){clips++},
    fill(){assert.ok(this.globalAlpha>=0&&this.globalAlpha<=.88);fills++}
  }
  paintWaterVisit(c,null,390,844)
  assert.equal(fills,0)
  for(const [index,times] of captures.entries())for(const t of times){
    const before=fills
    paintWaterVisit(c,cue(index,t),1280,720)
    assert.ok(fills>before)
    const behind=fills
    paintWaterVisit(c,cue(index,t,{pass:'front'}),1280,720)
    if(index===0&&t===.48)assert.ok(fills>behind)
    if(index!==0)assert.equal(fills,behind)
    assert.equal(stack.length,0)
    assert.equal(c.globalAlpha,.88);assert.equal(c.lineWidth,1)
    assert.equal(c.fillStyle,'#abc');assert.equal(c.strokeStyle,'#def')
  }
  assert.ok(clips>0)
})
