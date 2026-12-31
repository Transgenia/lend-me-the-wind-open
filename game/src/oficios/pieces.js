import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const collection=new Map()
const loading=new Map()
export const planter=new URL('./jardinera.glb',import.meta.url).href
export const pottery=new URL('./maceta.glb',import.meta.url).href

// Optional miniatures share the geometry and colour texture of the master.
// Never hold up the scene on a slow network. It also has a built-in paper prop.
export async function openPieces(sources){
  const loader=new GLTFLoader()
  async function read(name,url){
    const {scene}=await loader.loadAsync(url)
    const bounds=new Box3().setFromObject(scene)
    if(bounds.isEmpty())return
    const size=bounds.getSize(new Vector3())
    const center=bounds.getCenter(new Vector3())
    scene.position.sub(center)
    scene.name=name
    collection.set(name,{scene,size})
  }
  const requests=Object.entries(sources).map(([name,url])=>{
    if(!loading.has(name))loading.set(name,read(name,url).catch(()=>loading.delete(name)))
    return loading.get(name)
  })
  let timer
  await Promise.race([Promise.all(requests),new Promise(resolve=>{timer=setTimeout(resolve,1100)})])
  clearTimeout(timer)
}

// By default the base rests at y. Floating keepsakes use their centre instead.
export function piece(parent,name,x,y,z,span,yaw=0,floating=false){
  const item=collection.get(name)
  if(!item)return null
  const {scene,size}=item
  const scale=span/Math.max(size.x,size.y,size.z)
  const model=scene.clone()
  model.scale.multiplyScalar(scale)
  // Tripo uses +X for the front, the theatre uses +Z.
  model.rotation.y=yaw-Math.PI*.5
  model.position.multiplyScalar(scale).applyQuaternion(model.quaternion)
  model.position.x+=x
  model.position.y+=y+(floating?0:size.y*.5*scale)
  model.position.z+=z
  parent.add(model)
  return model
}
