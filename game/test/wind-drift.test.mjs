import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera} from 'three'
import {breezeField} from '../src/viento/visits/breeze-field.js'
import {airCurrent} from '../src/viento/visits/breeze.js'
import {paperCurrent} from '../src/viento/visits/breeze-paper.js'
import {helmFrame} from '../src/viento/helm-frame.js'

const anchor={x:.88,y:.631,width:.439,w:16/9,roll:.04}
const neutral=Object.freeze({x:0,steer:0,speed:0,medium:'air'})
const squall=Object.freeze({...neutral,steer:.91,speed:.2})
test('Each wisp expires off its own clock and no band crosses the full screen',()=>{
  for(const w of [390/844,1,16/9,2.34]){
    const sample=breezeField(),ship={...anchor,w,x:w*.5,width:Math.min(w*.28,.45)}
    const rests=new Set(),glints=new Set()
    for(let n=0;n<610;n++){
      const f=sample(neutral,n/24,ship)
      f.veils.forEach(({points},i)=>{
        const xs=points.map(p=>p.x),opacity=Math.max(...points.map(p=>p.a))
        assert.ok(Math.max(...xs)-Math.min(...xs)<.645*w)
        assert.ok(points[0].r<1e-6&&points.at(-1).r<1e-6)
        assert.ok(opacity<.106)
        if(opacity<.0005)rests.add(i)
        if(opacity>.034)glints.add(i)
      })
    }
    assert.equal(rests.size,7);assert.equal(glints.size,7)
  }
})

test('A real turn banks both eddies in depth and pulls leaves into the lee of the keel',()=>{
  const a=breezeField(),b=breezeField()
  let left,right
  for(let n=0;n<64;n++){
    left=a({...squall,steer:-.91},n/60,anchor)
    right=b(squall,n/60,anchor)
  }
  const mean=f=>f.leaves.reduce((sum,l)=>sum+l.x,0)/f.leaves.length
  assert.ok(mean(left)-mean(right)>.05)
  for(let i=0;i<2;i++){
    const a=left.eddies[i].points,b=right.eddies[i].points
    assert.ok(Math.abs(a.at(-1).x-b.at(-1).x)>.13)
    assert.ok(a.some((p,j)=>Math.abs(p.z-b[j].z)>.16))
    assert.ok(a.some(p=>p.z<1)&&a.some(p=>p.z>1))
  }
  assert.ok(right.leaves.length<=18)
  assert.ok(right.leaves.every(p=>p.size<.008))
  for(const k of right.kites){
    assert.ok(k.corners[4].z<k.corners[0].z)
    const a=k.tail.points[0],b=k.corners[3]
    assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<1e-6)
  }
})

test('An idle breeze is calm in reduced motion, with less emphasis during a light or a visit',()=>{
  const sample=breezeField()
  const quiet=structuredClone(sample(neutral,1,anchor,true))
  assert.deepEqual(sample(neutral,11,anchor,true),quiet)
  const open=sample(neutral,2,anchor).soft
  const visit=sample({...neutral,visit:{weight:1}},2,anchor).soft
  const gate=sample({...neutral,trial:{move:'jump'}},2,anchor).soft
  assert.ok(gate<visit&&visit<open)
})

test('The real air batches only draw feathered, translucent geometry and stay within their buffers',()=>{
  for(const aspect of [.48,16/9])for(const view of [0,1]){
    const root=new Group(),hull=new Group(),bow=new Group()
    bow.name='BowGrip';bow.position.set(.14,.046,0);hull.add(bow)
    hull.scale.setScalar(8.42);hull.rotation.set(.034,-.154,.042)
    const f=helmFrame(aspect,view)
    const cam=new PerspectiveCamera(f.fov,aspect,.08,123)
    cam.position.set(0,f.rise*f.distance,f.distance)
    cam.lookAt(0,cam.position.y-f.distance*Math.tan(f.tilt),0)
    const run=airCurrent(root,hull)
    const prior=[...hull.position,...hull.quaternion,...cam.position,...cam.quaternion]
    for(let n=0;n<16;n++){
      run(squall,n/23,cam)
      assert.equal(root.children.length,2)
      root.children.forEach(({geometry:g,material:m},i)=>{
        const {position,color}=g.attributes
        assert.equal(color.itemSize,4)
        assert.ok(position.array.every(Number.isFinite)&&color.array.every(Number.isFinite))
        assert.ok(g.drawRange.count<=g.index.count)
        assert.ok(Math.max(...g.index.array.subarray(0,g.drawRange.count))<position.count)
        assert.ok(m.transparent&&m.depthTest&&!m.depthWrite&&!m.isShaderMaterial)
        let max=0
        for(let k=0;k<color.count;k++)max=Math.max(max,color.getW(k))
        assert.ok(max>.012&&max<(i?.81:.39))
      })
    }
    assert.deepEqual([...hull.position,...hull.quaternion,...cam.position,...cam.quaternion],prior)
  }
})

test('Paper uses clipped washes and leaves the canvas state unchanged',()=>{
  const stack=[]
  let calls=0
  const finite=(...args)=>assert.ok(args.every(Number.isFinite))
  const c={globalAlpha:.8,beginPath(){},lineTo:finite,moveTo:finite,scale:finite,closePath(){},
    save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},
    fill(){assert.ok(this.globalAlpha>=0&&this.globalAlpha<=.8);calls++},
    createLinearGradient(...xy){
      finite(...xy)
      return {addColorStop(i,color){assert.match(color,/^#[a-f0-9]{8}$/)}}
    }}
  const render=paperCurrent(c)
  for(const [w,h] of [[390,844],[1280,720]])for(let n=0;n<13;n++){
    render(squall,n/10,w,h,w*.5,h*.634,w*.26,.052)
    assert.equal(stack.length,0);assert.equal(c.globalAlpha,.8)
  }
  assert.ok(calls>100)
})
