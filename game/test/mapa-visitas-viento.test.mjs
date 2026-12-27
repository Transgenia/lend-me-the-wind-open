import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,PerspectiveCamera,Vector3} from 'three'
import {airVisits} from '../src/viento/visits/air.js'
import {paintAirVisit} from '../src/viento/visits/air-paper.js'
import {airMotion,approachSide,brushTime,paperTip,ribbonAt} from '../src/viento/visits/air-paths.js'
import {projectedKeel,paperKeel} from '../src/viento/visits/anchor.js'
import {helmFrame} from '../src/viento/helm-frame.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} ≠ ${b}`)
const visit=(index,progress,weight=1)=>{
  const duration=[7.8,8.8,5.8,7.4,8.4][index]
  return {index,progress,duration,elapsed:progress*duration,weight,steer:.28}
}
function world(aspect,side,offset){
  const f=helmFrame(aspect,side)
  const scene=new Scene(),cam=new PerspectiveCamera(f.fov,aspect,.08,123)
  const boat=new Group(),hull=new Group(),bow=new Group()
  const span=f.distance*Math.tan(f.fov*Math.PI/360)*aspect
  scene.add(boat);boat.add(hull);hull.add(bow)
  bow.name='BowGrip';bow.position.set(.14,.046,0)
  hull.scale.setScalar(11.4)
  boat.position.set(offset*span*.97,.035,-.043)
  boat.rotation.set(.029,.275*side-.123,.074)
  boat.scale.setScalar(f.scale)
  const x=span*.25*offset,y=f.rise*f.distance+.035
  cam.position.set(x,y,f.distance)
  cam.lookAt(x,y-f.distance*Math.tan(f.tilt),0)
  return {scene,cam,boat,hull,bow,play:airVisits(scene),anchor:projectedKeel(hull)}
}

test('A real kite corner brushes the open end of the rolled hull, then banks away',()=>{
  for(const aspect of [.49,1,16/9,2.34])for(const side of [0,1])for(const offset of [-.91,.87]){
    const {scene,cam,boat,hull,bow,play,anchor}=world(aspect,side,offset)
    const sign=offset>0?-1:1,corner=bow.position.clone()
    corner.x*=sign
    let contact
    const positions=[]
    for(const p of [brushTime-.028,brushTime,brushTime+.028]){
      play(Object.freeze(anchor(visit(0,p),cam)),cam,boat)
      contact=hull.localToWorld(corner.clone())
      positions.push(scene.getObjectByName('Kite wingtip').getWorldPosition(new Vector3()))
    }
    close(positions[1].distanceTo(contact),0)
    const [before,at,after]=positions.map(v=>v.project(cam))
    assert.ok(sign*(at.x-before.x)<0&&sign*(after.x-at.x)>0)
    assert.ok(at.y>before.y&&after.y>at.y)
    play(null,cam,boat)
    assert.equal(scene.getObjectByName('On the wind').visible,false)
  }
})

test('The paper wingtip uses the actual asymmetrical fold, including both roll angles',()=>{
  for(const [w,h] of [[390,844],[1728,996]])for(const sign of [1,-1]){
    const select=approachSide(),x=w*(sign>0?.24:.76),y=h*.61,inner=-.038,outer=.132
    const drop=12,width=Math.min(w*.28,h*.495)
    const cue=paperKeel(visit(0,brushTime),w,h,x,y,outer,inner,drop,width)
    const tip=paperTip(cue,w/h,sign),m=airMotion(cue,w/h,sign)
    const a=inner+outer,px=sign>0?62:-59
    close(m.x*h,x-drop*Math.sin(outer)+(px*Math.cos(a)+35*Math.sin(a))*width/124)
    close(m.y*h,y+drop*Math.cos(outer)+(px*Math.sin(a)-35*Math.cos(a))*width/124)
    close(m.x,tip.x);close(m.y,tip.y)
    ribbonAt(m,0).forEach((v,i)=>close(v,[.46,-.666,0][i]))
    assert.equal(select(cue),sign)
    assert.equal(select({...cue,progress:.62,boatX:1-cue.boatX}),sign)
    select(null)
    assert.equal(select({...cue,boatX:1-cue.boatX}),-sign)
  }
})

