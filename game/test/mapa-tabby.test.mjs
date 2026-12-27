import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3,Box3,Color} from 'three'
import {paintTabby,tabbyMotion} from '../src/viento/tabby-paper.js'

// art.js creates one shared halo texture at import. A tiny canvas is
// sufficient for this geometry-only test, which never needs a renderer.
globalThis.window={innerWidth:390}
globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
})})}
const {rooftopTabby}=await import('../src/viento/tabby-space.js')
const {tabbyRig}=await import('../src/dayLife.js')
delete globalThis.window
delete globalThis.document

const at=(age,extra={})=>Object.freeze({age,t:age+1,near:false,met:age>=0,knock:false,still:false,...extra})
const sample=(home=false)=>{
  const parent=new Group(),tick=rooftopTabby(parent,home)
  const root=parent.children[0],cat=parent.getObjectByName('Ginger cat')
  const head=cat.getObjectByName('Tabby head'),ball=root.getObjectByName('Yarn')
  const frame=state=>{tick(state);parent.updateMatrixWorld(true)}
  return {parent,root,cat,head,ball,frame}
}
function colors(root){
  const shades=new Set(),ink=new Color()
  root.traverse(o=>{
    const c=o.geometry?.attributes.color
    if(c)for(let j=0;j<c.count;j++)shades.add(ink.fromBufferAttribute(c,j).getHex())
  })
  return shades
}
function snapshot(root){
  const data=[]
  root.traverse(o=>data.push([o.visible,...o.matrixWorld.toArray()]))
  return data
}

test('the original courtyard rig keeps its slope, striped coat, two ears and four separate paws',()=>{
  const root=new Group(),pitch=Math.atan(.38)
  const rig=tabbyRig(root,pitch)
  assert.equal(rig.cat.rotation.x,pitch)
  assert.equal(rig.paws.length,4)
  assert.equal(rig.ears.length,2)
  assert.equal(rig.collar,rig.body)
  assert.deepEqual(rig.pose.children,[rig.body,rig.head,...rig.paws.map(o=>o.paw)])
  const original=colors(rig.cat),newCoat=colors(sample().cat)
  for(const pigment of [0xeb8732,0x983d23,0xffedbd,0x138888,0xffbb42,0xff9b90,0x392338]){
    assert.ok(original.has(pigment)&&newCoat.has(pigment))
  }
})

test('the batting paw reaches the yarn before lift-off and catches it on landing',()=>{
  const {cat,ball,frame}=sample()
  const paw=cat.children[0].children[3]
  const distance=age=>{
    frame(at(age))
    return new Vector3(0,.041,.023).applyMatrix4(paw.matrixWorld).distanceTo(ball.position)
  }
  assert.ok(distance(1.54)>.18)
  assert.ok(distance(1.75)<.133)
  assert.ok(distance(2.43)>.2)
  assert.ok(distance(2.747)<.135)
  const stretch=tabbyMotion(at(.91)),strike=tabbyMotion(at(1.75))
  const leap=tabbyMotion(at(2.43)),landing=tabbyMotion(at(2.78))
  assert.ok(stretch.stretch>.98&&stretch.chin<strike.chin)
  assert.ok(leap.jump>.15&&leap.toyX>strike.toyX+.075)
  assert.ok(landing.crouch>.9&&landing.jump===0)
  assert.ok(tabbyMotion(at(3.57)).joy>.94)
  assert.equal(tabbyMotion(at(5.96)).rise,0)
})

