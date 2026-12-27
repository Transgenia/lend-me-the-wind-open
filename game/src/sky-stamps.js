import {mark} from './viento/ink.js'
import {selectStar} from './sky-log.js'
let shown=null,active=-1
export function skyStamps(s){
 const host=document.getElementById('starStops')
 if(!host)return
 const log=s.constellation&&s.phase==='sky'?s.logSky:null
 if(!log){host.hidden=true;return}
 host.hidden=false
 if(log!==shown){
   host.replaceChildren();shown=log;active=-2
   for(const [i,stop] of log.stops.entries()){
     const b=document.createElement('button'),[x,y]=log.points[stop.index]
     b.type='button';b.dataset.star=stop.id;b.title=stop.label
     b.setAttribute('aria-label',stop.label+'. '+stop.fact)
     // Equal to the perspective projection of each three-dimensional light
     // at the solved viewpoint, including in portrait and the paper edition.
     b.style.left='calc(50% + '+x+' * min(32vw,37vh))'
     b.style.top='calc(51.75% - '+y+' * min(32vw,37vh))'
     const icon=document.createElement('canvas')
     icon.width=icon.height=116;icon.setAttribute('aria-hidden','true')
     mark(icon.getContext('2d'),stop.id,58,58,2.15,s.firstGift)
     b.append(icon);host.append(b)
     b.onclick=()=>selectStar(s,i)
     b.onfocus=()=>selectStar(s,i)
   }
 }
 if(active!==log.current){
   active=log.current
   Array.from(host.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))
 }
}
