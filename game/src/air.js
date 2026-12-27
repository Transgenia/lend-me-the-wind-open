import * as T from 'three'
import { V, seeded, lightweight } from './art.js'

// One draw call per field. Seeds stay on the GPU. Uniforms come from the fixed-step game.
export function particles(parent,kind,amount,tint) {
  const n=lightweight?Math.floor(amount*.35):amount
  const rnd=seeded(amount+103)
  const geometry=new T.BufferGeometry()
  const seeds=new Float32Array(n*3)
  for(let i=0;i<seeds.length;i++)seeds[i]=rnd()
  geometry.setAttribute('position',new T.BufferAttribute(seeds,3))
  const uniforms={
    clock:{value:0},weight:{value:1},strength:{value:0},
    tint:{value:new T.Color(tint)},pathA:{value:V()},pathB:{value:V()},
    pixel:{value:1}
  }
  const shader=new T.ShaderMaterial({
    uniforms,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    defines:{[kind]:1},
    vertexShader:`
    uniform float clock, weight, strength, pixel;
    uniform vec3 pathA, pathB;
    varying float alpha, hue, spin;
    void main(){
      float seed=position.x, b=position.y, c=position.z;
      float a=seed*6.2831853;
      float phase=fract(b+clock*(.23+c*.11));
      float glow=1.;
      float size=1.;
      float t=clock;
      vec3 p=vec3(0.);
      #ifdef CURL
        float r=(.03+.225*sqrt(c))*weight;
        float u=a+clock*(c*3.+2.);
        p=pathA+vec3(cos(u)*r,sin(u*1.23+b*6.)*r,sin(u)*r*.72);
        p.y+=.045*sin(5.*t);
        glow=weight*(.4+.6*sin(u+1.8)*sin(u+1.8));
        size=1.6+3.*b;
      #endif
      #ifdef STREAM
        float v=fract(b+t*(.42+strength*.34+c*.08));
        float angle=v*13.+a+clock*1.4;
        p=mix(pathA,pathB,v);
        p.y+=sin(v*3.14159)*(.14+weight*.42+.12*sin(angle));
        p.z+=sin(v*3.14159)*cos(angle)*.14;
        glow=sin(3.14159*v)*weight;
        size=1.+3.*pow(c,4.);
      #endif
      #ifdef BURST
        float age=clamp(clock*.69,0.,1.);
        float vel=age*(1.-.46*age);
        p=pathA+vec3(cos(a)*vel*(.5+2.*c),vel*(1.+3.*b)-1.75*age*age,sin(a)*vel*1.6);
        glow=(1.-age)*weight;
        size=1.5+4.*c;
      #endif
      #ifdef FIREFLY
        float x=mod(seed*14.+t*.12+strength,14.)-7.;
        p=vec3(x,.15+3.3*b+.28*sin(t*.74+seed*40.),.82-4.*c);
        glow=weight*(.12+.71*pow(.5+.5*cos(a*50.+t*2.),5.));
        size=.6+4.*pow(c,4.);
      #endif
      #ifdef FLIGHT
        float v=fract(b+t*(.65+.27*c));
        float h=v*(1.-v);
        p=pathA+vec3(-2.32*v,h*(1.92*c+.22)+sin(a+v*18.)*h,h*cos(a+2.*v)*2.5);
        glow=weight*pow(1.-v,1.6);
        size=1.25+4.1*c;
      #endif
      #ifdef SPRAY
        float age=fract(seed+t*(.64+.33*b));
        p=pathA+(pathB-pathA)*age;
        p+=vec3((c-.5)*age*.65,age*(1.-age)*(.35+strength*.9)*b,(b-.5)*age*.81);
        glow=weight*pow(1.-age,.72);
        size=.9+2.9*c;
      #endif
      vec4 pos=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*pos;
      gl_PointSize=clamp(size*pixel*6./max(1.,-pos.z),1.,17.);
      alpha=glow; hue=b; spin=a+t;
    }`,
    fragmentShader:`
    uniform vec3 tint;
    varying float alpha,hue,spin;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;
      float d=dot(q,q);
      if(d>1.)discard;
      float core=exp(-d*5.);
      float ray=pow(max(0.,1.-min(abs(q.x),abs(q.y))*6.),3.)*(1.-d);
      float intensity=(core+.25*ray+.12*(1.-d))*alpha;
      gl_FragColor=vec4(mix(tint,vec3(1.,.94,.76),hue*.7),intensity);
      #include <colorspace_fragment>
    }`
  })
  const field=new T.Points(geometry,shader)
  field.frustumCulled=false
  field.renderOrder=5
  parent.add(field)
  return (time,weight,strength=0,a,b)=>{
    field.visible=weight>.002
    if(!field.visible)return
    uniforms.clock.value=time
    uniforms.pixel.value=Math.min(1.6,devicePixelRatio)*Math.max(.78,Math.min(innerHeight/690,1.34))
    uniforms.weight.value=weight
    uniforms.strength.value=strength
    if(a)uniforms.pathA.value.copy(a)
    if(b)uniforms.pathB.value.copy(b)
  }
}

// Directional illumination and a soft projected shadow anchor the feet and props to the curved world.
export function shadows(renderer,root,sun,bounds) {
  if(lightweight||renderer.economy)return
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  sun.castShadow=true
  sun.shadow.mapSize.set(1536,1536)
  Object.assign(sun.shadow.camera,{left:-bounds,right:bounds,top:bounds,bottom:-bounds,near:.1,far:34})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00025
  sun.shadow.normalBias=.014
  sun.shadow.intensity=.57
  sun.shadow.radius=2.3
  root.traverse(o=>{
    if(o.isMesh&&o.material.isMeshStandardMaterial&&!o.material.transparent){
      o.castShadow=true
      o.receiveShadow=true
    }
  })
}

// A pinned textile surface. Horizontal springs share gusts, and gravity restores each vertical strip.
export function clothMotion(columns,rows){
  const deflect=new Float32Array(columns*rows)
  const speed=new Float32Array(deflect.length)
  let tick=-1
  return (s,loose)=>{
    if(tick<0||s.tick<tick||!loose){
      tick=s.tick;deflect.fill(0);speed.fill(0)
      return deflect
    }
    for(let j=Math.max(tick,s.tick-30);j<s.tick;j++){
      for(let y=1;y<rows;y++){
        const v=y/(rows-1)
        for(let x=0;x<columns;x++){
          const i=y*columns+x
          const dx=deflect[x===0?i:i-1]+deflect[x===columns-1?i:i+1]-2*deflect[i]
          const dy=deflect[i-columns]+deflect[y===rows-1?i:i+columns]-2*deflect[i]
          const air=s.wind*loose*(1+.52*sinWave(j,x,y))
          const force=215*dx+286*dy-24*deflect[i]-3.35*speed[i]+15*air*v
          speed[i]+=force/60
        }
      }
      for(let i=columns;i<deflect.length;i++)deflect[i]+=speed[i]/60
    }
    tick=s.tick
    return deflect
  }
}
function sinWave(tick,x,y){
  return Math.sin(tick*.096-x*.27-y*.14)+.42*Math.sin(tick*.15-x*.36+y*.23)
}
