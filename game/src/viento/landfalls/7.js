import {T,halo,group,box,link,ring,disc,shape,stone,fix,PI,tau,cos,sin} from '../craft.js'

const quarry=0x795963,cutStone=0x513f4d,limestone=0xc79c78,teal=0x147a82,glaze=0x68d5d0,deep=0x254e62,warm=0xffc56e
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)

function hangingTile(root,x,y,z,index,compact){
  const hook=group(root,x,y,z),frame=group(hook)
  link(frame,cutStone,[0,.12,0],[0,-.12,0],.016,.012,5)
  box(frame,limestone,0,-.34,0,compact?.3:.38,.53,.075)
  box(frame,cutStone,0,-.34,.045,compact?.235:.31,.41,.035)
  for(const side of [-1,1])box(frame,quarry,side*.057,-.34,.068,.023,.4,.019)
  const paneMat=new T.MeshStandardMaterial({color:index%2?0x57bfb9:0x7fe2d9,emissive:0x17636c,emissiveIntensity:.15,roughness:.24,metalness:.12})
  box(hook,paneMat,0,-.34,.069,compact?.17:.235,.31,.016)
  for(let j=-1;j<=1;j++)link(frame,limestone,[-.11,-.34+j*.1,.087],[.11,-.34+j*.1,.087],.009,.008,5)
  fix(frame)
  return {hook,paneMat,phase:index*.83}
}

function mirrorSide(root,compact){
  const fixed=group(root),mid=group(root,0,1.19,.05)
  // A broad quarry arch opens toward the incoming boat.
  for(const side of [-1,1]){
    box(fixed,cutStone,side*.72,.82,-.17,.17,1.64,.23)
    box(fixed,limestone,side*.72,.83,-.025,.054,1.45,.023)
    for(let j=0;j<4;j++)box(fixed,j%2?quarry:limestone,side*.72,.23+j*.37,-.12,.23,.21,.28)
  }
  box(fixed,quarry,0,.12,-.17,1.59,.24,.34)
  const stones=compact?9:13
  for(let j=0;j<stones;j++){
    const a=PI*(j+.5)/stones
    box(fixed,j%3?limestone:quarry,.62*cos(a),1.58+.62*sin(a),-.17,.16,.14,.24).rotation.z=a-PI/2
  }
  link(fixed,0xe1c295,[-.86,.15,.015],[.86,.15,.015],.035,.03)
  fix(fixed)

  // The mirror is one solid, hand-cut pane inside a turning brass collar.
  const rotor=group(mid)
  const glasswork=group(rotor)
  ring(glasswork,cutStone,0,0,.12,.642,.091,compact?12:20)
  ring(glasswork,limestone,0,0,.19,.569,.025,compact?12:20)
  const faceMat=new T.MeshPhysicalMaterial({color:0x6ac1c3,emissive:0x153f53,emissiveIntensity:.2,roughness:.17,metalness:.2,clearcoat:.9,clearcoatRoughness:.13,side:T.DoubleSide})
  const face=shape(rotor,new T.CircleGeometry(.545,compact?8:12),faceMat,0,0,.187)
  for(let j=0;j<8;j++){
    const a=j*tau/8
    link(glasswork,0xc99464,[.1*cos(a),.1*sin(a),.204],[.51*cos(a),.51*sin(a),.204],.011,.009,5)
    stone(glasswork,j%2?0xffdf9c:0x8de5de,.49*cos(a),.49*sin(a),.209,.025,.027,.012)
  }
  ring(glasswork,0xd69c61,0,0,.215,.21,.014,compact?10:16)
  fix(glasswork)
  const catching=new T.Group();rotor.add(catching)
  const flareMat=new T.MeshBasicMaterial({color:0xffdf9b,toneMapped:false})
  shape(catching,new T.OctahedronGeometry(.065,0),flareMat,-.43,.23,.24,.68,1.45,.52)
  ring(catching,0xffcb73,-.43,.23,.235,.15,.01,14)
  const flare=group(rotor,0,0,.25)
  for(let j=0;j<4;j++){
    const a=j*PI/2
    link(flare,0xffdb91,[0,0,0],[.17*cos(a),.17*sin(a),0],.006,.004,4)
  }
  fix(flare)
  const tiles=[hangingTile(root,-.84,2.15,.13,0,compact),hangingTile(root,.84,2.04,.08,1,compact)]
  return ({t,k,q,still})=>{
    const time=still?0:t,final=smooth(q)
    rotor.rotation.y=-.08-.16*k-.63*final
    rotor.rotation.z=.025*sin(time*.61)*k
    faceMat.emissiveIntensity=.1+.17*k+.43*final
    faceMat.color.setHex(final>.38?0xffcf7c:0x6ac1c3)
    catching.visible=final>.01
    catching.position.set(-.43+.43*final,.23-.23*final,.24)
    catching.rotation.z=.12*sin(time*.72)*(1-final)
    flare.scale.setScalar(.08+.92*final)
    for(const tile of tiles){
      tile.hook.rotation.z=(.035+.026*tile.phase)*sin(time*.58+tile.phase)*(1-.35*final)
      tile.paneMat.emissiveIntensity=.11+.24*k+.25*final
    }
  }
}

