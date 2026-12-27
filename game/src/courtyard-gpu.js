// The courtyard, curved rooftops, homecoming and star puzzle use the same
// Three scenes in either renderer. These are native node materials for the
// few passes that use hand-written GLSL in the WebGL version.
import {MeshBasicNodeMaterial} from 'three/webgpu'
import {uv,positionGeometry,texture,vec2,vec4,wgslFn} from 'three/tsl'
import {openDevice} from './device.js'
import {goldenLake,riverSurface,track} from './courtyard-water.js'
import {nativeSparks} from './courtyard-sparks.js'

const sunrise=wgslFn(`
fn skyAtThePier(backdrop:vec3f,point:vec2f,span:f32,grain:vec2f)->vec3f{
 let p=point-vec2f(-.105*span,6.);
 let r=length(p);
 let cloud=smoothstep(.54,.86,.67*grain.x+.33*grain.y)*smoothstep(3.8,7.4,point.y);
 var sky=backdrop+mix(vec3f(.54,.15,.058),vec3f(.095,.026,.073),smoothstep(6.,10.,point.y))*cloud;
 sky+=vec3f(1.,.25,.052)*(.53*exp(-r*.18)+.72*exp(-r*.56));
 sky+=vec3f(1.,.53,.11)*exp(-abs(p.y)*.68-abs(p.x)*.11)*.53;
 sky+=vec3f(.19,.095,.028)*exp(-abs(r-2.38)*5.);
 sky=mix(sky,vec3f(1.,.94,.62),1.-smoothstep(1.54,1.59,r));
 return sky+vec3f(.48,.17,.07)*exp(-max(0.,point.y)*1.2);
}`)
const clouds=wgslFn(`
fn foldedSky(sky:vec3f,st:vec2f,alt:f32,layers:vec4f)->vec3f{
 let haze=dot(layers,vec4f(.55,.25,.13,.07));
 let ribbon=exp(-11.*abs(alt+.14*(haze-.5)))*smoothstep(.4,.78,haze);
 let nebula=mix(vec3f(.21,.026,.22),vec3f(.014,.21,.39),smoothstep(.27,.74,st.x));
 return sky*vec3f(.72,.75,.95)+nebula*ribbon*smoothstep(.39,.55,st.y);
}`)
const lake=wgslFn(`
fn skyLake(st:vec2f,shore:f32,wave:f32,glint:f32)->vec3f{
 let x=st.x;
 let d=st.y;
 let ripple=smoothstep(.41,.78,wave*.67+.33*glint);
 let water=mix(vec3f(.048,.115,.25),vec3f(.002,.017,.052),smoothstep(0.,.56,d));
 let lamps=exp(-43.*abs(abs(x)-shore+(glint-.5)*.036));
 return water+vec3f(.16,.25,.38)*ripple*ripple*.35+vec3f(.98,.36,.065)*lamps*(ripple+.16)*exp(-d*3.5);
}`)
const current=wgslFn(`
fn lanternCurrent(st:vec2f,clock:f32,hue:vec3f)->vec3f{
 let u=st.x*18.-clock*1.1;
 let d=st.y*2.-1.;
 let m=sin(30.*d+sin(u)*1.6+.6*sin(2.*u+d*8.));
 let strand=pow(max(0.,m),8.)*.38;
 let shine=pow(abs(d),8.);
 let col=mix(.14*hue,hue,shine*.9+strand)+vec3f(1.,.8,.4)*(strand+shine)*.64;
 let glint=pow(max(0.,sin(d*84.+sin(u*3.+cos(d*7.))*2.+sin(u*1.4)*4.)),16.)*.56;
 let ripple=sin(u*5.+8.*cos(14.*d+u*1.1));
 return col+hue*(.11+.12*ripple+glint)+vec3f(1.,.71,.27)*glint*glint;
}`)
function material(old){
 const u=old.uniforms
 const m=new MeshBasicNodeMaterial({transparent:old.transparent,side:old.side,depthWrite:old.depthWrite})
 m.uniforms=u
 if(u.noiseTex)riverSurface(m,u)
 else if(u.span&&u.grain){
   const span=track(u.span),t=track(u.time),q=positionGeometry.xy.mul(vec2(span,33))
   const st=vec2(q.x.div(span.mul(2)).add(.5),q.y.div(22).add(.19))
   const air=q.add(vec2(t.mul(.17),0)).mul(vec2(.35,2.8)).div(128)
   const cloud=texture(u.grain.value,air).r
   const wisps=texture(u.grain.value,air.mul(2.7).sub(vec2(t.mul(.0008),0))).r
   m.colorNode=sunrise(texture(u.backdrop.value,st).rgb,q,span,vec2(cloud,wisps))
 }else if(u.sky&&u.dust){
   const t=track(u.clock),x=uv().x.mul(2)
   const alt=uv().y.sub(x.sub(1).mul(.4).add(.64).add(x.mul(6).sin().mul(.08)))
   const f=vec2(x.mul(7).add(t.mul(.054)),alt.mul(18))
   const noise=k=>texture(u.dust.value,f.mul(k/128)).r
   m.colorNode=clouds(texture(u.sky.value,uv()).rgb,uv(),alt,vec4(noise(1),noise(2.3),noise(6),noise(19)))
 }else if(u.shore&&u.dust){
   const t=track(u.clock),shore=track(u.shore)
   const st=vec2(uv().x.sub(.5).mul(shore.mul(3).add(.4)),uv().y.oneMinus())
   const p=st.mul(vec2(47,225))
   const a=texture(u.dust.value,p.add(vec2(.63,2).mul(t)).div(128)).r
   const b=texture(u.dust.value,p.mul(.46).sub(vec2(.2,1).mul(t)).div(128)).r
   m.colorNode=lake(st,shore,a,b)
 }else if(u.hue&&u.clock){
   m.colorNode=current(uv(),track(u.clock),track(u.hue));m.opacity=.96
 }else throw Error('Unsupported scene material')
 return m
}
export async function openCourtyard(canvas,recover){
 const device=await openDevice(canvas,recover)
 const {gl}=device
 const scenes=new WeakSet()
 const compiling=new Set()
 // Each area constructs its own scene before the first draw. Imported meshes
 // use standard materials. Reflection passes stay inside the native renderer.
 function prepare(scene){
   if(scenes.has(scene))return
   const custom=[]
   scene.traverse(o=>{if(o.material?.isShaderMaterial)custom.push(o)})
   for(const o of custom){
     if(o.isPoints)nativeSparks(o)
     else{
       const prev=o.material
       o.material=material(prev)
       prev.dispose()
     }
   }
   scenes.add(scene)
 }
 return {
   api:'webgpu',vendor:device.vendor,economy:device.economy,domElement:canvas,shadowMap:gl.shadowMap,
   info:gl.info,
   dispose(){
     // Three can still be compiling the alley scene while a model arrives.
     if(compiling.size)Promise.allSettled([...compiling]).then(device.dispose)
     else device.dispose()
   },
   set outputColorSpace(space){gl.outputColorSpace=space},
   setPixelRatio(r){gl.setPixelRatio(r)},
   setSize(w,h,style){gl.setSize(w,h,style)},
   lake:(scene,noise)=>goldenLake(scene,noise,device.compact||device.economy),
   async compileAsync(scene,camera){
     prepare(scene)
     const task=gl.compileAsync(scene,camera)
     compiling.add(task)
     try{await task}finally{compiling.delete(task)}
   },
   render(scene,camera){prepare(scene);gl.render(scene,camera)}
 }
}
