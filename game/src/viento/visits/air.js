import * as T from 'three'
import {airMotion,approachSide,paperTip,planeAt,wishAt,ribbonAt} from './air-paths.js'

const {sin,cos,PI}=Math,tau=2*PI
const ink=0x222442,teal=0x107b80,blue=0x16526a,aqua=0x61e4d4,ivory=0xffedbf,
  gold=0xffbf4c,orange=0xee652d,rose=0xda3c55,brown=0x754127
const V=(...args)=>new T.Vector3(...args)
function group(parent,name){
  const obj=new T.Group()
  obj.name=name;parent.add(obj)
  return obj
}

// One vertex-coloured mesh per rigid piece. All five scenes share the
// existing daylight and depth buffer. Thin, luminous trails are unlit.
function mesh(parent,name,geo,unlit,opacity=1){
  const Mat=unlit?T.MeshBasicMaterial:T.MeshLambertMaterial
  const material=new Mat({vertexColors:true,side:T.DoubleSide,transparent:true,
    opacity,depthWrite:opacity===1})
  material.forceSinglePass=true
  const obj=new T.Mesh(geo,material)
  obj.name=name;parent.add(obj)
  return obj
}
function model(parent,name,draw,unlit=false,opacity=1){
  const positions=[],colors=[],colour=new T.Color()
  function face(c,...points){
    colour.setHex(c)
    for(let j=1;j<points.length-1;j++){
      positions.push(...points[0],...points[j],...points[j+1])
      for(let k=0;k<3;k++)colors.push(colour.r,colour.g,colour.b)
    }
  }
  function bead(c,x,y,z,rx,ry=rx,rz=rx,n=8){
    const at=(i,j)=>{
      const a=i*tau/n,b=(j-2)*PI/4
      return [x+rx*cos(a)*cos(b),y+ry*sin(b),z+rz*sin(a)*cos(b)]
    }
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      const a=at(i,j),b=at(i,j+1),d=at(i+1,j+1),e=at(i+1,j)
      if(j!==3)face(c,a,b,d)
      if(j)face(c,a,d,e)
    }
  }
  function shaft(c,a,b,r,n=5){
    const axis=V(...b).sub(V(...a)).normalize()
    const normal=V().crossVectors(axis,Math.abs(axis.y)>.9?V(1,0,0):V(0,1,0)).normalize()
    const side=V().crossVectors(axis,normal)
    const rim=(p,i)=>V(...p).addScaledVector(normal,r*cos(i*tau/n)).addScaledVector(side,r*sin(i*tau/n)).toArray()
    for(let i=0;i<n;i++)face(c,rim(a,i),rim(a,i+1),rim(b,i+1),rim(b,i))
  }
  draw({face,bead,shaft})
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(!unlit)geo.computeVertexNormals()
  return mesh(parent,name,geo,unlit,opacity)
}

// Camera-space or local-space ribbon. Its thickness tapers with the
// trajectory; a triangle strip also works on devices with 1 px lines.
function ribbon(parent,name,start,end,opacity,segments=20){
  const geo=new T.BufferGeometry(),index=[],colours=[]
  const pos=new T.BufferAttribute(new Float32Array(6*(segments+1)),3)
  pos.setUsage(T.DynamicDrawUsage)
  const c0=new T.Color(start),c1=new T.Color(end)
  for(let i=0;i<=segments;i++){
    const c=c0.clone().lerp(c1,i/segments)
    colours.push(c.r,c.g,c.b,c.r,c.g,c.b)
    const j=2*i
    if(i<segments)index.push(j,j+1,j+2,j+1,j+3,j+2)
  }
  geo.setIndex(index);geo.setAttribute('position',pos)
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  const strip=mesh(parent,name,geo,true,opacity)
  strip.frustumCulled=false
  const points=Array.from({length:segments+1},()=>V())
  return function update(path,width,fade=1){
    strip.visible=fade>.001
    if(!strip.visible)return
    strip.material.opacity*=fade
    for(let i=0;i<=segments;i++)path(i/segments,points[i])
    for(let i=0;i<=segments;i++){
      const p=points[i],next=points[Math.min(segments,i+1)],prev=points[Math.max(0,i-1)]
      const dx=next.x-prev.x,dy=next.y-prev.y
      const k=width(i/segments)/Math.max(.00001,Math.hypot(dx,dy))
      pos.setXYZ(i*2,p.x-dy*k,p.y+dx*k,p.z)
      pos.setXYZ(i*2+1,p.x+dy*k,p.y-dx*k,p.z)
    }
    pos.needsUpdate=true
  }
}

