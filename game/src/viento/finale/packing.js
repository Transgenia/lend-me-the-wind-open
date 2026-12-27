import {cast} from '../../art.js'
import {V,group,box,link,disc,stone,ring,fix,lit,halo,seeded,house,PI,sin,cos} from '../craft.js'

const ink=0x352139,oak=0x763c37,copper=0xb86543,kraft=0xe2a05c,cream=0xffe6ae,teal=0x177478
const rim=1.024,depth=.511,boatSize=5.57,bed=.145
const mix=(a,b,u)=>a+(b-a)*u
function ease(u,a,b){
  const x=Math.max(0,Math.min(1,(u-a)/(b-a)))
  return x*x*(3-2*x)
}

function bundle(p,x,y,z,w,h,angle){
  const g=group(p,x,y,z)
  g.rotation.y=angle
  box(g,0xbd7048,0,h/2,0,w,h,.76)
  box(g,0xf1af69,0,h,0,w+.022,.042,.783)
  box(g,0x884739,0,h/2,.384,.099,h,.013)
  box(g,0xc28151,0,h+.023,0,.101,.01,.782)
  for(const d of [-1,1])box(g,0xe99b52,d*(w/2-.046),h/2,.386,.023,h,.011)
}

// The last unpacked corner upstairs opens onto the roofs of Tepic. Keep
// the middle bay low so the sail reads against the evening sky.
function upstairs(root,compact){
  const room=group(root),rnd=seeded(696),shade=0x513343
  box(room,shade,0,-.82,.36,21,1.55,6.9)
  for(let i=-7;i<=8;i++){
    const z=.438*i
    box(room,[0x89463f,0x934f42,0x88403c,0xa35a46][(i+8)%4],0,-.036,z,20,.072,.429)
    for(let j=-3;j<=3;j++){
      const x=j*2.63+.87*(i%2)
      box(room,shade,x,.001,z,.014,.004,.43)
      if(!compact)box(room,0xb16c51,x+.91,.001,z+.113,.49+.411*rnd(),.003,.011)
    }
  }
  box(room,0x254257,0,.011,-.04,4.71,.022,2.45)
  for(const d of [-1,1]){
    for(let j=0;j<4;j++){
      box(room,[teal,0xe6a054,copper,0xf2c98b][j],0,.023,-.04+(1.19-j*.056)*d,
        4.697,.002,j===2?.074:.024)
    }
    for(let j=-11;j<=11;j++){
      const x=j*.192
      box(room,j%2?0x318887:0xe78955,x,.023,-.04+.877*d,.085,.003,.085).rotation.y=PI/4
      if(!compact)box(room,0xe7a967,2.384*d,.012,j*.103,.113,.014,.029).rotation.y=.14*sin(j)
    }
    box(room,0xb85a42,d*5.95,1.69,-2.38,5.86,4.1,.385)
    box(room,0xe59451,d*3.07,1.98,-2.21,.377,4.26,.46)
    for(const y of [.138,2.98,3.109])box(room,0x78373b,d*3.07,y,-2.21,.469,.171,.539)
    const shutter=group(room,2.84*d,0,-2.16)
    shutter.rotation.y=-d*.67
    box(shutter,0x144757,.379*d,1.662,0,.758,3.324,.128)
    for(let j=0;j<15;j++)box(shutter,teal,.38*d,.16+j*.214,.091,.61,.169,.039).rotation.x=-.39
    for(let j=0;j<2;j++)box(shutter,0x1d6268,(.05+j*.65)*d,1.663,.13,.101,3.31,.059)
    box(room,0x904838,1.99*d,.333,-2.81,2.67,.68,.195)
    box(room,0xe2a568,1.99*d,.693,-2.81,2.75,.071,.231)
  }
  box(room,oak,0,3.26,-2.24,15,.341,.521)
  box(room,0x994939,0,6.193,-2.35,37,5.697,.472)
  box(room,0xf4b86c,0,3.45,-2.033,29,.052,.197)
  box(room,shade,0,.216,-2.82,6.48,.424,.217)
  box(room,copper,0,.451,-2.819,6.51,.059,.258)
  for(let j=-8;j<=8;j++){
    const x=j*1.19+.13
    house(room,x,-1.36,-5.83-.728*rnd(),1.04+.234*rnd(),1.36+.58*rnd(),
      [0x584266,0x974f52,0x325765,0xb7674c][(j+8)%4],.27*cos(j))
  }
  for(const d of [-1,1]){
    link(room,shade,[d*3.53,-1.41,-3.97],[d*3.81,1.86,-3.83],.164,.067)
    for(let j=0;j<5;j++){
      const x=d*(2.57+j*.498),y=1.64+.379*sin(1.34*j)
      link(room,shade,[d*3.67,.826,-3.87],[x,y,-3.93],.071,.028)
      for(let k=0;k<(compact?7:14);k++){
        const a=rnd(),w=.167+.167*rnd()
        stone(room,[0x543573,0x804da8,0xaa69bd,0xd58ed6][Math.floor(a*4)],x+.67*(rnd()-.5),
          y+.63*(a-.5),-3.93+.71*(rnd()-.5),w,.87*w,w)
      }
    }
  }
  bundle(room,-2.83,.001,-1.06,1.06,.73,.104)
  bundle(room,2.82,.001,-1.11,1.02,.602,-.178)
  bundle(room,2.876,.624,-1.093,.86,.518,.032)
  // The pictures left the wall before the children came home.
  for(let j=0;j<2;j++){
    const photo=group(room,2.84+j*.293,.462-j*.003,-.473+.095*j)
    photo.rotation.set(-.29,.13,-.114+j*.128)
    box(photo,oak,0,0,0,.692,.877,.081)
    box(photo,0xe59954,0,0,.051,.611,.804,.028)
    box(photo,j?0x783747:0x925b3b,0,0,.07,.558,.753,.021)
    for(const d of [-1,1])link(photo,cream,[d*.277,.175,.086],[0,.066,.104],.007)
  }
  const lamp=group(room,-2.658,.752,-.839)
  disc(lamp,ink,0,.059,0,.158,.132,.201,10)
  disc(lamp,lit(0xffdf84),0,.334,0,.153,.432,.124,9)
  disc(lamp,oak,0,.603,0,.048,.176,.209,9)
  ring(lamp,ink,0,.742,0,.081,.014,12)
  for(const d of [-1,1])link(lamp,ink,[d*.11,.116,.084],[d*.126,.554,.09],.015)
  halo(lamp,0xff973c,1.74,0,.336,.176,.581)
  fix(room)
}

