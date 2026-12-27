// WebGPU is a progressively loaded renderer. World simulation and assets have one owner.
import {bloom} from 'three/addons/tsl/display/BloomNode.js'
import {RenderPipeline,UnsignedByteType,HalfFloatType,WebGPURenderer, MeshBasicNodeMaterial, Mesh, PlaneGeometry, Vector3, DoubleSide, BackSide} from 'three/webgpu'
import {pass,screenUV,uniform,texture,uv,positionWorld,positionLocal,vec2,vec3,vec4,attribute,reflector,wgslFn} from 'three/tsl'

const mountain=wgslFn(`
fn tepicLight(rgb: vec3f, sky: vec2f, sunTime: f32, veil: vec3f) -> vec3f {
 let high = sin(sky.x*86.0+sunTime*.11)*sin(sky.x*37.0+sky.y*76.0+sunTime*.16);
 let dusk=vec3f(.75,.23,.105)*exp(-15.0*abs(sky.y-.349))*exp(-3.4*sky.x);
 let cool=smoothstep(.08,.66,veil.b-veil.r);
 let base=rgb*mix(veil,vec3f(1.),.34);
 let duskBlue=mix(base,vec3f(.095*base.r,.23*base.g+.088*base.r,.63*base.b+.19*base.r),cool*.79);
 let tinted=duskBlue+dusk*(.26+.07*high)*(1.-.88*cool)+vec3f(.009,.002,.006)*max(0.,high)*smoothstep(.36,.58,sky.y);
 return mix(vec3f(.0038,.0045,.019),tinted,smoothstep(.017,.124,sky.y));
}`)
const deepSky=wgslFn(`
fn skyColour(p: vec3f, moment: f32, blue: vec3f, violet: vec3f, apricot: vec3f)->vec3f{
 let dir=normalize(p);
 let w=.014*sin(dir.x*13.+moment*.012)+.009*cos(dir.y*52.+dir.z*7.15);
 let alt=dir.y+w;
 let shade=mix(apricot,violet,smoothstep(-.65,-.12,alt));
 return mix(shade,blue,smoothstep(-.21,.22,alt));
}`)
const canal=wgslFn(`
fn jacarandaCanal(st: vec2f, t: f32, stepAt: vec3f)->vec3f{
 let lane=st.x-t*.269;
 let y=st.y;
 let w=.5+.5*sin(y*14.+1.7*sin(lane*3.+t*.32)+sin(lane*7.33-y*.97));
 let light=pow(max(w,0.),9.)*pow(max(.5+.5*cos(lane*4.+y*1.3),0.),2.);
 let foot=vec2f(st.x-stepAt.x,(y-stepAt.y)*.39);
 let d=length(vec2f(foot.x-37.699112*round(foot.x/37.699112),foot.y));
 let ripple=(.5+.5*sin(33.*d-7.*t))*exp(-d*2.1)*stepAt.z;
 let bed=mix(vec3f(.009,.063,.115),vec3f(.06,.39,.42),w*.36+.31);
 let hue=mix(bed,vec3f(.21,.059,.316),.55*abs(y));
 let glow=smoothstep(.90,1.,abs(y));
 let current=.5+.5*cos(4.37*lane+cos(14.3*lane-y*1.13)+y*.6);
 let boughs=mix(vec3f(.02,.036,.075),vec3f(.34,.084,.44),current);
 let reflected=mix(hue,boughs,.25+.35*abs(y));
 return reflected+vec3f(.85,.69,.29)*(light+.76*ripple)+vec3f(.51,.19,.42)*glow;
}`)
const cascade=wgslFn(`
fn springCascade(st:vec2f,dye:vec3f,t:f32,pulse:f32)->vec4f{
  let a=st.x+.041*sin(19.*st.y-2.73*t+7.*st.x);
  let b=st.y+.013*cos(a*44.+t);
  let w=.5+.5*sin(12.*a-2.*t+.67*sin(a*31.+18.*b-t)+3.*b);
  let caustic=pow(max(0.,w),6.)*(.51+.49*sin(29.*b+1.7*t+a*5.));
  let edge=pow(abs(2.*st.y-1.),7.);
  let green=mix(vec3f(.008,.081,.143),vec3f(.014,.35,.384),.28+.36*w+.36*b);
  let blue=mix(green,vec3f(.25,.115,.39),.43+.34*sin(a*4.37+t*.18+w));
  let lamp=pow(max(0.,.5+.5*cos(7.28*a+.19*w)),18.)*(.47+.32*sin(32.*b+2.*t+.66*a));
  let water=blue+vec3f(.51,.81,.77)*(caustic*.59+.31*edge)+vec3f(1.,.46,.075)*lamp*(1.01+pulse);
  let curtain=pow(max(0.,.5+.5*cos(53.*a-2.*st.y)),4.);
  let fall=mix(vec3f(.06,.35,.49),vec3f(.78,.65,1.),curtain+.41*caustic);
  return select(vec4f(water,.99),vec4f(fall,dye.z),st.y>1.04);
}`)
const pond=wgslFn(`
fn nestedLake(st:vec2f,t:f32,hue:f32)->vec3f{
  let d=length(st);
  let a=atan2(st.y,st.x+.000001);
  let k=.5+.5*sin(13.*d-t*2.+sin(13.*a-t*.35)*.75+.56*cos(st.y*16.+st.x*4.7+t));
  let w=.5+.5*cos(33.*a+d*4.8+cos(t+st.x*9.));
  let starfield=pow(max(0.,w*k),3.)*(.48+.52*k);
  let blue=vec3f(.007,.046,.133)+vec3f(.019,.04,.013)*hue;
  let water=mix(blue,vec3f(.044,.35,.367),smoothstep(.55,4.1,d)*.66+.11*k);
  let flower=mix(water,vec3f(.221,.086,.34),.32+.29*sin(4.*a+cos(d*2.+t*.39)));
  return flower+vec3f(.47,.91,1.)*(.35*starfield+.06*k)+vec3f(.88,.374,.065)*(.38+.24*w)*exp(-abs(d-1.24)*5.1);
}`)
function control(u,key){
 // The existing timeline can write to the same .value as it does in WebGL.
 u[key]=uniform(u[key].value)
 return u[key]
}
function nativeMaterial(old){
 const u=old.uniforms
 const m=new MeshBasicNodeMaterial()
 if(u.backdrop){
   if(old.transparent){m.transparent=true;m.depthWrite=false;m.opacityNode=control(u,'opacity')}
   const frame=control(u,'frame'),time=control(u,'time')
   const coords=uv().sub(.5).mul(1.23).add(.5)
   const st=vec2(coords.x.mul(frame.x).add(frame.y),coords.y.oneMinus().mul(-1.60*u.shore.value).add(1.006).max(.015))
   m.colorNode=mountain(texture(u.backdrop.value,st).rgb,st,time,uniform(u.tint.value))
 }else if(u.shade){
   m.side=BackSide;m.depthWrite=false
   m.colorNode=deepSky(positionLocal,control(u,'time'),...u.shade.value.slice(0,3).map(c=>uniform(c)))
 }else if(u.pondTime){
   m.side=DoubleSide
   m.colorNode=pond(uv(),control(u,'pondTime'),control(u,'hue'))
 }else if(u.cascadeTime){
   m.side=DoubleSide;m.transparent=true;m.depthWrite=false
   const rgb=cascade(uv(),attribute('color','vec3'),control(u,'cascadeTime'),control(u,'seedPulse'))
   m.colorNode=rgb.xyz;m.opacityNode=rgb.w
 }else if(u.foot){
   m.side=DoubleSide
   m.colorNode=canal(uv(),control(u,'clock'),control(u,'foot'))
 }else throw Error('No GPU projection for material '+old.name)
 return m
}

