// The scout waits over a distant light. On approach it banks out of the
// children's silhouette and turns toward the light from beside the boat.
export function scoutOverWater(j,t){
 const m=j.marks?.[j.gate]
 if(!m||!j.guide||j.leg!=='cross')return null
 const hull=.5+.36*j.x,target=.5+.36*m.x
 const delta=Math.abs(hull-target)
 const q=Math.max(0,Math.min(1,(.265-delta)/.193))
 const near=q*q*(3-2*q),side=m.x>0?-1:1
 const x=(1-near)*target+near*(hull+side*.202)
 const ahead=.21*Math.min(1,Math.max(0,m.u-j.u)/.39)
 const bank=Math.sin(near*Math.PI)
 const y=.543-ahead*(1-.68*near)-.157*bank-.035*near+.013*Math.sin(t*2.28)
 return {x,y,dir:near>.48?-side:(m.x<j.x?-1:1)}
}