// Positive Z is the front of the carton. Both leaves rotate about the score
// in the cardboard, so the print and the brown strip travel with the lid.
function leaf(root,d,compact){
  const crease=group(root,0,rim,d*depth),panel=group(crease)
  box(panel,d>0?0xf1b974:0xd48c4c,0,0,-d*.253,1.938,.027,.503)
  box(panel,0xffcf88,0,0,-d*.501,1.937,.029,.015)
  box(panel,copper,0,.016,-d*.252,.195,.008,.502)
  box(panel,0xaa633b,0,.016,-d*.021,1.918,.006,.009)
  if(!compact)for(let j=-31;j<=31;j++){
    box(panel,0x9c5836,j*.03,0,-d*.51,.013,.012,.004)
  }
  fix(panel)
  return crease
}

function carton(root,stamps,compact){
  const shell=group(root)
  box(shell,0x864238,0,.061,0,1.96,.075,1.032)
  // The striped cloth from the doorway is already folded inside.
  box(shell,teal,0,.119,0,1.833,.051,.935)
  for(const d of [-1,1]){
    box(shell,d>0?kraft:0xae603d,0,.523,d*depth,1.954,.998,.039)
    box(shell,0xcb8047,d*.958,.523,0,.04,.996,.988)
    box(shell,0xffcc86,d*.958,rim,0,.043,.014,.989)
    box(shell,0x925438,d*.933,.524,0,.012,.981,.975)
    for(const x of [.804,.846])box(shell,cream,d*x,.146,0,.021,.004,.92)
  }
  box(shell,copper,0,.523,.534,.196,.996,.012)
  box(shell,0xfdc37d,0,1.008,.535,1.946,.034,.013)
  box(shell,0x9d5535,0,.061,.534,1.94,.018,.012)
  for(const d of [-1,1]){
    box(shell,0xb46b3a,.931*d,.523,.534,.011,.929,.008)
    box(shell,0xf4b96d,.903*d,.529,.534,.012,.9,.008)
  }
  box(shell,0xa95a39,0,.511,.547,1.792,.502,.009)
  box(shell,cream,0,.522,.554,1.783,.488,.012)
  for(const d of [-1,1])box(shell,0xf6ca8c,d*.838,.738,.569,.143,.055,.009).rotation.z=-d*.46
  fix(shell)
  // Keep the actual route texture out of the vertex-colour bake.
  stamps(root,0,.522,.565,1.714,.441)
  return {front:leaf(root,1,compact),back:leaf(root,-1,compact)}
}

