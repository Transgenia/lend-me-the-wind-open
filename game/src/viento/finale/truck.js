import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {T,V,group,shape,box,blob,stone,disc,ring,link,stroke,tri,fix,seeded,house,halo,PI,tau,sin,cos} from '../craft.js'
import {person} from '../../art.js'
import {parentHead} from '../taller.js'

const ink=0x302638,steel=0x435168,chrome=0xe6c58f,cream=0xffe0a5,ochre=0xde8840
const pine=0x08606a,jade=0x0d8a83,red=0xce4934,wood=0x844136,rubber=0x241f32
const radius=.338
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
function soft(p,col,x,y,z,w,h,d,r=.03){
  return shape(p,new RoundedBoxGeometry(w,h,d,1,r),col,x,y,z)
}
function hub(p,col,x,y,z,r,h,n){
  disc(p,col,x,y,z,r,h,r,n).rotation.x=PI/2
}

// A pair of uneven summits, repeated in miniature in the side mirror.
// The sunward facets follow the same ridgeline in both pieces of scenery.
function hills(p,mirror=false){
  const ridge=[[-1,.09],[-.76,.29],[-.56,.4],[-.32,.77],[-.2,.83],[.04,.61],[.28,.94],[.39,1],[.62,.56],[.81,.37],[1,.08]]
  const dark=mirror?0x635489:0x775773,light=mirror?0xd89378:0xc88874
  for(let i=1;i<ridge.length;i++){
    const [x,y]=ridge[i-1],[a,b]=ridge[i]
    tri(p,dark,x,0,0,x,y,0,a,0,0)
    tri(p,dark,a,0,0,x,y,0,a,b,0)
    if(y>b)tri(p,light,x,y,.006,a,b,.006,a-.16,b*.42,.006)
  }
}
function jacaranda(p,x,z,h,rnd,compact){
  const g=group(p,x,-.05,z);g.scale.setScalar(h)
  link(g,0x503548,[0,0,0],[.035,.49,0],.053,.031,7)
  const flowers=[0x653e75,0x83518e,0x98599e,0xb775c3,0xd595d7]
  for(let i=0;i<6;i++){
    const a=i*2.4,b=[.19*cos(a),.59+.055*sin(i*1.3),.136*sin(a)]
    const end=[.284*cos(a),.75+.124*rnd(),.216*sin(a)]
    link(g,0x503548,[.03,.39,0],b,.029,.016,6)
    link(g,0x503548,b,end,.018,.01,5)
    for(let j=0;j<(compact?5:11);j++){
      const r=.084+.082*rnd(),u=rnd(),col=flowers[Math.floor(4.99*u)]
      stone(g,col,end[0]+(rnd()-.5)*.312,end[1]+.224*(u-.5),end[2]+(rnd()-.5)*.25,r,.832*r,r).rotation.y=a+.64*j
    }
  }
}
function highway(root,compact){
  const rnd=seeded(311),earth=group(root),far=group(root),town=group(root),grove=group(root),road=group(root),verge=group(root)
  box(earth,0x5b6248,0,-.415,-1.46,34,.696,15)
  box(earth,0x493c50,0,-.095,0,29,.19,3.36)
  for(let d=-1;d<=1;d+=2){
    box(earth,0x85554a,0,-.098,d*1.72,29,.141,.126)
    box(earth,0xf4c785,0,.004,d*1.478,29,.007,.035)
  }
  const peaks=group(far,-1.16,.16,-5.83);peaks.scale.set(5.37,2.297,1);hills(peaks)
  for(let j=-9;j<=19;j++){
    const x=j*1.21
    stone(far,j%2?0x4f5960:0x60536a,x,.022,-4.74+.28*sin(j),1.68,.92+.52*rnd(),.81)
    box(road,cream,x,.009,1.115,.621,.01,.053)
  }
  for(let j=-2;j<7;j++){
    const x=2.09+j*2.64
    house(town,x,-.08,-3.47+.3*sin(j),1.48+.31*rnd(),.847+.46*rnd(),
      [0xdf8d57,0x9e5964,0xd39d60,0x45767b][(j+4)%4],.08*cos(j))
  }
  for(let j=-2;j<5;j++)jacaranda(grove,j*3.876+.276,-2.413+.19*sin(j),2.07+.94*rnd(),rnd,compact)
  // Low foreground flowers pass beneath the tyres. Leave the children's
  // sightline and the painted label clear throughout the tracking shot.
  for(let j=-8;j<=20;j++){
    const x=j*1.02,z=1.85+.16*rnd()
    for(let k=0;k<5;k++){
      const w=.069+.139*rnd()
      stone(verge,k===0?0x864e86:k%2?0x39584e:0x65834f,x+k*.124,.025,z+.128*sin(k),w,w*.74,w)
    }
    for(let k=0;k<4;k++)stone(verge,k%2?0xc68dd8:0xe39767,x+.211*rnd(),.122+.06*rnd(),z,.059,.048,.057)
  }
  for(let j=0;j<(compact?98:186);j++){
    const x=rnd()*29-10,z=(rnd()-.5)*3.13
    box(road,j%3?0x584655:0x3c3547,x,.003,z,.05+.216*rnd(),.005,.009+.014*rnd())
    if(j%3===0)stone(road,j%2?0xb26fab:0xd69684,x,.016,-1.32+.42*rnd(),.04,.012,.023)
  }
  for(const g of [earth,far,town,grove,road,verge])fix(g)
  return distance=>{
    far.position.x=-.094*distance
    town.position.x=-.36*distance
    grove.position.x=-.67*distance
    road.position.x=-distance
    verge.position.x=-1.13*distance
  }
}

