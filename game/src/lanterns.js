import * as T from 'three'
import {V,group,bake,lit,shape,halo,rod,box,blob,tri,seeded} from './art.js'
import {particles} from './air.js'
import {GATES,gateSide} from './sim.js'
import {BOAT,DEPTH} from './skyPuzzle.js'
const {PI,sin,cos}=Math
const {smoothstep}=T.MathUtils

function lantern(root,index){
  const mooring=group(root),basket=group(mooring)
  const brass=0xe3a94c,blue=0x156584
  const frame=group(basket)
  for(const h of [-.15,.15]){
    rod(frame,brass,V(0,h-.03,0),V(0,h+.03,0),.135,.135,8)
    rod(frame,blue,V(0,h-.01,0),V(0,h+.01,0),.146,.146,8)
  }
  for(let j=0;j<6;j++){
    const angle=PI*j/3
    rod(frame,brass,V(.13*cos(angle),-.15,.13*sin(angle)),V(.13*cos(angle),.15,.13*sin(angle)),.011,.012,5)
  }
  rod(frame,blue,V(0,.18,0),V(0,.28,0),.168,.025,8)
  blob(frame,brass,0,.29,0,.035,.035,.035)
  rod(frame,brass,V(0,-.18,0),V(0,-.31,0),.009)
  bake(frame)
  const core=lit(0xffbf45)
  shape(basket,new T.CylinderGeometry(.112,.112,.28,8),core)
  const glow=halo(basket,0xffcd6b,1.63,0,0,.14,.5)
  const ring=shape(mooring,new T.TorusGeometry(.31,.016,6,32),lit(0xffd063))
  ring.rotation.x=PI/2
  const flash=particles(mooring,'BURST',540,0xffdd83)
  const pointer=group(basket,0,.55,0)
  const arrow=lit(0xffeead)
  box(pointer,arrow,-.036,0,0,.23,.047,.032)
  tri(pointer,arrow,.029,.12,.01,.20,0,.01,.029,-.12,.01)
  let wasOn=false,at=-12,prev
  return (s,pos,steady)=>{
    const on=index<s.gates,active=index===s.gates
    if(s!==prev||!on)at=-12
    if(on&&!wasOn)at=s.t
    wasOn=on;prev=s
    mooring.position.copy(pos)
    mooring.position.y+=.07
    const bob=steady?0:sin(3*s.t+index)*.064
    basket.position.y=.53+bob+(on?.28:0)
    basket.rotation.z=bob*.88
    core.color.setHex(on?0x9bfff3:active?0xffdb63:0xb87c43)
    glow.material.color.setHex(on?0x61ffe1:0xffb846)
    glow.material.opacity=on?.58:active?.8+bob*2:.15
    ring.material.color.setHex(on?0x62ffeb:active?0xffed93:0xa87230)
    ring.scale.setScalar(active?1.14+bob:.79)
    pointer.visible=active
    pointer.rotation.y=gateSide(s,index)<0?PI:0
    flash(s.t-at,s.t-at<1.45&&!steady?.64:0,0,basket.position)
  }
}

