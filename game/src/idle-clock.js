// Only the renderer reads this score. The clock has its own random stream,
// so even a long pause never advances a puzzle, a weather seed or the helm.
export const idleDelay=30000, idleCount=24
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function createIdleClock(seed=Date.now()){
  let owner=null,from=null,active=null,released=null,last=null,serial=0
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function deal(previous){
    const bag=Array.from({length:idleCount},(_,i)=>i)
    for(let i=bag.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1))
      ;[bag[i],bag[j]]=[bag[j],bag[i]]
    }
    if(bag[0]===previous)[bag[0],bag[1]]=[bag[1],bag[0]]
    return bag
  }
  let lia,nico,planet
  function next(){
    const k=serial%idleCount
    if(!k){
      lia=deal(last?.lia);planet=deal(last?.planet)
      nico=deal(last?.nico)
      // Keep both hands of the duet independent. Swap any coincident cues
      // without introducing a new pair, including at a deck boundary.
      for(let i=0;i<idleCount;i++)if(nico[i]===lia[i]){
        let j=(i+1)%idleCount
        if(i===0&&nico[j]===last?.nico)j=2
        if(j===0&&nico[i]===last?.nico)j=1
        ;[nico[i],nico[j]]=[nico[j],nico[i]]
      }
    }
    last={lia:lia[k],nico:nico[k],planet:planet[k]}
    return {...last,eventId:serial++,duration:3.65+1.87*random()}
  }
  function reset(){
    owner=from=active=released=null
  }
  function wake(){
    from=null
    if(active&&released===null)released=0
  }
  // now is the foreground RAF timestamp, in ms. Never count a hidden tab,
  // a paused story or the time spent loading another scene.
  function sample(now,scene,world,medium='land'){
    if(!scene){reset();return null}
    if(owner!==scene){reset();owner=scene}
    if(from===null)from=now+idleDelay
    if(released!==null){
      if(!released)released={at:now,pose:active}
      const a=1-ease((now-released.at)/140)
      if(a<=0){active=released=null;return null}
      return {...released.pose,weight:released.pose.weight*a}
    }
    if(now<=from)return null
    if(!active)active=next()
    const elapsed=(now-from)*.001,progress=elapsed/active.duration
    if(progress>=1){
      active=null;from=now+2580+random()*2180
      return null
    }
    const weight=ease(progress/.12)*ease((1-progress)/.12)
    return active={...active,progress,elapsed,weight,medium,world,aboard:medium!=='land'}
  }
  return {reset,wake,sample,dueIn:now=>from===null?Infinity:Math.max(0,(from-now)/1000)}
}

// Capture even if an overlay consumes the event. Do not take focus, cancel
// browser defaults or synthesize inputs. Holding a key or touch also counts.
export function listenForActivity(clock,host=window){
  const keys=new Set(),points=new Set(),options={capture:true,passive:true}
  const on=(name,fn)=>host.addEventListener(name,fn,options)
  const clear=()=>{keys.clear();points.clear();clock.reset()}
  for(const name of ['keydown','keyup'])on(name,e=>{
    if(e.type==='keydown')keys.add(e.code);else keys.delete(e.code)
    clock.wake()
  })
  for(const name of ['pointerdown','pointerup','pointercancel'])on(name,e=>{
    if(e.type==='pointerdown')points.add(e.pointerId);else points.delete(e.pointerId)
    clock.wake()
  })
  for(const name of ['pointermove','wheel','click'])on(name,clock.wake)
  for(const name of ['blur','focus','pageshow','pagehide'])on(name,e=>{if(e.target===host)clear()})
  host.document.addEventListener('visibilitychange',clear)
  return ()=>keys.size>0||points.size>0
}
