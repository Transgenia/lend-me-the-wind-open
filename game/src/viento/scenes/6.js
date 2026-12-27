import {T,box,fix,group,lit,shape,tri} from '../craft.js'
import {folds,kitchenLight} from './6-paper.js'

function fadedPrint(wall,x,y,w,h){
  // Clean plaster inside a dusty edge. The picture is gone, the nail remains.
  box(wall,0xe29455,x-.007,y+.008,-.555,w+.017,h+.016,.014)
  box(wall,0xffd598,x,y,-.546,w,h,.01)
  box(wall,0xffe0ac,x,y-h*.5,-.54,w,.011,.01)
  const top=y+h*.5
  box(wall,0xab643d,x+.014,top+.029,-.549,.022,.065,.01).rotation.z=.31
  box(wall,0x633838,x,top+.058,-.52,.032,.035,.069).rotation.x=-.28
}

function lastBox(wall){
  // Stay inside the phone frame and behind the ruler's sightline on the cut.
  const g=group(wall,1.72,.019,.475)
  g.rotation.y=-.14
  g.scale.set(.73,.835,.625)
  const kraft=0xe5a658,tape=0xb86c45,edge=0xf6c783
  box(g,0x763934,0,.014,0,.622,.027,.38)
  box(g,0x995035,0,.189,-.185,.625,.375,.018)
  for(const side of [-1,1]){
    box(g,0xb76c40,side*.307,.189,0,.016,.375,.356)
    box(g,side>0?edge:0xd18a4b,side*.287,.45,0,.016,.161,.351).rotation.z=side*.28
  }
  box(g,kraft,0,.189,.185,.625,.376,.018)
  box(g,tape,.034,.189,.197,.073,.377,.009)
  const back=group(g,0,.373,-.185)
  back.rotation.x=-.19
  box(back,0xd58d49,0,.089,0,.62,.177,.016)
  box(back,edge,0,.176,0,.619,.013,.018)
  const flap=group(g,0,.378,.199)
  flap.rotation.x=-.39
  box(flap,0xf1b76f,0,-.068,0,.62,.136,.014)
  box(flap,tape,.034,-.068,.01,.074,.136,.008)
  box(flap,0xa15a38,0,-.136,0,.62,.01,.015)
  // A strip of woven cotton goes over the corrugated edge and hangs free.
  const towel=[
    [.319,.029],[.41,.132],[.414,.207],[.388,.237],
    [.247,.281],[.217,.285],[.196,.286],[.184,.287],[.14,.284]
  ]
  for(let j=1;j<towel.length;j++){
    const [y,z]=towel[j-1],[v,w]=towel[j]
    const c=j===5||j===7?0xffedb4:j===1?0x145661:0x298687
    tri(g,c,-.24,y,z,-.085,y+.012,z,-.085,v+.012,w)
    tri(g,c,-.24,y,z,-.085,v+.012,w,-.24,v,w)
  }
  return back
}

// Flat coloured folds sit between the glass and the existing wooden mullions.
// The left edge of the kitchen curtain is pinned to its jamb as it draws back.
function windows(root,compact){
  const cloth=lit(0xffffff)
  cloth.vertexColors=true
  const pos=[],rgb=[],colour=new T.Color()
  const dyes=compact?[0xd18355,0xffe3aa]:[0xb96847,0xffe4aa,0xe79e67,0xfff0bd]
  const add=(u,row)=>{
    const [down,width]=folds[row]
    pos.push(.346*width*u,.598-1.196*down,.003*(row%2))
    colour.toArray(rgb,rgb.length)
  }
  for(let j=0;j<folds.length-1;j++)for(let i=0;i<dyes.length;i++){
    const u=i/dyes.length,v=(i+1)/dyes.length
    colour.set(folds[j][2]||dyes[i])
    add(u,j);add(v,j);add(v,j+1)
    add(v,j+1);add(u,j+1);add(u,j)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const pane=new T.PlaneGeometry(.698,1.2)
  const warm=lit(0xffc263),kitchen=lit(0xffc263),cream=new T.Color(0xfff6b4)
  let curtain
  for(const x of [-1.685,1.685]){
    shape(root,pane,x>0?kitchen:warm,x,1.66,-.358)
    for(const d of [-1,1]){
      const panel=shape(root,geo,cloth,x+d*.347,1.66,-.351,-d,1,1)
      if(x>0&&d<0)curtain=panel
    }
  }
  return light=>{
    kitchen.color.lerpColors(warm.color,cream,light)
    curtain.scale.x=1-.25*light
  }
}

function spill(root,back){
  const pos=[]
  const corner=(u,v)=>pos.push(.861+.724*u-.99*v,.024,.222+1.39*v)
  for(let j=0;j<2;j++)for(let k=0;k<2;k++){
    const u=j*.535,v=k*.535
    corner(u,v);corner(u+.465,v);corner(u,v+.465)
    corner(u+.465,v);corner(u+.465,v+.465);corner(u,v+.465)
  }
  const cut=new T.BufferGeometry()
  cut.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  const light=lit(0xffed9e)
  light.transparent=true;light.depthWrite=false;light.forceSinglePass=true
  const patch=shape(root,cut,light,0,0,0)
  // The same light grazes the inside of the open flap above the towel.
  tri(back,light,-.304,.166,.012,.084,.166,.012,-.304,.018,.012)
  return amount=>{
    patch.position.x=.245*(1-amount)
    light.opacity=.095+.48*amount
  }
}

export function scene({root,compact}){
  const wall=group(root)
  fadedPrint(wall,-1.663,2.668,.618,.383)
  fadedPrint(wall,1.628,2.681,.377,.457)
  const back=lastBox(wall)
  fix(wall)
  const daylight=windows(root,compact),tiles=spill(root,back)
  return (s,t,mode)=>{
    const light=kitchenLight(s,mode)
    daylight(light)
    tiles(light)
  }
}