function kite(parent){
  // Local origin is the left wingtip: the actual point that taps the bow.
  const frame=group(parent,'Kite wingtip')
  model(frame,'Pleated paper',({face,bead,shaft})=>{
    const corners=[[0,0,0],[.48,.543,-.048],[.966,0,0],[.46,-.666,0]]
    const hub=[.47,.036,.113]
    for(let j=0;j<4;j++){
      const a=corners[j],b=corners[(j+1)%4]
      face([teal,gold,rose,blue][j],a,hub,b)
      const mid=a.map((v,i)=>(v+b[i])*.5)
      const mark=f=>mid.map((v,i)=>v*(1-f)+hub[i]*f+(i===2?.005:0))
      const stripe=p=>p.map((v,i)=>v*.195+mid[i]*.55+hub[i]*.255+(i===2?.005:0))
      face(j%2?ivory:aqua,mark(.10),stripe(a),mark(.493),stripe(b))
      shaft(ink,a,b,.009)
      shaft(ivory,hub,a,.0065)
    }
    bead(gold,...hub,.051,.05,.036)
  })
  const tail=ribbon(frame,'Ribbon',ivory,orange,.95,16)
  const knots=[orange,aqua,gold].map(c=>model(frame,'Knot',({face})=>{
    for(const d of [-1,1]){
      face(c,[0,0,0],[d*.083,.05,.024],[d*.065,-.027,-.023])
      face(ivory,[0,0,.004],[d*.065,-.027,-.023],[d*.079,-.051,.02])
    }
  }))
  return (m,view)=>{
    view.place(frame,m,view.tipDepth*m.depth)
    frame.rotation.set(.235*m.bank,m.bank*m.side,-m.angle*m.side,'ZXY')
    tail((u,p)=>p.set(...ribbonAt(m,u)),u=>.011-.006*u)
    knots.forEach((k,i)=>{
      const u=.19+i*.36
      k.position.set(...ribbonAt(m,u))
      k.rotation.set(.47*sin(6*m.t-i*2),.31*cos(4*m.t-i),.44*sin(5.39*m.t-i*1.33))
    })
  }
}

function plane(parent){
  const body=group(parent,'Valley plane')
  model(body,'Fuselage',({face,bead,shaft})=>{
    bead(gold,.017,0,0,.467,.123,.126,10)
    bead(blue,.096,.11,0,.181,.115,.098)
    bead(orange,.362,.01,0,.111,.114,.127)
    bead(ink,.448,.017,0,.051,.058,.062)
    face(orange,[-.434,.024,.014],[-.528,.233,0],[-.399,.213,0],[-.25,.024,.026])
    for(const d of [-1,1]){
      face(ivory,[-.495,.168,.014*d],[-.469,.132,.014*d],[-.335,.133,.014*d],[-.364,.168,.014*d])
      face(aqua,[.053,.174,.078*d],[.123,.206,.036*d],[.194,.164,.087*d],[.143,.146,.102*d])
      face(gold,[-.48,.03,0],[-.433,.032,d*.28],[-.315,.034,d*.27],[-.25,.04,0])
      face(ivory,[.234,.046,0],[.084,.039,d*.658],[-.101,.037,d*.628],[-.129,.045,0])
      face(orange,[.116,.043,d*.518],[.08,.043,d*.665],[-.106,.042,d*.643],[-.105,.042,d*.505])
      shaft(blue,[.117,.049,d*.49],[-.109,.049,d*.476],.009)
      face(blue,[.054,.04,d*.156],[-.079,.069,d*.147],[-.379,.034,d*.081],[-.166,.001,d*.134])
      shaft(ink,[.211,-.05,d*.044],[.125,-.156,d*.112],.012)
      bead(ink,.125,-.16,d*.11,.045,.045,.027,6)
      bead(gold,.125,-.16,d*.137,.021,.021,.008,5)
      shaft(ivory,[.114,.215,0],[.165,.105,d*.099],.009)
    }
  })
  const prop=model(body,'Propeller',({bead})=>{
    for(const d of [-1,1])bead(ivory,0,.13*d,0,.013,.143,.024,5)
    bead(orange,.021,0,0,.046,.036,.04,6)
  },true)
  prop.position.set(.47,.018,0)
  const trace=ribbon(parent,'Air trail',ivory,0xe5beed,.43)
  return (m,v)=>{
    const distance=25.5+3.1*cos(m.p*4.7)
    v.place(body,m,distance)
    body.rotation.set(m.bank,.236*sin(m.t*.66)-.067,-m.angle)
    prop.rotation.x=22*m.t
    trace((u,p)=>{
      const q=planeAt(m.p-u*.183,v.w)
      v.project(p,q.x-m.size*.411,q.y-u*.007*sin(6*u-m.t),distance+u*2.14)
    },u=>m.size*v.factor*distance*.027*(1-u))
  }
}

