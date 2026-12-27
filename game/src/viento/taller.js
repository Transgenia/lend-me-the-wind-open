import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {T,V,group,sin,cos,PI,fix} from './craft.js'
import workshop from './taller.glb?url'
import family from './familia.glb?url'
let library
export async function openWorkshop(){
  const loader=new GLTFLoader()
  const [model,parents]=await Promise.all([loader.loadAsync(workshop),loader.loadAsync(family)])
  library=model.scene
  library.add(parents.scene)
  for(const name of ['Mama','Papa','MamaEyes','PapaEyes']){
    const ob=library.getObjectByName(name)
    if(!ob?.geometry?.attributes?.color)throw Error('Missing family model '+name)
  }
  for(const id of ['Cuerpo','AlaSur','AlaNorte','ColaSur','ColaNorte','Cantaro','Despertador','Sol','Llave']){
    const ob=library.getObjectByName(id)
    if(!ob)throw Error('Missing workshop piece: '+id)
  }
}
export function parentHead(parent,mother){
  const name=mother?'Mama':'Papa'
  const head=library.getObjectByName(name).clone()
  const eyes=head.getObjectByName(name+'Eyes')
  head.traverse(m=>{
    if(m.isMesh){
       m.geometry=m.geometry.clone()
       m.material=m.material.clone()
       m.material.side=T.DoubleSide;m.material.roughness=.77;m.material.metalness=.035
    }
  })
  parent.add(head)
  return {head,eyes}
}
function prop(name,parent,x,y,z,size){
    const item=library.getObjectByName(name).clone()
    const g=group(parent,x,y,z);g.scale.setScalar(size)
    g.add(item)
    fix(g)
    return g
  }
// The four hinge positions are the origins exported by Blender, converted
// from Z-up to Y-up. The bird, wings and tail are five draws after baking.
export function hummingbird(p,scale=1){
  const bird=group(p);bird.name='Colibri'
  const body=prop('Cuerpo',bird,0,0,0,1)
  function hinge(label,id,name){
    const v=library.getObjectByName(label).position
    const anchor=group(bird,v.x,v.y,v.z);anchor.name=name+id
    prop(label,anchor,-v.x,-v.y,-v.z,1)
    return anchor
  }
  const wings=['AlaSur','AlaNorte'].map((name,k)=>hinge(name,k,'Ala'))
  const tail=['ColaSur','ColaNorte'].map((name,k)=>hinge(name,k,'Cola'))
  bird.scale.setScalar(scale)
  const jewel=body.children.find(o=>o.isMesh)?.material
  bird.traverse(o=>{
    if(o.isMesh){
      o.material.roughness=.43;o.material.metalness=.145
      o.material.emissive.setHex(0x031216);o.material.emissiveIntensity=.34
    }
  })
  function beat(t,brake=.5){
    // A swept figure eight. The two wings reverse their pitch together
    // while the tip of each wing traces the smaller, second arc.
    const phase=2*PI*4.78*t+.31*sin(t*3.08)+.16*sin(7.68*t)
    const rise=sin(phase),arc=cos(phase)
    for(let k=0;k<2;k++){
      const sign=k?1:-1
      wings[k].rotation.set(sign*(.568+(.761+.081*brake)*rise),sign*(.11+.274*arc),.16*sin(phase*2+.25),'ZXY')
      tail[k].rotation.set(sign*(.18+.164*brake),sign*(.064+.194*brake),.03*sin(t*2.13)-.06*brake)
    }
    if(jewel){
      const tint=.5+.5*sin(t*2.2+bird.rotation.y)
      jewel.color.setRGB(.94+.19*tint,1.08-.061*tint,.935+.21*tint)
    }
  }
  return {bird,beat}
}
export function keepsakes(p,i){
  const {bird,beat}=hummingbird(p,i===5?.40:.485)
  if(i===2){
    const a=prop('Cantaro',p,1.7,.045,1.66,1.04);a.rotation.y=-.36
    prop('Sol',p,0,2.1,-.351,.94)
  }
  if(i===3)prop('Despertador',p,1.912,1.161,.69,.702)
  if(i===6){
    prop('Llave',p,-.593,.775,.124,.615)
    prop('Cantaro',p,-1.41,.031,.617,.95)
    prop('Despertador',p,-1.672,1.135,-.267,.557)
  }
  if(i===1||i===4)prop('Cantaro',p,-1.5,.029,1.59,.893)
  if(i===0)prop('Sol',p,2.73,2.68,-.373,.778)
  if(i===5)prop('Despertador',p,-1.19,.034,-.686,.554)
  const [x,y,z]=[[2.25,1.26,1.51],[2.41,1.25,1.8],[2,1.11,1.63],[2.75,2.05,.72],[-1.8,1.36,1.21],[-1.39,1.01,.14],[-1.51,1.05,.78]][i]
  const scout=V()
  return (s,t,cam)=>{
    bird.visible=!!s.guide
    const trace=sin(1.39*t+.26*cos(.57*t)),brake=1-Math.abs(cos(t*1.39))
    bird.position.set(x+.278*trace+.084*sin(.64*t),y+.043*sin(4.12*t)+.148*cos(t*1.54),z+.129*cos(1.17*t))
    if(bird.visible&&cam){
      cam.updateMatrixWorld()
      scout.copy(bird.position).project(cam)
      if(Math.abs(scout.x)>.78||scout.y<-.49||scout.y>.47){
        scout.x=Math.max(-.78,Math.min(.78,scout.x))
        scout.y=Math.max(-.49,Math.min(.47,scout.y))
        bird.position.copy(scout.unproject(cam))
      }
    }
    bird.rotation.y=(x>0?PI+.28:-.32)+.16*sin(t*1.81)
    bird.rotation.z=.084*cos(t*1.89)+.103*brake
    beat(t,brake)
  }
}