// Tyres and axles ride the road. The body and its load have a separate,
// short suspension movement, so the wheels never bounce clear of the road.
function runningGear(van,compact){
  const axles=group(van),wheels=[],n=compact?18:32
  for(const x of [-1.743,1.724]){
    link(axles,steel,[x,radius,-.581],[x,radius,.581],.078)
    for(const d of [-1,1]){
      const spin=group(van,x,radius,d*.54),g=group(spin)
      hub(g,rubber,0,0,0,.329,.213,n)
      ring(g,ink,0,0,d*.086,.259,.058,n)
      hub(g,chrome,0,0,d*.115,.203,.05,n)
      hub(g,pine,0,0,d*.149,.163,.036,n)
      hub(g,chrome,0,0,d*.173,.083,.043,n)
      for(let j=0;j<6;j++){
        const a=j*tau/6
        hub(g,cream,.12*cos(a),.12*sin(a),d*.18,.019,.029,7)
      }
      for(let j=0;j<n;j++){
        const a=j*tau/n
        box(g,0x322b39,.329*cos(a),.329*sin(a),0,.017,.06,.176).rotation.z=a
      }
      fix(g);wheels.push(spin)
    }
  }
  fix(axles)
  return distance=>{for(const wheel of wheels)wheel.rotation.z=-distance/radius}
}
function packing(body,stamps){
  const g=group(body)
  soft(g,wood,-1.037,.701,0,2.171,.162,1.32,.034)
  // The same paper strip that sealed the last box travels with the family.
  soft(g,0xe2a05c,-1.03,1.311,0,1.949,1.072,1.164,.035)
  box(g,0xb86543,-1.032,1.312,0,.196,1.076,1.18)
  box(g,0x935643,-1.03,1.779,.587,1.891,.018,.011)
  box(g,0xb36a48,-1.03,.832,.588,1.89,.018,.012)
  box(g,0xe6ad65,-1.03,1.815,.591,1.917,.045,.012)
  for(const d of [-1,1]){
    box(g,ochre,-1.04,.741,d*.663,2.093,.048,.034)
    for(const x of [-1.961,-.106]){
      box(g,wood,x,1.015,d*.609,.076,.64,.08)
      box(g,chrome,x,1.328,d*.611,.093,.055,.099)
      for(const h of [.77,1.054,1.241])hub(g,chrome,x,h,d*.66,.018,.02,7)
    }
  }
  soft(g,0xd8905d,-1.474,2.064,-.028,.94,.435,1.061,.03)
  box(g,cream,-1.473,2.066,-.028,.147,.441,1.069)
  soft(g,0x9e4140,-.542,2.039,.031,.886,.376,.934,.071)
  box(g,wood,-.533,2.047,.502,.821,.033,.026)
  stroke(g,ink,[[-.679,2.041,.527],[-.657,2.12,.55],[-.444,2.119,.551],[-.42,2.041,.529]],.021)
  for(const x of [-.701,-.395])box(g,chrome,x,2.039,.527,.053,.093,.029)
  for(const x of [-1.933,-.127]){
    const high=x< -1?2.305:2.254
    for(const d of [-1,1]){
      link(g,0x704245,[x,.675,d*.657],[x,1.849,d*.614],.032)
      link(g,0x704245,[x,1.849,d*.614],[x,high,d*.512],.032)
      box(g,chrome,x,.813,d*.679,.114,.093,.026)
    }
    link(g,0x704245,[x,high,-.512],[x,high,.512],.033)
  }
  box(g,0xa95a39,-1.033,1.301,.596,1.792,.502,.009)
  box(g,0xffe6ae,-1.033,1.312,.604,1.783,.488,.012)
  for(const d of [-1,1])box(g,0xf6ca8c,-1.033+d*.838,1.528,.619,.143,.055,.009).rotation.z=-d*.46
  // The original paper boat is stamped above the route on the packing label.
  box(g,cream,-1.033,1.689,.597,.467,.186,.022)
  tri(g,red,-1.222,1.698,.613,-1.134,1.636,.613,-.941,1.636,.613)
  tri(g,wood,-.941,1.636,.613,-.838,1.703,.613,-1.222,1.698,.613)
  tri(g,pine,-1.031,1.77,.618,-1.031,1.687,.618,-.959,1.687,.618)
  tri(g,0xf6aa38,-1.031,1.77,.618,-1.113,1.687,.618,-1.031,1.687,.618)
  fix(g)
  stamps(body,-1.033,1.312,.615,1.714,.441)
}

