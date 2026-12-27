// Native water for the first crossing and the return. The same simulation
// uniforms feed the GL and GPU materials, including the moving hull position.
import {Mesh,PlaneGeometry,MeshBasicNodeMaterial,DoubleSide,Vector3} from 'three/webgpu'
import {texture,uv,positionWorld,positionGeometry,vec2,vec3,varying,uniform,
  reflector,wgslFn,sRGBTransferEOTF,cameraProjectionMatrix} from 'three/tsl'

const lift=wgslFn(`
fn riverLift(point:vec3f,boat:vec3f,t:f32,wind:f32,ribbon:f32,ratio:f32)->vec3f{
 var p=point;
 let tall=1.-smoothstep(1.25,1.54,ratio);
 if(ribbon<.5){
   let apron=max(abs(p.xz)-vec2f(7.,5.),vec2f(0.));
   let stretched=p.xz+tall*sign(p.xz)*apron*apron*vec2f(.68,.2);
   p=vec3f(stretched.x,p.y,stretched.y);
 }
 let d=length(p.xz-boat.xz);
 let ripple=sin(d*31.-t*6.)*.014*exp(-d*3.);
 let h=sin(10.*p.z+4.*p.x-t*3.)*.007+sin(15.*p.x-t*3.6)*.004+ripple;
 return p+vec3f(0.,h*(.85+.4*wind),0.);
}`)
const ripples=wgslFn(`
fn riverLight(pos:vec3f,st:vec2f,rnd:vec3f,t:f32,wind:f32,boat:vec3f,ribbon:f32,ratio:f32)->vec4f{
 let q=mix(pos.xz,vec2f(st.y*8.,st.x*.87),ribbon);
 let p=q*vec2f(4.,14.);
 let n=rnd.x;
 let b=rnd.y;
 let ripple=dot(rnd,vec3f(.52,.3,.18));
 let edge=abs(st.x*2.-1.);
 let d=length(pos-boat);
 let nearBow=exp(-d*3.7);
 let rings=smoothstep(.8,1.,sin(49.*d-6.5*t+b))*nearBow;
 var col=mix(vec3f(.018,.061,.147),vec3f(.165,.54,.62),ripple*ripple+ribbon*.14);
 col+=vec3f(.05,.11,.16)*(.5+.5*sin(p.y*.43+n*2.));
 let stroke=smoothstep(.58,.82,ripple)*(.5+.5*sin(p.y*1.3+b*5.));
 let lane=exp(-abs(pos.x+.36+pos.z*.19+(b-.5)*1.2)*1.1);
 let glow=mix(lane,.27+.5*edge,ribbon);
 col=mix(col,vec3f(.99,.63,.29),min(.87,glow*(stroke*1.74+.39*ripple)+nearBow*.73));
 col+=vec3f(.95,.68,.34)*(rings*.71+glow*smoothstep(.66,.83,ripple)*1.36);
 col+=vec3f(.65,.9,1.)*smoothstep(.72,.93,ripple)*(.71+.42*wind);
 col+=ribbon*smoothstep(.75,1.,edge)*vec3f(.66,.84,.95)*(.33+.56*b);
 col+=ribbon*vec3f(1.,.73,.48)*smoothstep(.92,1.,edge+(.49-b)*.15);
 if(ribbon>.5){return vec4f(col,1.);}
 let tall=1.-smoothstep(1.25,1.54,ratio);
 let bank=1.-smoothstep(.55,2.51,-pos.z+.059*sin(2.1*pos.x));
 let front=smoothstep(3.6,9.,pos.z);
 let a=bank*(1.-front*(1.-tall));
 let deep=vec3f(.011,.046,.107)+vec3f(.023,.064,.082)*ripple;
 return vec4f(mix(col,deep,tall*smoothstep(3.6,24.,pos.z)*.86),a);
}`)

