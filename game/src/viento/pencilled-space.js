import {signatures,signatureOf} from './pencilled-sky.js'
import {T,V,group,halo,star,sin,PI} from './craft.js'
export function nightSketch(scene,id){
 const index=signatureOf[id],sign=signatures[index]
 if(!sign)return ()=>{}
 const figure=group(scene)
 figure.name='Sky study · '+sign.name
 const chalk=new T.LineBasicMaterial({color:sign.color,transparent:true,opacity:.4,depthWrite:false})
 const path=new T.BufferGeometry().setFromPoints(sign.path.map(([x,y])=>V(x,y,0)))
 figure.add(new T.Line(path,chalk))
 const pin=new T.MeshBasicMaterial({color:sign.color,transparent:true,opacity:.86,depthWrite:false,side:T.DoubleSide})
 const lights=sign.path.slice(0,-1).map(([x,y],n)=>{
    const point=star(figure,pin,x,y,0,n%3===0?.087:.046)
    if(n%4===0)halo(figure,sign.color,.46,x,y,0,.42)
    return point
 })
 return (r,cam,t)=>{
    figure.visible=r.zone!=='inside'&&!r.quay?.active&&!r.trial&&!r.cinematic
    if(!figure.visible)return
    const traced=!!(r.tracing&1<<index)
    const narrow=cam.aspect<.94
    const depth=r.panorama?58:23
    const h=depth*Math.tan(cam.fov*PI/360)
    const x=-.252+.11*sin(r.x/6)
    figure.position.set(x*cam.aspect*h,h*(narrow?.378:.538),-depth)
      .applyQuaternion(cam.quaternion).add(cam.position)
    figure.quaternion.copy(cam.quaternion)
    figure.scale.setScalar(h*(narrow?.126:.104)*Math.min(cam.aspect,1))
    chalk.opacity=traced?.68:.29
    path.setDrawRange(0,traced?sign.path.length:Math.ceil(sign.path.length*.41))
    pin.opacity=traced?.98:.73
    for(const [k,p] of lights.entries())p.scale.setScalar((traced?1.21:1)*(.94+.116*sin(1.46*t+k)))
 }
}
