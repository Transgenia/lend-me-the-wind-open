import * as T from 'three'
import {V,group,shape,box,rod,halo,lit,blob,tri} from './art.js'
import {particles} from './air.js'

const {sin,cos,PI}=Math
const y=x=>-.045*x*x
const gold=0xfbb550, copper=0xab5a2c, ivory=0xffdda2, azure=0x37f0ed

function windmill(parent) {
  const root=group(parent,-3.28,y(-3.28),-.53)
  const tower=0xe1a461
  rod(root,tower,V(),V(0,1.6,0),.34,.205,16)
  rod(root,0x984134,V(0,1.58,0),V(0,1.98,0),.34,.014,10)
  rod(root,copper,V(0,.085,0),V(0,.16,0),.361,.343,16)
  box(root,0x532d23,0,.32,.31,.196,.348,.043)
  const slit=lit(0x663e33)
  box(root,slit,0,.72,.276,.116,.18,.024)
  const sail=group(root,0,1.394,.33)
  const light=halo(root,gold,.86,0,.74,.33,0)
  const cotton=0xffe7b2
  for(let i=0;i<6;i++){
    const vane=group(sail)
    vane.rotation.z=i*PI/3
    box(vane,copper,0,.355,0,.036,.708,.031)
    tri(vane,cotton,-.018,.16,.001,-.225,.69,.022,-.022,.69,.004)
    tri(vane,0xd87c39,-.026,.68,.009,-.220,.68,.025,-.185,.597,.032)
  }
  blob(sail,gold,0,0,.04,.10,.10,.082)
  const flour=particles(root,'STREAM',320,0xffdf90)
  const baked=group(parent,2.67,y(2.67),-.1)
  const steam=particles(baked,'STREAM',230,0xffce78)
  const warm=halo(baked,gold,1.76,0,.75,.12,0)
  let prev=0,angle=.25,speed=0
  return s=>{
    if(s.t<prev){speed=0;angle=.25}
    const dt=Math.max(0,Math.min(.08,s.t-prev))
    prev=s.t
    const millOn=s.windMask&1,shopOn=s.windMask&2
    const torque=millOn?.89+1.55*s.wind:0
    speed=T.MathUtils.damp(speed,torque,1.55,dt)
    angle-=speed*dt
    sail.rotation.z=angle
    slit.color.setHex(millOn?0xffc55d:0x663e33)
    light.material.opacity=millOn?.83:0
    flour(s.t,millOn?.65:0,s.wind,V(0,.37,.18),V(1.05,1.35,0))
    steam(s.t,shopOn?.8:.07,s.wind,V(.1,.56,.09),V(.72,1.47,-.07))
    warm.material.opacity=shopOn?.39:0
    return speed
  }
}

function ray(parent,col,thickness){
  const shaft=shape(parent,new T.CylinderGeometry(1,1,1,8),new T.MeshBasicMaterial({
    color:col,blending:T.AdditiveBlending,transparent:true,depthWrite:false
  }))
  const Y=V(0,1,0)
  return (start,end,intensity)=>{
    const dir=end.clone().sub(start)
    shaft.position.copy(start).lerp(end,.5)
    shaft.scale.set(thickness,dir.length(),thickness)
    shaft.quaternion.setFromUnitVectors(Y,dir.normalize())
    shaft.material.opacity=intensity
    shaft.visible=intensity>.001
  }
}

