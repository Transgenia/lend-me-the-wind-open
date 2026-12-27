import {T,V,seeded,PI,tau,sin,cos} from './craft.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {lightweight} from '../art.js'

// Keep the mirror optical, not a second animation: every gesture is visible in the water.
export function lagoon(scene,gpu){
 const rnd=seeded(8077)
 const grain=new T.DataTexture(Uint8Array.from({length:128*128},()=>rnd()*256),128,128,T.RedFormat)
 grain.minFilter=grain.magFilter=T.LinearFilter
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.needsUpdate=true
 const mirror=gpu?gpu.mirror(grain):new Reflector(new T.PlaneGeometry(240,64),{
   textureWidth:lightweight?440:948,textureHeight:lightweight?330:528,multisample:0,
   shader:{
    name:'TepicLagoon',
    uniforms:{...Reflector.ReflectorShader.uniforms,grain:{value:null},time:{value:0},boat:{value:V()},
      speed:{value:0},heading:{value:1},purple:{value:0}},
    vertexShader:`
      uniform mat4 textureMatrix;
      varying vec4 image;
      varying vec2 water;
      void main(){
        image=textureMatrix*vec4(position,1.);
        water=(modelMatrix*vec4(position,1.)).xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D tDiffuse,grain;
      uniform vec3 boat;
      uniform float time,speed,heading,purple;
      varying vec4 image;
      varying vec2 water;
      float n(vec2 p){return texture2D(grain,p/128.).r;}
      void main(){
       vec2 uv=image.xy/image.w;
       vec2 p=water*vec2(2.57,15.7);
       float a=n(p+vec2(-.86,-1.12)*time);
       float b=n(1.93*p+vec2(.75,.72)*time+a);
       float w=.66*a+.34*b;
       vec2 q=water-boat.xz;
       float d=length(q*vec2(.57,1.));
       float near=smoothstep(-16.,3.5,water.y);
       float tail=-heading*q.x;
       float wake=abs(q.y)-.18-.23*tail;
       float trail=speed*exp(-abs(wake)*7.-max(0.,tail)*.36)*smoothstep(.12,1.1,tail);
       float ring=sin(21.*d-4.8*time+a)*exp(-d*1.69);
       float whorl=sin(8.42*d-1.71*time+2.*b)*exp(-.67*d);
       float across=.5+.5*sin(9.*q.y+q.x*heading-time*2.36);
       vec2 tilt=vec2(.69*(a-.5),2.69*(w-.5)+.63*ring+whorl*.42+trail*across)*(.002+.032*near);
       vec3 reflected=texture2D(tDiffuse,clamp(uv+tilt,.002,.998)).rgb;
       float thread=exp(-abs(uv.x-.765+(b-.5)*.105)*21.);
       float glimmer=exp(-abs(uv.x-.147+(a-.5)*.16)*9.);
       vec3 teal=mix(vec3(.017,.106,.16),vec3(.026,.058,.129),near);
       vec3 purpleWater=mix(vec3(.24,.068,.27),vec3(.045,.064,.16),near);
       vec3 tint=mix(teal,purpleWater,purple);
       float wavelet=smoothstep(.57,.91,w);
       vec3 color=mix(tint*(.77+.54*a),reflected,.54+.21*near);
       color+=vec3(1.,.43,.088)*(glimmer+thread)*(.068+wavelet*.72);
       color+=mix(vec3(.31,.83,.93),vec3(.91,.52,.85),purple)*wavelet*(.19+.24*glimmer);
       color+=vec3(1.,.76,.41)*(trail*(.4+across)+max(0.,ring)*.72)*(.24+w);
       color*=1.-.41*exp(-d*d*3.);
       gl_FragColor=vec4(color,1.);
       #include <colorspace_fragment>
      }`
   }
 })
 const u=mirror.material.uniforms
 u.grain.value=grain
 mirror.rotation.x=-PI/2
 scene.add(mirror)
 const blossoms=petals(scene)
 let prior=1
 return {tick(t,boat,j,c,profile=0){
    const water=j.medium==='water',purple=j.to===4||j.from===4
    mirror.visible=water
    mirror.position.z=32-(2.3-1.17*profile)*c
    if(Math.abs(j.steer)>.035)prior=Math.sign(j.steer)
    u.boat.value.copy(boat.position);u.heading.value=prior
    u.purple.value=purple?1:0;u.time.value=t
    u.speed.value=Math.min(1,Math.abs(j.steer)*.86+j.speed*1.43)
    blossoms(t,water&&purple,boat.position)
 },release(){mirror.dispose();grain.dispose()}}
}

function petals(scene){
 const petal=new T.Shape()
 petal.moveTo(-.083,0)
 petal.bezierCurveTo(-.043,-.036,.108,-.064,.076,-.002)
 petal.bezierCurveTo(.106,.055,-.008,.048,-.083,0)
 const geo=new T.ShapeGeometry(petal,4)
 const count=420
 const mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}),count)
 mesh.frustumCulled=false
 const rnd=seeded(757),temp=new T.Object3D()
 const seeds=Array.from({length:count},(_,i)=>{
   mesh.setColorAt(i,new T.Color([0xb58ae9,0xf9bce9,0xd777bc,0x815bcc,0xffdfdf][i%5]))
   return [(rnd()-.5)*23,rnd()*11-8.3,rnd()*tau,.36+rnd()*.49,.52+rnd()*.65]
 })
 scene.add(mesh)
 return (t,visible,boat)=>{
   mesh.visible=visible
   if(!visible)return
   seeds.forEach(([x0,z0,a,v,size],i)=>{
     const phase=t*v+a
     const fall=i%5===0?Math.max(0,3.5-((phase*1.38)%6)):0
     const z=z0+.28*cos(a+phase*.58)+fall*.13
     const x=((x0+11.5+t*.19)%23)-11.5+.46*sin(phase)+.18*fall*sin(t*1.62+a)
     const dx=x-boat.x,dz=z-boat.z
     const w=1/(1+dx*dx+dz*dz*1.9)
     temp.position.set(x+w*dx*.3,.022+fall+.013*sin(x*.63+t*1.92)+.023*w,z+w*dz*.62)
     temp.rotation.set(-PI/2+.19*sin(a+t)+fall*.74,fall*t*.49,a+phase*.32)
     temp.scale.setScalar(size);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix)
   })
   mesh.instanceMatrix.needsUpdate=true
 }
}
