import * as T from 'three'
import {V,seeded,halo,group,lightweight} from './art.js'

const {sin,cos,PI}=Math
export const route=new T.CatmullRomCurve3([
  V(0,.005,0),V(.88,.01,-.04),V(1.97,.056,-.38),V(2.44,.51,-1.16),
  V(2.03,1.05,-1.59),V(1.29,1.42,-1.93),V(1.12,1.85,-2.56),V(1.67,2.23,-3.25),V(2.345,2.324,-3.86)
])
const width=u=>.32+.32*(1-u)**2+.052*sin(PI*u*4)
export function riverAt(u,v){
  const along=route.getTangentAt(u)
  const across=V(-along.z,0,along.x).normalize()
  // Give the rising stream a shallow bank while it doubles back.
  across.y=-.21*sin(u*PI*3)
  across.normalize()
  const up=across.clone().cross(along).normalize()
  return {p:route.getPointAt(u).addScaledVector(across,v*width(u)).addScaledVector(up,-.05*v*v),along,up,across}
}

// The boat's progress and camera use the original arc length. Only the
// visible water continues past the mooring, into the solid core of Orb8.
const playableRows=96,shoreRows=18,waterRows=playableRows+shoreRows
const fullSpan=waterRows/playableRows
const berth=route.getPointAt(1)
const inlet=new T.CatmullRomCurve3([
  berth,berth.clone().addScaledVector(route.getTangentAt(1),.31),
  V(3.22,2.355,-4.58),V(3.98,2.30,-4.65)
])
function visibleWater(u,v){
  if(u<=1)return riverAt(u,v)
  const t=Math.min(1,(u-1)/(fullSpan-1))
  const along=inlet.getTangentAt(t)
  // Keep the surface readable as the perspective approaches edge-on.
  const bank=-.28*T.MathUtils.smoothstep(t,0,.64)
  const across=V(-along.z,bank,along.x).normalize()
  const up=across.clone().cross(along).normalize()
  const p=inlet.getPointAt(t).addScaledVector(across,v*surfaceWidth(u)).addScaledVector(up,-.05*v*v)
  return {p,along,up,across}
}
function surfaceWidth(u){
  return u<=1?width(u):width(1)-.105*T.MathUtils.smoothstep(u,1,fullSpan)
}