function mirror(parent,sign){
  const x=3.28*sign,bit=sign===-1?1:2
  const root=group(parent,x,y(x),-.29)
  const tint=sign<0?azure:0xffb059
  const mid=group(root,0,1.19,0)
  rod(root,0x7d4524,V(),V(0,1.17,0),.095,.042)
  for(const z of [.08,.145,.59,.638])rod(root,gold,V(0,z,0),V(0,z+.043,0),z<.3?.19:.09,z<.3?.16:.09)
  const stand=group(mid)
  shape(stand,new T.TorusGeometry(.361,.024,7,32),gold)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    blob(stand,i%3===0?lit(tint):copper,.36*cos(a),.36*sin(a),.014,.027,.027,.024)
  }
  const disk=group(mid)
  const metal=new T.MeshStandardMaterial({color:0x278c99,metalness:.43,roughness:.2,emissive:0x08626a,side:T.DoubleSide})
  shape(disk,new T.CircleGeometry(.31,32),metal)
  shape(disk,new T.TorusGeometry(.309,.019,6,30),ivory)
  const tip=box(disk,lit(tint),0,.09,.04,.024,.32,.027)
  box(disk,lit(0xfff5bc),0,0,.04,.27,.019,.029)
  const dot=halo(disk,tint,.63,0,0,.07,.74)
  const shine=halo(root,tint,1.12,0,1.19,.16,.34)
  const from=V(x,y(x)+1.19,-.12)
  const receiver=V(sign<0?.26:1.41,1.74,.04)
  const star=halo(parent,tint,.45,...receiver.toArray(),.42)
  const hot=halo(parent,tint,.61,0,0,0,.81)
  const beam=ray(parent,tint,.008),haze=ray(parent,tint,.041)
  const inward=particles(parent,'STREAM',160,tint)
  const handle=group(root,-sign*.19,.63,.29)
  blob(handle,copper,0,0,0,.068,.068,.05)
  let angle=0,prev=0
  return s=>{
    const on=(s.lensMask&bit)!==0
    const steering=s.phase==='lens'&&s.lensSide===sign
    const target=sign*.63
    const ideal=on?target:steering?s.aim:0
    if(s.t<prev)angle=0
    angle=T.MathUtils.damp(angle,ideal,16,T.MathUtils.clamp(s.t-prev,0,.1))
    prev=s.t
    const err=sign*(angle-target)
    disk.rotation.y=-sign*.41+.23*angle
    disk.rotation.z=-angle*1.33
    tip.scale.y=.32+.055*(on?1:0)
    const to=receiver.clone()
    to.y+=err*1.82
    to.x+=sign*Math.abs(err)*.35
    const energy=on?.85:steering?.69:.16
    metal.emissive.setHex(on?tint:0x08626a)
    metal.emissiveIntensity=on?.8:.24+energy*.6
    beam(from,to,energy)
    haze(from,to,energy*.135)
    dot.material.opacity=.51+energy*.32
    hot.position.copy(to)
    hot.material.opacity=energy
    shine.material.opacity=.18+energy*.33
    star.material.opacity=on?.91:.31+.21*cos(s.t*3)
    inward(s.t,on?.41:.025,.06,from,to)
    return handle.getWorldPosition(V())
  }
}

export function makeLife(roofs,windows){
  const spin=windmill(roofs)
  const mirrors=[mirror(windows,-1),mirror(windows,1)]
  const aura=particles(roofs,'CURL',320,0xffd45a)
  const essence=particles(roofs,'STREAM',350,0xffc24f)
  const spark=particles(roofs,'BURST',197,0xffdf84)
  const gust=halo(roofs,gold,.73,0,0,0,.62)
  const goldGlow=new T.PointLight(0xffb343,.2,1.27)
  roofs.parent.add(goldGlow)
  const sky=particles(roofs,'FIREFLY',620,0xffda91)
  const blue=particles(windows,'FIREFLY',850,0x83faff)
  const release=particles(windows,'BURST',344,0x84f9ff)
  const current=V(),event=V(),source=V(.56,1.22,.09)
  let before=0,burstAt=-8,mask=0,drops=0,previous=0,airTime=0
  function update(s,night){
    if(s.t<previous){
      mask=drops=before=airTime=0;burstAt=-8
    }
    const dt=Math.min(.1,Math.max(0,s.t-previous))
    previous=s.t
    airTime+=s.wind*dt
    if(night){
      blue(s.t,.55+.45*s.light,airTime)
      const anchors=mirrors.map(m=>m(s))
      if(s.lensMask!==before || (s.phase==='reveal'&&s.age<.08)){
        const sign=(s.lensMask^before)&1?-1:1
        event.set(sign*3.28,y(3.28)+1.19,-.13)
        if(s.phase==='reveal')event.set(.73,1.36,.23)
        before=s.lensMask;burstAt=s.t
      }
      release(s.t-burstAt,s.t-burstAt<1.45?1:0,.5,event)
      return {handle:anchors[s.lensSide===-1?0:1],speed:0}
    }
    sky(s.t,.54+Math.min(.34,s.wind*.7),airTime)
    const speed=spin(s)
    if(s.windMask!==mask || s.drops!==drops){
      const bit=s.windMask^mask
      const x=bit===1?-3.28:bit===2?2.67:s.x
      event.set(x+(bit?0:.474),y(x)+(bit===1?1.42:bit?.69:1.16),bit?.06:-.37)
      mask=s.windMask;drops=s.drops;burstAt=s.t
    }
    spark(s.t-burstAt,s.t-burstAt<1.45?1:0,.4,event)
    return {handle:null,speed}
  }
  function carry(s,hand){
    const active=s.phase==='carry', intensity=active?.21+.79*s.cargo:(s.freed&&s.windMask!==3?.36:0)
    current.copy(active?hand:source)
    current.y+=active?.105:.035*sin(s.t*2)
    aura(s.t,intensity,s.wind,current)
    essence(s.t,active?Math.max(0,1-s.cargo)*.86:0,s.wind,source,current)
    gust.position.copy(current);gust.material.opacity=intensity*.84
    goldGlow.position.copy(current);goldGlow.intensity=intensity*.31
  }
  return {update,carry,goldGlow}
}
