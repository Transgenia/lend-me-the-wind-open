import test from 'node:test'
import assert from 'node:assert/strict'
import {createIdleClock,idleDelay,idleCount,listenForActivity} from '../src/idle-clock.js'
import {gestureNames} from '../src/idle-poses.js'

test('nothing on the half-minute, a gentle entry after it, rest between beats',()=>{
  const c=createIdleClock(17),scene={}
  assert.equal(c.sample(437,scene,2),null)
  for(const ms of [800,10100,30436,30437])assert.equal(c.sample(ms,scene,2),null)
  const start=c.sample(30438,scene,2)
  assert.equal(start.eventId,0);assert.equal(start.elapsed,.001)
  assert.ok(start.weight>0&&start.weight<.0001)
  assert.equal(c.sample(31337,scene,2).weight,1)
  const end=30437+start.duration*1000
  assert.ok(c.sample(end-1,scene,2).weight<.0001)
  assert.equal(c.sample(end+1,scene,2),null)
  assert.equal(c.sample(end+2400,scene,2),null)
  assert.equal(c.sample(end+4800,scene,2).eventId,1)
})
test('a hidden tab, a story or another scene starts a fresh interval',()=>{
  const c=createIdleClock(10),a={},b={}
  c.sample(0,a,3)
  assert.equal(c.sample(31000,b,7),null)
  assert.equal(c.sample(61000,b,7),null)
  assert.equal(c.sample(61001,b,7).world,7)
  assert.equal(c.sample(61002,null),null)
  assert.equal(c.sample(460000,b,7),null)
  assert.equal(c.sample(490000,b,7),null)
  const rest=c.sample(490250,b,7)
  assert.equal(rest.eventId,1)
  assert.equal(rest.aboard,false)
  c.reset()
  assert.equal(c.sample(500000,b,7),null)
})
test('each sibling and each planet performs 24 different gestures before repeating',()=>{
  assert.equal(idleDelay,30000)
  assert.equal(idleCount,24);assert.equal(gestureNames.length,idleCount)
  for(let seed=0;seed<75;seed++){
    const clock=createIdleClock(seed),boat={}
    const draws=[]
    for(let i=0;i<idleCount*4;i++){
      clock.reset()
      const now=i*40000
      const medium=['water','air','stars'][seed%3]
      clock.sample(now,boat,0,medium)
      const pose=clock.sample(now+31500,boat,0,medium)
      assert.equal(pose.eventId,i)
      assert.equal(pose.aboard,true);assert.equal(pose.medium,medium)
      assert.ok(pose.duration>=3.6&&pose.duration<=5.6)
      assert.notEqual(pose.lia,pose.nico)
      for(const name of ['lia','nico','planet']){
        assert.ok(pose[name]>=0&&pose[name]<idleCount)
        assert.notEqual(pose[name],draws.at(-1)?.[name])
      }
      draws.push(pose)
      if((i+1)%idleCount===0)for(const name of ['lia','nico','planet']){
        assert.equal(new Set(draws.slice(-idleCount).map(d=>d[name])).size,idleCount)
      }
    }
    assert.deepEqual(boat,{})
  }
})
test('an interruption releases an idle pose without extending the next half-minute',()=>{
  const c=createIdleClock(8),scene={}
  c.sample(1000,scene,8)
  const mid=c.sample(32500,scene,8)
  assert.equal(mid.weight,1)
  c.wake()
  assert.equal(c.sample(32501,scene,8).weight,1)
  assert.equal(c.sample(32571,scene,8).weight,.5)
  assert.equal(c.sample(32641,scene,8),null)
  assert.equal(c.sample(62501,scene,8),null)
  assert.equal(c.sample(62502,scene,8).eventId,1)
})
test('keys, wheel, drag, touch, blur, pointer cancellation and visibility re-arm without consuming input',()=>{
  const host=new EventTarget();host.document=new EventTarget()
  const c=createIdleClock(13),held=listenForActivity(c,host)
  const send=(name,data={})=>{
    const event=Object.assign(new Event(name,{cancelable:true}),data)
    assert.equal(host.dispatchEvent(event),true)
  }
  let t=30
  for(const name of ['pointermove','click','wheel','focus','blur','pagehide','pageshow']){
    c.reset();c.sample(t,'sea',1,'air');t+=29990
    send(name);t+=25
    assert.equal(c.sample(t,'sea',1,'air'),null)
  }
  send('keydown',{code:'ArrowLeft'});send('pointerdown',{pointerId:42})
  assert.equal(held(),true)
  send('keyup',{code:'ArrowLeft'});assert.equal(held(),true)
  send('pointercancel',{pointerId:42});assert.equal(held(),false)
  send('pointerdown',{pointerId:22});send('pointerup',{pointerId:22})
  assert.equal(held(),false)
  send('keydown',{code:'Space'});send('blur');assert.equal(held(),false)
  send('keydown',{code:'KeyW'});host.document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(held(),false)
  assert.equal(c.sample(t+31500,'sea',1,'air'),null)
})
