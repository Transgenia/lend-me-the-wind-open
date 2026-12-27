import * as T from 'three'
import {V,group,shape,box,blob,rod,halo,lit,bake,seeded,lightweight} from './art.js'
import {particles} from './air.js'
import {GLASS_ANGLE,GLASS_TOLERANCE} from './sim.js'

const {sin,cos,PI}=Math
const deg=PI/180, orbit=2.65, brass=0xbc7441, gold=0xffc572, bronze=0x583437, enamel=0x173d50
const sea=0x4defff,amber=0xffab48, milk=0xfff5cb

function burnish(p){
  bake(p)
  const metal=p.children.at(-1).material
  metal.metalness=.35
  metal.roughness=.33
}

function ring(p,c,r,w,z,span=2*PI){
  return shape(p,new T.TorusGeometry(r,w,6,64,span),c,0,0,z)
}

function star(p,c,r,z){
  const points=[]
  for(let i=0;i<16;i++){
    const a=i*PI/8, d=r*(i%2?.21:i%4?.57:1)
    points.push(new T.Vector2(cos(a)*d,sin(a)*d))
  }
  return shape(p,new T.ShapeGeometry(new T.Shape(points)),lit(c),0,0,z)
}

function mobile(p){
  const frame=group(p,0,0,-.25)
  for(const [r,w,c] of [[orbit,.026,bronze],[orbit+.01,.009,gold],[orbit-.09,.011,brass]]){
    ring(frame,c,r,w,c===gold?.023:0,98*deg).rotation.z=41*deg
  }
  for(let i=-24;i<=24;i++){
    const tick=group(frame)
    tick.rotation.z=-i*2*deg
    box(tick,i%3?brass:gold,0,orbit-.041,.008,.012,i%3?.048:.108,.016)
  }
  for(const side of [-1,1]){
    const x=side*orbit*sin(49*deg), y=orbit*cos(49*deg)
    rod(frame,brass,V(x,y,0),V(x,y-.69,0),.007)
    for(const h of [0,.34,.57,.69])blob(frame,gold,x,y-h,0,.032,.047,.032)
    const planet=group(frame,x,y-.44,0)
    blob(planet,side<0?0x42b4bb:0xe36548,0,0,0,.085,.085,.085)
    ring(planet,gold,.131,.009,0).rotation.x=1.22
    planet.rotation.z=side*.45
  }
  const sun=group(frame,0,2.49,.25)
  rod(sun,brass,V(0,.12,0),V(0,.17,-.25),.023)
  for(let i=0;i<16;i++){
    const petal=group(sun)
    petal.rotation.z=i*PI/8
    blob(petal,i%2?brass:gold,0,.149,-.02,.023,i%2?.042:.075,.025)
  }
  ring(sun,bronze,.119,.025,0)
  ring(sun,gold,.117,.012,.025)
  blob(sun,lit(0xffb649),0,0,0,.11,.11,.06)
  star(sun,milk,.098,.066)
  halo(sun,amber,.5,0,0,.09,.77)
  burnish(frame)
}

function mirror(p){
  const fixed=group(p)
  for(const [bottom,top,r,r2,c] of [
    [-.489,-.434,.53,.51,bronze],[-.434,-.408,.51,.47,gold],[-.408,-.34,.47,.39,enamel],
    [-.34,-.31,.4,.37,brass],[-.31,-.29,.37,.35,gold],[-.29,-.09,.29,.11,bronze]
  ])rod(fixed,c,V(0,bottom,0),V(0,top,0),r,r2,40)
  for(let i=-7;i<=7;i++){
    const tile=group(fixed)
    tile.rotation.y=i*PI/18
    box(tile,i%2?0x44c9c3:milk,0,-.373,.433,.036,.036,.009).rotation.set(-.86,0,PI/4)
  }
  // A graduated quadrant behind the moving plumb pointer.
  const dial=group(fixed,0,0,.515)
  shape(dial,new T.RingGeometry(.15,.303,32,1,-130*deg,80*deg),enamel)
  ring(dial,brass,.306,.016,0,80*deg).rotation.z=-130*deg
  for(let i=-6;i<=6;i++){
    const notch=group(dial)
    notch.rotation.z=i*6*deg
    box(notch,gold,0,-.263,.008,i%3?.009:.016,i%3?.04:.077,.009)
  }
  for(const side of [-1,1]){
    rod(fixed,brass,V(side*.16,-.31,.31),V(0,0,.486),.043,.03)
  }
  rod(fixed,bronze,V(0,0,.405),V(0,0,.57),.078,.087,24)
  rod(fixed,gold,V(0,0,.57),V(0,0,.592),.066,.059,24)
  blob(fixed,enamel,0,0,.594,.039,.039,.026)
  burnish(fixed)

  const swivel=group(p), bezel=group(swivel)
  bezel.scale.z=.67
  rod(bezel,bronze,V(0,-.091,0),V(0,-.019,0),.589,.67,56)
  rod(bezel,gold,V(0,-.038,0),V(0,-.008,0),.669,.67,56)
  ring(bezel,brass,.637,.023,0).rotation.x=PI/2
  for(let i=0;i<36;i++){
    const a=i*PI/18
    blob(bezel,i%3?brass:gold,.634*cos(a),-.055,.634*sin(a),.014,.014,.014)
  }
  box(swivel,brass,0,-.145,.55,.022,.265,.015)
  burnish(swivel)
  star(group(swivel,0,-.244,.562),milk,.051,0)
  const silver=new T.MeshStandardMaterial({color:0x85deec,metalness:.52,roughness:.18,emissive:0x347c9e})
  rod(bezel,silver,V(0,-.02,0),V(),.626,.622,64)
  ring(bezel,lit(0xbaffff),.62,.009,0).rotation.x=PI/2
  for(const x of [-.37,.37]){
    const shine=blob(bezel,lit(0xe6ffff),x,.002,0,.033,.002,.34)
    shine.rotation.y=-.37
  }
  halo(p,milk,.86,0,.034,.05,.76)
  star(p,milk,.135,.066)
  return swivel
}