function wish(parent){
  const head=model(parent,'Shooting star',({face,bead})=>{
    bead(ivory,0,0,0,.43,.43,.42)
    for(let j=0;j<8;j++){
      const a=j*PI/4,r=j%2?.544:1
      face(j%2?gold:0xfffbee,[r*cos(a),r*sin(a),0],[.193*sin(a),-.193*cos(a),0],[0,0,.4],[-.193*sin(a),.193*cos(a),0])
    }
  },true)
  const rays=model(parent,'Amber rays',({face})=>{
    for(let j=0;j<8;j++){
      const a=j*PI/4,r=j%2?1.24:2.1
      face(j%2?ivory:gold,[r*cos(a),r*sin(a),-.17],
        [.28*sin(a),-.28*cos(a),-.17],[-.28*sin(a),.28*cos(a),-.17])
    }
  },true,.28)
  const trail=ribbon(parent,'Iridescence',0xffd591,0xa790fc,.31,24)
  const core=ribbon(parent,'Starlight',0xfffee5,aqua,.94,24)
  const sparks=Array.from({length:4},(_,i)=>model(parent,'Ember',({bead})=>{
    bead(i%2?gold:ivory,0,0,0,1,.84,.74,5)
  },true,.8))
  return (m,v)=>{
    const d=28-4*m.u
    v.place(head,m,d)
    head.rotation.z=1.2*m.t;head.visible=m.spark>.01;head.material.opacity*=m.spark
    v.place(rays,m,d);rays.rotation.z=head.rotation.z+.13
    rays.visible=head.visible;rays.material.opacity*=m.spark*(.8+.2*sin(m.t*8))
    const point=(u,p)=>{
      const pos=wishAt(m.u-u*m.length,v.w)
      v.project(p,pos.x,pos.y,d+2*u)
    }
    trail(point,u=>d*v.factor*m.size*.47*(1-u),m.trail)
    core(point,u=>d*v.factor*m.size*.105*(1-u),m.trail)
    sparks.forEach((star,i)=>{
      const u=(i*.219+.39*m.t)%1
      const pos=wishAt(m.u-u*m.length,v.w)
      v.place(star,{x:pos.x,y:pos.y+.012*u*sin(i*5+m.t),size:m.size*.216*(1-u)},d+u)
      star.material.opacity*=m.trail*(1-u)
    })
  }
}

function swallows(parent){
  const flock=[0,1].map(i=>{
    const bird=group(parent,'Swallow '+i)
    model(bird,'Forked tail and bib',({bead,face})=>{
      bead(blue,.065,.006,0,.342,.098,.088)
      bead(ivory,.114,-.047,.005,.227,.063,.075)
      bead(ink,.331,.043,0,.107,.09,.088)
      bead(orange,.336,-.015,.006,.072,.058,.073)
      for(const d of [-1,1]){
        bead(ivory,.363,.065,.072*d,.014)
        face(ink,[-.148,.048,.018*d],[-.596,.091,.247*d],[-.302,.018,.017*d],[-.125,-.025,0])
        face(teal,[-.148,.055,.018*d],[-.574,.092,.235*d],[-.322,.044,.097*d])
        face(gold,[.397,.058,d*.044],[.496,.035,0],[.391,.009,d*.03])
      }
    })
    const wings=[-1,1].map(d=>model(bird,'Wing',({face})=>{
      const a=[.174,.04,0],b=[.101,.105,.351*d],c=[-.225,.071,.786*d]
      const elbow=[-.092,.15,.296*d],end=[-.184,.033,.015*d]
      face(blue,a,b,elbow);face(teal,a,elbow,end)
      face(ink,b,c,elbow);face(blue,elbow,c,[-.249,.025,.278*d],end)
      face(aqua,a,[.115,.129,.344*d],[-.096,.111,.57*d],[.058,.147,.311*d])
    }))
    return {bird,wings}
  })
  return (birds,v)=>birds.forEach((m,i)=>{
    const {bird,wings}=flock[i]
    v.place(bird,m,v.tipDepth*m.depth)
    bird.rotation.set(m.bank,.164*sin(m.bank*6),-m.side*m.angle,'ZXY')
    wings[0].rotation.x=m.flap;wings[1].rotation.x=-m.flap
  })
}

