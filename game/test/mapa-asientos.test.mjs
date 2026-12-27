import {test} from 'node:test'
import assert from 'node:assert/strict'
import {blocking,dockScale} from '../src/viento/mooring.js'
import {paperRoll,paperSeat,seatAt,seatOn} from '../src/viento/seats.js'
import {gestureNames} from '../src/idle-poses.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`)
test('The children take their own steps, sit after landing and stand before leaving the fold',()=>{
  for(const kind of ['board','leave','arrival']){
    const previous={}
    for(let frame=0;frame<=1200;frame++){
      const {lia,nico,ship}=blocking(kind,frame/1200)
      for(const firstLia of [true,false]){
        const {lia:l,nico:n}=blocking(kind,frame/1200,false,false,firstLia)
        assert.ok(Math.hypot(n.x-l.x,n.z-l.z,n.lift-l.lift)>.6,'A clear step for both siblings')
      }
      for(const actor of [lia,nico]){
        const right=actor===nico,support=seatAt(right)
        assert.ok(actor.sit>=0&&actor.sit<=1)
        if(frame)assert.ok(Math.abs(previous[right]-actor.sit)<.025)
        previous[right]=actor.sit
        if(!actor.sit)continue
        close(actor.seated,1)
        close(actor.x,ship.x+dockScale*support.x)
        close(actor.z,ship.z+dockScale*support.z)
        close(actor.lift,ship.y+dockScale*support.y)
        assert.equal(Math.cos(actor.angle)<0,right)
      }
    }
    for(const still of [false,true]){
      const end=blocking(kind,1,false,still)
      for(const actor of [end.lia,end.nico])assert.equal(actor.sit,kind==='arrival'?0:1)
    }
  }
  const invitation=blocking('board',.24)
  assert.equal(invitation.lia.sit,1)
  assert.equal(invitation.nico.sit,0)
  assert.equal(blocking('arrival',0,true).nico.shown,false)
})

test('The paper edition follows the hull seam through steering and rocking',()=>{
  for(const k of [.47,1,3.25])for(const nico of [false,true])for(let i=0;i<100;i++){
    const angle=paperRoll(i/20,.32*Math.sin(i*.14))
    const {x,y}=paperSeat(nico,k,angle)
    const u=(x*Math.cos(angle)+y*Math.sin(angle))/k
    const v=(-x*Math.sin(angle)+y*Math.cos(angle))/k
    const fraction=u/(nico?62:-59)
    assert.ok(fraction>.45&&fraction<.62)
    close(v,-12-23*fraction)
  }
})

test('Every seated gesture stays on the folded edge and leaves both shoes outside the hull',async()=>{
  // Use the actual Three meshes in Node. Only the glow texture needs a
  // canvas, and its pixels have no bearing on the contact measurements.
  globalThis.window={innerWidth:640}
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  const {T,V}=await import('../src/viento/craft.js')
  const {cast}=await import('../src/art.js')
  const {walkPose}=await import('../src/viento/acting.js')
  const scene=new T.Scene(),{lia,nico,hull,bow}=cast(scene,true)
  delete globalThis.window
  delete globalThis.document
  const folds=hull.children.filter(m=>m.isMesh&&m.geometry.attributes.position.count===3)
    .map(m=>new T.Triangle(...[0,1,2].map(i=>V().fromBufferAttribute(m.geometry.attributes.position,i))))
  assert.ok(folds.length>=10)
  const pos=V(),hit=V(),ray=new T.Ray(V(),V(0,0,-1))
  hull.scale.setScalar(11.4)
  hull.position.set(.83,.247,-.56)
  for(const child of [lia,nico]){
    const right=child===nico,seat=seatAt(right)
    for(let id=0;id<gestureNames.length;id++)for(const progress of [0,.23,.47,.69,.9]){
      const t=4*progress
      hull.rotation.set(.07*Math.cos(t),-.23,.11*Math.sin(t))
      const idle={lia:id,nico:id,weight:progress?1:0,progress,aboard:true}
      walkPose(child,{r:{idle},t,speed:0,main:!right,hasFan:right,flying:true,child:right?'nico':'lia'})
      child.actor.scale.multiplyScalar(.966)
      seatOn(hull,right,child.actor.position)
      child.actor.quaternion.copy(hull.quaternion)
      child.actor.rotateY(seat.yaw)
      scene.updateMatrixWorld(true)
      const pivot=hull.worldToLocal(child.actor.getWorldPosition(V()))
      assert.ok(folds.some(f=>f.closestPointToPoint(pivot,hit).distanceTo(pivot)<1e-7))
      close(V(0,.47,0).applyMatrix4(child.body.matrix).y,.087)
      if(right)close(nico.fan.position.distanceTo(nico.hand.position),0)
      for(const k of [5,12]){
        const shoe=child.actor.children[k]
        assert.ok(shoe.position.x>.09&&shoe.position.y<0,gestureNames[id])
        let count=0
        shoe.traverse(piece=>{
          if(!piece.isMesh)return
          const vertices=piece.geometry.attributes.position
          const local=hull.matrixWorld.clone().invert().multiply(piece.matrixWorld)
          count+=vertices.count
          for(let n=0;n<vertices.count;n++){
            pos.fromBufferAttribute(vertices,n).applyMatrix4(local)
            ray.origin.set(pos.x,pos.y,.24)
            for(const face of folds){
              if(ray.intersectTriangle(face.a,face.b,face.c,false,hit)){
                assert.ok(pos.z>=hit.z-1e-6,gestureNames[id]+' clips a shoe through the paper')
              }
            }
          }
        })
        assert.ok(count>0)
      }
    }
  }
  // Same rig returns to the courtyard. The held bow remains an exact mark.
  hull.scale.setScalar(1.55)
  hull.position.set(.02,.031,0)
  hull.quaternion.identity()
  lia.actor.quaternion.identity()
  const mark=bow.getWorldPosition(V())
  lia.pose(-.09,.71,1,0,mark,0,false)
  close(lia.hand.getWorldPosition(V()).distanceTo(mark),0)
})
