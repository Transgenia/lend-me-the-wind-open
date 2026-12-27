// Images painted on the shadow theatre and the middle tank in the two editions.
// u is the fraction of the existing epilogue. No new timer or input lock.
export function inFocus(u){
 const edge=x=>Math.min(1,Math.max(0,x)),smooth=x=>x*x*(3-2*x)
 return smooth(edge((u-.035)/.295))*(1-smooth(edge((u-.812)/.186)))
}
export function remembered(c,i,u,steady=false){
 const {PI,sin,cos}=Math
 const ease=x=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t)}
 const dot=(x,y,a,b=a,color='#fff3aa')=>{
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill()
 }
 const line=(ink,l,...pts)=>{
   c.strokeStyle=ink;c.lineWidth=l;c.beginPath();c.moveTo(pts[0],pts[1])
   for(let k=2;k<pts.length;k+=2)c.lineTo(pts[k],pts[k+1])
   c.stroke()
 }
 const ink='#523047'
 c.save();c.lineCap=c.lineJoin='round'
 if(steady)u=.64
 c.globalAlpha*=ease(u*5)
 if(i===2){
   // The reflection is broken into rippling horizontal strips of light.
   const pale='#fff7c3',blue='#103c59'
   const r=41*(.78+.22*ease(u*3))
   const face=c.createRadialGradient(0,0,4,0,0,r)
   face.addColorStop(0,'#fff9c1');face.addColorStop(.82,'#ffe7b1');face.addColorStop(1,'#ebba71')
   dot(0,0,r+5,r+5,'#1f5259');dot(0,0,r+3,r+3,pale);dot(0,0,r,r,face)
   for(let j=0;j<12;j++){
      const a=j*PI/6
      line(blue,j%3===0?3.6:1.82,r*.81*cos(a),r*.81*sin(a),r*.92*cos(a),r*.92*sin(a))
   }
   line(blue,3.15,0,0,0,-r*.74);line('#ac4545',4.35,0,0,0,r*.58)
   dot(0,0,4,4,blue)
   for(let j=0;j<8;j++){
      const y=48-j*12+2*sin(23*u+j)
      const a=-67+13*sin(j*1.4+15*u)
      line('#d5fffc91',1.4,a,y,a+33,y-.83,a+52,y+.62)
      line('#65e6e9bc',1.95,9+17*cos(j+21*u),y-3.2,58,y-3.9)
   }
 }else{
    // Two figures back to back, the younger child's heel briefly off the floor.
    const lift=ease((u-.37)*5)*(1-ease((u-.767)*5))
    const grad=c.createRadialGradient(0,7,1,0,0,74)
    grad.addColorStop(0,'#fff7ba');grad.addColorStop(.59,'#ffce86c2');grad.addColorStop(1,'#ffac5c00')
    c.fillStyle=grad;c.fillRect(-75,-58,150,116)
    for(const k of [-1,1]){
       const big=k===-1,raise=big?0:6.71*lift
       c.save();c.translate(big?-14:14,50-raise);c.scale(k*(big?1:.853),big?1:.836)
       const cut=new Path2D('M -7 -52 Q -10 -46 -8 -37 L -14 -20 Q -6 -15 7 -18 L 13 -20 L 8 -40 Q 11 -55 1 -54 L 0 -62 L -5 -62 L -5 -53 Z')
       c.fillStyle=ink;c.fill(cut)
       line(ink,5,-4,-21,-5,-11,-5,1,1,1)
       line(ink,5,4,-21,6,-10,6,1,11,1)
       if(!big){
          line(ink,3,-5,1,2,1+raise);line(ink,3,6,1,14,1+raise)
       }
       dot(0,-65,10.6,12.1,ink)
       dot(9.7,-64,2.4,1.47,ink)
       dot(-1.5,-72.4,11,6.2,ink)
       if(big){
          dot(-9.6,-72,5.3,4.5,ink);dot(-10.8,-63,4.4,6.2,ink)
          dot(-12.8,-58,3.23,3.78,ink);dot(-13.1,-55,2.44,1.84,'#b04844')
       }
       line(ink,4,5,-47,11,-38,15,-31)
       c.restore()
    }
    c.font='bold 11.8px Inter, sans-serif'
    c.fillStyle=ink;c.textAlign='center'
    for(const [j,x,y,label] of [[0,-38,-34,'LÍA'],[1,36,-24,'NICO']]){
       const q=ease((u-.061-j*.165)*8)
       if(q<.008)continue
       line('#994334',1.91,x-14,y+3,x-14+28*q,y+2)
       if(q>.71)c.fillText(label,x,y)
    }
 }
 c.restore()
}
