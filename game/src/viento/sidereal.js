// A pilot's constellation. Points drift on offset arcs, bending around a
// moving depression under the keel. Both editions use the same projection.
const {sin,cos,exp,abs}=Math
export function siderealField(){
 let oldT=null,phase=0,wake=0,bend=0
 return (j,t,write)=>{
  const dt=oldT==null||j.still?0:Math.max(0,Math.min(.1,t-oldT));oldT=t
  const coasting=Math.min(1,Math.abs(j.speed||0)*9)
  const turn=Math.max(-1,Math.min(1,j.steer||0))
  bend+=(turn-bend)*(1-exp(-dt*3.9))
  wake+=(coasting+.34*abs(turn)-wake)*(1-exp(-dt*2.7))
  if(j.still){phase=0;bend=0;wake=0;t=0}
  phase+=dt*(.16+.56*wake+.24*bend)
  // Five tapered strands. A slow, sparse halo, then faster lights on the inner orbit.
  for(let lane=0;lane<5;lane++){
   const depth=(lane-2)/2,offset=lane*.751
   const clock=phase*(1.02-.17*abs(depth))
   for(let k=0;k<64;k++){
     const a=k*.109375+.145*lane+3.5-.46*clock+.03*sin(1.73*k+offset)
     const x=(a-7*Math.floor(a/7))-3.5
     const d=x+.34*bend,y2=d*d
     const well=exp(-1.48*y2),long=exp(-.38*y2)
     const v=1-.55*well,tail=Math.max(0,-d)*long
     const ripple=.043*sin(2.13*x+phase+offset)+.026*cos(1.63*x-.27*t+depth)
     const warp=.082*sin(3.61*d+2.17*phase+.5*depth)*tail*wake
     const y=.008-.19*long+.123*depth*v+ripple*v+warp+.028*sin(k*19.29+lane)*v
     const slope=.135*d*long+v*(.093*cos(2.13*x+phase+offset)-.043*sin(1.63*x-.27*t+depth))+.275*cos(3.61*d+2.17*phase+.5*depth)*tail*wake
     const flicker=.55+.45*cos(k*4.811+lane+1.53*t)
     const energy=(1-.27*abs(depth))*(.15+.69*long+.25*well)*Math.min(1,(3.5-abs(x))/.76)
     const key=(lane*13+k)%11===0
     const size=(key?.0148:.0057)*(.73+.67*flicker+.39*well)
     const len=key?size*1.14:size*(1.16+(1.61+6.4*wake)*(.23+.77*flicker)*v)
     write(lane*64+k,x,y,depth,slope,len,size,energy*(key?1:.3+.68*flicker),key,lane)
   }
  }
 }
}
export function inkField(c){
 const field=siderealField()
 return (j,t,x,y,width)=>{
   c.save();c.translate(x,y);c.scale(width,-width)
   c.globalCompositeOperation='lighter'
   const aura=c.createRadialGradient(0,0,0,0,0,1)
   aura.addColorStop(0,'rgba(146,156,255,.115)');aura.addColorStop(1,'rgba(87,105,232,0)')
   c.save();c.translate(0,-.184);c.scale(1.58,.192);c.fillStyle=aura;c.fillRect(-1,-1,2,2);c.restore()
   field(j,t,(n,x,y,depth,m,l,h,opacity,key,lane)=>{
     c.fillStyle=key?'#fff2ce':lane%2?'#b194f5':'#73dbea'
     c.globalAlpha=opacity
     h=Math.max(.73/width,h);l=Math.max(l,h)
     c.beginPath();c.moveTo(x-l,y-l*m);c.lineTo(x,y+h);c.lineTo(x+l,y+l*m);c.lineTo(x,y-h)
     c.closePath();c.fill()
   })
   c.restore()
 }
}
