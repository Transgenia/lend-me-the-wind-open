import {gateSide,echoes} from './sim.js'

const el=id=>document.getElementById(id)
const text=(id,value)=>{const e=el(id);if(e.textContent!==value)e.textContent=value}
const badges=['A passenger at the pier','A kite crossed the sky','A warm loaf crossed the sea','A rainbow found the rooster']

// A ribbon gently widens the original lantern target. Both the HUD and the
// input adapter use this distance. The archived simulation is left untouched.
export function streetDistance(s){
  const oldHelp=s.phase==='crossing'?s.byWind||(s.found&2):s.byGlass===3||(s.found&256)
  const n=Math.min(16,Math.max(0,s.ribbonCount||0))
  return (oldHelp?.18:.29)*(1-n*.02)
}
export function ribbonCatch(s){
  return s.ribbonCount>0&&gateSide(s)*s.boatZ>=streetDistance(s)
}
export function sailingLog(s){
  const links=echoes(s)
  const lines=badges.slice(1).filter((_,i)=>links&(2<<i))
  if(s.phase==='end'&&(links&1))lines.push(badges[0])
  const messages=[]
  if(s.lit>0)messages.push(s.lit+' of 6 river lanterns lit')
  if(s.byWind||s.found&2)messages.push((s.byWind?'Wind lift':'Kite')+' · a wider current to Ventanas')
  if(s.byGlass===3||s.found&256)messages.push((s.byGlass===3?'Observatory':'Prism')+' · a wider current to Tepic')
  if(lines.length)messages.push('Across the sky · '+lines.join(' · '))
  text('constellation',messages.join('\n'))
}

let lastGame,earlier=0,noticedAt=-10,notice=''
export function course(s,calm){
  const hud=el('hud')
  const atSea=s.phase==='crossing'||s.phase==='homebound'
  const final=s.phase==='ending'&&s.age>1.12
  hud.classList.toggle('sailing',atSea||final)
  el('course').hidden=!atSea
  if(atSea){
    const out=s.phase==='crossing',side=gateSide(s)
    const distance=streetDistance(s)
    const direction=side===-1?'← Left':'Right →'
    text('sailingTo',out?'To Ventanas':'To Tepic')
    text('beads','✦ '.repeat(s.gates)+'✧ '.repeat(3-s.gates))
    el('helm').hidden=calm||side===0
    el('helm').classList.toggle('starboard',side>0)
    el('helm').querySelector('i').style.width=(50-78*distance)+'%'
    el('needle').style.left=Math.min(98,Math.max(2,50+78*s.boatZ))+'%'
    el('course').classList.toggle('wait',s.waiting)
    text('steerCue',side===0?'Three lights. The way is open.':calm?'Calm sailing · follow the light':
      s.waiting?'Hold '+direction+' to light the lantern':s.gates===0?'Steer into the gold · '+direction:'Next lantern · '+direction)
  }
  if(lastGame!==s){lastGame=s;noticedAt=-10;earlier=0}
  const linked=echoes(s)
  if(linked!==earlier){
    for(let i=1;i<4;i++)if((linked^earlier)&(1<<i)){notice=badges[i];noticedAt=s.t}
    earlier=linked
  }
  const found=s.phase==='roam'&&s.t-noticedAt<3.2
  el('echoNotice').hidden=!found
  hud.classList.toggle('withEcho',found)
  if(found)text('echoNotice',notice)
}
