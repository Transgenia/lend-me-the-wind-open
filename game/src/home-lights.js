// These arcs are in the local coordinates of the original street. Paper and
// WebGL show the same three windows returning to the same folds of the map.
import {signalOrder} from './first-gust.js'
const {PI,sin,cos,max,min}=Math
const ease=(t,a,b)=>{
  const u=max(0,min(1,(t-a)/(b-a)))
  return u*u*(3-2*u)
}
const from=[[-3.22,2.48,-1.23],[3.33,2.11,-1.4],[1.76,2.97,-1.88]]
export function lightPath(age,j,steady=false,first=0){
 const [x,y,z]=from[j],lag=signalOrder(first)[j]*.61
 const u=steady?1:ease(age-lag,.95,4.97)
 const arc=sin(PI*u)
 const a=ease(age,0,.73)
 const glint=sin(PI*ease(age-lag,4.44,5.6))
 return {
   x:x*(1-u)+(.36+j*.446)*u+arc*(j===0?-.26:.16),
   y:y*(1-u)+(1.435+(j===1?.112:0))*u+arc*(1.07-j*.114),
   z:z*(1-u)+.277*u+.58*arc,
   size:a*(.041+.029*arc+(steady?0:.043*glint)),
   strength:a*(.49+.29*arc+.19*glint)
 }
}
// Each cutting of paper has its own fold and a slightly different takeoff.
export function flightOfPaper(elapsed,j){
 const sign=j%2?1:-1,age=elapsed-.124*j
 const u=ease(age,0,3.52)
 return {
   x:.53+sign*(u*(4.92+j*.162)+.122*sin(2*PI*u)),
   y:1.08+sin(PI*u)*(.72+.093*j)+.84*u+.092*sin(PI*4*u+j),
   z:.184-1.15*u+.217*sin(PI*2*u+j),
   pitch:.35*cos(PI*u)+.195*sin(PI*4*u+j),
   fold:.17+.67*(.5+.5*sin(age*8.78+j*.13)),
   size:.132*ease(age,0,.37)*(1-ease(age,2.31,3.49))
 }
}
