// Read the order of the two gifts from the original street. The lamp and
// kindness choices have their own rules and are never inferred from this.
export function gifts(first,mask){
 if((first!==1&&first!==2)||!(mask&first))return []
 return mask===3?[first,3-first]:[first]
}
export function memoryLine(first,mask){
 const a=gifts(first,mask)
 if(a.length===2)return a[0]===1?'The mill turned first. Then the bread cooled on the sill.':'The bread cooled first. Then the mill began to turn.'
 return a[0]===1?'Somewhere, a mill is still turning.':a[0]===2?'Somewhere, a loaf is still warm.':''
}
// Star maps on the folds. Path breaks let each mark read at pocket scale.
const lines=[
 [],
 [[-12,13,-9,-3,0,-9,9,-3,12,13,-12,13],[0,-6,-16,-17,-12,-21,0,-6,11,-22,15,-18,0,-6,16,5,12,9,0,-6,-11,10,-15,6,0,-6]],
 [[-21,4,-17,-5,-9,-11,0,-13,11,-10,18,-4,21,5,16,10,-16,10,-21,4],[-12,-8,-8,0],[-3,-12,1,-3],[7,-11,11,-3]]
]
export function stamp(c,kind,x,y,scale,ink,bulb){
 if(!lines[kind]?.length)return
 c.save();c.translate(x,y);c.scale(scale,scale)
 c.lineCap=c.lineJoin='round';c.lineWidth=1.31;c.strokeStyle=ink;c.fillStyle=bulb
 for(const path of lines[kind]){
   c.beginPath()
   for(let j=0;j<path.length;j+=2)c[j?'lineTo':'moveTo'](path[j],path[j+1])
   c.stroke()
   for(let j=0;j<path.length;j+=2){
      c.beginPath();c.arc(path[j],path[j+1],j===0?1.71:1.34,0,Math.PI*2);c.fill()
   }
 }
 c.restore()
}
const east=[1,0,2],west=[0,1,2]
export const signalOrder=first=>first===2?east:west
