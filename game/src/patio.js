import {gravity,lowerBody,spring} from './stance.js'

// A movement layer for the opening. Progress, wind, the rope and the
// original reach check still run exclusively in the courtyard simulation.
const body=s=>s.patio??={air:0,vy:0,duck:0,duckSpeed:0,lowered:false,leap:null}

export function patioJump(s){
  return s.phase==='walk'&&spring(body(s))
}
export function patioStep(s,lowered,grip,dt){
  if(s.phase!=='walk'){s.patio=null;return false}
  const p=body(s)
  p.lowered=lowered&&!grip
  lowerBody(p,p.lowered&&p.air<.01,dt)
  gravity(p,dt)
  // Delay a new grip at the bow until the soles touch down. Pressing
  // outside the reach zone still cannot latch a boat by walking into it.
  return !!(grip&&!s.gripDown&&s.near&&p.leap&&p.leap.touch<0)
}
