import test from 'node:test'
import assert from 'node:assert/strict'
import {idlePose,gestureNames} from '../src/idle-poses.js'
import {paperChild} from '../src/paper-child.js'

// Run the real Three.js skeleton and IK. Only the canvas used to construct
// the static glow texture needs a shim in a Node test process.
globalThis.window={innerWidth:640}
globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
})})}
const {V,group,person}=await import('../src/art.js')
delete globalThis.document
delete globalThis.window
const scene=group({add(){}})
const cast={lia:person(scene,true,true),nico:person(scene,false,true)}
const children=Object.keys(cast)
const seats=[0,1]
const smooth=x=>x>=1?1:x*x*(3-2*x)
const cue=(n,u,seat,w=smooth(u/.12)*smooth((1-u)/.12))=>Object.freeze({
  lia:n,nico:n,weight:w,progress:u,medium:seat?'water':'land',aboard:!!seat
})
function play(name,seated,idle,stage=false){
  const child=cast[name],nico=name==='nico'
  const reach=stage?V(.115,.322,.142):nico?(seated?V(.243,.6,.12):V(.238,.57,.145)):seated?V(.236,.528,.16):null
  child.pose(0,0,0,0,null,nico?1:0,false,reach,null,false,{
    natural:true,seated,idle,hasFan:nico,flying:!!seated,
    headYaw:seated?(nico?-.39:.43):nico?-.035:.045,headTilt:seated?.025:undefined
  })
  child.fan.rotation.y=seated?-.39:0
  child.fan.rotation.z=(seated?.164:1.13)+(child.fan.userData.idleTilt||0)
  child.fan.scale.setScalar(seated?1:.659)
  child.head.updateMatrix()
  child.fan.updateMatrix()
  return child
}
const face=(a,x=0,y=0,z=0)=>V(x,y,z).applyMatrix4(a.head.matrix).applyMatrix4(a.body.matrix)
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' versus '+b)

test('Every child has 24 distinct performances with deck and ground poses and reversible weight',()=>{
  assert.equal(gestureNames.length,24)
  assert.equal(new Set(gestureNames).size,24)
  for(const name of children)for(const seat of seats){
    assert.equal(idlePose(null,name,seat),null)
    assert.equal(idlePose(cue(0,.5,seat,0),name,seat),null)
    const tracks=new Set()
    for(const n of gestureNames.keys()){
      const signature=[]
      for(const u of [.18,.28,.4,.55,.71,.82]){
        const a=idlePose(cue(n,u,seat),name,seat)
        const b=idlePose(cue(n,u,seat,.36),name,seat)
        assert.ok(a&&b)
        for(const key of ['tilt','nod','yaw','roll','twist','shift','sink','close','mouth','fan']){
          close(b[key],.36*a[key])
          signature.push(a[key].toFixed(2))
        }
        for(const mark of ['left','right','rock','petal'])if(a[mark])close(b[mark][3],.36*a[mark][3])
        for(const foot of ['near','far'])if(a[foot])a[foot].forEach((k,i)=>close(b[foot][i],.36*k))
        if(seat)assert.ok(!a.rock&&!a.sink&&!a.shift)
      }
      tracks.add(signature.join())
    }
    assert.equal(tracks.size,24)
  }
})

