import {helmName} from './siblings.js'
import {gateWidth,portNames,finished,folded} from './sailing.js'
const $=id=>document.getElementById(id)
const set=(id,txt)=>{const p=$(id);if(p.textContent!==txt)p.textContent=txt}
const xOnSea=x=>(50+36*x)+'%'
const titles=['The blue kite','The copper bells','The waterwheel','The kitchen clock','The purple river','The sixth light','The kitchen light','The sleeping lighthouse','The rooftops']
export function chartLabels(f){
 const ports=$('ports')
 ports.replaceChildren()
 for(const p of f.ports){
   const name=document.createElement('span')
   name.textContent=(p.later?'· ':p.done?'✓ ':'')+portNames[p.id]
   if(p.later){
     name.dataset.later='true'
     name.title='Beyond Ventanas'
     name.setAttribute('aria-label',portNames[p.id]+' · after Ventanas')
   }
   name.style.left=xOnSea(p.x);name.dataset.id=p.id
   ports.append(name)
 }
}
export function helm(f,done,light){
 const aiming=f.leg==='choose',landing=f.leg==='arrive',id=aiming?f.focus:f.to
 const m=f.marks?.[f.gate],ready=m&&Math.abs(f.x-m.x)<gateWidth(f)
 document.body.dataset.sail=f.leg
 const middle=f.midpoint&&aiming
 const caption=helmName(f)+' · '+(id>=0?portNames[id]:middle?'Ventanas':f.solo?'Tejados':'Open sky')
 const world=$('world')
 if(world.ariaLabel!==caption)world.ariaLabel=caption
 document.body.classList.toggle('midpoint',!!middle)
 const p=$('ports')
 for(const el of p.children)el.classList.toggle('aligned',+el.dataset.id===id)
 p.style.opacity=String(1-Math.min(1,(f.approach||0)*4))
 const spot=$('lane')
 spot.style.left=xOnSea(f.x*(1-(f.to===4?0:.43*(f.finalBeat||0))))
 set('timing',aiming?(f.solo?'First stop':middle?'Halfway · '+done.filter(i=>i<5).map(i=>portNames[i]).join('  ·  '):f.openSky?'Familiar skies':'The open sky'):landing?'Landfall':helmName(f)+' at the helm · '+(f.medium==='air'?'On the wind':f.medium==='stars'?'Among the stars':'On the water'))
 set('place',middle?'Ventanas':f.solo?'Tejados':id<0?'Where to?':titles[id])
 const marker=$('beacon')
 marker.hidden=aiming||!m||landing
 if(!marker.hidden){
   marker.style.left=xOnSea(m.x)
   const remaining=Math.max(0,m.u-f.u)
   marker.style.top=(63-Math.min(1,remaining/.39)*21)+'%'
   marker.style.setProperty('--radius',(gateWidth(f)*72)+'vw')
   marker.classList.toggle('lit',!!ready)
   marker.classList.toggle('waiting',!!f.waiting)
 }
 const guidance=aiming?(id<0?'Steer under a planet':(f.all.find(p=>p.id===id)?.done?'Return to ':'Sail to ')+portNames[id]):landing?'The pier is close.':!m?'Gliding into port':f.calm?'The current is guiding you.':ready?'Stay in the light':m.x>f.x?'Steer right →':'← Steer left'
 const directed=middle||f.solo
 const steer=directed&&id<0?(f.x>0?'← Steer left to ':'Steer right to ')+(middle?'Ventanas':'Tejados'):guidance
 const progress=f.integrated?done.filter(i=>i!==5&&i!==6).length+' / '+(done.includes(8)?7:6):done.filter(i=>i<5).length+' / 5'
 const counter=aiming?(f.openSky?'Map · Open sky':middle?'Halfway · 3 worlds beyond the mirrors':f.solo?'Lía · One seat for the map':progress+'  ·  '+(finished(done)?'Home is open':f.all.some(p=>p.id===5)?'Lamp is open':'Worlds completed')):f.gate+' / 3 lights'
 set('pilot',f.noticeTime>0?f.notice:steer)
 set('logbook',counter)
 const action=$('castOff')
 action.textContent=aiming?'Set sail':landing?'Step ashore':'Open sky'
 action.disabled=aiming&&id<0
 action.ariaLabel=aiming?steer:landing?'Step ashore':'Return to the open sky'
 set('seaHelp',middle?'Wake the lighthouse to reach the three dim planets.':aiming?(f.openSky?'B or Map returns to the open sky.':'Steer with ← → or drag the boat. Space sets sail.'):'↑ Sail faster   ↓ Brake   B Turn back')
 $('timeline').firstElementChild.style.width=(f.u*100)+'%'
}
