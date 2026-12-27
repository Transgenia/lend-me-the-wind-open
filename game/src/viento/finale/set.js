import {T,group,PI,sin,cos} from '../craft.js'
import {sky} from '../sky.js'
import {dawn,setFloor} from './light.js'
import {tepicHorizon} from '../horizon-space.js'
import {keepsakeRow} from '../ink.js'
import {build as bakery} from './bakery.js'
import {build as canal} from './canal.js'
import {build as packing} from './packing.js'
import {build as truck} from './truck.js'
import {build as windows} from './windows.js'

export const sets={bridge:40,bench:40,promise:41,reunion:41,lastBox:42,morning:43,end:44}
const builders=[bakery,canal,packing,truck,windows]

// The drawing is printed on the actual props, in the player's own order.
// A single small canvas texture is shared by every label in the set.
export function finaleSet(number,s,compact){
 const scene=new T.Scene(),root=group(scene),sunrise=number===43
 root.name='Epilogue-'+number
 const clock=sunrise?dawn(scene):sky(scene,0)
 const valley=number<43?tepicHorizon(scene,{house:false,mountains:true,planets:false,id:0}):null
 setFloor(root,number,compact)
 let texture
 function stamps(parent,x,y,z,width,height){
   if(!texture){
     const canvas=document.createElement('canvas')
     canvas.width=1024;canvas.height=204
     const paper=canvas.getContext('2d')
     paper.fillStyle='#ffe5b4';paper.fillRect(0,0,1024,204)
     paper.strokeStyle='#ebba82';paper.lineWidth=4;paper.strokeRect(10,10,1004,184)
     paper.scale(2.73,2.73);paper.lineCap='round';paper.lineJoin='round'
     keepsakeRow(paper,s.route,s.first,29,36,316)
     texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
     texture.anisotropy=4
   }
   const panel=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}))
   panel.position.set(x,y,z);panel.name='Our route';parent.add(panel)
   return panel
 }
 const tick=builders[number-40](root,{compact,tabby:!!s.tabby,secret:s.secret,first:s.first,route:s.route,stamps})
 const sun=new T.DirectionalLight(sunrise?0xffe9cd:0xffdcad,sunrise?2.11:1.84)
 sun.position.set(-4.6,8.5,4.2)
 const fill=new T.HemisphereLight(sunrise?0xe1f5ff:0xffebf4,0xae817f,sunrise?1.63:1.39)
 const rim=new T.DirectionalLight(sunrise?0xfdb06d:0xf9aa78,1.65)
 rim.position.set(4,3,-4);scene.add(fill,sun,rim)
 return {scene,release:()=>texture?.dispose(),render(frame,cam){
    const {part,u,t,still,slot}=frame
    const wide=part==='reunion'||part==='lastBox'||part==='morning'
    const angle=number===40?.397:number===44?.095:number===42?.226:.149
    const tangent=Math.tan(cam.fov*PI/360),height=wide?.635:Math.min(.787,slot.height)
    const width=wide?.856:Math.min(.905,slot.width)
    const size=number===40?3.36:number===42?3.14:3.38
    const radius=Math.max(size/(cam.aspect*width),1.975/height)
    const drift=still?0:sin(t*.361)*.032
    const distance=radius/tangent*(1.04+.018*(1-u)+drift*.24)
    const aim=number===40?1.28:number===42?1.242:number===44?1.52:1.269
    const ox=wide?0:2*slot.x-1,oy=wide?.034:1-2*slot.y
    cam.position.set(0,aim+distance*sin(angle),distance*cos(angle));cam.lookAt(0,aim,0)
    cam.userData.orbital=false
    root.position.set(ox*distance*tangent*cam.aspect,oy*distance*tangent*cos(angle),-oy*distance*tangent*sin(angle))
    root.rotation.y=-Math.atan(ox*tangent*cam.aspect)+drift+(wide?.061*(u-.5):0)
    clock(still?0:t,cam,still?1:u);valley?.(still?0:t,cam,0,0,false)
    tick(frame)
 }}
}