function crossingBoat(root){
  const family=cast(root,true),{nico,hull,lamp}=family
  nico.fan.visible=false
  hull.scale.setScalar(boatSize)
  const patch=group(hull,.006,.077,.013)
  patch.rotation.x=-.167
  box(patch,0x138d86,0,0,0,.03,.021,.0028)
  for(const d of [-1,1])link(patch,0xffedc6,[-.009,.006*d,.002],[.009,-.006*d,.002],.0011)
  fix(patch)
  lamp.distance=1.35
  return family
}

// The walking rig puts its elbow halfway to a target. At close range, bend
// the elbow instead so the sleeve and forearm keep the same resting lengths.
function arm(child,hand,side){
  // In person(), each hand follows its sleeve, forearm and shoe.
  const bones=child.actor.children,index=bones.indexOf(hand)
  const sleeve=bones[index-3],forearm=bones[index-2]
  const shoulder=V(),elbow=V(),axis=V(),out=V(),up=V(0,1,0),along=V()
  const a=.217,b=.206
  function align(mesh,start,end){
    along.subVectors(end,start)
    mesh.position.copy(start).lerp(end,.5)
    mesh.scale.y=along.length()+.017
    mesh.quaternion.setFromUnitVectors(up,along.normalize())
  }
  return lift=>{
    shoulder.set(0,.778,0).applyMatrix4(child.body.matrix)
    shoulder.z+=side*.129
    axis.subVectors(hand.position,shoulder)
    const distance=axis.length(),advance=(a*a-b*b+distance*distance)/(2*distance)
    axis.normalize()
    out.set(-.48,-.21+lift,side*.9)
    out.addScaledVector(axis,-out.dot(axis)).normalize()
    elbow.copy(shoulder).addScaledVector(axis,advance).addScaledVector(out,Math.sqrt(Math.max(0,a*a-advance*advance)))
    align(sleeve,shoulder,elbow);align(forearm,elbow,hand.position)
  }
}

