import {pierStair} from './mooring.js'
import {T,group,box,shape,fix} from './craft.js'

const roofs=new WeakMap()
const stone=0xb36c50,rim=0xffcb84,teal=0x287573,shade=0x693d42
function build(parent){
  const root=group(parent)
  root.name='AqueductSteps'
  const {count,run,rise,railStart,railEnd,railTop}=pierStair
  // The treads sink into the rounded roof. A narrow glazed lip echoes
  // the ceramic band on the cheek of the aqueduct.
  box(root,stone,-run*.25,-.104,0,1.5*run,.197,.56)
  box(root,0xc86b45,-run*.25,-.004,0,1.5*run-.005,.022,.578)
  for(let i=1;i<=count;i++){
    const x=i*run,y=-i*rise
    box(root,stone,x,y-.243,0,run+.001,.458,.56)
    box(root,i%2?0xda804b:0xc86b45,x,y-.004,0,run-.004,.022,.578)
    box(root,rim,x+run*.414,y+.005,0,.029,.007,.57)
    box(root,teal,x,y-.021,.284,run-.008,.028,.014)
    box(root,rim,x,y+.034,-.278,run-.004,.075,.061)
  }
  // Only the mouth of the lower flight has a raised cheek. The rest of
  // the stairs remain open, letting the viewer see the planted shoes.
  const middle=(railStart+railEnd)/2,width=railEnd-railStart
  box(root,stone,middle,railTop-.537,.287,width,.98,.088)
  box(root,teal,middle,railTop-.074,.335,width,.074,.028)
  box(root,rim,middle,railTop-.018,.287,width+.036,.036,.135)
  const shoulder=railTop-.408
  shape(root,new T.CircleGeometry(.222,18,0,Math.PI),shade,middle,shoulder,.334)
  box(root,shade,middle,shoulder-.194,.331,.444,.39,.006)
  shape(root,new T.RingGeometry(.221,.27,18,1,0,Math.PI),rim,middle,shoulder,.34)
  for(const side of [-1,1]){
    box(root,rim,middle+.245*side,shoulder-.167,.34,.049,.346,.014)
    box(root,0xe1a56a,middle+.245*side,shoulder-.014,.342,.087,.047,.026)
  }
  for(let i=-3;i<=3;i++)box(root,rim,middle+i*.098,railTop-.074,.35,.026,.026,.008).rotation.z=Math.PI*.25
  root.rotation.y=pierStair.yaw
  return fix(root)
}

export function pierTiles(parent,visible,ground){
  let root=roofs.get(parent)
  if(!visible){if(root)root.visible=false;return}
  if(!root){root=build(parent);roofs.set(parent,root)}
  root.visible=true
  root.position.set(pierStair.x,ground+.018,pierStair.z)
}