function water(scene,river,noise,uniforms){
  const geo=new T.PlaneGeometry(river?1:32,river?1:24,river?11:(lightweight?44:58),river?waterRows:(lightweight?19:28))
  const pos=geo.attributes.position,uv=geo.attributes.uv
  if(river){
    for(let i=0;i<pos.count;i++){
      // Keep the wave texture and all 97 original cross sections in place.
      uv.setY(i,(waterRows-Math.floor(i/(geo.parameters.widthSegments+1)))/playableRows)
      const {p}=visibleWater(uv.getY(i),uv.getX(i)*2-1)
      pos.setXYZ(i,p.x,p.y,p.z)
    }
  }else{
    geo.rotateX(-PI/2)
    geo.translate(0,-.022,9.48)
  }
  geo.computeVertexNormals()
  const mat=new T.ShaderMaterial({
    uniforms:{...uniforms,noiseTex:{value:noise},flow:{value:river?1:0}},
    side:T.DoubleSide,
    vertexShader:`
      uniform float clock;
      uniform float wind;
      uniform float flow;
      uniform vec3 vessel;
      varying vec3 vPos;
      varying vec2 st;
      varying float tall;
      void main(){
        st=uv;
        vec3 p=position;
        // A portrait lens backs away from the pier. Keep the tessellation
        // under the boat and spread just the outer lake vertices toward it.
        float aspect=projectionMatrix[1][1]/projectionMatrix[0][0];
        tall=1.-smoothstep(1.25,1.54,aspect);
        if(flow<.5){
          vec2 apron=max(abs(p.xz)-vec2(7.,5.),vec2(0.));
          p.xz+=tall*sign(p.xz)*apron*apron*vec2(.68,.20);
        }
        float r=length(p.xz-vessel.xz);
        float h=sin(10.*p.z+4.*p.x-clock*3.)*.007+sin(15.*p.x-clock*3.6)*.004;
        h+=sin(r*31.-clock*6.)*.014*exp(-r*3.);
        p.y+=h*(.85+.4*wind);
        vPos=p;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 vPos;
      varying vec2 st;
      varying float tall;
      uniform float clock,wind,flow;
      uniform sampler2D noiseTex;
      uniform vec3 vessel;
      float noise(vec2 u){return texture2D(noiseTex,u/128.).r;}
      void main(){
        vec2 q=mix(vPos.xz,vec2(st.y*8.,st.x*.87),flow);
        vec2 p=q*vec2(4.,14.);
        float t=clock;
        float n=noise(p-vec2(1.4,.44)*t);
        float b=noise(p*vec2(1.65,1.4)+vec2(-2.1,.33)*t+n);
        float ripple=.52*n+.3*b+.18*noise(p*3.+t*.49);
        float side=abs(st.x*2.-1.);
        float edge=smoothstep(.75,1.,side);
        float distBoat=length(vPos-vessel);
        float close=exp(-distBoat*3.7);
        float rings=smoothstep(.8,1.,sin(49.*distBoat-6.5*t+b))*close;
        vec3 col=mix(vec3(.018,.061,.147),vec3(.165,.54,.62),ripple*ripple+flow*.14);
        col+=vec3(.05,.11,.16)*(.5+.5*sin(p.y*.43+n*2.));
        float stroke=smoothstep(.58,.82,ripple)*(.5+.5*sin(p.y*1.3+b*5.));
        float lane=exp(-abs(vPos.x+.36+vPos.z*.19+(b-.5)*1.2)*1.1);
        float glow=mix(lane,.27+.5*side,flow);
        col=mix(col,vec3(.99,.63,.29),min(.87,glow*(stroke*1.74+.39*ripple)+close*.73));
        col+=vec3(.95,.68,.34)*(rings*.71+glow*smoothstep(.66,.83,ripple)*1.36);
        col+=vec3(.65,.9,1.)*smoothstep(.72,.93,ripple)*(.71+.42*wind);
        col+=flow*edge*vec3(.66,.84,.95)*(.33+.56*b);
        col+=flow*vec3(1.,.73,.48)*smoothstep(.92,1.,side+(.49-b)*.15);
        if(flow<.5){
          // The far shore still softens into the sky. At our feet reduce
          // the reflected light instead of exposing the valley behind it.
          float bank=1.-smoothstep(.55,2.51,-vPos.z+.059*sin(2.1*vPos.x));
          float front=smoothstep(3.6,9.,vPos.z);
          float end=bank*(1.-front*(1.-tall));
          vec3 deep=vec3(.011,.046,.107)+vec3(.023,.064,.082)*ripple;
          col=mix(col,deep,tall*smoothstep(3.6,24.,vPos.z)*.86);
          if(end<.01)discard;
          gl_FragColor=vec4(col,end);
        }else gl_FragColor=vec4(col,1.);
      }`,
    transparent:!river,depthWrite:river
  })
  const mesh=new T.Mesh(geo,mat)
  mesh.renderOrder=river?0:1
  scene.add(mesh)
}

