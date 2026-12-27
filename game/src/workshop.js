import * as T from 'three'
import {group, V, box, halo, seeded, lightweight} from './art.js'
import {windBench} from './windBench.js'
import {glassBench} from './glassBench.js'
import {makeSkyPuzzle} from './skyPuzzle.js'
import {shadows} from './air.js'

const backdrop={winch:import.meta.env.BASE_URL+'wind-bench.glb',optic:import.meta.env.BASE_URL+'glass-bench.glb'}
export function workshops(renderer,plate,loader){
  const benches=new Map()
  let sky
  function prepare(which){
    if(!which||which==='sky'||benches.has(which))return
    const wind=which==='winch',room=new T.Scene()
    const camera=new T.PerspectiveCamera(29,1,.065,64)
    const key=new T.DirectionalLight(wind?0xffe7c3:0xc9e7fc,wind?1.85:1.49)
    const bounce=new T.DirectionalLight(wind?0xff975a:0x5ad4ff,1.9)
    key.position.set(-3.1,5.7,4.4)
    bounce.position.set(2.2,3,-4.2)
    room.add(key,bounce,new T.HemisphereLight(wind?0xffefdb:0xd1e5ff,0x996587,wind?1.28:1.04))
    const lamp=new T.PointLight(0xffb64f,1.2,4)
    lamp.position.set(.4,2.45,1.65)
    room.add(lamp)
    room.background=plate
    room.backgroundIntensity=wind?.75:.24
    const studio=group(room)
    const base=group(studio)
    // Visible immediately, including when the ornamental surround is still loading.
    box(base,wind?0xa07355:0x1d425b,0,-.1,-1,16,.2,6)
    box(base,wind?0x543739:0x09233b,0,2,-2.63,16,5.5,.32)
    const point=wind?windBench(studio):glassBench(studio)
    for(const x of [-2.8,2.8])halo(room,wind?0xffab6a:0x59abed,2.7,x,2.1,-.60,.18)
    const rnd=seeded(319)
    const flecks=Array.from({length:lightweight?65:180},()=>V(rnd()*9-4.5,rnd()*5-.5,rnd()-.9))
    const dust=new T.Points(new T.BufferGeometry().setFromPoints(flecks),new T.PointsMaterial({size:.012,color:0xffd58b,transparent:true,opacity:.64,depthWrite:false}))
    room.add(dust)
    shadows(renderer,room,key,5.2)
    let loaded=false
    function draw(s,steady){
      const canvas=renderer.domElement
      const ratio=canvas.clientWidth/Math.max(canvas.clientHeight,1)
      const short=canvas.clientHeight<535
      camera.aspect=ratio
      camera.updateProjectionMatrix()
      const t=s.t
      const push=steady?0:1-T.MathUtils.smoothstep(s.age,0,1.2)
      const distance=Math.max(short?10.2:9.25,10.05/ratio)+push*.68
      camera.position.set(0,1.82,distance)
      camera.lookAt(0,1.64+(short?.22:.05),0)
      lamp.intensity=wind?1.26+s.air*.42:.61+s.stable*.85
      dust.position.set(.17*Math.sin(t*.39),.18*Math.cos(t*.26),0)
      point(s,steady)
      renderer.render(room,camera)
      return {sceneCue:which,modelReady:loaded}
    }
    benches.set(which,draw)
    loader.loadAsync(backdrop[which]).then(asset=>{
      base.visible=false
      studio.add(asset.scene)
      asset.scene.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=!lightweight}})
      loaded=true
    }).catch(()=>{ /* The controls and the physics are independent of the surround. */ })
  }
  function draw(s,steady){
    if(s.phase==='sky'){
      sky??=makeSkyPuzzle(renderer,plate)
      sky(s,steady)
      return {sceneCue:'sky',modelReady:true}
    }
    prepare(s.phase)
    return benches.get(s.phase)(s,steady)
  }
  return {prepare,draw}
}