test('the rooftop cat stays close, clears the floor, reuses its meshes and settles in place',()=>{
  const {cat,root,parent,frame}=sample()
  const box=new Box3(),objects=[]
  root.traverse(o=>objects.push(o))
  frame(at(-1))
  const start=box.setFromObject(cat,true).getSize(new Vector3())
  assert.ok(start.x>.53&&start.x<.8)
  for(let i=0;i<214;i++){
    const a=i/25
    frame(at(a,{t:a*4.3}))
    box.setFromObject(cat,true)
    assert.ok(box.min.y>=-.0005,'foot or tail through the roof at '+a)
    assert.ok(Math.hypot(cat.position.x,cat.position.z)<.32)
    if(a>2.29&&a<2.54)assert.ok(box.min.y>.114)
    assert.deepEqual(parent.position.toArray(),[0,0,0])
  }
  frame(at(5.96))
  const finish=snapshot(root),count=[]
  frame(at(1.71));frame(at(5.96))
  assert.deepEqual(snapshot(root),finish)
  root.traverse(o=>count.push(o))
  assert.equal(count.length,objects.length)
  count.forEach((item,i)=>assert.equal(item,objects[i]))
})

test('the windowsill visit is earned, and a knock moves the ears without restarting the rooftop game',()=>{
  const {root,cat,head,frame}=sample(true)
  frame(at(-1))
  assert.equal(root.visible,false)
  frame(at(-1,{met:true}))
  assert.equal(root.visible,true)
  const rest=head.children[2].rotation.z
  const step=cat.position.clone()
  frame(at(2.43,{met:true,knock:true,t:0}))
  assert.ok(Math.abs(head.children[2].rotation.z-rest)>.24)
  assert.ok(cat.position.equals(step))
  const box=new Box3()
  for(let n=0;n<160;n++){
    frame(at(-1,{met:true,knock:n%12<4,t:n/9}))
    assert.ok(box.setFromObject(cat,true).min.y>=-.0005,'tail below windowsill')
  }
  frame(at(-1))
  assert.equal(root.visible,false)
})

test('reduced motion has no timed poses but keeps the earned loop on the ball',()=>{
  for(const home of [false,true]){
    const {root,frame}=sample(home),bow=root.getObjectByName('Yarn bow')
    const first=at(0,{still:true}),later=at(2.43,{still:true,t:46,near:true,knock:true})
    assert.deepEqual(tabbyMotion(first,home),tabbyMotion(later,home))
    frame(first);assert.equal(bow.visible,true)
    const before=snapshot(root)
    frame(later);assert.deepEqual(snapshot(root),before)
    frame(at(-1,{still:true}))
    assert.ok(home?!root.visible:!bow.visible)
  }
})

test('paper poses use the same arc, hide the unearned cameo and restore canvas state',()=>{
  const stack=[],events=[]
  const log=name=>(...args)=>{
    if(!args.every(Number.isFinite))assert.fail('Invalid '+name)
    events.push([name,...args])
  }
  const c={lineWidth:1,lineCap:'butt',lineJoin:'miter',strokeStyle:'#555',fillStyle:'#ccc',
    save(){stack.push([this.lineWidth,this.lineCap,this.lineJoin,this.strokeStyle,this.fillStyle])},
    restore(){[this.lineWidth,this.lineCap,this.lineJoin,this.strokeStyle,this.fillStyle]=stack.pop()}}
  for(const fn of ['translate','scale','rotate','beginPath','ellipse','fill','stroke','lineTo','moveTo','closePath','bezierCurveTo'])c[fn]=log(fn)
  function draw(state,home=false){
    events.length=0;paintTabby(c,100,80,1,state,home)
    assert.equal(stack.length,0)
    assert.equal(c.lineWidth,1);assert.equal(c.fillStyle,'#ccc')
    return events.slice()
  }
  assert.equal(draw(at(-1),true).length,0)
  const frame=draw(at(2.43))
  assert.ok(frame.some(([kind,,y])=>kind==='translate'&&Math.abs(y+15.7)<.04))
  assert.notDeepEqual(frame,draw(at(3.57)))
  assert.deepEqual(draw(at(3.57,{still:true})),draw(at(1.75,{still:true,t:90})))
  assert.notDeepEqual(draw(at(-1,{met:true}),true),draw(at(-1,{met:true,knock:true}),true))
})