// A reflected render pass looks back up from the river. Distort only its texture
// coordinates, so the children and the little house share the same perspective.
const current=wgslFn(`
fn wakes(q: vec2f, z: f32, randoms: vec2f, t: f32, speed: f32, heading: f32)->vec4f{
 let a=randoms.x;
 let b=randoms.y;
 let w=.64*a+.36*b;
 let d=length(q*vec2f(.57,1.));
 let bank=smoothstep(-16.,3.5,z);
 let tail=-heading*q.x;
 let wake=abs(q.y)-.18-.23*tail;
 let trail=speed*exp(-abs(wake)*7.-max(0.,tail)*.36)*smoothstep(.12,1.1,tail);
 let ripple=sin(21.*d-4.8*t+a)*exp(-d*1.69);
 let whorl=sin(8.42*d-1.71*t+2.*b)*exp(-.67*d);
 let across=.5+.5*sin(9.*q.y+q.x*heading-t*2.36);
 let delta=vec2f(.69*(a-.5),2.69*(w-.5)+.63*ripple+whorl*.42+trail*across)*(.002+.032*bank);
 return vec4f(delta,(trail*(.4+across)+max(0.,ripple)*.72)*(.24+w),1.-.41*exp(-d*d*3.));
}`)
const waterColour=wgslFn(`
fn shapeLake(shine: vec3f, point: vec2f, z: f32, n: vec2f, flowers: f32, drift: vec4f)->vec3f{
 let front=smoothstep(-16.,3.5,z);
 let wave=smoothstep(.57,.91,.64*n.x+.36*n.y);
 let threads=exp(-abs(point.x-.765+(n.y-.5)*.105)*21.)+exp(-abs(point.x-.147+(n.x-.5)*.16)*9.);
 let jade=mix(vec3f(.017,.106,.16),vec3f(.026,.058,.129),front);
 let purple=mix(vec3f(.24,.068,.27),vec3f(.045,.064,.16),front);
 let dye=mix(jade,purple,flowers);
 let base=mix(dye*(.77+.54*n.x),shine,.54+.21*front);
 let specks=mix(vec3f(.31,.83,.93),vec3f(.91,.52,.85),flowers)*wave*.18;
 let glints=vec3f(1.,.43,.088)*threads*(.068+wave*.72);
 return (base+glints+specks+vec3f(1.,.76,.41)*drift.z)*drift.w;
}`)
function lake(grain,compact){
 const u={grain:{value:grain},time:uniform(0),speed:uniform(0),boat:uniform(new Vector3()),heading:uniform(1),purple:uniform(0)}
 const mat=new MeshBasicNodeMaterial()
 mat.uniforms=u
 const water=new Mesh(new PlaneGeometry(240,64),mat)
 const ref=reflector({resolutionScale:compact?.37:.64,bounces:false})
 water.add(ref.target)
 const p=positionWorld.xz.mul(vec2(2.57,15.7))
 const a=texture(grain,p.add(vec2(-.86,-1.12).mul(u.time)).div(128)).r
 const b=texture(grain,p.mul(1.93).add(vec2(.75,.72).mul(u.time)).add(a).div(128)).r
 const n=vec2(a,b)
 const drift=current(positionWorld.xz.sub(u.boat.xz),positionWorld.z,n,u.time,u.speed,u.heading)
 const baseUV=ref.uvNode
 ref.uvNode=baseUV.add(drift.xy).clamp(.002,.998)
 mat.colorNode=waterColour(ref.rgb,baseUV,positionWorld.z,n,u.purple,drift)
 water.dispose=()=>ref.dispose()
 return water
}

