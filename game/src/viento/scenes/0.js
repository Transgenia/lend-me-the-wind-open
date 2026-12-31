import {piece} from '../../oficios/pieces.js'
import {T,V,group,box,stone,link,shape,fix,wood,ivory,honey} from '../craft.js'
import {market,workbench,terrace,folds,breeze,ageOf,sweep,response} from './0-paper.js'

const plum=0x533242,cedar=0xb6653b,edge=0xe99c50,leaf=0x4f843e
const {sin,cos}=Math

function fruitStand(root,compact){
  const rack=group(root)
  // Leave both ends of the arcade open. The corner shop is one post east.
  for(const side of [-1,1]){
    const x=1.11*side
    for(const front of [false,true]){
      const h=front?1.66:2.06,z=front?.52:-.41
      box(rack,wood,x,h*.5-.092,z,.071,h+.34,.075)
      box(rack,ivory,x,h-.045,z,.086,.072,.088)
      box(rack,edge,x,h+.081,z,.092,.034,.091)
      box(rack,plum,x,.128,z,.112,.256,.11)
    }
    link(rack,cedar,[x,2.035,-.41],[x,1.63,.52],.026,.025,5)
    link(rack,cedar,[x,1.68,-.41],[x-side*.28,2.035,-.41],.031,.031,5)
  }
  box(rack,cedar,0,2.045,-.41,2.4,.078,.078)
  box(rack,plum,0,.31,.024,2.11,.118,.874)
  for(const x of [-.95,.95])for(const z of [-.32,.34]){
    box(rack,wood,x,.093,z,.11,.52,.11)
  }
  for(let j=-1;j<=1;j++){
    const crate=group(rack,j*.66,.363,.049)
    crate.rotation.y=sin(j*1.67)*.059
    box(crate,wood,0,.151,0,.603,.292,.635)
    for(let i=0;i<3;i++){
      box(crate,i%2?cedar:edge,0,i*.117+.053,.32,.607,.089,.027)
      if(!compact)for(const side of [-1,1]){
        box(crate,cedar,side*.308,i*.117+.053,0,.02,.09,.665)
      }
    }
    for(const side of [-1,1])box(crate,wood,side*.274,.181,.342,.047,.356,.025)
    box(crate,edge,0,.342,0,.636,.049,.704)
    // Ripe and unripe guavas in staggered rows with a few leaves still attached.
    for(let k=0;k<(compact?7:11);k++){
      const x=(k%3-1)*.176+(k>8?.085:0),z=k>8?.048:(Math.floor(k/3)-1)*.181
      const y=.421+.018*cos(k*1.75+j)+(k>8?.127:0)
      const fruit=stone(crate,(k+j)%3?honey:0x9eb747,x,y,z,.102,.105,.102)
      fruit.rotation.z=sin(k+j)*.25
      if(k%3===1||k===9)stone(crate,leaf,x+.036,y+.098,z,.064,.018,.039).rotation.z=.59
    }
  }
  fix(rack)
}

function fanBench(root,compact){
  const rack=group(root)
  for(const z of [-.21,.21])for(const side of [-1,1]){
    box(rack,wood,side*.51,.389,z,.074,.973,.076)
  }
  box(rack,cedar,0,.817,0,1.22,.105,.55)
  box(rack,edge,0,.884,0,1.33,.059,.617)
  box(rack,plum,0,1.071,-.058,.074,.394,.059)
  link(rack,honey,[0,1.29,-.12],[0,1.29,.126],.077,.077,8)
  link(rack,wood,[0,1.29,.128],[0,1.29,.141],.027,.027,6)
  for(let j=0;j<3;j++){
    const x=j*.181+.13
    box(rack,[0x226890,0xde6248,0x4198a2][j],x,1.019,.128,.122,.167,.119)
    for(const y of [.93,1.11])box(rack,ivory,x,y,.128,.144,.022,.148)
  }
  if(!compact)for(let i=0;i<3;i++){
    box(rack,[0x68bdc7,honey,0x267da0][i],-.35,.931+.029*i,0,.32,.026,.267).rotation.y=i*.141
  }
  // The smaller keepsake rests beside the working fan and its moving ribs.
  piece(rack,'abanico',-.348,compact?.914:1.003,.108,.382,.22)
  fix(rack)
}

