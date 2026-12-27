// A private random stream for movement. Reading a cue cannot change a
// simulation seed, the lights, the world's choices or the boat's course.
export const deckCount=32
export function shuffleSource(seed){
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function bag(count,opening){
    let values=[],last=-1
    return ()=>{
      if(!values.length){
        values=Array.from({length:count},(_,n)=>n)
        for(let n=values.length-1;n>0;n--){
          const swap=Math.floor(random()*(n+1))
          ;[values[swap],values[n]]=[values[n],values[swap]]
        }
        const k=last<0&&opening!==undefined?values.indexOf(opening):values.at(-1)===last?0:count-1
        ;[values[k],values[count-1]]=[values[count-1],values[k]]
      }
      return last=values.pop()
    }
  }
  return {random,bag}
}
export const smoothCue=u=>u<=0?0:u>=1?1:u*u*(3-2*u)

// One child settles at a time. The next movement starts after a small,
// irregular pause. No input is required, and input never cancels a stretch.
export function deckLife(seed=8974){
  const {random,bag}=shuffleSource(seed)
  const draw={lia:bag(deckCount,0),nico:bag(deckCount,1)}
  let owner=null,side='lia',active=null,space=0
  return function sample(dt,boat,untilIdle=Infinity){
    if(owner!==boat){
      owner=boat;active=null;space=.83+random()*.83
      if(boat?.solo)side='lia'
    }
    if(!boat||boat.idle||boat.still||boat.reveal||boat.trial||boat.leg==='arrive'){
      active=null
      return null
    }
    if(active){
      active.elapsed+=dt
      if(active.elapsed>=active.duration){
        active=null;space=.46+random()*1.32
        if(!boat.solo)side=side==='lia'?'nico':'lia'
      }
    }
    if(!active){
      space-=dt
      if(space>0||untilIdle<3.2)return null
      active={index:draw[side](),elapsed:0,duration:2.37+random()*1.54}
    }
    const progress=active.elapsed/active.duration
    const energy=1-.27*Math.min(1,Math.abs(boat.steer||0))
    const weight=energy*smoothCue(progress/.13)*smoothCue((1-progress)/.17)*smoothCue(untilIdle/.39)
    if(!weight)return null
    return {lia:null,nico:null,[side]:{...active,progress,weight}}
  }
}
