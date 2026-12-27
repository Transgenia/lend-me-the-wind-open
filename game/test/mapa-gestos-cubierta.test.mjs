import test from 'node:test'
import assert from 'node:assert/strict'
import {deckNames,deckPose} from '../src/deck-poses.js'
import {idlePose,gestureNames} from '../src/idle-poses.js'
import {paperChild} from '../src/paper-child.js'

// Use the actual cast. Node only needs a canvas shim for the glow texture.
globalThis.window={innerWidth:640}
globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
})})}
const {group,person,V}=await import('../src/art.js')
delete globalThis.document
delete globalThis.window
const scene=group({add(){}})
const cast={lia:person(scene,true,true),nico:person(scene,false,true)}
const names=Object.keys(cast)
const cue=(index,progress,weight=1)=>Object.freeze({index,progress,weight,duration:3.11})
const envelope=(name,m)=>Object.freeze({lia:null,nico:null,[name]:m})
const smooth=u=>u>=1?1:u*u*(3-2*u)
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' versus '+b)
const oldCue=Object.freeze({lia:0,nico:1,progress:.46,weight:1,aboard:true})

function play(name,deck,{idle=null,seated=1,still=false,t=0,steer=0,fan=name==='nico'}={}){
  const a=cast[name],big=name==='lia'
  const reach=seated?(big?V(.236,.528+.013*Math.sin(1.64*t),.16):V(.243,.60,.12)):
    fan?V(.238,.57,.145):null
  a.pose(0,t,0,seated?0:.46,null,0,false,reach,null,false,{
    natural:true,flying:!!seated,still,seated,deck,idle,hasFan:fan,
    bodyTilt:.025*Math.sin(1.66*t)+.041*steer,headTilt:.025,headYaw:big?.43:-.39
  })
  a.head.updateMatrix()
  a.fan.rotation.y=-.39
  a.fan.rotation.z=.164+.17*Math.sin(1.79*t)+(a.fan.userData.idleTilt||0)
  a.fan.updateMatrix()
  return a
}

test('32 seated gestures per child remain distinct, independent of the 24 long idle performances',()=>{
  assert.equal(deckNames.length,32)
  assert.equal(new Set([...deckNames,...gestureNames]).size,56)
  for(const name of names){
    const paths=new Set()
    for(const index of deckNames.keys()){
      const track=[]
      for(const u of [.16,.29,.34,.48,.61,.73,.84]){
        const part=cue(index,u),deck=envelope(name,part)
        const pose=deckPose(deck,name,1),weak=deckPose(cue(index,u,.29),name,1)
        assert.deepEqual(pose,deckPose(part,name,1))
        assert.equal(deckPose(deck,name==='lia'?'nico':'lia',1),null)
        assert.equal(deckPose(deck,name,0),null)
        assert.equal(deckPose(cue(index,u,0),name,1),null)
        assert.deepEqual(idlePose(oldCue,name,1,name==='nico',deck),idlePose(oldCue,name,1))
        for(const key of ['tilt','nod','yaw','roll','twist','close','mouth','fan']){
          close(weak[key],.29*pose[key])
        }
        const actor=play(name,deck)
        for(const obj of [actor.body,actor.head,actor.freeHand,actor.hand,actor.actor.children[5],actor.actor.children[12]]){
          obj.updateMatrix()
          for(const value of obj.matrix.elements)track.push(value.toFixed(2))
        }
      }
      paths.add(track.join())
    }
    assert.equal(paths.size,32)
  }
})

test('Seat, shoe and knee contacts stay on their marks through the entire motion and on either tack',()=>{
  for(const name of names)for(const steer of [-1,0,1])for(const index of deckNames.keys()){
    const last=[]
    for(let j=0;j<=240;j++){
      const u=j/240,w=smooth(u/.13)*smooth((1-u)/.17)*(1-.27*Math.abs(steer))
      const deck=envelope(name,cue(index,u,w))
      const t=.24+steer*1.87+index*.71+u*2.37
      const actor=play(name,deck,{steer,t}),bones=actor.actor.children
      const hip=V(0,.47,0).applyMatrix4(actor.body.matrix)
      close(hip.x,0);close(hip.y,.087);close(hip.z,0)
      for(const i of [1,8]){
        close(bones[i].scale.y-.017,.218)
        close(bones[i+1].scale.y-.017,.211)
        close(bones[i+2].scale.y-.017,.211)
        close(bones[i+3].scale.y-.017,.201)
      }
      for(const i of [1,2,3,4,5,6,8,9,10,11,12,13]){
        const pos=bones[i].position
        if(last[i])assert.ok(pos.distanceTo(last[i])<.041,deckNames[index]+' / bone '+i+' / '+j)
        last[i]=pos.clone()
      }
      const face=V().applyMatrix4(actor.head.matrix).applyMatrix4(actor.body.matrix)
      assert.ok(face.distanceTo(actor.freeHand.position)>.185)
      if(name==='nico'){
        close(actor.fan.position.distanceTo(actor.hand.position),0)
        for(const angle of [-1.1,0,1.1])for(const len of [.084,.196,.35]){
          const tip=V(len*Math.cos(angle),len*Math.sin(angle),.012).applyMatrix4(actor.fan.matrix)
          assert.ok(tip.distanceTo(face)>.188)
        }
      }
      const marks=deckPose(deck,name,1)
      if(marks?.contact&&marks.left?.[3]===1){
        const [part,dx,dy,dz]=marks.contact
        const anchor=part==='knee'?bones[1].position.clone().multiplyScalar(2).sub(V(0,.087,-.079)):bones[5].position
        close(actor.freeHand.position.distanceTo(V(dx,dy,dz).add(anchor)),0)
      }
    }
  }
})