// The grip starts at the paper fold. Their fingers clear the short edges
// before coming around the outside of the box to push the two long flaps.
function player(child,d){
  const big=d<0,scale=2.04*(big?1:.82),yaw=big?-.228:PI+.216
  const x=big?-1.55:1.465,z=big?-.071:-.136,base=.025-scale*.009
  const c=cos(yaw),s=sin(yaw),near=V(),far=V(),contact=V()
  const right=big?near:far,left=big?far:near
  const gait={natural:true,left}
  const rightArm=arm(child,child.hand,1),leftArm=arm(child,child.freeHand,-1)
  function toLocal(v){
    const dx=v.x-x,dz=v.z-z
    v.set((c*dx-s*dz)/scale,(v.y-base)/scale,(s*dx+c*dz)/scale)
  }
  return (u,t,still,hull,angle)=>{
    const lower=ease(u,.058,.44),release=ease(u,.418,.516)
    const press=ease(u,.778,.888),look=ease(u,big?.894:.856,.991)
    const take=big?ease(u,.567,.657):ease(u,.493,.609)
    const bend=(big?.103:.032)+(big?.544:.366)*lower-(big?.252:.196)*ease(u,.474,.65)
      +.062*press-.133*look
    // Near hands cradle the bow and stern. Target the folded corners in
    // the hull's own space, including the small difference in their heights.
    near.set(.142*d,.039,.003).multiplyScalar(boatSize).applyQuaternion(hull.quaternion).add(hull.position)
    near.x=mix(near.x,d*1.138,release)
    near.z=mix(near.z,.218,release)
    near.y=mix(near.y,1.128,release)+.133*sin(PI*release)
    far.set(d*(1.092+.049*release),1.104-.037*lower,-.302)
    const side=big?1:-1,reach=big?.181:.17
    // Follow the outer face of each flap. Thumb, knuckles and palm meet
    // it in turn as the sheet comes up through vertical and lies flat.
    const ca=cos(angle),sa=sin(angle)
    const r=big?.097+.027*Math.max(0,-ca)**3+.016*Math.max(0,ca)-.013*sa*sa:
      .084+.026*Math.max(0,2*sa*ca)-.006*Math.max(0,-ca)+.0045*Math.max(0,ca)**3
    contact.set(d*(big?.962:.943),rim+reach*sa+r*ca,side*(depth-reach*ca+r*sa))
    if(big){
      const turn=ease(u,.5,.593)
      near.z=mix(near.z,.686,turn)
      near.y=mix(near.y,.921,turn)
      near.lerp(contact,take)
    }else{
      const turn=ease(u,.407,.526)
      far.x+=.032*turn
      far.z=mix(far.z,-.675,turn)
      far.lerp(contact,take)
      near.x-=.017*ease(u,.552,.681)
      near.y-=.058*ease(u,.534,.697)
    }
    toLocal(near);toLocal(far)
    gait.still=still
    gait.bodyLean=.036+.046*lower-.035*look
    gait.bodyTilt=-.052-.063*lower+.071*look
    gait.headTilt=(big?-.235:-.127)-.099*lower+(big?.242:.398)*look
    gait.headYaw=-d*(.136+.094*look)
    child.pose(0,t+(big?0:.38),bend,0,null,0,false,right,null,false,gait)
    // Their elbows come level with the gunwale as it passes the rim.
    const lift=ease(u,.209,.371)*(1-ease(u,.461,.566))
    rightArm(big?.46*lift:0);leftArm(big?0:.33*lift)
    child.actor.position.set(x,base,z)
    child.actor.scale.setScalar(scale)
    child.actor.rotation.set(0,yaw,0)
    child.hand.rotation.z=big?.82*(1-release)+.39*take+.34*press:.17+.362*take+.278*press
    child.freeHand.rotation.z=big?.26:.79*(1-release)+.14
    child.shadow.position.set(x,.026,z)
    child.shadow.scale.setScalar(scale)
  }
}

export function build(root,{compact,stamps}){
  upstairs(root,compact)
  const {front,back}=carton(root,stamps,compact)
  const {lia,nico,hull,lamp}=crossingBoat(root)
  const reflection=hull.children.find(o=>o.isSprite)
  const sister=player(lia,-1),brother=player(nico,1)
  return ({u,t,still})=>{
    if(still){u=1;t=0}
    const guide=ease(u,.055,.44),fall=Math.min(1,Math.max(0,(u-.443)/.081))
    const settle=sin(PI*ease(u,.524,.587))
    const rear=2.278*(1-ease(u,.609,.811)),face=3.011*(1-ease(u,.657,.9))
    // After the release, gravity carries the paper into the soft cloth.
    hull.position.set(-.019*(1-guide),mix(mix(1.291,.903,guide),bed,fall*fall)-.014*settle,
      mix(.119,.017,guide))
    hull.rotation.set(-.019*(1-guide),-.068*(1-guide),-.072*(1-guide)+.012*settle)
    lamp.intensity=.228*(1-ease(u,.393,.74))
    reflection.material.opacity=.39*(1-ease(u,.434,.728))
    front.rotation.x=face;back.rotation.x=-rear
    sister(u,t,still,hull,face);brother(u,t,still,hull,rear)
  }
}