// The whole family travels in a double cab. The near doors are open
// to the camera, with a staggered view of both rows across the centre aisle.
const seats=[
  [-.205,-.263], // Lía, rear left
  [.237,.281],   // Nico, rear right
  [.875,.286],   // Dad, passenger
  [1.363,-.274]  // Mum, driving
]
function cab(body,compact){
  const g=group(body)
  soft(g,steel,0,.465,0,5.11,.194,.862,.047)
  soft(g,pine,.804,.699,0,2.74,.427,1.167,.065)
  soft(g,jade,2.357,.843,0,.576,.623,1.113,.108)
  soft(g,jade,2.328,1.137,0,.642,.139,1.12,.068)
  soft(g,chrome,2.634,.406,0,.169,.174,1.286,.042)
  soft(g,steel,-2.626,.48,0,.134,.127,1.295,.028)
  box(g,ink,2.646,.819,0,.045,.384,.695)
  for(let j=-2;j<=2;j++)box(g,chrome,2.676,.823+.067*j,0,.018,.026,.649)
  box(g,pine,-.484,1.457,0,.087,1.283,1.166)
  box(g,0x619699,.788,1.622,-.598,2.45,.909,.036)
  box(g,0xe3ad71,.755,1.337,-.568,2.45,.118,.02)
  box(g,0x3c525f,.78,2.047,-.548,2.474,.057,.077)
  soft(g,pine,.736,2.082,0,2.613,.129,1.248,.048)
  soft(g,cream,.724,2.163,0,2.724,.119,1.331,.058)
  for(const d of [-1,1]){
    const z=d*.604
    soft(g,jade,.809,.923,z,2.699,.411,.094,.035)
    box(g,pine,.816,.748,z+d*.048,2.656,.107,.041)
    box(g,chrome,.804,1.132,z+d*.018,2.692,.047,.115)
    for(const x of [-.475,.544]){
       box(g,pine,x,1.563,z,.073,.935,.075)
       box(g,0x2db0a6,x+.016,1.565,z+d*.041,.035,.904,.017)
    }
    link(g,pine,[1.903,2.064,z],[2.181,1.116,z],.058,.073,8)
    link(g,cream,[1.949,2.066,z],[2.224,1.147,z],.018)
    box(g,0xf6bc61,.805,.824,z+d*.056,2.642,.052,.013)
    for(const x of [-.446,.546,2.042])box(g,pine,x,.952,z+d*.052,.021,.364,.017)
    for(const x of [-.288,.757]){
      box(g,ink,x,1.006,z+d*.061,.188,.049,.037)
      soft(g,chrome,x,1.019,z+d*.084,.156,.031,.027,.011)
    }
    soft(g,steel,.375,.442,d*.589,1.481,.107,.251,.022)
    box(g,chrome,.375,.451,d*.716,1.429,.023,.012)
    for(let j=0;j<3;j++)box(g,pine,2.293+j*.075,.976,d*.561,.027,.155,.015).rotation.z=-.217
    for(const x of [-1.743,1.724]){
      const points=[],rim=[]
      for(let j=0;j<=12;j++){
        const a=.13+j*(PI-.26)/12
        points.push([x+.404*cos(a),radius+.405*sin(a),d*.634])
        rim.push([x+.414*cos(a),radius+.421*sin(a),d*.706])
      }
      stroke(g,pine,points,.087);stroke(g,chrome,rim,.014)
    }
    hub(g,chrome,2.568,.908,d*.537,.108,.089,compact?12:20)
    hub(g,0xffe497,2.576,.912,d*.588,.077,.027,compact?12:20)
    soft(g,red,-2.586,.588,d*.62,.139,.088,.089,.023)
    box(g,ink,-2.135,.334,d*.564,.051,.345,.167)
  }
  for(const [x,z] of seats){
    soft(g,0x723d37,x+.046,1.009,z,.419,.123,.462,.044)
    soft(g,0x663947,x-.145,1.258,z,.115,.443,.426,.042).rotation.z=.093
    soft(g,0xbb744c,x-.162,1.454,z,.106,.092,.415,.04)
    soft(g,0x583b41,x-.18,1.536,z,.078,.141,.193,.036)
  }
  soft(g,pine,1.992,1.17,-.044,.283,.132,1.072,.052)
  link(g,ink,[2.089,1.112,-.274],[1.764,1.344,-.274],.026)
  const steering=ring(g,ink,1.764,1.344,-.274,.162,.018,26)
  steering.quaternion.setFromUnitVectors(V(0,0,1),V(-.72,.694,0).normalize())
  link(g,ink,[1.764,1.344,-.434],[1.764,1.344,-.114],.015)
  link(g,ink,[1.651,1.227,-.274],[1.764,1.344,-.274],.015)
  blob(g,chrome,1.764,1.344,-.274,.04,.04,.04)
  fix(g)
  const light=halo(body,0xffc35b,.536,2.608,.921,.645,.35)
  return f=>{light.material.opacity=.345-.218*f}
}