function seeds(parent){
  const tufts=[0,1,2].map(i=>{
    const tuft=group(parent,'Ceiba silk '+i)
    model(tuft,'Kernel',({bead,shaft})=>{
      bead(brown,0,-.258,0,.096,.127,.084)
      bead(gold,.027,-.218,.059,.068,.085,.043)
      shaft(ivory,[0,-.158,0],[0,.094,0],.014)
    },true)
    const silk=model(tuft,'Silk',({face})=>{
      // Each tuft opens into fine, curling fibres with rounded ends.
      for(let j=0;j<18;j++){
        const a=j*2.4,r=.282+.137*cos(j*.613)
        const edge=(u,d)=>{
          const radius=r*u*u,k=d*.037*sin(PI*u)**.6
          return [radius*cos(a)+k*sin(a),.047+.62*u-(.248-.127*sin(j*.613))*u*u+.56*k,
            radius*sin(a)-k*cos(a)]
        }
        for(let n=0;n<5;n++){
          const u=n/5,v=(n+1)/5,color=n<2?(j%3?ivory:0xe9c4f6):0xfffaf0
          if(n===0)face(color,edge(u,0),edge(v,-1),edge(v,1))
          else if(n===4)face(color,edge(u,-1),edge(v,0),edge(u,1))
          else face(color,edge(u,-1),edge(v,-1),edge(v,1),edge(u,1))
        }
      }
    },true,.86)
    return {tuft,silk}
  })
  return (seeds,v)=>seeds.forEach((m,i)=>{
    const {tuft,silk}=tufts[i]
    v.place(tuft,m,v.tipDepth*m.depth)
    tuft.rotation.set(.26*cos(m.spin),0,-m.side*m.angle)
    silk.rotation.y=m.spin
  })
}

const builds=[kite,plane,wish,swallows,seeds]

export function airVisits(scene){
  const stage=group(scene,'On the wind'),actors=[],select=approachSide()
  const contact=V()
  let previous
  stage.visible=false
  const view={
    project(target,x,y,d){target.set((x-this.w*.5)*this.factor*d,(.5-y)*this.factor*d,-d)},
    place(obj,m,d){
      this.project(obj.position,m.x,m.y,d)
      const k=m.size*d*this.factor
      obj.scale.set((m.side||1)*k,k,k)
    }
  }
  return (cue,cam,boat)=>{
    const side=select(cue)
    stage.visible=!!cue&&cue.weight>0&&!!builds[cue.index]
    if(!stage.visible)return
    const id=cue.index
    if(!actors[id]){
      const root=group(stage,'Air visit '+id),tick=builds[id](root),materials=[]
      root.traverse(o=>{if(o.material)materials.push([o.material,o.material.opacity])})
      actors[id]={root,tick,materials}
    }
    const actor=actors[id]
    if(previous!==actor){
      if(previous)previous.root.visible=false
      actor.root.visible=true;previous=actor
    }
    for(const [material,alpha] of actor.materials)material.opacity=alpha*cue.weight
    cam.updateWorldMatrix(true,false)
    cam.matrixWorld.decompose(stage.position,stage.quaternion,stage.scale)
    view.w=cam.aspect
    view.factor=2/cam.projectionMatrix.elements[5]
    const bow=boat.getObjectByName('BowGrip')
    let tip
    if(bow){
      const hull=bow.parent
      hull.updateWorldMatrix(true,false)
      contact.copy(bow.position)
      contact.x*=side
      contact.applyMatrix4(hull.matrixWorld).applyMatrix4(cam.matrixWorldInverse)
      view.tipDepth=-contact.z
      const height=view.factor*view.tipDepth
      tip={x:view.w*.5+contact.x/height,y:.5-contact.y/height}
    }else{
      boat.getWorldPosition(contact).applyMatrix4(cam.matrixWorldInverse)
      view.tipDepth=Math.max(.1,-contact.z)
      tip=paperTip(cue,view.w,side)
    }
    actor.tick(airMotion(cue,view.w,side,tip),view)
  }
}