// One mesh per animated piece. The triangle order, pigments, bounds and
// buffer lengths stay stable while only positions and normals change.
function clothMesh(root,inside,compact,bit=0){
  const rig=bit?response(bit):folds(inside,compact)
  const order=[],colors=[]
  const shade=new T.Color()
  for(const face of rig.faces){
    const [a,b,c,d]=face.indices
    shade.setHex(face.color)
    order.push(a,b,c)
    if(d!==undefined)order.push(a,c,d)
    for(let k=0;k<(d===undefined?3:6);k++)colors.push(shade.r,shade.g,shade.b)
  }
  const geometry=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(order.length*3),3).setUsage(T.DynamicDrawUsage)
  const normal=new T.BufferAttribute(new Float32Array(order.length*3),3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',pos)
  geometry.setAttribute('normal',normal)
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.boundingBox=inside?new T.Box3(V(-.8,1.21,-.08),V(.8,2.13,.18)):
    new T.Box3(V(-2.19,.57,-.48),V(1.65,2.62,.98))
  if(bit===1)geometry.boundingBox=new T.Box3(V(-3.3,.23,.39),V(-.36,3.42,1.1))
  if(bit===2)geometry.boundingBox=new T.Box3(V(-.25,.72,-.34),V(5.35,2.3,.37))
  if(bit===4)geometry.boundingBox=new T.Box3(V(-1.67,.04,-.17),V(1.21,3.21,.76))
  geometry.boundingSphere=geometry.boundingBox.getBoundingSphere(new T.Sphere())
  const fabric=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87})
  const mesh=shape(root,geometry,fabric,0,0,0)
  mesh.name=inside?'Pleated guava-shop offcuts':'Blue tarp and cut-paper fringe'
  if(bit)mesh.name=bit===1?'Tethered tarp kite':bit===2?'Breeze across five kite bows':'Feather wind vane'
  const a=V(),b=V(),c=V()
  function deform(t,p,swipe=0){
    mesh.visible=p>=0
    if(!mesh.visible)return
    rig.update(t,p,swipe)
    for(let i=0;i<order.length;i+=3){
      a.fromArray(rig.positions,order[i]*3)
      b.fromArray(rig.positions,order[i+1]*3)
      c.fromArray(rig.positions,order[i+2]*3)
      a.toArray(pos.array,i*3);b.toArray(pos.array,i*3+3);c.toArray(pos.array,i*3+6)
      b.sub(a).cross(c.sub(a)).normalize()
      b.toArray(normal.array,i*3);b.toArray(normal.array,i*3+3);b.toArray(normal.array,i*3+6)
    }
    pos.needsUpdate=true;normal.needsUpdate=true
  }
  deform(0,.12)
  if(bit)mesh.visible=false
  return deform
}

export function scene({place,compact}){
  const street=place(market.x,market.z),room=place(workbench.x,workbench.z,true)
  const roof=place(terrace.x,terrace.z),mast=group(roof)
  box(mast,wood,0,.633,0,.055,1.61,.055)
  box(mast,edge,0,1.44,0,.115,.089,.103)
  fix(mast)
  mast.visible=false
  fruitStand(street,compact)
  fanBench(room,compact)
  const billow=clothMesh(street,false,compact)
  const unfold=clothMesh(room,true,compact)
  const launch=clothMesh(street,false,compact,1)
  const gust=clothMesh(room,true,compact,2)
  const vane=clothMesh(roof,false,compact,4)
  return (r,t,cam,dt,still)=>{
    const interior=r.zone==='inside',hour=still?0:t
    const force=breeze(r,hour,interior,still)
    if(interior){
      const age=ageOf(r,2,still)
      unfold(hour,force,sweep(age))
      gust(hour,age)
    }else{
      billow(hour,force)
      launch(hour,ageOf(r,1,still))
      const age=ageOf(r,4,still)
      mast.visible=age>=0
      if(mast.visible)mast.scale.y=Math.max(.01,T.MathUtils.smoothstep(age,0,.87))
      vane(hour,age)
    }
  }
}
