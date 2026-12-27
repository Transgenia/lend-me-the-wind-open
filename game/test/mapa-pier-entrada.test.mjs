import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Raycaster} from 'three'
import lines from '../src/viento/lines.json' with {type:'json'}
const script={"en": {"footsteps": "I heard shoes on the tiles. Nico had run all the way up the aqueduct, with the fan still in his hand.", "join": "“Wait, Lía! I’m coming too. I can hold the map.”"}}
import {blocking,pierStair} from '../src/viento/mooring.js'
import {floor} from '../src/viento/roam.js'
import {paperChild} from '../src/paper-child.js'
import {paperSteps} from '../src/viento/pier-paper.js'

globalThis.window={innerWidth:640}
globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
})})}
const {group,person,V}=await import('../src/art.js')
const {pierTiles}=await import('../src/viento/pier-space.js')
const {walkPose}=await import('../src/viento/acting.js')
delete globalThis.document
delete globalThis.window
const r={x:.08,z:4.45,y:floor(8,.08,4.45)}
const {x,z,run,rise,count}=pierStair
const ground=floor(8,r.x+x,r.z+z)-.078*(x*x+z*z)
const root=group({add(){}}),child=person(root,false,true)
pierTiles(root,true,ground)
const stair=root.getObjectByName('AqueductSteps')
stair.updateWorldMatrix(true,true)
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' versus '+b)

function poseAt(u){
  const film=blocking('come',u,true),p=film.nico,t=u*2*7.692
  child.actor.rotation.set(0,p.angle,0)
  walkPose(child,{r,t,child:'nico',main:false,pose:p,walk:p.walk,speed:Math.abs(p.walk),hasFan:true})
  child.actor.position.set(p.x,ground+.018+p.lift,p.z)
  child.actor.updateMatrix()
  child.fan.rotation.z=1.13+.118*Math.sin(t*1.219)+p.fanTurn
  child.fan.scale.setScalar(.659)
  return film
}

test('The invitation keeps the aqueduct, the fan and the same starting marks for boarding',()=>{
  assert.equal(lines.footsteps,script.en.footsteps)
  assert.equal(lines.join,script.en.join)
  assert.match(lines.footsteps,/shoes on the tiles.*up the aqueduct.*fan still in his hand/)
  assert.match(lines.join,/Wait, Lía!.*coming too.*hold the map/)
  const start=blocking('come',0,true),wait=blocking('wait',1,true),board=blocking('board',0,true)
  assert.ok(!start.nico.shown&&start.lia.shown)
  assert.ok(blocking('come',.115,true).nico.right[1]>1.06)
  assert.ok(blocking('come',.368,true).nico.talk>.25)
  assert.equal(blocking('come',.115,true).stairPitch,0)
  assert.ok(blocking('come',.204,true).stairPitch>.29)
  assert.equal(blocking('come',.475,true).stairPitch,0)
  assert.equal(board.stairPitch,0)
  assert.deepEqual(blocking('come',1,true),wait)
  for(const name of ['lia','nico','ship'])assert.deepEqual(wait[name],board[name])
  for(const u of [0,.12,.246,.34,.73,1]){
    assert.deepEqual(blocking('come',u,true,true),blocking('wait',1,true,true))
  }
})

test('Both shoes plant in tile space and Nico advances only in the direction he faces',()=>{
  const contacts=new Set(),inverse=stair.matrixWorld.clone().invert()
  let previous=null
  for(let j=1670;j<=3510;j++){
    const film=poseAt(j/10000),p=film.nico
    assert.ok(p.shown&&film.ship.visible&&!p.seated&&!p.sit)
    close(p.angle,Math.PI+pierStair.yaw)
    close(child.fan.position.distanceTo(child.hand.position),0)
    if(previous){
      const dx=p.x-previous.x,dz=p.z-previous.z
      assert.ok(dx*Math.cos(p.angle)-dz*Math.sin(p.angle)>=-1e-8)
      assert.ok(dx<=1e-8&&p.lift>=previous.lift-1e-8)
      close(film.target,previous.target)
      close(film.pierWidth,previous.pierWidth)
    }
    previous={...p,target:film.target,pierWidth:film.pierWidth}
    let supported=false
    for(const [index,mark] of p.entry.foot.entries()){
      const bones=child.actor.children,b=index?8:1
      close(bones[b].scale.y-.017,.218)
      close(bones[b+1].scale.y-.017,.211)
      const shoe=bones[b+4].position.clone().applyMatrix4(child.actor.matrix).applyMatrix4(inverse)
      const tile=Math.round(mark.s/run)
      if(Math.abs(mark.s-tile*run)<1e-8&&Math.abs(mark.y+tile*rise)<1e-8){
        close(shoe.x,tile*run-.82*(index?.045:-.003))
        close(shoe.y,.82*.061-tile*rise)
        close(shoe.z,(index?-1:1)*.82*.102)
        contacts.add(tile);supported=true
      }
    }
    assert.ok(supported)
  }
  assert.equal(contacts.size,count+1)
  close(previous.x,x);close(previous.z,z);close(previous.lift,0)
})

