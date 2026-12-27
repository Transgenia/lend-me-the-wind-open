import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {blockerTest} from '../src/viento/blocker.js'

let seed=134
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const point=()=>new T.Vector3(rand()*4-2,rand()*4-2,rand()*4-2)
const ray=new T.Raycaster()
const occluded=blockerTest()
function verify(mesh){
  const hits=[]
  mesh.raycast(ray,hits)
  assert.equal(occluded(mesh,ray),hits.length>0)
  return hits.length>0
}

test('visibility agrees with Three for a lit facade, back faces and short camera rays',()=>{
 const indexed=new T.TorusGeometry(.92,.35,14,28),geometries=[indexed,indexed.toNonIndexed()]
 let hits=0
 for(const g of geometries)for(const side of [T.FrontSide,T.DoubleSide,T.BackSide]){
   g.computeBoundingBox()
   const material=new T.MeshBasicMaterial({side}),mesh=new T.Mesh(g,material)
   for(let n=0;n<550;n++){
     if(n%50===0){
       mesh.position.copy(point().multiplyScalar(.21))
       mesh.scale.set(.73+rand(),.35+.78*rand(),.88+rand())
       mesh.rotation.set(rand()*3,rand()*5,rand())
       mesh.updateMatrixWorld()
     }
     if(n===430)g.setDrawRange(72,708)
     if(n===500)g.setDrawRange(0,Infinity)
     ray.ray.origin.copy(point().multiplyScalar(1.37))
     ray.ray.direction.copy(point().multiplyScalar(.32)).sub(ray.ray.origin).normalize()
     ray.near=n%3===0?0:rand()*.43
     ray.far=ray.near+.1+rand()*6.3
     if(verify(mesh))hits++
   }
   assert.equal(mesh.material,material);assert.equal(mesh.geometry,g)
 }
 assert.ok(hits>400&&hits<2950)
})
test('updates to a large mesh invalidate the index, small or custom meshes retain their own raycast',()=>{
 const g=new T.PlaneGeometry(3,4,22,28)
 const m=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
 m.updateMatrixWorld()
 ray.set(new T.Vector3(0,0,3),new T.Vector3(0,0,-1));ray.near=.01;ray.far=3
 assert.equal(verify(m),true)
 ray.far=2.9999;assert.equal(verify(m),false)
 g.translate(0,0,.1);g.computeBoundingSphere();g.computeBoundingBox()
 assert.equal(verify(m),true)
 g.translate(8,0,0);g.computeBoundingSphere();g.computeBoundingBox()
 assert.equal(verify(m),false)
 m.raycast=(_,out)=>out.push({distance:2.2})
 assert.equal(verify(m),true)
})
