import {T,box,disc,fix,group,halo,link,lit,ring,shape,stone,tri,PI,cos,sin} from '../craft.js'
import {answer,deck,hem,hook,knock,lamps,opening,sway,warmth} from './6-paper.js'

const iron=0x442438,cream=0xffe4a3,teal=0x157478
const stoneware=[0x995768,0xc78066,0xa96361,0xdc9370]

function lantern(root,arch,i){
  const x=lamps[i],y=hook(i),post=x-.2,foot=deck(post)
  link(arch,iron,[post,foot,.055],[post,y-.03,.055],.033,.022)
  disc(arch,0xca7a4b,post,foot+.048,.055,.055,.055,.065,7)
  for(let j=0;j<7;j++){
    const a=PI*j/7,b=PI*(j+1)/7
    link(arch,iron,[x-.1-.1*cos(a),y-.03+.1*sin(a),.055],
      [x-.1-.1*cos(b),y-.03+.1*sin(b),.055],.021)
  }
  const swing=group(root,x,y-.028,.055),frame=group(swing)
  link(frame,iron,[0,0,0],[0,-.068,0],.014)
  disc(frame,iron,0,-.098,0,.022,.113,.179,8)
  disc(frame,0xf8ac4c,0,-.154,0,.175,.019,.161,8)
  disc(frame,iron,0,-.383,0,.122,.059,.072,8)
  disc(frame,0xdb8551,0,-.427,0,.05,.055,.014,6)
  for(const d of [-1,1])link(frame,iron,[d*.107,-.157,.068],[d*.08,-.364,.059],.012)
  fix(frame)
  const glass=lit(0x974138),dusk=glass.color.clone(),flame=new T.Color(0xfff8bc)
  disc(swing,glass,0,-.26,0,.131,.218,.096,8)
  const bloom=halo(swing,0xffac43,1.04,0,-.263,.136,.075)
  return (t,q,still)=>{
    const a=answer(q,i)
    swing.rotation.z=sway(t,q,i,still)
    glass.color.lerpColors(dusk,flame,a)
    bloom.material.opacity=.072+.801*a
  }
}

function bridge(root){
  const arch=group(root)
  // Individual wedge stones leave an actual opening below the glazed deck.
  for(let j=0;j<15;j++){
    const l=-1.02+j*.136,r=l+.136,a=deck(l),b=deck(r)
    const s=new T.Shape()
    s.moveTo(l,a);s.lineTo(r-.002,b);s.lineTo(r*.78-.002,b-.278);s.lineTo(l*.78,a-.278);s.closePath()
    shape(arch,new T.ExtrudeGeometry(s,{bevelEnabled:false,depth:.612}),stoneware[j%4],0,0,-.306)
    const x=(l+r)/2,y=(a+b)/2,w=Math.hypot(r-l,b-a),angle=Math.atan2(b-a,r-l)
    box(arch,j%2?teal:0x255472,x,y-.047,0,w-.002,.085,.681).rotation.z=angle
    box(arch,cream,x,y+.008,0,w,.029,.696).rotation.z=angle
  }
  box(arch,0xfbb84b,0,.812,.329,.126,.126,.057).rotation.z=PI/4
  box(arch,teal,0,.812,.364,.059,.059,.018).rotation.z=PI/4
  for(const d of [-1,1]){
    box(arch,0x75465a,d*.9,.259,0,.35,.276,.604)
    box(arch,0xb66e5b,d*.9,.38,0,.399,.098,.675)
    for(let j=0;j<3;j++){
      stone(arch,stoneware[j],d*(.76+.12*j),.15-.044*(j%2),.074,.147,.114,.267)
      stone(arch,teal,d*(.8+.098*j),.22,.313,.052,.141,.057).rotation.z=.69*d-.5*j
    }
    const z=d*.298
    for(let j=0;j<=12;j++){
      const x=(j-6)*.16,y=deck(x)
      link(arch,iron,[x,y,z],[x,y+.22,z],.013)
      if(j<12)link(arch,iron,[x,y+.22,z],[x+.16,deck(x+.16)+.22,z],.021)
    }
  }
  const lights=lamps.map((_,i)=>lantern(root,arch,i))
  fix(arch)
  return ({t,q,still})=>{for(let i=0;i<3;i++)lights[i](t,q,still)}
}