test('The aqueduct cheek reveals the fan first and the face next on mobile and desktop',()=>{
  const ray=new Raycaster()
  for(const aspect of [390/844,16/9])for(const side of [false,true]){
    for(const [u,fanVisible,headVisible] of [[.08,false,false],[.115,true,false],[.153,true,true]]){
      const film=poseAt(u),cam=new PerspectiveCamera(side?35:40,aspect,.08,123)
      const aim=V(film.target,r.y+.714,.424),yaw=(side?-.25:.021)+film.pan,pitch=.235+(side?film.stairPitch:0)
      const d=Math.max(film.distance,film.pierWidth/aspect)*(aspect<.82?1.13:1)
      cam.position.set(d*Math.sin(yaw)*Math.cos(pitch),d*Math.sin(pitch),d*Math.cos(yaw)*Math.cos(pitch)).add(aim)
      cam.lookAt(aim);cam.updateMatrixWorld()
      const eye=child.head.getWorldPosition(V())
      const fanTip=child.fan.localToWorld(V(.35,0,0))
      const visible=point=>{
        ray.set(cam.position,point.clone().sub(cam.position).normalize())
        ray.far=point.distanceTo(cam.position)-.0001
        return ray.intersectObject(stair,true).length===0
      }
      assert.equal(visible(fanTip),fanVisible)
      assert.equal(visible(eye.clone().add(V(0,.168,0))),headVisible)
      for(const p of [eye,fanTip,V(film.lia.x,r.y+.96,film.lia.z)]){
        const screen=p.clone().project(cam)
        assert.ok(Math.abs(screen.x)<.94&&Math.abs(screen.y)<.94)
      }
    }
  }
  pierTiles(root,false,ground)
  assert.equal(stair.visible,false)
  pierTiles(root,true,ground)
  assert.equal(root.getObjectByName('AqueductSteps'),stair)
  assert.equal(root.children.filter(o=>o.name==='AqueductSteps').length,1)
})

test('Paper shoes share the same contacts through the ascent, with no sliding across a tile',()=>{
  const scale=.83,steps=paperSteps({x:745,groundY:444},scale,1280)
  const noop=()=>{},context={save:noop,restore:noop,scale:noop,translate:noop,rotate:noop}
  const fixed=new Map()
  let stage,step,p,t,leg
  function line(color,size,hx,hy,kx,ky,ax,ay){
    if(color!=='#173649')return
    close(Math.hypot(kx-hx,ky-hy),12.8)
    close(Math.hypot(ax-kx,ay-ky),12.1)
    const foot=stage.foot[leg],tile=Math.round(foot.s/run)
    if(Math.abs(foot.s-tile*run)<1e-8&&Math.abs(foot.y+tile*rise)<1e-8){
      const id=leg+'/'+tile,x=step.x-ax*scale,y=step.y+(ay+6)*scale
      const prior=fixed.get(id)
      if(prior){close(x,prior.x);close(y,prior.y)}
      fixed.set(id,{x,y})
    }
    leg++
  }
  const draw=paperChild(context,{begin:noop,end:noop,cut:noop,fan:noop,oval:noop,line},()=>t)
  for(let i=1670;i<=3510;i++){
    p=blocking('come',i/10000,true).nico
    stage=p.entry;step=steps.project(stage);leg=0;t=i/10000*15.384
    draw(step.x,step.y,scale,true,-1,p.walk,[11,-31],0,{
      pierFeet:step.feet,duck:p.bend+.144*Math.abs(stage.walk),lean:-p.lean,fan:true
    })
    assert.equal(leg,2)
  }
  assert.equal(fixed.size,9)
})
