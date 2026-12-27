import {toolAt} from './keepsake-actions.js'
import {pairLabel} from './siblings.js'
import {readyBoat,workHud,litMirror} from './quarter.js'
import {delta,count,nearest,where,goals,half} from './roam.js'
import {label} from './reel.js'
import {heroes} from './tide.js'

const $=id=>document.getElementById(id)
const put=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text}
const arrows=['→','↘','↓','↙','←','↖','↑','↗']
export function azimuth(r){return r.sideView?-.29:(r.view===3?1.18:0)+r.turn}
export function toLocal(r,x,z){
 const a=azimuth(r)
 return [Math.cos(a)*x+Math.sin(a)*z,-Math.sin(a)*x+Math.cos(a)*z]
}
export function distanceLabel(r,n){
 if(!n)return 'Look around'
 const {dx,dz,d}=delta(r,n)
 if(d<1.09)return 'Here'
 const theta=Math.atan2(dz,dx)+azimuth(r)
 return arrows[(Math.round(theta*4/Math.PI)+8)%8]+'  '+Math.ceil(d)+' steps'
}
const camera=['Follow','Close','Above','Tangent']
function radar(r,n){
 const canvas=$('radar'),c=canvas.getContext('2d'),inside=r.zone==='inside'
 const sx=inside?22.8:7.74,sz=inside?15:12.1
 const x=a=>162+sx*a,z=a=>85+sz*a
 c.clearRect(0,0,324,170)
 const point=(u,v,rad,col)=>{
   c.beginPath();c.arc(u,v,rad,0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 c.strokeStyle='#fefeea45';c.lineWidth=1.5
 for(let j=-2;j<=2;j++){
   c.beginPath();c.moveTo(12,z(j*1.52));c.lineTo(312,z(j*1.52));c.stroke()
 }
 for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(162+k*61,18);c.lineTo(162+k*61,152);c.stroke()}
 c.lineWidth=2.55;c.strokeStyle='#ffd894ba'
 if(n&&Math.abs(n.x-r.x)<half){
   c.setLineDash([5,7]);c.beginPath();c.moveTo(x(r.x),z(r.z));c.lineTo(x(n.x),z(n.z));c.stroke();c.setLineDash([])
 }
 for(const node of r.nodes){
   if(node.bit&&(r.found&node.bit)||node.kind==='cat'&&!r.tabbyMet&&node!==r.near)continue
   const px=x(node.x),pz=z(node.z)
   if(n===node){point(px,pz,15,'#ffb75175');point(px,pz,10,'#fff4bd')}
   if(node.kind==='find'){
     c.save();c.translate(px,pz);c.rotate(Math.PI/4);c.fillStyle=r.found&node.bit?'#70dfc3':'#ffb453';c.fillRect(-6,-6,12,12);c.restore()
   }else if(node.kind==='side'){
      point(px,pz,7,(r.tokens&(1<<node.slot))?'#75e7d6':'#fc8ac7')
   }else if(node.kind==='bird'){point(px,pz,6,'#76f9ba')
   }else if(node.kind==='puzzle'){point(px,pz,9,'#fa8f69');point(px,pz,4,'#101820')}
   else{c.fillStyle='#8cecf6';c.fillRect(px-5,pz-5,10,10)}
 }
 point(x(r.x),z(r.z),9,'#102239');point(x(r.x),z(r.z),6.2,'#fffde1')
}
export function walkHud(r){
 const near=r.near,goal=nearest(r),k=count(r)
 const focus=r.assisted===false&&!r.focus&&!r.guide?near:goal
 const pick=near?.kind,old=r.i===7||r.i===8
 $('wing').hidden=!r.met
 const work=r.quay?.active,cleared=readyBoat(r),q=r.quay?.d
 $('jetty').hidden=!cleared||work
 $('duck').hidden=!!work
 $('duck').setAttribute('aria-pressed',String(!!r.lowered))
 $('workPrompt').hidden=!work
 $('notebook').hidden=!!work
 document.body.classList.toggle('working',!!work)
 put('wing',r.guide?'Rest bird':'Call bird')
 $('wing').setAttribute('aria-pressed',String(!!r.guide))

 $('changeLead').disabled=(r.i===8&&!r.cleared)||!!work||!!(r.i===7&&r.quay?.started&&!r.cleared)
 put('location',pairLabel(r)+'  ·  '+label[r.i]+($('changeLead').disabled?'':'   ⇄'))
 put('street',where(r))
 if(!r.panorama){
   const description=label[r.i]+' · '+pairLabel(r)+' · '+where(r)
   if($('world').ariaLabel!==description)$('world').ariaLabel=description
 }
 put('target',r.sailing?'Riding the wind':r.auto?'Walking to '+goal.label:focus?.label||'Explore · Map')
 put('compass',r.sailing?'Above the rooftops':distanceLabel(r,focus)+'   ·   '+k+'/3 keepsakes')
 put('use',r.sailing?'Gliding':r.auto?'Stop':!near?(r.assisted===false?'Look around':'Walk to'):pick==='side'?'Play':pick==='jetty'?(old&&!r.cleared?'Follow':'Board'):pick==='bird'?(r.met?r.guide?'Rest':'Call':'Meet'):pick==='find'?toolAt(r.i,near.bit)[0]:pick==='door'?'Enter':pick==='exit'?'Outside':pick==='puzzle'?(old&&r.cleared?'Sail':k>=2?'Begin':'Find clues'):pick==='lift'?'Climb':'Glide')
 put('lens',r.sideView?'3D views':camera[r.view])
 $('use').disabled=$('leap').disabled=!!r.sailing
 const text=r.noteTime>0?r.note:r.sailing?'':r.auto?'Use an arrow to take the lead.':(pick==='puzzle'&&k>=2)?(old&&r.cleared?'Return to the boat':goals[r.i]):pick==='side'?'Ribbon game · '+near.label:pick==='find'?'Space · '+near.label:near&&pick!=='puzzle'?'Space · '+near.label:k<2?'Find two keepsakes. The third is yours to discover.':'Return to the square, or keep exploring.'
 put('notebook',text)
 put('howWalk',r.zone==='inside'?'Arrows · Walk     B · Outside     J · Map':document.body.dataset.edition==='paper'?'Arrows · Walk     Shift · Jump     V · View     J · Map':'Arrows · Walk     Shift · Jump     V · 2.5D / 3D     X · Camera     J · Map')
 if(work){
   const [name,help,progress,command,dir]=workHud(r)
   put('workName',name);put('workHelp',help)
   $('workPrompt').dataset.dir=dir
   $('workPrompt').querySelector('i').style.width=(progress*100)+'%'
   put('use',command)
   put('howWalk','← →  ·  '+help+'     B · Back')
   put('target',name);put('compass',q.phase==='carry'?q.targetBit?'Release or press Space':'Walk to the light':'B · Cancel')
 }else{
   if(r.effect&&r.effect.age<4)put('notebook',toolAt(r.i,r.effect.bit)[1])
   if(old&&q&&!r.auto){
     if(pick==='puzzle'&&!r.cleared&&r.i===8&&q.freed)put('use',q.windMask===3?'To boat':'Catch')
     if(pick==='neighbor')put('use','Look')
     if(pick==='cat'){
       put('use',r.tabbyMet?'Play again':'Play')
       if(r.noteTime<=0)put('notebook','Space · Roll the thread to the cat')
     }
     if(pick==='mirror')put('use',litMirror(r,near.id)?'Look':'Turn')
     if(pick==='jetty'&&cleared)put('use','Board')
     if(pick==='puzzle'&&!r.cleared&&r.i===7&&q.lensMask===3)put('use','Unfold')
     if(pick==='find'&&r.i===8&&near.bit===2&&!(r.found&2))put('use','Mend sail')
     if(r.noteTime<=0&&pick!=='cat'&&!r.sailing&&!r.auto&&!r.cleared){
       if(r.i===8&&q.windMask)put('notebook',q.windMask===3?'Both lights are on. Board the boat.':'The boat is ready. You can still bring a gust to the other neighbor.')
       else if(r.i===8&&q.freed)put('notebook','Take the wind from the sheet. Mill to the left, bakery to the right.')
       if(r.i===7&&r.quay.started)put('notebook',q.lensMask===3?'Both lights have met. Unfold the map in the square.':q.lensMask?'Find the other mirror.':'Walk to either mirror and press Space.')
     }
   }
 }
 radar(r,focus)
}