function linen(root,d,compact){
  const fabric=group(root,-.12+d*.54,1.58,.094),n=compact?2:4
  for(let i=0;i<n;i++){
    const u=i*.36/n,v=(i+1)*.36/n,z=i%2?.021:0,w=.021-z
    for(let j=0;j<hem.length-1;j++){
      const [top,a]=hem[j],[bottom,b]=hem[j+1],y=-.93*top,h=-.93*bottom
      const dye=j===2?0xbe5143:j===4?teal:i%2?cream:0xd79365
      tri(fabric,dye,u*a,y,z,v*a,y,w,v*b,h,w)
      tri(fabric,dye,u*a,y,z,v*b,h,w,u*b,h,z)
    }
  }
  return fix(fabric)
}

function kitchen(root,compact){
  const wall=group(root)
  box(wall,0xc96648,-.04,1.07,-.267,1.76,1.415,.449)
  box(wall,0xee9d62,-.092,1.071,-.018,1.654,1.404,.07)
  for(let j=0;j<7;j++){
    const x=-.78+j*.24,h=.11+(j*29%19)*.01
    box(wall,stoneware[j%4],x,.406-h*.5,-.184,.235,h,.482)
    box(wall,j%2?teal:0x228987,x,.427,.052,.236,.11,.048)
    box(wall,cream,x,.427,.084,.065,.065,.018).rotation.z=PI/4
  }
  box(wall,0x8d463c,.6,2.035,-.292,.244,.335,.22)
  box(wall,0xe87949,.6,2.198,-.292,.301,.083,.27)
  box(wall,iron,-.058,1.708,-.069,1.984,.104,.771)
  for(let j=0;j<13;j++){
    const x=-.99+j*.155
    link(wall,j%2?0xcf5035:0xeb7744,[x*.8,1.996,-.487],[x,1.759,.314],.089,.084,8)
    stone(wall,0x763338,x,1.756,.325,.071,.061,.023)
  }
  box(wall,iron,-.12,1.124,.04,1.22,1.087,.043)
  box(wall,0x753343,-.12,1.12,.14,.048,.974,.034)
  box(wall,0x753343,-.12,1.196,.14,1.116,.052,.035)
  box(wall,iron,-.105,.571,.19,1.41,.101,.416)
  box(wall,cream,-.105,.629,.19,1.428,.044,.427)
  // The cup that was still in the kitchen when they saw it from Ventanas.
  disc(wall,cream,-.28,.727,.251,.108,.151,.075,11)
  disc(wall,teal,-.28,.802,.251,.111,.033,.108,11)
  ring(wall,cream,-.391,.731,.251,.054,.017,10)
  link(wall,iron,[-.251,.801,.25],[-.19,.938,.256],.011)
  box(wall,0xa05d4f,.634,.212,.105,.531,.087,.515)
  disc(wall,0xc15337,.641,.382,.254,.19,.27,.135,10)
  disc(wall,cream,.641,.492,.254,.206,.061,.206,10)
  fix(wall)
  const plant=group(root,.641,.49,.271)
  for(let j=0;j<10;j++){
    const x=.089*sin(j*1.8),y=j*.107
    link(plant,0x275044,[x,y,0],[.089*sin((j+1)*1.8),y+.107,0],.022,.017,6)
    stone(plant,j%2?0x357155:0x157069,x+(j%2?.132:-.085),y,.038,.086,.169,.069).rotation.z=j%2?-1:1
    if(j%2===0){
      const n=compact?4:5
      for(let v=0;v<n;v++){
        const a=v*2*PI/n+.22
        stone(plant,j%4?0xf44a6a:0xff9052,x+.02+.067*cos(a),y+.067*sin(a),.114,.085,.062,.045).rotation.z=a
      }
      stone(plant,cream,x+.02,y,.156,.043,.04,.035)
    }
  }
  fix(plant)
  const left=linen(root,-1,compact),right=linen(root,1,compact)
  const glass=lit(0xe38140),amber=glass.color.clone(),sun=new T.Color(0xfffac7)
  box(root,glass,-.12,1.115,.076,1.08,.93,.019)
  const glow=halo(root,0xffb047,2.04,-.12,1.08,.169,.16)
  return ({t,k,q,still})=>{
    const beat=knock(q,still),p=warmth(k,q,beat)
    glass.color.lerpColors(amber,sun,p)
    glow.material.opacity=.062+.558*p
    left.scale.x=opening(t,k,q,-1,still)
    right.scale.x=-opening(t,k,q,1,still)
    plant.rotation.z=still?0:.03*sin(t*1.34)-beat*.033
  }
}
export function build(root,side,compact){
  return side<0?bridge(root):kitchen(root,compact)
}