// The bright lamps and sunlit blossoms share a restrained glow on discrete GPUs.
// The DOM and all navigation glyphs stay sharp over this pass.
function goldHour(gl,scene,cam,i){
 const renderPass=pass(scene,cam)
 const base=renderPass.getTextureNode('output')
 const glow=bloom(base,(i===4||i===14)?.307:.194,.36,.52)
 const centred=screenUV.sub(.5)
 const edges=centred.dot(centred).mul(.53).oneMinus()
 const graded=base.rgb.mul(vec3(1.01,.98,1.04)).add(glow.rgb.mul(vec3(1.04,.88,.91)))
 const ink=graded.mul(edges).add(vec3(.004,.001,.007))
 const pipeline=new RenderPipeline(gl,vec4(ink,1.))
 return {render:()=>pipeline.render(),release(){pipeline.dispose();glow.dispose();renderPass.dispose()}}
}
export async function createGPU(canvas,recover){
 // Chromium on Windows delegates GPU selection to its host process.
 const adapter=await navigator.gpu.requestAdapter()
 if(!adapter||adapter.info?.isFallbackAdapter)throw Error('No hardware WebGPU')
 const light=adapter.info?.vendor==='intel'
 const gl=new WebGPURenderer({canvas,antialias:!light,alpha:false,outputBufferType:light?UnsignedByteType:HalfFloatType})
 try{
   await gl.init()
   const device=gl.backend.device
   if(!gl.backend.isWebGPUBackend||!device||device.adapterInfo?.isFallbackAdapter)throw Error('No hardware WebGPU')
   const vendor=device.adapterInfo?.vendor||'hardware'
   const compact=vendor==='intel'||canvas.clientWidth<740||matchMedia('(pointer:coarse) and (max-width: 960px)').matches
   const fail=info=>recover(info?.message||'WebGPU device unavailable')
   gl.onDeviceLost=fail
   gl.onError=fail
   let optics
   return {gl,vendor,compact,light,mirror:grain=>lake(grain,compact),
    render(scene,cam){if(optics)optics.render();else gl.render(scene,cam)},
    clear(){optics?.release();optics=undefined},
    prepare(scene,cam,i){
     scene.traverse(node=>{
       if(node.material?.isShaderMaterial){
         const old=node.material
         node.material=nativeMaterial(old)
         old.dispose()
       }
     })
     if(!compact&&i!==30)optics=goldHour(gl,scene,cam,i)
   }}
 } catch(error){
   try{gl.dispose()}catch{}
   throw error
 }
}