function crystal(p,side){
  const a=side*GLASS_ANGLE*deg, color=side<0?sea:amber, bit=side<0?1:2
  const target=group(p,orbit*sin(a),orbit*cos(a),0)
  const frame=group(target)
  ring(frame,bronze,.428,.046,-.045)
  ring(frame,gold,.445,.012,-.006)
  ring(frame,brass,.39,.011,-.022)
  for(let i=0;i<24;i++){
    const arm=group(frame)
    arm.rotation.z=i*PI/12
    if(i%3===0){
      blob(arm,brass,0,.472,-.047,.052,.084,.022)
      blob(arm,gold,0,.47,-.021,.025,.05,.018)
      blob(arm,enamel,0,.435,0,.029,.029,.02)
    }else box(arm,gold,0,.421,0,.012,.034,.013)
  }
  burnish(frame)
  const satellite=group(target)
  satellite.rotation.x=.66
  ring(satellite,gold,.354,.009,0)
  blob(satellite,gold,.354,0,0,.036,.036,.036)
  burnish(satellite)
  // The width of the cut at the girdle follows the angular acceptance of the receiver.
  const r=orbit*sin(GLASS_TOLERANCE*deg)
  const gem=group(target)
  const facets=new T.MeshStandardMaterial({color,emissive:color,flatShading:true,roughness:.21,metalness:.29})
  for(const sign of [-1,1]){
    rod(gem,facets,V(),V(0,sign*.132,0),r,r*.82,7)
    rod(gem,facets,V(0,sign*.132,0),V(0,sign*.322,0),r*.82,0,7)
  }
  const aura=halo(target,color,1.15,0,0,.1,.38)
  const glint=star(target,milk,.137,.223)
  const charge=shape(target,new T.RingGeometry(.396,.426,64),lit(color),0,0,.045)
  charge.rotation.z=PI/2
  const trail=group(target,0,0,.183)
  trail.scale.setScalar(.56)
  const sparks=particles(trail,'CURL',170,color)
  return (s,t)=>{
    const done=(bit&s.byGlass)!==0
    const progress=done?1:s.tilt*side>0?s.stable:0
    gem.rotation.y=side*(.32+t*.49)
    satellite.rotation.z=side*(t*.57+1.1)
    charge.geometry.setDrawRange(0,6*Math.round(64*progress))
    glint.visible=progress>0
    glint.scale.setScalar(.5+.5*progress)
    facets.emissiveIntensity=.17+progress*.51
    aura.material.opacity=.29+progress*.55+.056*sin(2*t+side)
    sparks(t,(s.byGlass&bit)?.85:progress*.55)
  }
}

function beam(p,c,down,falloff){
  const ray=group(p)
  box(ray,lit(down?milk:0xdbffff),0,.5,down?-.007:0,down?.013:.017,1,.009)
  const rnd=seeded(down?806:830), n=lightweight?28:72
  const seeds=Array.from({length:n},()=>[rnd(),rnd(),rnd()])
  const geo=new T.BufferGeometry()
  const dots=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',dots)
  ray.add(new T.Points(geo,new T.PointsMaterial({color:c,size:.023,transparent:true,opacity:.78,depthWrite:false,blending:T.AdditiveBlending})))
  const haze=new T.MeshBasicMaterial({map:falloff,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  shape(ray,new T.PlaneGeometry(.22,1),haze,0,.5,.007)
  return (angle,length,t)=>{
    ray.rotation.z=-angle
    ray.scale.y=length
    for(let i=0;i<n;i++){
      const [a,b,d]=seeds[i], u=(a+t*(.39+b*.35))%1
      dots.setXYZ(i,(b-.5)*(.09+.09*sin(u*PI)),down?1-u:u,.015+.045*d)
    }
    dots.needsUpdate=true
  }
}

export function glassBench(root){
  const pivot=group(root,0,.54,0)
  mobile(pivot)
  const swivel=mirror(pivot)
  const rgba=new Uint8Array(64*4).fill(255)
  for(let i=0;i<64;i++)rgba[4*i+3]=225*Math.exp(-Math.abs(i-31.5)*.14)
  const falloff=new T.DataTexture(rgba,64,1)
  falloff.magFilter=T.LinearFilter
  falloff.needsUpdate=true
  const incoming=beam(pivot,amber,true,falloff),outgoing=beam(pivot,sea,false,falloff)
  const west=crystal(pivot,-1),east=crystal(pivot,1)
  const tip=halo(pivot,sea,.21,0,0,.025,.85)
  return function update(s,steady){
    pivot.visible=s.phase==='optic'
    if(!pivot.visible)return
    const t=steady?0:s.t, normal=s.tilt*deg, angle=2*normal
    swivel.rotation.z=-normal
    const length=Math.min(orbit,2.07/Math.abs(sin(angle)))
    tip.position.set(length*sin(angle),length*cos(angle),.025)
    incoming(0,2.49,t)
    outgoing(angle,length,t)
    west(s,t)
    east(s,t)
  }
}