function specks(scene,n,color,size){
  const a=new Float32Array(n*3)
  const geo=new T.BufferGeometry()
  const attribute=new T.BufferAttribute(a,3)
  attribute.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',attribute)
  const mat=new T.PointsMaterial({color,size,transparent:true,depthWrite:false,opacity:.86})
  const points=new T.Points(geo,mat)
  points.frustumCulled=false
  points.renderOrder=3
  scene.add(points)
  return {attribute,geo,points}
}
export function makeRiver(scene){
  const rnd=seeded(77)
  const bytes=Uint8Array.from({length:128*128},()=>rnd()*256)
  const noise=new T.DataTexture(bytes,128,128,T.RedFormat)
  noise.magFilter=noise.minFilter=T.LinearFilter
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.needsUpdate=true
  const uniforms={clock:{value:0},wind:{value:0},vessel:{value:V()}}
  water(scene,false,noise,uniforms)
  water(scene,true,noise,uniforms)
  const seeds=Array.from({length:612},()=>[rnd(),rnd(),rnd()])
  const spray=specks(scene,440,0xcffaff,.017),glints=specks(scene,172,0xffd28a,.022)
  const trail=specks(scene,130,0xffebb5,.018)
  const petals=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.84}),86)
  petals.frustumCulled=false
  const dummy=new T.Object3D()
  scene.add(petals)
  for(let i=0;i<86;i++)petals.setColorAt(i,new T.Color([0xff2570,0xfba228,0xff8a9c,0xc7135e][i%4]))
  const sampleCount=512*fullSpan
  const samples=Array.from({length:sampleCount+1},(_,i)=>visibleWater(i/512,0))
  function place(u,v,h){
    const j=u*sampleCount,k=Math.floor(j),s=samples[k],r=samples[Math.min(sampleCount,k+1)]
    return s.p.clone().lerp(r.p,j-k).addScaledVector(s.across,v*surfaceWidth(u*fullSpan)).addScaledVector(s.up,h-.05*v*v)
  }
  const path=[]
  let lastTime=0,drift=0
  return (s,hull,low)=>{
    const dt=s.t-lastTime
    if(dt<0){path.length=0;drift=0}
    if(dt>0)drift+=dt*(.13+s.wind*.67)
    lastTime=s.t
    uniforms.clock.value=s.t; uniforms.wind.value=s.wind
    uniforms.vessel.value.copy(hull.position)
    const count=low?190:440
    for(let i=0;i<count;i++){
      const [a,b,c]=seeds[i]
      const u=(a+drift*.076)%1,w=(i%2?1:-1),jump=(s.t*(.6+b)+c)%1
      const p=place(u,w*(.93+.26*jump*b),jump*(1-jump)*(.13+.54*c)+.006)
      spray.attribute.setXYZ(i,p.x,p.y,p.z)
    }
    spray.geo.setDrawRange(0,count);spray.attribute.needsUpdate=true
    for(let i=0;i<172;i++){
      const [a,b,c]=seeds[440+i]
      const p=place((a+drift*.11)%1,b*1.88-.94,.017+.012*sin(s.t*4+c*32))
      glints.attribute.setXYZ(i,p.x,p.y,p.z)
    }
    glints.attribute.needsUpdate=true
    petals.count=low?50:86
    for(let i=0;i<petals.count;i++){
      const [a,b,c]=seeds[i+135],f=s.t*(.35+.38*b)+a*18
      if(i<27){
        const x=(a*3.4+drift*1.28)%3.4
        dummy.position.set(x-1.43,.042+.18*(1-b)+.123*sin(f*3)+.26*s.fan*c,.07+.4*b*cos(f))
        if(x<1.4)dummy.position.y+=.19
      }else dummy.position.copy(place((a+drift*.13)%1,(b-.5)*1.75,.075+.082*sin(f*4)))
      dummy.scale.set(.034+.017*c,.009,.022)
      dummy.rotation.set(f*2,f*4,.5*sin(f*3))
      dummy.updateMatrix()
      petals.setMatrixAt(i,dummy.matrix)
    }
    petals.instanceMatrix.needsUpdate=true
    if(dt>0 && (!path.length||s.t-path[0].t>=.03))path.unshift({t:s.t,p:hull.position.clone(),across:V(0,0,1).applyQuaternion(hull.quaternion)})
    while(path.length && s.t-path.at(-1).t>.98)path.pop()
    let j=0
    for(const item of path){
      const age=s.t-item.t
      for(const d of [-1,1]){
        const p=item.p
        const spread=d*(.051+age*.18)
        trail.attribute.setXYZ(j++,p.x+spread*item.across.x-age*.025,p.y+.025+.011*sin(j*4+s.t*6),p.z+spread*item.across.z)
      }
    }
    trail.points.visible=j>0
    trail.geo.setDrawRange(0,j);trail.attribute.needsUpdate=true
  }
}

export function skyLights(scene){
  const p=group(scene)
  const rnd=seeded(119)
  const stars=specks(p,190,0xffdc94,.035)
  for(let i=0;i<190;i++)stars.attribute.setXYZ(i,(rnd()-.5)*25,rnd()*6+1,-10-rnd()*2)
  const nodes=[V(-2.2,3.8,-6),V(-1.65,4.08,-6),V(-.97,3.83,-6),V(-.38,4.42,-6),V(.51,4.39,-6),V(1,4.8,-6)]
  const line=new T.Line(new T.BufferGeometry().setFromPoints(nodes),new T.LineBasicMaterial({color:0xffd68b,transparent:true,opacity:.42}))
  p.add(line)
  const lights=nodes.map(v=>halo(p,0xffe5af,.22,...v.toArray(),1))
  return t=>lights.forEach((light,i)=>light.scale.setScalar(.21+.07*sin(1.4*t+i)))
}
