import {T,V,group,box,blob,tri,stroke,star,ring,disc,ivory,wood,honey} from './craft.js'
import {clamp} from './tide.js'

const colors=[0xffad39,0xf4be58,0x42c3ba,0xb9a0ee,0xd58ce9,0xffc95d,0xe77c60,0x76c6df,0xd7654a]
const trim=[0xffdf9b,0xffe8aa,0xd5fbec,0xe9dbff,0xf5c3fa,0xffe3a1,0xffd0a5,0xd9f2ff,0xffdd9c]

function decorate(g,i,x,y,z,scale=1){
  const accent=colors[i]??honey,light=trim[i]??ivory
  if(i===1){
    disc(g,accent,x,y-.025,z,.105*scale,.12*scale,.09*scale,10)
    disc(g,light,x,y+.04*scale,z,.027*scale,.025*scale,.027*scale,10)
    box(g,wood,x,y+.105*scale,z,.035*scale,.075*scale,.035*scale)
  }else if(i===4){
    for(let j=0;j<5;j++){
      const a=j*Math.PI*2/5
      blob(g,[0x9470d9,0xbd83e8,0xe4a8ed,0xa881eb,0xc792ef][j],x+Math.cos(a)*.09*scale,y+Math.sin(a)*.09*scale,z,.064*scale,.064*scale,.033*scale)
    }
    blob(g,honey,x,y,z+.035*scale,.046*scale,.046*scale,.025*scale)
  }else if(i===0){
    tri(g,accent,x,y+.14*scale,z,x+.11*scale,y,z,x,y,z+.026*scale)
    tri(g,light,x,y,z,x-.11*scale,y,z,x,y-.14*scale,z+.026*scale)
    stroke(g,wood,[[x,y+.14*scale,z+.03],[x,y-.14*scale,z+.03]],.008*scale)
  }else if(i===2){
    blob(g,0x8ee9df,x,y,z,.065*scale,.11*scale,.03*scale)
    blob(g,0xffffff,x-.018*scale,y+.035*scale,z+.029,.015*scale,.027*scale,.009*scale)
  }else if(i===3){
    disc(g,0x8d76bf,x,y,z,.105*scale,.035*scale,.105*scale,20)
    ring(g,light,x,y,z+.03,.069*scale,.009*scale,24)
    box(g,light,x,y,z+.05,.015*scale,.077*scale,.012*scale).rotation.z=.57
  }else if(i===7||i===8){
    box(g,accent,x,y,z,.16*scale,.17*scale,.025*scale)
    box(g,light,x,y-.105*scale,z,.21*scale,.025*scale,.031*scale)
    for(const side of [-1,1])box(g,accent,x+side*.105*scale,y+.025*scale,z,.07*scale,.11*scale,.024*scale).rotation.z=side*.22
  }else{
    star(g,accent,x,y,z,.13*scale)
    blob(g,light,x,y,z+.025,.04*scale,.04*scale,.02*scale)
  }
}

function makeJump(parent,i){
  const g=group(parent),a=colors[i]??honey,l=trim[i]??ivory
  box(g,0x47304b,0,0,-.03,1.72,.16,.035)
  box(g,a,0,.012,.002,1.68,.12,.044)
  box(g,l,0,.012,.029,1.32,.018,.012)
  for(const side of [-1,1]){
    tri(g,a,side*.82,.07,.012,side*1.02,0,.012,side*.82,-.07,.012)
    stroke(g,lighten(a),[[side*.84,.02,.055],[side*.84,-.11,.055],[side*.74,-.19,.055]],.012)
  }
  for(let j=0;j<5;j++){
    const x=(j-2)*.29
    box(g,j%2?a:l,x,-.105,.017,.028,.105,.025).rotation.z=(j-2)*.035
  }
  ring(g,0xffdf9b,0,0,.066,.22,.018,28)
  decorate(g,i,0,0,.095,.68)
  return g
}