// A small, convex-backed mirror contains a shallow relief of the same
// mountains. The nearest bank slides across the receding peaks.
function mirror(body){
  const frame=group(body,2.385,1.566,.758),g=group(frame)
  frame.rotation.set(-.047,-.152,.026)
  link(g,steel,[-.264,-.36,-.201],[-.173,-.33,-.023],.029)
  link(g,chrome,[-.173,-.33,-.023],[-.078,-.145,-.022],.024)
  link(g,steel,[-.307,.033,-.183],[-.241,.01,-.044],.017)
  soft(g,ink,0,0,-.017,.621,.473,.145,.067)
  soft(g,chrome,0,0,.047,.605,.458,.077,.038)
  soft(g,pine,0,0,.078,.558,.408,.032,.016)
  soft(g,0x93c9da,0,0,.094,.525,.375,.024,.012)
  box(g,0xffcca0,0,-.047,.11,.519,.124,.005)
  const range=group(frame,0,-.105,.12),peaks=group(range)
  hills(peaks);fix(peaks)
  tri(g,0x3a5761,-.254,-.163,.145,-.254,.014,.145,.235,-.165,.145)
  tri(g,0x375463,.254,-.166,.148,.254,-.011,.148,-.222,-.168,.148)
  box(g,0x49695b,0,-.142,.149,.509,.051,.008)
  tri(g,0xe7ba77,-.041,-.095,.16,-.128,-.165,.16,.039,-.165,.16)
  lineGlint(g,-.198,.148,-.232,.076);lineGlint(g,-.158,.148,-.177,.103)
  fix(g)
  return (f,bounce)=>{
    range.position.x=.009-.041*f
    range.scale.set(.222-.058*f,.264-.107*f,1)
    frame.rotation.z=.026+.67*bounce
  }
}
function lineGlint(g,x,y,a,b){link(g,0xffefc7,[x,y,.119],[a,b,.119],.006,.003,5)}