export const track=entry=>uniform(entry.value).onRenderUpdate(()=>entry.value)
export function riverSurface(m,u){
 const t=track(u.clock),boat=track(u.vessel),wind=track(u.wind),ribbon=uniform(u.flow.value)
 const aspect=cameraProjectionMatrix.element(1).y.div(cameraProjectionMatrix.element(0).x)
 const displaced=lift(positionGeometry,boat,t,wind,ribbon,aspect)
 m.positionNode=displaced
 const local=varying(displaced)
 const pos=u.flow.value?vec2(uv().y.mul(8),uv().x.mul(.87)):local.xz
 const p=pos.mul(vec2(4,14)),noise=coords=>texture(u.noiseTex.value,coords.div(128)).r
 const n=noise(p.sub(vec2(1.4,.44).mul(t)))
 const b=noise(p.mul(vec2(1.65,1.4)).add(vec2(-2.1,.33).mul(t)).add(n))
 const c=noise(p.mul(3).add(t.mul(.49)))
 const rgba=ripples(local,uv(),vec3(n,b,c),t,wind,boat,ribbon,aspect)
 // This particular GL pass authored its palette in screen space.
 m.colorNode=sRGBTransferEOTF(rgba.rgb)
 if(!u.flow.value){m.opacityNode=rgba.a;m.alphaTest=.01}
 m.side=DoubleSide
}

const wake=wgslFn(`
fn goldenWake(shore:vec2f,boat:vec3f,time:f32,velocity:f32,n:vec2f)->vec4f{
 let bank=smoothstep(-40.,-2.,shore.y);
 let q=shore-boat.xz;
 let d=length(q*vec2f(.65,1.));
 let taper=abs(q.y)-.22+.23*q.x;
 let trail=velocity*exp(-abs(taper)*5.+min(q.x,0.)*.44)*(1.-smoothstep(-.8,0.,q.x));
 let ring=sin(25.*d-5.*time+n.x)*exp(-d*1.52);
 let pier=length(shore-vec2f(1.24,.14));
 let ripple=sin(21.*pier-3.1*time+n.x)*exp(-pier*1.42);
 let w=.6*n.x+.4*n.y;
 let shift=vec2f(n.x-.5,3.*(w-.5)+.8*ring+.64*ripple)*(.003+.023*bank);
 return vec4f(shift,.98*max(0.,ring)+trail,max(0.,ripple));
}`)
const gleam=wgslFn(`
fn amberGlints(reflected:vec3f,st:vec2f,shore:vec2f,boat:vec3f,n:vec2f,spray:vec4f)->vec3f{
 let w=.6*n.x+.4*n.y;
 let bank=smoothstep(-40.,-2.,shore.y);
 let d=length((shore-boat.xz)*vec2f(.65,1.));
 let shimmer=exp(-abs(st.x-.565+(n.y-.5)*.115)*9.);
 let stroke=smoothstep(.54,.86,w);
 let gold=mix(vec3f(.35,.068,.087),vec3f(.99,.41,.055),.2+.8*w);
 let lake=mix(gold,vec3f(.028,.066,.14),bank*(.37+.63*smoothstep(0.,4.,shore.y)));
 var col=mix(lake,reflected,.52+.28*bank);
 col+=vec3f(1.,.47,.076)*shimmer*(.31+.54*w);
 col+=vec3f(1.,.77,.27)*stroke*(.16+1.9*shimmer);
 col+=(vec3f(1.,.77,.39)*spray.z+vec3f(.97,.56,.29)*spray.w)*(.25+w);
 return col*(1.-.44*exp(-d*d*4.));
}`)

export function goldenLake(scene,grain,compact){
 const surface=new MeshBasicNodeMaterial()
 const mesh=new Mesh(new PlaneGeometry(180,56),surface)
 const ref=reflector({resolutionScale:compact?.37:.64,bounces:false})
 mesh.add(ref.target);mesh.rotation.x=-Math.PI/2;mesh.position.z=-14;scene.add(mesh)
 const t=uniform(0),boat=uniform(new Vector3()),speed=uniform(0)
 const p=positionWorld.xz.mul(vec2(2.3,16))
 const a=texture(grain,p.add(vec2(.44,-1.12).mul(t)).div(128)).r
 const b=texture(grain,p.mul(1.9).add(vec2(-.65,.72).mul(t)).add(a).div(128)).r
 const n=vec2(a,b),trail=wake(positionWorld.xz,boat,t,speed,n)
 const coords=ref.uvNode
 ref.uvNode=coords.add(trail.xy).clamp(.002,.998)
 surface.colorNode=gleam(ref.rgb,coords,positionWorld.xz,boat,n,trail)
 surface.addEventListener('dispose',()=>ref.dispose())
 return (time,hull,velocity)=>{t.value=time;boat.value.copy(hull.position);speed.value=velocity}
}