function lighten(c){return new T.Color(c).lerp(new T.Color(0xffffff),.28).getHex()}

function makeDuck(parent,i){
  const g=group(parent),a=colors[i]??honey,l=trim[i]??ivory
  stroke(g,wood,Array.from({length:9},(_,j)=>{
    const x=(j/8-.5)*2.18
    return [x,.29-.18*(1-Math.abs(j-4)/4),-.01]
  }),.026)
  stroke(g,l,Array.from({length:9},(_,j)=>{
    const x=(j/8-.5)*2.18
    return [x,.29-.18*(1-Math.abs(j-4)/4),.018]
  }),.008)
  for(let j=0;j<9;j++){
    const u=j/8,x=(u-.5)*2.03,y=.27-.18*(1-Math.abs(j-4)/4)
    const c=j%2?a:l,flag=group(g,x,y-.035,0)
    flag.rotation.z=(u-.5)*.22
    box(flag,c,0,-.062,.014,.17,.12,.025)
    tri(flag,c,-.085,-.12,.014,0,-.12,.014,.085,-.12,.014)
    box(flag,lighten(c),0,-.062,.03,.022,.07,.009)
  }
  for(const x of [-.55,0,.55])decorate(g,i,x,.12,.07,.55)
  return g
}

function independentMaterials(root){
  root.traverse(o=>{
    if(!o.isMesh||!o.material)return
    o.material=o.material.clone()
    o.material.transparent=true
    o.material.opacity=1
  })
}

export function walkTrial(scene,i){
  const root=group(scene),jump=makeJump(root,i),duck=makeDuck(root,i)
  independentMaterials(root)
  const forward=V(1,0,0),side=V(0,0,1),start=V(),target=V(),hand=V(),camFront=V()
  const temp=V()
  return (r,t,leader,cam,interior=false)=>{
    const trial=r?.trial
    if(!trial||!['jump','duck'].includes(trial.move)){root.visible=false;return null}
    const approach=clamp(Number(trial.approach)||0),clearance=trial.passed?clamp(Number(trial.clearance)||0):0
    const catching=trial.move==='jump',piece=catching?jump:duck
    jump.visible=catching;duck.visible=!catching;root.visible=true
    forward.set(1,0,0).applyQuaternion(leader.actor.quaternion).setY(0).normalize()
    camFront.set(cam.position.x-leader.actor.position.x,0,cam.position.z-leader.actor.position.z).normalize()
    side.set(-camFront.z,0,camFront.x)
    const lane=(trial.slot===1?1:-1)*.78*(1-approach)
    const size=leader.actor.scale.x
    const distance=(catching?.31*size:.43)+3.2*(1-approach)
    start.copy(leader.actor.position).addScaledVector(forward,distance).addScaledVector(side,lane)
    start.y=leader.actor.position.y-r.air+(catching?1.027*size+.574:1.11*size)+.026*Math.sin(t*2.3)
    if(catching&&trial.passed){
      leader.freeHand.getWorldPosition(hand)
      target.copy(start).lerp(hand,clamp(clearance*4.2))
    }else if(!catching&&trial.passed){
      target.copy(start).addScaledVector(forward,-2.85*clearance)
    }else target.copy(start)
    root.position.copy(target)
    root.position.y+=catching&&trial.passed ? .06*Math.sin(Math.PI*clearance) : 0
    root.rotation.set(0,Math.atan2(camFront.x,camFront.z),0)
    const fade=trial.passed
      ?catching?1-clamp((clearance-.72)/.28):1-clearance
      :1
    piece.scale.setScalar(catching?1-.79*Math.sin(clearance*Math.PI*.5):1)
    piece.rotation.z=(catching?.025:.018)*Math.sin(t*(catching?1.3:1.7))
    root.traverse(o=>{if(o.isMesh&&o.material)o.material.opacity=fade})
    root.visible=fade>.015
    return temp.copy(target)
  }
}
