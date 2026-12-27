// Character space is +X forward, +Y up. The actor's yaw rotates the whole
// chain, so the knees continue to follow the toes after turning around.
export const thigh=.218,shin=.211
const reach=thigh+shin-.0007
export function sole(side,bend,step,out={}){
 out.x=.021+.024*side+step*(.125-.073*bend)
 out.y=.061+Math.max(0,step)*(.081-.045*bend)
 out.z=side*.102
 return out
}

export function pelvisHeight(x,y,feet){
 // At the far end of a step let the pelvis sink slightly rather than lengthen
 // the trailing leg. The planted ankle must not move as the body lowers.
 for(const {side,foot} of feet){
    const ankle=foot.position
    const dx=x-ankle.x,dz=side*.079-ankle.z
    y=Math.min(y,ankle.y+Math.sqrt(Math.max(0,reach*reach-dx*dx-dz*dz)))
 }
 return y
}

export function forwardKnee(hip,ankle,side,bend,out={},upper=thigh,lower=shin){
 const dx=ankle.x-hip.x,dy=ankle.y-hip.y,dz=ankle.z-hip.z
 const d=Math.max(.00001,Math.hypot(dx,dy,dz))
 const ux=dx/d,uy=dy/d,uz=dz/d
 const a=(upper*upper-lower*lower+d*d)/(2*d)
 const height=Math.sqrt(Math.max(0,upper*upper-a*a))
 // The knee travels on the forward half of the circle at the intersection
 // of two spheres. A small outward component gives each leg its own space.
 const outward=side*(.049+.131*bend),projection=ux+uz*outward
 const px=1-projection*ux,py=-projection*uy,pz=outward-projection*uz
 const scale=height/Math.max(.00001,Math.hypot(px,py,pz))
 out.x=hip.x+ux*a+px*scale
 out.y=hip.y+uy*a+py*scale
 out.z=hip.z+uz*a+pz*scale
 return out
}

export function lowerBody(state,wanted,dt){
 const target=Number(!!wanted)
 const offset=state.duck-target,b=state.duckSpeed+18*offset,decay=Math.exp(-18*dt)
 state.duck=target+(offset+b*dt)*decay
 state.duckSpeed=(state.duckSpeed-18*b*dt)*decay
}

// Contact is the simulation's authority. The anticipation and the soft
// recovery do not count towards a high ribbon or a low arch.
export function spring(state){
 if(state.sailing||state.air>.001||state.vy>0||state.duck>.2||state.lowered||state.leap)return false
 state.leap={time:0,launched:false,touch:-1}
 return true
}
export function gravity(state,dt){
 const arc=state.leap
 if(arc){
    arc.time+=dt
    if(arc.touch>=0){
       if(arc.time-arc.touch>=.254)state.leap=null
       return
    }
    if(!arc.launched){
       if(arc.time<.076)return
       arc.launched=true;state.vy=4.27
    }
 }
 state.vy-=dt*9.81
 state.air=Math.max(0,state.air+state.vy*dt)
 if(!state.air){state.vy=0;if(arc)arc.touch=arc.time}
}

function ease(v){
 v=Math.min(1,Math.max(0,v))
 return v*v*(3-2*v)
}
export function leapPose(body,lead=true,small=false){
 const arc=body.leap
 if(!arc)return null
 const lag=lead?0:.032
 const t=Math.max(0,arc.time-lag),after=t-arc.touch
 const load=ease(t/.061)*(1-ease((t-.06)/.094))
 const landing=arc.touch<0?0:ease((after+.032)/.106)*(1-ease((after-.075)/.142))
 const crest=arc.launched?ease((t-.091)/.282)*(1-ease((t-.564)/.353)):0
 const stretch=arc.launched?ease((t-.059)/.115)*(1-ease((t-.196)/.19)):0
 const descent=arc.launched?ease((t-.403)/.277)*(1-ease((t-.84)/.131)):0
 const bearing=arc.touch<0?Math.max(0,body.air-lag*body.vy-.5*9.81*lag*lag):
    Math.max(0,-after*3.9)
 return {bend:load*.49+landing*.66+crest*(small?.22:.16),load,landing,crest,stretch,descent,
     lift:bearing*(lead?1:small?.932:.972),leg:small?-1:1,
     swing:stretch*.68+crest*.79+descent*.33-load*.43-landing*.25}
}
export function tuck(ankle,side,arc){
 const front=side===arc.leg,peak=arc.crest
 ankle.x+=(front?.112:-.163)*peak-.062*arc.stretch+(front?.061:-.044)*arc.descent
 ankle.y+=(front?.155:.093)*peak+(front?.026:.069)*arc.stretch+.012*arc.descent
 ankle.z+=side*.016*peak
 return (front?.127:-.51)*peak-.51*arc.stretch-.18*arc.descent
}
