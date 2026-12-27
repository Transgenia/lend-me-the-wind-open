import {balanced,turnSluice,tickPour} from './cisterns.js'
export {balanced}
import {lowerBody} from '../stance.js'
// One small deterministic simulation for keyboard, gamepad-like touch buttons and replays.
// Positions in stage units, time in seconds, flow in litres. No wall clock or storage.
export const tick=1/60
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
// One tension interval for the marker, keyboard and touch. Inclusivity is
// determined from the unrounded reading on release, before simulating flight.
export const tension=Object.freeze({low:.55,high:.93})
export const gradePull=q=>q<tension.low?'slack':q>tension.high?'snap':'ready'
export const ribbons=[[-1.65,2],[1.25,3.05],[-.35,4.1]]
export const calls=[[0,0],[1,0,2],[2,1,1,0]]
export const beds=[-2.05,1.95,.05]
export const gusts=[-.85,.78,-.36]
export const heroes=['Nico','Lía','Nico','Lía','Nico + Lía','Lía + Nico','Lía + Nico','Lía + Nico','Lía']
export function kindness(choices){
  return [choices[0]===1||choices[2]===1,choices[1]===1||choices[3]===1]
}
export function fresh(i,calm=false){
  return {i,calm,t:0,phase:0,done:false,held:false,x:0,v:0,y:.88,vy:0,charge:0,
    flight:false,launch:null,select:i===1?1:0,levels:[9,0,0],gate:-1,wheel:0,
    turns:[-3,4,-5],echo:0,wait:0,flash:-1,ring:0,heard:false,
    hint:'',timer:0,hit:0,events:[],seed:null,trace:null,tries:0,
    sunset:0,bench:0,heel:0,ink:0,walk:0,notch:false,checked:false,lowered:false,duck:0,duckSpeed:0}
}
export const grounded=s=>s.heel<.013&&s.t>1.6
export const turnAngle=n=>n*Math.PI/6
function say(s,key,time=2.25){s.hint=key;s.timer=time}
function win(s){
  s.done=true;s.held=false;s.events.push('clear');s.timer=0;s.hint=''
}
function advance(s,n=3){
  s.hit=1;s.tries=0;s.hint='';s.timer=0;s.events.push('spark')
  if(++s.phase>=n)win(s)
}
function chime(s,id,far=false){
  s.flash=id;s.ring=1;s.events.push((far?'far':'bell')+id)
}
// Echoing an earned clue is a demonstration. It cannot play the answer.
export function playCall(s){
  if(s.i!==1||!(s.tools&1)||s.done||s.wait>0||s.demo||s.held)return false
  s.demo={j:0,next:s.t};s.hint='';s.timer=0
  return true
}
export function stepDial(s,dir){
  if(s.done||s.held||s.wait>0||s.seed)return
  if(s.i===1||s.i===2){
    const n=s.i===2?4:3
    s.select=(s.select+dir+n)%n
    if(s.i===2){s.hint='';s.timer=0}
  }
  if(s.i===3){
    const p=s.phase
    s.turns[p]=((s.turns[p]+dir+18)%12)-6
  }
  if(s.i===5){
    const offset=stoolPose(s).offset-dir
    s.slide={offset,start:s.t,duration:.138+.039*Math.min(5,Math.abs(offset))}
    s.bench=(s.bench+dir+8)%8
  }
  s.events.push('tick')
}
export function press(s){
  if(s.held||s.done||s.flight||s.wait>0||s.seed||s.wheel>0||s.notch)return
  s.held=true;s.timer=0;s.hint='';s.demo=null
  const p=s.phase
  switch(s.i){
    case 0: case 4:
      s.charge=0;s.walk=0
      break
    case 1:{
      const pattern=calls[p]
      chime(s,s.select)
      if(s.select!==pattern[s.echo]){
        s.echo=0;s.tries++;say(s,'wrongBell')
      }else if(++s.echo===pattern.length){
        s.wait=1.8;s.heard=false;say(s,'listen',1.8)
      }
      break
    }
    case 2:{
      const issue=turnSluice(s)
      if(issue)say(s,issue)
      break
    }
    case 3:
      if(s.turns[p]===0)advance(s)
      else{say(s,'off');s.tries++}
      break
    case 5:
      if(s.bench===[2,6,3][p]){
        s.sunset=1;s.wait=1.55;s.events.push('spark')
      }else{say(s,'chair');s.tries++}
      break
    case 6:
      if(grounded(s)&&s.checked&&s.duck<.21){s.notch=true;s.events.push('pencil')}
      else{say(s,!grounded(s)?'toes':s.checked?'rise':'checkHeels');s.tries++}
  }
}
export function release(s){
  if(!s.held)return
  s.held=false
  if(s.done)return
  if(s.i===0){
    const grade=gradePull(s.charge)
    s.launch={grade,charge:s.charge,time:0}
    const need=ribbons[s.phase][1]-s.y
    const force=grade==='slack'?.24+.65*s.charge:grade==='snap'?1.37+.14*s.charge:.56+.84*s.charge
    s.vy=Math.sqrt(2*5.2*Math.max(.05,need))*force
    s.launch.duration=2*s.vy/5.2
    // A short line folds back. A hard tug sails past the ring on the loose end.
    // Crossing its geometry on the way up or down must not grant a ribbon.
    if(grade!=='ready')say(s,grade,2.85)
    s.flight=true;s.events.push('wind')
  }else if(s.i===4){
    s.seed=trajectory(s)
    s.events.push('wind')
  }
  s.charge=0
}
export function kiteDrift(s){
 const q=s.launch
 if(!q||q.grade==='ready')return 0
 return (q.grade==='snap'?1:-.76)*Math.sin(Math.PI*clamp(q.time/q.duration))
}
export function cancel(s){s.held=false;s.charge=0}
export function trajectory(s){
  const v=2.35+s.charge*3.8
  const a=s.x*.36
  const vy=v*Math.cos(a), vx=v*Math.sin(a)
  const duration=(vy+Math.sqrt(vy*vy+2*6*1.18))/6
  const ax=gusts[s.phase]??0
  return {vx,vy,ax,duration,t:0,land:vx*duration+.5*ax*duration**2}
}
export const seedAt=({vx,vy,ax},t)=>[vx*t+.5*ax*t*t,1.18+vy*t-3*t*t]
// The puzzle reads an integer seat. The visible legs take the short arc
// through the wrap at eight and tip gently as they find their footing.
export function stoolPose(s){
  const slide=s.slide
  const u=slide&&!s.lampStill?clamp((s.t-slide.start)/slide.duration):1
  const offset=slide?slide.offset*(1-u)**2*(1+2*u):0
  const hop=u===1?0:Math.sin(Math.PI*u)
  const settle=!s.lampStill&&s.wait>0?.018*Math.sin(Math.PI*clamp((1-s.sunset)*5)):0
  return {offset,seat:s.bench+offset,hop:hop*.088-settle,tilt:.063*hop*Math.sign(offset)}
}
export const targetSeat=s=>[2,6,3][Math.min(2,s.phase)]
export function simulate(s,move){
  const dt=tick
  s.t+=dt;s.timer=Math.max(0,s.timer-dt);s.hit=Math.max(0,s.hit-dt)
  s.ring=Math.max(0,s.ring-dt*1.7)
  if(!s.timer)s.hint=''
  if(s.done)return
  if((s.i===0||s.i===4)&&!s.seed){
    const kite=s.i===0
    const max=kite?2.65:2.3
    const drift=kite&&!s.calm?.27*Math.sin(s.t*1.9):0
    s.v+=((move*(kite?2.5:1.45)+drift)-s.v)*(kite?.15:.3)
    s.x=clamp(s.x+s.v*dt,-max,max)
    if(s.held){
      const before=s.charge
      s.walk+=dt/(s.calm?2.6:1.32)
      s.charge=s.calm&&!kite?Math.min(.8,s.walk):1-Math.abs((s.walk%2)-1)
      if(kite&&(s.tools&2)&&gradePull(before)!=='ready'&&gradePull(s.charge)==='ready')s.events.push('silk')
    }
  }
  switch(s.i){
    case 0:{
      const [tx,ty]=ribbons[s.phase]
      const floor=s.phase?ribbons[s.phase-1][1]:.88
      if(s.flight){
        const pull=s.launch
        pull.time+=dt
        s.vy-=5.2*dt;s.y+=s.vy*dt
        if(pull.grade==='ready'&&Math.abs(s.x-tx)<(s.calm?.82:.48)&&Math.abs(s.y-ty)<.23){
          s.y=ty;s.flight=false;s.launch=null;s.vy=0;advance(s)
        }else if(s.y<=floor){
          s.y=floor;s.flight=false;s.launch=null;s.vy=0;s.tries++
          say(s,pull.grade==='ready'?'aim':pull.grade)
        }
      }
      break
    }
    case 1:
      if(s.demo&&s.t>=s.demo.next){
        const call=calls[s.phase]
        if(s.demo.j===call.length)s.demo=null
        else{chime(s,call[s.demo.j++]);s.demo.next=s.t+.57}
      }
      if(s.wait>0){
        s.wait-=dt
        if(!s.heard&&s.wait<.88){chime(s,2-s.select,true);s.heard=true}
        if(s.wait<=0){s.echo=0;advance(s)}
      }
      break
    case 2:
      tickPour(s,dt)
      if(s.wheel>0){
        s.wheel+=dt*.58
        if(s.wheel>=1){s.wheel=1;win(s)}
      }
      break
    case 4:
      if(s.seed){
        const k=s.seed;k.t+=dt
        if(k.t>=k.duration){
          s.trace=k.land
          const dx=k.land-beds[s.phase]
          if(Math.abs(dx)<(s.calm?.95:.49)){
            advance(s);s.x=0;s.v=0;s.trace=null
          }else{say(s,dx<0?'right':'left');s.tries++}
          s.seed=null
        }
      }
      break
    case 5:
      if(s.wait>0){
        s.wait-=dt;s.sunset=Math.max(0,s.wait/1.55)
        if(s.wait<=0)advance(s)
      }
      break
    case 6:
      lowerBody(s,s.lowered&&!s.checked,dt)
      if(s.notch){
        s.ink=clamp(s.ink+dt*1.35)
        if(s.ink===1)win(s)
      }else{
        s.heel=.118*(1-clamp((s.t-1.15)/.65))* (.94+.06*Math.sin(7*s.t))
        if(grounded(s)&&s.hint==='toes'){s.hint='';s.timer=0}
        if(!s.checked&&s.lowered&&s.duck>=.89&&grounded(s)){
           s.checked=true;s.lowered=false;s.events.push('tick');s.hint='';s.timer=0
        }
      }
  }
}