test('The seated hip remains on its support and forward knees keep their anatomical lengths',()=>{
  for(const name of children){
    let previous
    for(let i=0;i<=50;i++){
      const actor=play(name,i/50,null),bones=actor.actor.children
      const hip=V(0,.47,0).applyMatrix4(actor.body.matrix)
      if(previous)assert.ok(previous.distanceTo(hip)<.01)
      previous=hip
      if(i===50)for(const k of [5,12]){
        const ankle=bones[k].position
        assert.ok(ankle.x>.225&&ankle.x<.285&&ankle.y<-.193&&ankle.y>-.234)
      }
    }
    for(const seat of seats)for(const n of gestureNames.keys()){
      for(let i=1;i<80;i++){
        const a=play(name,seat,cue(n,i/80,seat)),bones=a.actor.children
        const hip=V(0,.47,0).applyMatrix4(a.body.matrix)
        if(seat){close(hip.x,0);close(hip.y,.087);close(hip.z,0)}
        for(const index of [1,8]){
          const start=hip.clone();start.z=index===1?-.079:.079
          const knee=bones[index].position.clone().multiplyScalar(2).sub(start)
          const ankle=bones[index+4].position
          close(knee.distanceTo(start),.218)
          close(knee.distanceTo(ankle),.211)
          const axis=ankle.clone().sub(start).normalize()
          const offset=knee.sub(start)
          assert.ok(offset.x-axis.x*offset.dot(axis)>0,'The knee follows the toe')
        }
        assert.ok(a.freeHand.position.distanceTo(face(a))>.179)
        if(name==='nico'){
          close(a.fan.position.distanceTo(a.hand.position),0)
          for(const angle of [-1.1,-.59,0,.59,1.1])for(const length of [.09,.21,.35]){
            const tip=V(length*Math.cos(angle),length*Math.sin(angle),.012).applyMatrix4(a.fan.matrix)
            assert.ok(tip.distanceTo(face(a))>.186,'Pleats clear the head during '+gestureNames[n])
          }
        }
      }
    }
  }
})

test('A covered yawn closes the eyes and opens the lips. A petal settles on the palm.',()=>{
  for(const name of children)for(const seat of seats){
    const child=play(name,seat,cue(0,.47,seat))
    const lips=child.head.children.at(-1)
    assert.ok(lips.visible&&lips.scale.y>.024)
    assert.ok(child.freeHand.position.distanceTo(face(child,.171,-.064))<.103)
    const eyes=child.head.children.filter(m=>m.isGroup&&m.position.x===.16)
    assert.equal(eyes.length,2)
    for(const eye of eyes)assert.ok(eye.scale.y<.1)
    play(name,seat,cue(16,.5,seat))
    const petal=child.actor.getObjectByName('IdlePetal')
    assert.ok(petal.visible&&petal.position.distanceTo(child.freeHand.position)<.062)
    play(name,seat,null)
    assert.ok(!petal.visible&&!lips.visible)
  }
})

test('The horizon sweep keeps the wrist over the near brow as both passengers turn',()=>{
  for(const [name,u] of [['lia',.645],['nico',.70]]){
    const a=play(name,1,cue(5,u,1)),bones=a.actor.children
    // The two readings which once measured .453777 and .491367.
    close(bones[3].scale.y-.017,.211)
    close(bones[4].scale.y-.017,.201)
    assert.ok(a.freeHand.position.distanceTo(face(a,.169,.072,-.123))<.02)
  }
})

test('Both arm lengths hold during every gesture and ease back to the previous marks on interruption',()=>{
  const lengths=a=>[3,4,10,11].map(i=>a.actor.children[i].scale.y-.017)
  for(const name of children)for(const [seat,stage] of [[1,false],[0,false],[0,true]]){
    const rest=lengths(play(name,seat,null,stage))
    function check(idle){
      const actor=play(name,seat,idle,stage),arm=lengths(actor)
      for(const i of [0,2]){
        if(seat||idle.weight===1){
          close(arm[i],.211)
          close(arm[i+1],.201)
        }
        // Existing stage poses use a longer ready arm than the walking
        // rig. Do not stretch farther on the way back to those marks.
        const max=Math.max(.412,rest[i]+rest[i+1])
        assert.ok(arm[i]+arm[i+1]<=max+1e-7,name+' / '+gestureNames[idle[name]]+' / '+idle.progress)
      }
      return [3,4,6,10,11,13].map(i=>actor.actor.children[i].position.clone())
    }
    for(const n of gestureNames.keys()){
      for(let j=0;j<=200;j++)check(cue(n,j/200,seat))
      for(const u of [.34,.48,.7]){
        let last
        for(let j=0;j<=40;j++){
          const next=check(cue(n,u,seat,smooth(1-j/40)))
          if(last)for(let i=0;i<last.length;i++)assert.ok(next[i].distanceTo(last[i])<.044)
          last=next
        }
      }
    }
    assert.deepEqual(lengths(play(name,seat,null,stage)),rest)
  }
})