test('Distant traffic stays behind the ports. Birds split and the seeds rise with the slipstream',()=>{
  const {scene,cam,boat,anchor,play}=world(16/9,0,0)
  for(const id of [1,2]){
    play(anchor(visit(id,.46),cam),cam,boat)
    const name=id===1?'Valley plane':'Shooting star'
    const obj=scene.getObjectByName(name)
    assert.ok(cam.worldToLocal(obj.getWorldPosition(new Vector3())).z<-19)
  }
  const sample=(id,p)=>airMotion(anchor(visit(id,p),cam),cam.aspect,1)
  const [over,under]=sample(3,.55)
  assert.ok(under.y-over.y>.19&&under.depth!==over.depth)
  assert.ok(sample(4,.5)[0].y>sample(4,.88)[0].y+.14)
  assert.ok(sample(2,.755).trail>sample(2,.755).spark)
})

test('All five cast members reuse finite geometry and fade without changing the camera or helm',()=>{
  const {scene,cam,boat,anchor,play}=world(.5,1,-.34)
  const stage=scene.getObjectByName('On the wind')
  const prior=[...boat.position,...boat.quaternion,...boat.scale,...cam.position,...cam.quaternion]
  const seen=new Set()
  for(let pass=0;pass<2;pass++)for(let id=0;id<5;id++)for(let n=1;n<=12;n++){
    const cue=Object.freeze(anchor(visit(id,n/13,.64),cam))
    play(cue,cam,boat);scene.updateMatrixWorld()
    let draws=0,triangles=0
    stage.traverseVisible(o=>{
      assert.ok(o.matrixWorld.elements.every(Number.isFinite))
      assert.ok(!o.isLight&&!o.isSprite)
      if(!o.isMesh)return
      assert.ok(o.material.depthTest&&!o.material.isShaderMaterial)
      assert.ok(o.material.opacity>=0&&o.material.opacity<=cue.weight)
      const position=o.geometry.getAttribute('position')
      assert.ok(position.array.every(Number.isFinite))
      draws++;triangles+=(o.geometry.index?.count??position.count)/3
      if(!pass)seen.add(o.geometry)
      else assert.ok(seen.has(o.geometry))
    })
    assert.ok(draws<=8&&triangles<1800)
    assert.deepEqual([...boat.position,...boat.quaternion,...boat.scale,...cam.position,...cam.quaternion],prior)
  }
  play(anchor(visit(0,.5,0),cam),cam,boat)
  assert.equal(stage.visible,false)
})

test('Paper visits stay behind the crew, restore the drawing state and respect cancellation',()=>{
  const stack=[],finite=(...a)=>assert.ok(a.every(Number.isFinite))
  const gradient=(...p)=>{finite(...p);return {addColorStop(){}}}
  let marks=0
  const ctx={globalAlpha:.94,beginPath(){},closePath(){},moveTo:finite,lineTo:finite,
    translate:finite,scale:finite,rotate:finite,ellipse:finite,quadraticCurveTo:finite,
    createRadialGradient:gradient,createLinearGradient:gradient,
    save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},
    fill(){assert.ok(this.globalAlpha<=.47);marks++},stroke(){this.fill()}}
  for(const [w,h] of [[390,844],[1728,996]])for(let i=0;i<5;i++){
    marks=0
    const cue=Object.freeze(paperKeel(visit(i,.48,.5),w,h,w*.5,h*.63,.04,-.03,8,w*.27))
    paintAirVisit(ctx,cue,w,h)
    const count=marks
    assert.ok(count>0)
    paintAirVisit(ctx,{...cue,pass:'front'},w,h)
    paintAirVisit(ctx,{...cue,weight:0},w,h)
    paintAirVisit(ctx,null,w,h)
    assert.equal(marks,count);close(ctx.globalAlpha,.94);assert.equal(stack.length,0)
  }
})
