import {T,group,box,stone,halo,link,fix,seeded,PI,sin,cos} from '../craft.js'

// A dawn painted on the inside of a sphere, in world space. Peach at the
// road, then the same deep blue left from the last scene at the window.
export function dawn(scene){
 const g=new T.SphereGeometry(67,52,84),p=g.attributes.position,colours=[]
 const blush=new T.Color(0xf48669),peach=new T.Color(0xffd597),sky=new T.Color(0x5eaac6),blue=new T.Color(0x28457e)
 for(let k=0;k<p.count;k++){
    const a=p.getY(k)/67+.021*sin(p.getX(k)*.13)
    const colour=blush.clone().lerp(peach,T.MathUtils.smoothstep(a,-.18,-.04))
    colour.lerp(sky,T.MathUtils.smoothstep(a,-.047,.29));colour.lerp(blue,T.MathUtils.smoothstep(a,.07,.57))
    colours.push(...colour.toArray())
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 const dome=new T.Mesh(g,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,depthWrite:false}))
 dome.renderOrder=-10;scene.add(dome)
 const sun=group(scene)
 const disc=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({color:0xfff9cc}))
 sun.add(disc);halo(sun,0xffcc61,8,0,0,0,.79)
 return (t,cam,u)=>{
   dome.position.copy(cam.position)
   const h=30*Math.tan(cam.fov*PI/360)
   sun.position.set(h*cam.aspect*(.556-.28*u),h*(.39+.099*u),-30).applyQuaternion(cam.quaternion).add(cam.position)
   sun.scale.setScalar(h*Math.min(.113,.14*cam.aspect))
   sun.quaternion.copy(cam.quaternion)
 }
}
export function setFloor(root,number,compact){
 const ground=group(root)
 if(number===40){
    box(ground,0x60363f,0,-.123,-1.16,39,.196,22)
    const warm=[0xac6347,0xb76947,0x925042]
    for(let k=-10;k<=8;k++)box(ground,warm[(k+10)%3],0,-.038,k*.55,27,.072,.537)
    box(ground,0x255053,0,-.854,-3.24,30,3.988,.17)
    for(const s of [-1,1]){
       const x=s*2.81
       box(ground,0xa4593d,x,2.72,-2.98,.47,3.04,.17)
       for(let j=0;j<15;j++)box(ground,0x2f716b,x,1.41+j*.183,-2.864,.405,.157,.106).rotation.x=.26
       for(const k of [-1,1])box(ground,0x20505a,x+k*.226,2.726,-2.877,.055,2.964,.166)
    }
    box(ground,0xe7ad66,0,1.189,-3.2,30,.134,.26)
    for(const side of [-1,1]){
       box(ground,0xa35844,side*5.761,2.437,-3.27,4.635,5.15,.27)
       box(ground,0x7e3c38,side*3.34,2.407,-3.16,.285,4.835,.44)
       box(ground,0xfab166,side*3.218,2.402,-2.94,.068,4.835,.075)
    }
    box(ground,0x6b3639,0,4.249,-3.174,18,.331,.412)
    // The front apron and rails are attached to the kitchen table.
    box(ground,0x825242,0,.225,1.397,8.242,.319,.112)
    for(const y of [.123,.345])box(ground,0xc17951,0,y,1.46,8.24,.024,.039)
    for(const x of [-2.64,2.64]){
       box(ground,0x643a37,x,.185,1.296,.181,.412,.181)
       box(ground,0xb35b39,x,.064,1.29,.253,.097,.23)
    }
 }else if(number===44){
    const rnd=seeded(617)
    // The garden continues to the horizon, under both windows.
    for(let j=0;j<44;j++){
       const x=(j-22)*.75,z=-3.1-rnd()*2.6
       stone(ground,[0x303357,0x3a394f,0x262543,0x153345][j%4],x,-.53,z,1.316,.64+rnd()*1.52,1.21)
    }
    for(let j=0;j<(compact?112:235);j++){
       const x=(rnd()-.5)*16,z=1.37+rnd()*7
       if(Math.abs(x-.45*sin(z))<.65)continue
       const height=.095+.17*rnd(),shade=j%3?0x467164:0x52704f
       link(ground,shade,[x,-.09,z],[x+height*.208,height*.53,z],.038,.006,4)
       if(j%6===1)stone(ground,j%4===1?0xffb655:0xb776ad,x,height*.46,z,.047,.044,.05)
    }
 }
 const mat=number===44?0x243948:number===43?0x545c50:number===42?0x56303a:number===41?0x165778:0x653742
 box(ground,mat,0,-6.56,6,71,11.78,22)
 fix(ground)
}