test('No elbow flips as wrists rise past the shoulder or return from behind the head',()=>{
  for(const name of children)for(const seat of seats){
    const arms=[3,4,6,10,11,13].map(i=>cast[name].actor.children[i])
    const last=arms.map(()=>V())
    for(const n of gestureNames.keys()){
      for(let j=0;j<=240;j++){
        play(name,seat,cue(n,j/240,seat))
        for(let k=0;k<arms.length;k++){
          const pos=arms[k].position
          if(j)assert.ok(pos.distanceTo(last[k])<.046,name+' / '+gestureNames[n]+' / sample '+j)
          last[k].copy(pos)
        }
      }
    }
  }
})

test('A kick meets the stone before it skips away. Props disappear immediately at rest.',()=>{
  for(const name of children){
    let previous,contact=false
    for(let i=300;i<620;i++){
      const child=play(name,0,cue(1,i/1000,0))
      const stone=child.actor.getObjectByName('IdlePebble')
      assert.ok(stone.visible)
      if(previous&&stone.position.x>previous&&!contact){
        const shoe=child.actor.children[12];shoe.updateMatrix()
        const toe=V(.119,-.015,0).applyMatrix4(shoe.matrix)
        assert.ok(toe.distanceTo(stone.position)<.059)
        contact=true
      }
      previous=stone.position.x
    }
    assert.ok(contact&&previous>.49)
    const child=play(name,1,cue(1,.5,1))
    assert.equal(child.actor.getObjectByName('IdlePebble').visible,false)
    play(name,0,null)
    const old=child.actor.children.slice(0,16)
    const state=()=>old.map(m=>{m.updateMatrix();return m.matrix.toArray()})
    const standing=state()
    for(const n of gestureNames.keys()){
      play(name,1,cue(n,.46,1))
      play(name,0,null)
      assert.deepEqual(state(),standing)
    }
  }
})

// Trace the same drawing calls used by the illustrated courtyard and ports.
function cutout(name,seated,idle){
  const ops=[],frames=[]
  const trace=key=>(...args)=>{
    for(const a of args)if(typeof a!=='string')assert.ok(Number.isFinite(a),key)
    ops.push([key,...args])
  }
  const c={globalAlpha:1,scale:trace('scale'),rotate:trace('rotate'),translate:trace('translate'),
    save(){frames.push(this.globalAlpha)},
    restore(){assert.ok(frames.length);this.globalAlpha=frames.pop()}}
  const paint={begin(...args){c.save();trace('begin')(...args)},end(){c.restore()},
    line:trace('line'),oval:trace('oval'),cut:trace('cut'),fan:trace('fan')}
  const nico=name==='nico'
  paperChild(c,paint,()=>0)(0,0,1,nico,nico?-1:1,0,nico?[22,-36]:null,0,{seated,idle,fan:nico})
  assert.equal(frames.length,0)
  assert.equal(c.globalAlpha,1)
  return ops
}

test('Both illustrated actors play the full deck, keep the fan grip and clear their props',()=>{
  for(const name of children)for(const seat of seats){
    const tracks=new Set(),still=cutout(name,seat,null)
    const legs=still.filter(op=>op[1]==='#173649')
    assert.equal(legs.length,2)
    if(seat)for(const leg of legs){
      close(leg[4],-8)
      assert.ok(leg[5]>leg[3]&&leg[8]>10)
    }
    for(const n of gestureNames.keys()){
      const track=[]
      assert.deepEqual(cutout(name,seat,cue(n,.48,seat,0)),still)
      for(const u of [.22,.46,.69,.81]){
        const marks=cutout(name,seat,cue(n,u,seat))
        track.push(marks)
        if(u===.46){
          assert.equal(marks.some(op=>op[1]==='#9c6c58'),!seat&&n===1)
          assert.equal(marks.some(op=>op[1]==='#ee85ac'),n===16)
          if(n===0)assert.ok(marks.some(op=>op[0]==='oval'&&op[1]==='#653044'&&op[5]>4))
        }
        if(name==='nico'){
          const fan=marks.find(op=>op[0]==='fan')
          const hand=marks.find(op=>op[0]==='oval'&&op[1]==='#ffb66d'&&op[4]===6)
          assert.deepEqual(fan.slice(1,3),hand.slice(2,4))
        }
      }
      tracks.add(JSON.stringify(track))
    }
    assert.equal(tracks.size,24)
  }
})
