import {invitation} from './timing.js'
const drawings=import.meta.glob('./[0-8]-paper.js',{eager:true,import:'draw'})

export function landfallPaper(c,j,t,w,h,waterline){
 const state=invitation(j,t)
 const draw=drawings['./'+j.to+'-paper.js']
 if(!state||!draw)return
 const {k,q}=state,wet=j.medium==='water'
 for(const side of [-1,1]){
   const size=Math.min(h*.00119,w*.00084)*(.72+.27*k+.035*q)
   const x=w*(.5+side*(.39+.224*(1-k)+.016*q))
   const y=wet?waterline+h*.108*k:h*(.59+.017*Math.sin(state.t*.87+side*1.3))
   c.save();c.translate(x,y);c.scale(size,size)
   if(wet){
     c.save();c.scale(1,-.372);c.globalAlpha=.18
     c.transform(1,.012,.041,1,0,2);draw(c,side,state);c.restore()
   }
   draw(c,side,state)
   c.restore()
 }
}
