import {T,V,group,shape,box,link,disc,ring,stone,tri,fix,wood,honey,ivory,sin,cos,PI} from '../craft.js'
import {lift,spin,charge,filling} from './2-paper.js'

const ink=0x382b41,brick=0xb75c39,deep=0x133c54,lagoon=0x147880,jade=0x2bb6a4
const stonework=[0xbf6e47,0xde935f,0xeeb378,0xcc7952,0xedab6c]

function enamel(root,xyz,indices,transparent=false){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  const channels=transparent?4:3
  const color=new T.BufferAttribute(new Float32Array(xyz.length/3*channels),channels)
  color.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('color',color);geo.setIndex(indices)
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false,transparent,depthWrite:!transparent})
  mat.forceSinglePass=true
  return shape(root,geo,mat)
}

// A curved, pleated sheet. Light runs down the folds, with the lower
// edge always meeting the mirror plane as the sluice is wound up.
function falls(root,compact){
  const cols=compact?14:26,rows=compact?8:15,xyz=[],index=[]
  for(let j=0;j<=rows;j++){
    const v=j/rows
    for(let i=0;i<=cols;i++){
      const u=i/cols,n=xyz.length/3
      xyz.push((u-.5)*(1.27-.052*sin(v*PI)),1-v*v,.098+.397*v+.017*cos(43*u+v*3))
      if(j&&i)index.push(n-cols-2,n-1,n,n,n-cols-1,n-cols-2)
    }
  }
  const sheet=enamel(root,xyz,index),color=sheet.geometry.attributes.color
  const fringe=group(root)
  for(let j=0;j<9;j++){
    const y=.045+.012*sin(j*3.2)
    stone(fringe,j%2?0xc6ffed:0x74d9cb,-.59+.1475*j,y,.504+.025*sin(j),.107,y,.067)
  }
  fix(fringe)
  return (h,t,q)=>{
    sheet.scale.y=h
    fringe.scale.y=(.28+.72*q)*(1+.071*sin(t*3.7))
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows
      const thread=.5+.5*cos(43*u+v*1.8+.5*sin(t+8*u))
      const high=(.5+.5*cos(v*11-5*t+3.7*sin(u*18)))**6
      const fleck=thread*high
      color.setXYZ(j*(cols+1)+i,.017+.11*thread+.62*fleck,.38+.36*thread+.25*fleck,.41+.34*thread+.22*fleck)
    }
    color.needsUpdate=true
  }
}

function sluice(root,compact){
  const masonry=group(root),gate=group(root),drum=group(root,0,1.052,.339)
  box(masonry,deep,0,.53,-.206,1.41,1.06,.15)
  box(masonry,wood,0,.989,.194,1.38,.179,.055)
  for(const d of [-1,1]){
    const x=.83*d
    box(masonry,wood,x,.53,0,.35,1.06,.53)
    for(let j=0;j<5;j++){
      box(masonry,stonework[(j+(d>0?2:0))%5],x,.129+.19*j,0,.34,.18,.6+.017*sin(2*j+d))
      box(masonry,0xf2bb82,x,.203+.19*j,.31,.335,.027,.033)
    }
    box(masonry,brick,x,.081,0,.457,.162,.761)
    box(masonry,ivory,x,.157,0,.466,.054,.766)
    box(masonry,wood,x,1.03,0,.44,.18,.712)
    box(masonry,honey,x,1.088,0,.434,.054,.755)
  }
  // Each stone is an actual voussoir. A recessed fan of glazed tiles
  // masks the sliding planks once they have passed the lintel.
  const sector=(color,a,b,r,s,z,depth)=>{
    const face=new T.Shape()
    face.moveTo(r*cos(a),r*sin(a));face.lineTo(s*cos(a),s*sin(a))
    face.lineTo(s*cos(b),s*sin(b));face.lineTo(r*cos(b),r*sin(b));face.closePath()
    shape(masonry,new T.ExtrudeGeometry(face,{depth,bevelEnabled:false}),color,0,1.05,z)
  }
  for(let j=0;j<13;j++){
    const a=PI*j/13,b=PI*(j+1)/13,r=j===6?1.05:.96+.017*sin(3*j)
    tri(masonry,deep,0,1.05,.222,.965*cos(b),1.05+.965*sin(b),.222,.965*cos(a),1.05+.965*sin(a),.222)
    sector(stonework[(j*3+2)%5],a+.006,b-.006,.67,r,-.32,.641)
    sector(j===6?ivory:0xf7bf79,a+.007,b-.007,r-.05,r,.322,.023)
    sector(j===6?honey:lagoon,a+.007,b-.007,.61,.675,-.22,.53)
    if(j%2===0)sector(j===6?ivory:jade,a+.034,b-.034,.17,.54,.224,.033)
  }
  fix(masonry)
  for(let j=0;j<5;j++){
    box(gate,j%2?0xa84d37:0xba6340,0,.094+.16*j,0,1.328,.153,.121)
    box(gate,0xd77d4a,0,.152+.16*j,.063,1.27,.018,.017)
  }
  box(gate,ink,0,.044,.019,1.345,.088,.183)
  box(gate,honey,0,.076,.118,1.345,.035,.023)
  for(const d of [-1,1]){
    box(gate,ink,d*.52,.45,.079,.083,.75,.04)
    box(gate,honey,d*.52,.45,.11,.038,.75,.028)
    for(let k=0;k<3;k++)stone(gate,ivory,d*.52,.14+.29*k,.139,.032,.032,.024)
    link(gate,wood,[0,.137,.094],[d*.48,.62,.094],.045)
    link(gate,honey,[0,.137,.139],[d*.48,.62,.139],.012)
  }
  box(gate,wood,0,.842,0,1.28,.109,.131)
  fix(gate)
  link(drum,brick,[-.91,0,0],[.91,0,0],.092,.092,12)
  for(let j=0;j<6;j++){
    const a=j*PI/3
    box(drum,honey,0,.09*sin(a),.09*cos(a),1.64,.025,.018).rotation.x=-a
  }
  for(const d of [-1,1])link(drum,wood,[d*.805,0,0],[d*.912,0,0],.112,.112,10)
  fix(drum)
  const flow=falls(root,compact)
  return ({t,k,q,still})=>{
    const time=still?0:t,h=lift(time,k,q)
    gate.position.y=h;drum.rotation.x=-10.6*h;flow(h,time,q)
  }
}