function passenger(body,big){
  const child=person(body,big,true)
  child.actor.name=big?'PassengerLia':'PassengerNico'
  child.fan.visible=false
  // Feet forward on the floor, knees bent about the seat, forearm on the
  // sill. Keep the original skeleton, including its blink and loose hair.
  const feet=[V(.219,.244,-.093),V(.185,.243,.098)]
  const reach=V(),gait={natural:true,left:V(.229,.556,-.079)}
  // Only the stationary shirt, buttons and belt share a batch. The head,
  // eyes, fingers and limb joints retain their separate animation pivots.
  const clothes=group(child.body)
  for(const part of child.body.children.slice())if(part.isMesh)clothes.add(part)
  stroke(clothes,0x273b50,[[-.061,.821,.12],[.069,.755,.155],[.14,.625,.065],[.146,.518,-.029],[.122,.442,-.091]],.022)
  box(clothes,chrome,.137,.483,-.068,.039,.053,.019).rotation.x=.51
  fix(clothes);fix(child.hand);fix(child.freeHand)
  return (f,t,still)=>{
    const look=ease((f-(big?.223:.124))/.267)*(1-ease((f-.762)/.209))
    const gesture=big?0:ease((f-.301)/.167)*(1-ease((f-.584)/.19))
    gait.still=still
    gait.bodyTilt=(big?-.028:-.05)-.072*gesture
    gait.headYaw=big?-.86+.505*look:-.628+.298*look
    gait.headTilt=(big?-.091:.014)+(big?.059:.114)*look
    reach.set(big?.203:.221+.061*gesture,big?.556:.605+.262*gesture,big?.197:.229-.048*gesture)
    child.pose(0,t,0,0,null,0,false,reach,feet,false,gait)
    const [x,z]=seats[big?0:1]
    child.actor.position.set(x,big?.699:.742,z)
    child.actor.scale.setScalar(big?.865:.735)
    child.actor.rotation.set(0,big?-.342:-.318,0)
    child.shadow.visible=false
  }
}

