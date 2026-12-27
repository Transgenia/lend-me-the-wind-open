import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,PerspectiveCamera,Vector3,Matrix4} from 'three'
import {starVisits} from '../src/viento/visits/stars.js'
import {paintStarVisit} from '../src/viento/visits/stars-paper.js'
import {visitTrack,visitPose,visitLight,wingPoint} from '../src/viento/visits/stars-paths.js'
import {projectedKeel} from '../src/viento/visits/anchor.js'
import {helmFrame} from '../src/viento/helm-frame.js'

const lengths=[6.6,7.4,7.8,7.1,8.4]
const cue=(index,progress,options={})=>Object.freeze({
  index,progress,elapsed:progress*lengths[index],duration:lengths[index],weight:1,
  boatX:.5,boatY:.63,boatWidth:.28,roll:.035,steer:.3,pass:'behind',...options
})
const close=(a,b,epsilon=1e-7)=>assert.ok(Math.abs(a-b)<epsilon,a+' versus '+b)

test('a visitor keeps the same side when the boat steers across centre, then releases the stage',()=>{
  for(let index=0;index<5;index++){
    const track=visitTrack()
    assert.equal(track(null),null)
    const a=track(cue(index,.1,{boatX:.18}),1.7)
    const b=track(cue(index,.6,{boatX:.82}),1.7)
    assert.equal(a.side,1);assert.equal(b.side,1)
    assert.equal(track(cue(index,.7,{weight:0}),1.7),null)
    assert.equal(track(cue(index,.03,{boatX:.82}),1.7).side,-1)
    const shape=visitPose(cue(index,.42),1.7)
    const steer=visitPose(cue(index,.42,{steer:-1}),1.7)
    assert.notDeepEqual([shape.x,shape.y,shape.bank,shape.yaw],[steer.x,steer.y,steer.bank,steer.yaw])
  }
})

test('comet and manta travel beneath the paper hull and leave a glimmer with the actual roll',()=>{
  for(const index of [0,4])for(const aspect of [390/844,16/9])for(const x of [.164,.50,.838]){
    const side=x>.5?-1:1,track=visitTrack()
    const progress=.5-(x-.5)/(2*side*(index===4?.622:.591))
    const f=track(cue(index,progress,{boatX:x,roll:-.091}),aspect)
    close(f.x,x);close(f.near,1)
    assert.ok(f.y>f.by)
    const g=[],positions=[]
    visitLight(f,{
      glow(...args){g.push(args)},
      line(a,b,c,d){positions.push([a,b],[c,d])},
      pin(a,b){positions.push([a,b])}
    },true)
    assert.equal(g.length,1)
    close(g[0][4],-.091);assert.ok(g[0][6]>.18)
    for(const [a,b] of positions){
      assert.ok(Math.abs(a-x)<.59*f.bw)
      assert.ok(b>=f.by-.012*f.s&&b<f.by+.083*f.s)
    }
    const departing=track(cue(index,Math.min(1,progress+.108),{boatX:x}),aspect)
    const after=[]
    visitLight(departing,{glow(...args){after.push(args)},line(){},pin(){}},true)
    assert.ok(after[0][6]>.17)
  }
})

test('two stellar cores converge once, gently expand and dissipate without a frame-long flash',()=>{
  let lastGap=1,burst=0,lastTint=0,peak=0
  for(let i=0;i<=360;i++){
    const f=visitPose(cue(2,i/360),16/9)
    const gap=Math.hypot(f.dx,f.dy/.67)
    assert.ok(gap<=lastGap+1e-8)
    assert.ok(f.burst>=burst&&f.burst<=1)
    assert.ok(Math.abs(f.tint-lastTint)<.021)
    if(f.u>.53){close(f.pair,0);close(gap,0)}
    peak=Math.max(peak,f.tint)
    lastGap=gap;burst=f.burst;lastTint=f.tint
  }
  close(lastTint,0);close(burst,1);close(peak,1)
})

test('the saucer nods twice, the scout unfolds, and the rays of the manta flex away from its spine',()=>{
  const nod=p=>visitPose(cue(1,p),1).nod
  assert.ok(nod(.44)>nod(.36)&&nod(.44)>nod(.528))
  assert.ok(nod(.56)>nod(.528)&&nod(.56)>nod(.7))
  const wings=p=>visitPose(cue(3,p),1).wings
  close(wings(.07),0);close(wings(.5),1);close(wings(.95),0)
  const a=visitPose(cue(4,.25),1),b=visitPose(cue(4,.44),1)
  for(const back of [0,1]){
    const left=wingPoint(a,-1,0,back),right=wingPoint(a,1,0,back)
    left.forEach((value,k)=>close(value,right[k]))
  }
  assert.ok(Math.abs(wingPoint(a,1,1,0)[2]-wingPoint(b,1,1,0)[2])>.22)
})