function waterwheel(root,compact){
  const frame=group(root),rotor=group(root,-.1,1,0),steps=compact?24:40
  // Stone flume on the outside edge, with an open lip over the first cup.
  for(let j=0;j<7;j++){
    box(frame,stonework[(j+3)%5],.99,.143+.3*j,-.4,.26,.286,.374)
    box(frame,0x975039,.99,.29+.3*j,-.4,.266,.023,.38)
  }
  box(frame,wood,.99,2.113,-.309,.31,.071,.434)
  link(frame,wood,[.99,1.69,-.283],[.59,2.11,.048],.05)
  box(frame,wood,.796,2.177,-.074,.708,.105,.562)
  box(frame,honey,.79,2.232,-.074,.714,.049,.58)
  box(frame,lagoon,.554,2.143,.128,.309,.072,.316)
  box(frame,ivory,.548,2.091,.152,.302,.038,.299)
  for(const x of [-.68,.43])link(frame,wood,[-.1,1,-.281],[x,.036,-.281],.068)
  link(frame,wood,[-.1,1,.275],[.14,.023,.275],.063)
  link(frame,honey,[-.08,1,.331],[.16,.026,.331],.017)
  link(frame,ink,[-.1,1,-.41],[-.1,1,.36],.179,.18,16)
  for(const [r,z,color] of [[.158,.387,honey],[.111,.421,lagoon],[.061,.444,ivory]]){
    disc(frame,color,-.1,1,z,r,.044,r,16).rotation.x=PI/2
  }
  fix(frame)
  for(const z of [-.139,.139]){
    ring(rotor,wood,0,0,z,.754,.063,steps)
    ring(rotor,honey,0,0,z,.688,.021,steps)
  }
  const xyz=[],index=[],v=V()
  for(let j=0;j<10;j++){
    const arm=group(rotor);arm.rotation.z=-j*PI/5
    box(arm,wood,0,.419,0,.077,.703,.29)
    box(arm,0xd58042,-.018,.417,.151,.019,.674,.012)
    stone(arm,ivory,0,.74,.203,.033,.033,.019)
    const cup=group(arm,0,.845,0);cup.rotation.z=.39
    disc(cup,j%2?lagoon:0x29669c,0,0,0,.127,.184,.083,8)
    disc(cup,ivory,0,.085,0,.135,.039,.137,8)
    disc(cup,jade,0,-.043,0,.102,.028,.103,8)
    disc(cup,deep,0,.106,0,.112,.011,.112,8)
    // All ten water surfaces and their little overflowing tongues are
    // one batch. Only the bucket beneath the flume starts to fill.
    cup.updateMatrix();arm.updateMatrix()
    const n=xyz.length/3
    for(let i=0;i<8;i++){
      v.set(.107*cos(i*PI/4),.114,.107*sin(i*PI/4)).applyMatrix4(cup.matrix).applyMatrix4(arm.matrix)
      xyz.push(v.x,v.y,v.z)
      if(i>1)index.push(n,n+i-1,n+i)
    }
    for(const x of [-.077,-.02,-.057]){
      v.set(x,x===-.057?.018:.116,.135).applyMatrix4(cup.matrix).applyMatrix4(arm.matrix)
      xyz.push(v.x,v.y,v.z)
    }
    index.push(n+8,n+9,n+10)
  }
  fix(rotor)
  const water=enamel(rotor,xyz,index,true),color=water.geometry.attributes.color
  const feed=group(root,.46,2.09,.124)
  link(feed,jade,[0,0,0],[-.071,-.374,0],.057,.036,8)
  link(feed,0xbaffeb,[.009,-.005,.051],[-.063,-.376,.031],.014,.017)
  fix(feed)
  return ({t,k,q,still})=>{
    const time=still?0:t,a=spin(time,k,q),wet=charge(q)
    rotor.rotation.z=a;feed.visible=wet>.003;feed.scale.y=Math.max(.001,wet)
    water.visible=q>.29
    if(!water.visible)return
    for(let j=0;j<10;j++){
      const u=filling(j*PI/5-a,q)
      for(let i=0;i<11;i++){
        const v=i<8?u:u*u
        color.setXYZW(j*11+i,.15+.46*v,.61+.36*v,.71+.14*v,v)
      }
    }
    color.needsUpdate=true
  }
}
export function build(root,side,compact){
  return side<0?sluice(root,compact):waterwheel(root,compact)
}
