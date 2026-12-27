import {skyMemory} from './sky-log.js'
import {skyStamps} from './sky-stamps.js'
import {inspectAt,LIFT_TARGET,LIFT_TOLERANCE,SKY_TOLERANCE} from './sim.js'
const el=id=>document.getElementById(id)
const set=(id,v)=>{if(el(id).textContent!==v)el(id).textContent=v}
export const testing=phase=>phase==='winch'||phase==='optic'||phase==='sky'

export function discover(s,touch){
  skyStamps(s)
  const {phase}=s,available=inspectAt(s),active=testing(phase)
  el('hud').classList.toggle('experimenting',active)
  el('experiment').hidden=!active
  el('inspect').hidden=available!=='sky'
  if(available==='sky'){
    const title=s.constellation?'See the paper boat':'Look up at the stars'
    set('inspect',(touch?'✦  ':'Space · ')+title)
  }
  if(phase==='end')set('sign',s.constellation?'✦  The boat is in the sky.':'')
  if(!active)return false
  const rig=phase==='winch',lens=phase==='optic'
  const done=rig?s.byWind:lens?s.byGlass===3:s.constellation
  el('leave').hidden=false
  set('leave',(touch?'↩  ':'B  ·  ')+(phase==='sky'?'Pier':'Back'))
  el('windAdjust').hidden=el('ballast').hidden=!rig
  el('ballast').querySelector('small').hidden=touch
  el('experiment').classList.toggle('solved',done)
  el('experiment').classList.toggle('sky',phase==='sky')
  el('resonance').firstElementChild.style.transform='scaleX('+s.stable+')'
  set('where',rig?'Rooftops   /   Wind lift':lens?'Glass bridge   /   Observatory':s.logSky?'First light   /   '+s.logSky.stops.length+' stars':'First light   /   Six stars')
  set('what',rig?'Sail':lens?'Mirror':'View')
  if(rig){
    set('angleRead',Math.round(s.sail)+'°')
    set('airRead',Math.round(s.air*100)+'%')
    set('massRead',s.mass.toFixed(1)+' kg')
    set('purpose',done?'The stone is floating.':'Can the stone float between the rings?')
    set('clue',done?'A wider current to Ventanas.':s.stable>0?'The stone is nearly still…':
      s.lift>LIFT_TARGET+LIFT_TOLERANCE?'The basket rose above the brass.':
      s.age<6?'Watch the sail, the rope and the stone.':'How much wind can a sail catch?')
  }else if(lens){
    set('angleRead',Math.round(s.tilt)+'°')
    set('purpose',done?'Both crystals are shining.':'One mirror. Two crystals.')
    set('clue',done?'A wider current on the way home.':s.stable>0?'The light is gathering…':
      s.byGlass?'One light is waiting for its twin.':s.age<6?'Where does the light land?':'A small turn moves the light a long way.')
  }else{
    set('angleRead',done?'✦':'Sky')
    const memory=skyMemory(s)
    set('purpose',memory?(s.logSky.current+1)+' · '+memory.label:done?'The boat we folded together.':'Have you seen these stars before?')
    set('clue',memory?memory.fact:done?s.logSky?'Tap a light or use ← → to remember.':'Some things come with us.':s.stable>0?'Hold the sky still…':
      Math.abs(s.skyAngle)<4*SKY_TOLERANCE?'A familiar outline…':s.age<6?s.logSky?'One light for every world, and one for home.':'The river left six lights behind.':'Remember the drawing on the map.')
  }
  return true
}