test('real Three projections stay below destinations, behind the cast, and inside two reusable draw buffers',()=>{
  const scene=new Scene(),boat=new Group(),hull=new Group(),bow=new Group()
  bow.name='BowGrip';bow.position.set(.14,.046,0)
  hull.add(bow);boat.add(hull);scene.add(boat)
  hull.scale.setScalar(11.4)
  const project=projectedKeel(hull),draw=starVisits(scene)
  draw(null)
  assert.equal(scene.children.length,1)
  const signatures=new Set(),pt=new Vector3(),m=new Matrix4()
  let skin,glints
  for(const aspect of [390/844,16/9,2.2])for(const side of [0,1]){
    const fr=helmFrame(aspect,side)
    const cam=new PerspectiveCamera(fr.fov,aspect,.08,123)
    const span=fr.distance*Math.tan(fr.fov*Math.PI/360)*aspect
    for(const x of [-.92,0,.92]){
      cam.position.set(.25*span*x,fr.rise*fr.distance+.063,fr.distance)
      cam.lookAt(cam.position.x,cam.position.y-fr.distance*Math.tan(fr.tilt),0)
      boat.position.set(.97*span*x,.063,0)
      boat.rotation.set(.03,-.05+.29*side,.051);boat.scale.setScalar(fr.scale)
      const boatStart=boat.position.clone(),camStart=cam.quaternion.clone()
      for(let index=0;index<5;index++){
        draw(null,cam,boat)
        for(const t of [.03,.16,.24,.34,.42,.5,.56,.69,.78,.9,.98]){
          const mark=Object.freeze(project(cue(index,t,{weight:.72}),cam))
          draw(mark,cam,boat)
          scene.updateMatrixWorld()
          const root=scene.children[1]
          assert.equal(root.visible,true)
          assert.equal(root.children.length,2)
          const [solid,light]=root.children
          skin??=solid.geometry;glints??=light.geometry
          assert.equal(solid.geometry,skin);assert.equal(light.geometry,glints)
          for(const item of root.children){
            assert.ok(item.isMesh&&item.material.isMeshBasicMaterial)
            assert.equal(item.material.depthTest,true)
            close(item.material.opacity,.72)
            const {drawRange,attributes}=item.geometry
            assert.ok(drawRange.count>0&&drawRange.count<=attributes.position.count)
            assert.equal(drawRange.count%3,0)
            for(const attr of Object.values(attributes)){
              assert.ok(attr.array.subarray(0,drawRange.count*attr.itemSize).every(Number.isFinite))
            }
          }
          if(t===.42)signatures.add(skin.drawRange.count)
          m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(solid.matrixWorld)
          let low=Infinity,high=-Infinity
          for(let k=0;k<skin.drawRange.count;k+=3){
            pt.fromBufferAttribute(skin.attributes.position,k)
            low=Math.min(low,pt.z);high=Math.max(high,pt.z)
            pt.applyMatrix4(m)
            const px=.5+.5*pt.x,py=.5-.5*pt.y
            assert.ok(py>.365&&py<.829,'visitor in label or control band')
            if(Math.abs(px-mark.boatX)<.35*mark.boatWidth)assert.ok(py>mark.boatY-.078,'visitor in front of the children')
          }
          assert.ok(high-low>.015,'flat geometry')
        }
        assert.ok(boat.position.equals(boatStart)&&cam.quaternion.equals(camStart))
      }
    }
  }
  assert.equal(signatures.size,5)
  draw(null)
  assert.equal(scene.children.length,2)
  assert.equal(scene.children[1].visible,false)
})

test('the illustrated edition draws its two layers in CSS coordinates and restores the original ink',()=>{
  let calls=0,paperForms=0
  const stack=[]
  const finite=(...args)=>{if(!args.every(Number.isFinite))assert.fail('bad canvas coordinate')}
  const c={
    globalCompositeOperation:'source-over',globalAlpha:.77,fillStyle:'#123',strokeStyle:'#345',lineWidth:1,
    save(){stack.push([this.globalAlpha,this.globalCompositeOperation,this.fillStyle,this.strokeStyle,this.lineWidth])},
    restore(){[this.globalAlpha,this.globalCompositeOperation,this.fillStyle,this.strokeStyle,this.lineWidth]=stack.pop()},
    translate:finite,scale:finite,rotate:finite,moveTo:finite,lineTo:finite,ellipse:finite,
    createRadialGradient(...args){finite(...args);return {addColorStop(){}}},
    fillRect:finite,beginPath(){},closePath(){},stroke(){},
    fill(){
      assert.ok(this.globalAlpha>=0&&this.globalAlpha<=.77)
      if(this.globalCompositeOperation==='source-over')paperForms++
      calls++
    }
  }
  paintStarVisit(c,null,1280,720)
  assert.equal(calls,0)
  for(const [w,h] of [[390,844],[1280,720]])for(let index=0;index<5;index++){
    for(const t of [.12,.31,.46,.54,.72,.86]){
      const previous=paperForms
      paintStarVisit(c,cue(index,t,{weight:.91}),w,h)
      assert.ok(paperForms>previous)
      const back=paperForms
      paintStarVisit(c,cue(index,t,{weight:.91,pass:'front'}),w,h)
      assert.equal(back,paperForms)
      assert.equal(stack.length,0)
      assert.equal(c.globalAlpha,.77)
      assert.equal(c.globalCompositeOperation,'source-over')
      assert.equal(c.fillStyle,'#123');assert.equal(c.strokeStyle,'#345')
    }
  }
})