test('The mosquito lands before the flinch, departs, and leaves no prop or pose on shore',()=>{
  function snapshot(a){
    return [...a.actor.children.slice(0,16),a.head,...a.head.children].map(m=>{
      m.updateMatrix()
      return m.visible?m.matrix.toArray():null
    })
  }
  for(const name of names){
    const walking=snapshot(play(name,null,{seated:0}))
    const quiet=snapshot(play(name,null,{still:true}))
    const waiting=snapshot(play(name,null,{idle:oldCue}))
    const bite=envelope(name,cue(1,.306))
    const a=play(name,bite),insect=a.actor.getObjectByName('DeckMosquito')
    assert.ok(insect.visible)
    assert.ok(insect.position.distanceTo(a.hand.position)<.055)
    assert.ok(deckPose(cue(1,name==='nico'?.42:.39),name,1).close>.82)
    play(name,envelope(name,cue(1,.72)))
    assert.equal(insect.visible,false)
    for(const index of deckNames.keys()){
      const deck=envelope(name,cue(index,.39))
      play(name,deck)
      assert.deepEqual(snapshot(play(name,deck,{still:true})),quiet)
      assert.deepEqual(snapshot(play(name,deck,{idle:oldCue})),waiting)
      play(name,deck)
      assert.deepEqual(snapshot(play(name,deck,{seated:0})),walking)
      assert.equal(insect.visible,false)
      assert.ok(!a.actor.getObjectByName('DeckSpeck')?.visible)
      assert.equal(a.head.userData.idleRoll,0)
      assert.equal(a.fan.userData.idleTilt,0)
    }
    assert.equal(a.actor.children.filter(m=>m.name==='DeckMosquito').length,1)
  }
})

test('Crossing ankles clears the other shoe, and a drop or a speck leaves the palm before fading',()=>{
  for(const name of names){
    const pose=(index,u)=>play(name,envelope(name,cue(index,u)))
    const bones=pose(16,.5).actor.children
    assert.ok(bones[5].position.z>bones[12].position.z)
    assert.ok(bones[5].position.y>bones[12].position.y+.07)
    for(const [index,start,end] of [[15,.39,.58],[23,.48,.71]]){
      const a=pose(index,start),item=a.actor.getObjectByName('DeckSpeck')
      assert.ok(item.visible&&item.position.distanceTo(a.freeHand.position)<.08)
      pose(index,end)
      assert.ok(item.visible&&item.position.distanceTo(a.freeHand.position)>.16)
      pose(index,.92)
      assert.equal(item.visible,false)
    }
  }
})

function paper(name,deck,overrides={}){
  const ops=[],stack=[]
  const trace=key=>(...args)=>{
    for(const a of args)if(typeof a!=='string')assert.ok(Number.isFinite(a),key)
    ops.push([key,...args])
  }
  const c={globalAlpha:1,scale:trace('scale'),rotate:trace('rotate'),translate:trace('translate'),
    save(){stack.push(this.globalAlpha)},
    restore(){assert.ok(stack.length);this.globalAlpha=stack.pop()}}
  const tools={begin(...args){c.save();trace('begin')(...args)},end(){c.restore()},
    line:trace('line'),oval:trace('oval'),cut:trace('cut'),fan:trace('fan')}
  const nico=name==='nico'
  paperChild(c,tools,()=>.4)(0,0,1,nico,nico?-1:1,0,nico?[22,-36]:[21,-34],0,
    {deck,seated:1,fan:nico,...overrides})
  assert.equal(stack.length,0)
  assert.equal(c.globalAlpha,1)
  return ops
}

test('Paper profiles show all 32 gestures, keep the fan in hand and restore both walkers',()=>{
  for(const name of names){
    const paths=new Set(),walking=paper(name,null,{seated:0}),quiet=paper(name,null,{still:true})
    for(const index of deckNames.keys()){
      const track=[]
      for(const u of [.18,.3,.46,.68,.79]){
        const deck=envelope(name,cue(index,u))
        const ops=paper(name,deck)
        assert.equal(ops.some(op=>op[1]==='#3e2842'),index===1&&u<.65)
        for(const line of ops.filter(op=>op[1]==='#173649')){
          const [,,,hipX,hipY,kneeX,kneeY,footX,footY]=line
          close(Math.hypot(kneeX-hipX,kneeY-hipY),12.8)
          close(Math.hypot(footX-kneeX,footY-kneeY),12.1)
        }
        if(name==='nico'){
          const fan=ops.find(op=>op[0]==='fan')
          const grip=ops.find(op=>op[0]==='oval'&&op[1]==='#ffb66d'&&op[4]===6)
          assert.deepEqual(fan.slice(1,3),grip.slice(2,4))
        }
        track.push(ops)
      }
      const deck=envelope(name,cue(index,.42))
      assert.deepEqual(paper(name,deck,{seated:0}),walking)
      assert.deepEqual(paper(name,deck,{still:true}),quiet)
      assert.deepEqual(paper(name,deck,{idle:oldCue}),paper(name,null,{idle:oldCue}))
      paths.add(JSON.stringify(track))
    }
    assert.equal(paths.size,32)
  }
})