function grownUp(body,mother){
  const [x,z]=seats[mother?3:2]
  const person=group(body,x,1.046,z)
  person.name=mother?'MotherAtTheWheel':'FatherInFront'
  const skin=mother?0xc7764a:0xa65f42,shirt=mother?0xf5a735:0x17788a
  const tailoring=group(person)
  const profile=[[.136,0],[.151,.074],[.144,.173],[.158,.287],[.152,.352],[.127,.399],[.059,.424]]
  shape(tailoring,new T.LatheGeometry(profile.map(pair=>new T.Vector2(...pair)),22),shirt,0,0,0,.814,1,1.125)
  link(tailoring,skin,[0,.376,0],[.012,.541,0],.073,.071,14)
  ring(tailoring,mother?0xffdd76:0x1d4855,0,.407,0,.087,.013,16).rotation.x=PI/2
  // Three-point shoulder belts follow the curved front of the shirts.
  stroke(tailoring,0x202c45,[[.002,.41,.117],[.089,.361,.137],[.117,.287,.079],[.128,.214,.026],[.125,.111,-.067],[.097,.032,-.138]],.023)
  box(tailoring,chrome,.123,.117,-.056,.037,.056,.027).rotation.x=.49
  for(const side of [-1,1]){
    const sz=side*.151
    const elbow=mother?[.179,.203,sz]:[.058,.165,sz]
    const hand=mother?[.401,.298,.162*side]:[.221,.149,side*.116]
    blob(tailoring,shirt,.027,.337,side*.138,.085,.079,.079)
    link(tailoring,shirt,[.032,.334,.135*side],elbow,.081,.058,10)
    blob(tailoring,shirt,...elbow,.061,.062,.06)
    link(tailoring,skin,elbow,hand,.049,.034,10)
    blob(tailoring,skin,...hand,.053,.044,.038)
    blob(tailoring,skin,hand[0]-.009,hand[1]+.026,hand[2]-side*.022,.028,.023,.019)
    link(person,0x283447,[.024,.049,side*.091],[.28,.068,side*.104],.094,.085,10)
    link(person,0x293053,[.279,.069,side*.104],[.36,-.208,side*.088],.082,.049,10)
  }
  if(!mother){
    box(tailoring,cream,.081,.288,.149,.016,.081,.068).rotation.z=.176
    box(tailoring,shirt,.082,.271,.151,.027,.077,.109)
  }
  fix(tailoring)
  const {head,eyes}=parentHead(person,mother)
  const eyeY=eyes.scale.y
  return (f,t,still)=>{
    const turn=mother?0:ease((f-.193)/.265)*(1-ease((f-.647)/.237))
    const breath=still?0:.006*sin(2.54*t+(mother?.75:0))
    const nod=still?0:turn*.037*sin(f*PI*7.81)
    // Her hands stay on the wheel. He turns back when Nico points at the hills.
    const shoulderTurn=mother?0:-.212-.885*turn
    tailoring.rotation.y=shoulderTurn
    head.position.set(.023-.035*turn,.626+(mother?0:.032)+breath,turn*.028)
    head.rotation.set(.012+nod,mother?-.277-.033*sin(f*PI):-.625-1.652*turn,
      (mother?-.043:-.057)-.088*turn+nod,'YXZ')
    const blink=still?0:Math.max(0,1-20*Math.abs(f-(mother?.711:.307)))
    eyes.scale.y=eyeY*(1-.96*blink)
  }
}

export function build(root,{compact,stamps}){
  const shot=group(root),scenery=highway(shot,compact),van=group(shot),body=group(van)
  const roll=runningGear(van,compact),lamps=cab(body,compact),glass=mirror(body)
  packing(group(body,-.572,0,0),stamps)
  const mother=grownUp(body,true),father=grownUp(body,false)
  const warmth=new T.PointLight(0xffd7a8,3.63,4.82,2)
  warmth.position.set(.846,2.75,1.811);body.add(warmth)
  van.name='FamilyTruck';body.name='DoubleCab'
  const lia=passenger(body,true),nico=passenger(body,false)
  const shade=new T.MeshBasicMaterial({color:0x24172f,transparent:true,opacity:.54,depthWrite:false})
  shape(van,new T.CircleGeometry(1,32),shade,-.03,.016,0,2.768,.759,1).rotation.x=-PI/2
  return function tick({part,u,t,still}){
    shot.visible=part==='morning'
    if(!shot.visible)return
    const f=still?1:Math.min(1,Math.max(0,u)),time=still?0:t
    const distance=11.89*(.78*f+.22*f*f),advance=.755*ease(f)
    const spring=still?0:.011*sin(2.91*distance)+.004*sin(7.21*distance)
    van.position.x=-.459+advance
    body.position.y=spring
    body.rotation.z=still?0:.0043*sin(3.06*distance-.643)
    scenery(distance);roll(distance+advance)
    lamps(f);glass(f,spring);lia(f,time,still);nico(f,time,still)
    mother(f,time,still);father(f,time,still)
  }
}
