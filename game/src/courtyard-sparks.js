// Round point sprites in WebGPU. Each field stays in one instanced draw.
// The source object owns visibility, transforms and simulation uniforms.
import {Sprite,PointsMaterial,PointsNodeMaterial,InstancedBufferAttribute,AdditiveBlending} from 'three/webgpu'
import {wgslFn,vec3,vec4,uv,modelViewMatrix,cameraProjectionMatrix,instancedBufferAttribute,
  uniform,varying,screenDPR,sRGBTransferEOTF} from 'three/tsl'
import {track} from './courtyard-water.js'

const travel=wgslFn(`
fn fireflyTravel(seed:vec3f,t:f32,weight:f32,wind:f32,origin:vec3f,goal:vec3f,mode:f32)->vec4f{
 let b=seed.y;
 let c=seed.z;
 let a=seed.x*6.2831853;
 if(mode==0.){
   let r=(.03+.225*sqrt(c))*weight;
   let u=a+t*(c*3.+2.);
   let p=origin+vec3f(cos(u)*r,sin(u*1.23+b*6.)*r+.045*sin(5.*t),sin(u)*r*.72);
   return vec4f(p,weight*(.4+.6*sin(u+1.8)*sin(u+1.8)));
 }
 if(mode==1.){
   let v=fract(b+t*(.42+wind*.34+c*.08));
   let angle=v*13.+a+t*1.4;
   let h=sin(v*3.14159);
   let p=mix(origin,goal,v)+vec3f(0.,h*(.14+weight*.42+.12*sin(angle)),h*cos(angle)*.14);
   return vec4f(p,h*weight);
 }
 if(mode==2.){
   let age=clamp(t*.69,0.,1.);
   let vel=age*(1.-.46*age);
   let p=origin+vec3f(cos(a)*vel*(.5+2.*c),vel*(1.+3.*b)-1.75*age*age,sin(a)*vel*1.6);
   return vec4f(p,(1.-age)*weight);
 }
 if(mode==3.){
   let x=fract((seed.x*14.+t*.12+wind)/14.)*14.-7.;
   let p=vec3f(x,.15+3.3*b+.28*sin(t*.74+seed.x*40.),.82-4.*c);
   return vec4f(p,weight*(.12+.71*pow(.5+.5*cos(a*50.+t*2.),5.)));
 }
 if(mode==4.){
   let v=fract(b+t*(.65+.27*c));
   let h=v*(1.-v);
   let p=origin+vec3f(-2.32*v,h*(1.92*c+.22)+sin(a+v*18.)*h,h*cos(a+2.*v)*2.5);
   return vec4f(p,weight*pow(1.-v,1.6));
 }
 let age=fract(seed.x+t*(.64+.33*b));
 let p=mix(origin,goal,age)+vec3f((c-.5)*age*.65,age*(1.-age)*(.35+wind*.9)*b,(b-.5)*age*.81);
 return vec4f(p,weight*pow(1.-age,.72));
}`)
const size=wgslFn(`
fn fireflySize(seed:vec3f,mode:f32)->f32{
 let b=seed.y;
 let c=seed.z;
 if(mode==0.){return 1.6+3.*b;}
 if(mode==1.){return 1.+3.*pow(c,4.);}
 if(mode==2.){return 1.5+4.*c;}
 if(mode==3.){return .6+4.*pow(c,4.);}
 if(mode==4.){return 1.25+4.1*c;}
 return .9+2.9*c;
}`)
const glimmer=wgslFn(`
fn softDot(st:vec2f)->f32{
 let q=st*2.-1.;
 let d=dot(q,q);
 let ray=pow(max(0.,1.-min(abs(q.x),abs(q.y))*6.),3.)*(1.-d);
 return select(0.,exp(-d*5.)+.25*ray+.12*(1.-d),d<=1.);
}`)
const pier=wgslFn(`
fn lightsAtThePier(pos:vec3f,t:f32)->vec4f{
 let seed=pos.x*21.3;
 let air=step(.1,pos.y);
 let p=pos+vec3f(sin(seed+t*.73)*.23+.51*cos(seed+t*.42)*air,
               (.14*sin(seed+t*1.27)+.079*cos(2.3*t))*air,.29*cos(seed+t*1.1)*air);
 let light=pow(.5+.5*sin(t*(1.3+.5*cos(seed))+seed),5.-3.*air);
 return vec4f(p,light);
}`)
const star=wgslFn(`
fn pierGlow(st:vec2f,air:f32)->f32{
 let q=abs(st*2.-1.);
 let d=length(q);
 let sparkle=exp(-d*4.)+exp(-min(q.x,q.y)*24.)*(1.-smoothstep(0.,1.,d));
 let glow=1.-smoothstep(.065,.19,d)+.42*exp(-d*d*5.5);
 return mix(sparkle,glow,air);
}`)
const modes=['CURL','STREAM','BURST','FIREFLY','FLIGHT','SPRAY']
export function nativeSparks(node){
 const shader=node.material,u=shader.uniforms
 const a=node.geometry.getAttribute('position')
 const seed=instancedBufferAttribute(new InstancedBufferAttribute(a.array,3))
 const effect=new PointsNodeMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending})
 effect.sizeAttenuation=false
 const sprites=new Sprite(effect)
 sprites.count=a.count;sprites.frustumCulled=false;sprites.renderOrder=node.renderOrder
 const depth=p=>modelViewMatrix.mul(vec4(p,1)).z.negate().max(1)
 if(u.pathA){
   const index=modes.findIndex(name=>shader.defines[name]===1)
   if(index<0)throw Error('Unexpected wind field')
   const type=uniform(index)
   const pt=travel(seed,track(u.clock),track(u.weight),track(u.strength),track(u.pathA),track(u.pathB),type)
   effect.positionNode=pt.xyz
   effect.sizeNode=size(seed,type).mul(track(u.pixel)).mul(6).div(depth(pt.xyz)).clamp(1,17).div(screenDPR)
   effect.colorNode=varying(seed.y).mul(.7).mix(track(u.tint),vec3(1,.94,.76))
   effect.opacityNode=glimmer(uv()).mul(varying(pt.w))
 }else if(u.time&&u.pixel){
   const pt=pier(seed,track(u.time)),air=seed.y.step(.1)
   effect.positionNode=pt.xyz
   effect.sizeNode=pt.w.mul(pt.w).mul(110).add(32).add(air.mul(104)).mul(track(u.pixel)).div(depth(pt.xyz)).clamp(1,32).div(screenDPR)
   effect.colorNode=sRGBTransferEOTF(varying(air).mix(vec3(1,.85,.45),vec3(1,.77,.19)))
   effect.opacityNode=star(uv(),varying(air)).mul(varying(pt.w))
 }else if(u.clock){
   const t=track(u.clock),v=seed.z.mul(17).fract()
   const clip=cameraProjectionMatrix.mul(modelViewMatrix.mul(vec4(seed,1)))
   const twinkle=t.mul(v.add(1)).add(seed.x).sin().mul(.28).add(.48)
   const intensity=twinkle.mul(clip.y.div(clip.w).smoothstep(-.49,-.11))
   effect.positionNode=seed
   effect.sizeNode=v.pow(4).mul(2.7).add(1).div(screenDPR)
   effect.colorNode=vec3(.68,.86,1)
   effect.opacityNode=uv().sub(.5).length().smoothstep(.07,.52).oneMinus().mul(varying(intensity))
 }else throw Error('Unknown light field')
 // Keep the parent as a transform. A native point is always one physical
 // pixel in WebGPU, so use a sprite per seed for variable projected sizes.
 node.material=new PointsMaterial({visible:false})
 node.add(sprites)
 shader.dispose()
}