// The same parametric surface places ripples, boat and moorings on the two riverbanks.
function wakeLane(stage){
  const geometry=new T.PlaneGeometry(1,1,118,14)
  const shader=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,
    uniforms:{clock:{value:0},hue:{value:new T.Color(0x3fd7e5)}},
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float clock;uniform vec3 hue;
      void main(){
        float u=st.x*18.-clock*1.1;
        float d=st.y*2.-1.;
        float m=sin(30.*d+sin(u)*1.6+.6*sin(2.*u+d*8.));
        float thread=pow(max(0.,m),8.)*.38;
        float shine=pow(abs(d),8.);
        vec3 col=mix(.14*hue,hue,shine*.9+thread)+vec3(1.,.8,.4)*(thread+shine)*.64;
        float glint=pow(max(0.,sin(d*84.+sin(u*3.+cos(d*7.))*2.+sin(u*1.4)*4.)),16.)*.56;
        float ripple=sin(u*5.+8.*cos(14.*d+u*1.1));
        col+=hue*(.11+.12*ripple+glint)+vec3(1.,.71,.27)*glint*glint;
        gl_FragColor=vec4(col,.96);
        #include <colorspace_fragment>
      }`
  })
  const flow=shape(stage,geometry,shader)
  flow.frustumCulled=false

  return (s,f,sample)=>{
    shader.uniforms.clock.value=s.t
    shader.uniforms.hue.value.set(s.phase==='crossing'?0x2aa8d5:0xf49b3d)
    const uv=geometry.attributes.uv,attr=geometry.attributes.position
    for(let i=0;i<attr.count;i++){
      const pt=sample(uv.getX(i),uv.getY(i)*2-1)
      attr.setXYZ(i,pt.x,pt.y,pt.z)
    }
    attr.needsUpdate=true
    return sample(f,s.boatZ)
  }
}

function stardust(root){
  const prng=seeded(705),points=[],stars=[]
  for(let i=0;i<1500;i++)points.push(V(prng()*30-15,prng()*24-10,-7-12*prng()))
  root.add(new T.Points(new T.BufferGeometry().setFromPoints(points),new T.PointsMaterial({size:.023,color:0xcdeaff})))
  // From this side of the river the six lights are seen at different depths.
  for(const [i,[x,y]] of BOAT.entries()){
    const d=DEPTH[i]
    stars.push(halo(root,0xfff1b4,.66,(x+.88*d)*3.85,4.13+(y+.36*d)*1.11,-3+d*2.5,.4))
  }
  return s=>{
    for(const [i,p] of stars.entries()){
      p.material.opacity=i<s.lit?.95:.11
      p.scale.setScalar(i<s.lit?.75:.31)
    }
  }
}

export function goldenRoad(root,sources){
  const worlds=sources.map((source,i)=>{
    const sphere=group(root)
    const scene=source.clone()
    // The distant sky reuses the worlds as camera children. Drop that local transform here.
    scene.position.set(0,0,0)
    scene.rotation.set(0,0,0)
    scene.scale.setScalar(1)
    scene.visible=true
    sphere.add(scene)
    sphere.userData.core=new T.Box3().setFromObject(scene).getCenter(V())
    halo(sphere,[0xffcf67,0x75d8ff,0xffbb60,0xffc063][i],4.9,0,.05,-.93,.57)
    return sphere
  })
  const stream=wakeLane(root),gates=group(root)
  const lights=GATES.map((_,i)=>lantern(gates,i))
  const dust=stardust(root)
  const plume=particles(root,'FIREFLY',1420,0xffd96e)
  const current=particles(root,'SPRAY',430,0xffda8f)
  const starts=['Tejados','Ventanas','Tepic','First light']
  let origin,destination
  function draw(s,control,ratio,aim,eye,turn,lean,orbit){
    const last=s.phase==='ending'
    const f=last?Math.max(0,(s.age-1.14)/(9-1.14)):s.flight
    const i=last?2:s.phase==='homebound'?1:0
    const portrait=1-smoothstep(ratio,.55,1.37)
    const reach=5.38-1.98*portrait
    const height=.46+3.74*portrait
    const radius=1.58-.49*portrait
    const t=s.t
    const steady=control.steady
    origin=worlds[i];destination=worlds[i+1]
    for(const world of worlds)world.visible=world===origin||world===destination
    const step=steady?0:.17*sin(t*.37)
    for(const [node,sign] of [[origin,-1],[destination,1]]){
      node.position.set(sign*reach,.77+sign*height*.50-(sign===1?.12:0),-.48)
      node.scale.setScalar(radius*(1+.11*(f-.5)*sign))
      node.rotation.set(.10,step+sign*.12,sign*.045)
    }
    const half=reach-radius*.58
    const wave=steady?.28:1
    function sample(u,v){
      const fall=sin(PI*u)
      return V((u*2-1)*half+v*.45*fall,
        .79+(u-.5)*height+fall*(.79*sin(2*PI*u+.4)+.18*cos(4*PI*u)-v*.16)+.048*wave*sin(v*5+u*19-t*3),
        .34+v*(.62+.48*fall)+.72*sin(PI*3*u))
    }
    const spot=stream(s,f,sample)
    gates.visible=!last
    if(!last)for(let k=0;k<GATES.length;k++)lights[k](s,sample(GATES[k],gateSide(s,k)*.51),steady)
    const rise=sample(Math.min(1,f+.002),s.boatZ).sub(spot)
    const trail=sample(Math.max(0,f-.12),s.boatZ)
    current(t,steady?.12:.68,s.gustForce,spot,trail)
    dust(s)
    plume(t,steady?.15:.55,s.t*.22)
    const angle=orbit*turn*.42
    const pitch=.22+orbit*(.06+lean*.4)
    const span=reach+radius*1.65
    const d=Math.max(10.4,span/(.319*ratio))*1.035
    const track=steady?0:(f-.5)*.63
    aim.set(track,1.02-.14*portrait,.05)
    eye.copy(aim).add(V(sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)).multiplyScalar(d))
    return {spot,f,slope:Math.atan2(rise.y,rise.x),names:[starts[i],starts[i+1]]}
  }
  function visible(view){
    const bounds=[origin,destination].map(p=>p.localToWorld(p.userData.core.clone()).project(view))
    return bounds.map(p=>Math.abs(p.x)<1&&Math.abs(p.y)<1&&Math.abs(p.z)<1)
  }
  return {draw,visible}
}