function latticeSide(root,compact){
  const fixed=group(root),width=1.76,bottom=.13,top=2.12
  box(fixed,cutStone,0,1.08,-.21,width,.17,.36)
  box(fixed,quarry,0,.08,-.21,width+.13,.18,.39)
  for(const x of [-width*.5,0,width*.5]){
    box(fixed,limestone,x,1.11,-.13,.105,1.94,.23)
    box(fixed,quarry,x,1.13,.006,.033,1.79,.032)
    stone(fixed,0xb98f70,x,2.11,-.13,.08,.08,.17)
  }
  for(const y of [.23,.72,1.19,1.66,2.0]){
    box(fixed,y===.23?limestone:quarry,0,y,-.13,width,.073,.24)
    box(fixed,0xe0bb8f,0,y+.032,.006,width*.91,.013,.03)
  }
  // Two slanted side ribs give the limestone screen its distinct silhouette.
  link(fixed,limestone,[-.94,.22,-.16],[-.76,1.99,-.16],.051,.036,7)
  link(fixed,limestone,[.94,.22,-.16],[.78,1.76,-.16],.051,.036,7)
  fix(fixed)

  const panes=[],shutters=[]
  const count=compact?3:4
  for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*.39,y=.52+(j%2)*.06
    const paneMat=new T.MeshStandardMaterial({color:j%2?0x65c6c2:0x3a8791,emissive:0x174d5b,emissiveIntensity:.09,roughness:.21,metalness:.14})
    box(root,paneMat,x,y,.008,.3,.47,.03)
    const hinge=group(root,x-.15,y,.09)
    box(hinge,j%2?0x286978:0x3b8b8e,.15,0,0,.3,.45,.045)
    for(let stripe=-1;stripe<=1;stripe++)box(hinge,0x9bd9c9,.15,stripe*.13,.026,.26,.018,.014)
    fix(hinge)
    shutters.push({hinge,index:j})
    panes.push({material:paneMat,x,y,index:j})
  }
  const hanging=[]
  for(const [x,y,tilt] of [[-.74,2.02,-.12],[.75,2.11,.09]]){
    const swing=group(root,x,y,-.16),fixedTile=group(swing)
    box(fixedTile,0x78595b,0,.04,0,.28,.29,.07)
    box(fixedTile,limestone,0,0,.04,.24,.25,.047)
    box(fixedTile,0x205e68,0,0,.067,.16,.17,.016)
    for(const dx of [-1,1])box(fixedTile,0xe7c58c,dx*.092,0,.078,.015,.22,.012)
    fix(fixedTile)
    const pane=box(swing,new T.MeshStandardMaterial({color:0x51aaa9,emissive:0x175766,emissiveIntensity:.12,roughness:.2}),0,0,.071,.115,.13,.013)
    const cord=group(swing,0,.22,0);link(cord,0xc5a579,[0,0,0],[0,-.13,0],.009,.007,4);fix(cord)
    swing.userData.rest=tilt;hanging.push({swing,pane,tilt})
  }
  const beamMat=new T.MeshBasicMaterial({color:0xffd88c,transparent:true,opacity:0,depthWrite:false,toneMapped:false})
  const beam=box(root,beamMat,-.56,1.73,.17,.88,.018,.026)
  beam.rotation.z=.045
  const beacon=group(root,-1.04,1.73,.19)
  stone(beacon,0xffca73,0,0,0,.075,.075,.045)
  halo(beacon,0xffd27b,.42,0,0,.02,.02)
  return ({t,k,q,still})=>{
    const time=still?0:t,final=smooth(q)
    for(const pane of panes){
      pane.material.emissiveIntensity=.08+.16*k+.61*final+.06*sin(time*.8+pane.index)*k
      pane.material.color.setHex(final>.55?0xffc879:0x65c6c2)
    }
    shutters.forEach(({hinge,index})=>{
      const order=index/(panes.length-1||1),response=.14+.23*k+.62*final
      hinge.rotation.y=-response*(.68+.18*sin(time*.72-order*.7)*(1-final))
    })
    for(const tile of hanging){tile.swing.rotation.z=tile.tilt+.026*sin(time*.64+tile.tilt)*(1-.4*final);tile.pane.material.emissiveIntensity=.1+.29*k+.42*final}
    beamMat.opacity=.06+.8*final
    beam.scale.x=.12+.88*final
    beacon.scale.setScalar(.38+.62*final)
  }
}

export function build(root,side,compact){
  return side<0?mirrorSide(root,compact):latticeSide(root,compact)
}
