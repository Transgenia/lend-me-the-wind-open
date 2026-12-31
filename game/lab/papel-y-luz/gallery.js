import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const shots=[
  ['courtyard','Courtyard','Window light falls across the clay tiles. Look for the blue border and the bougainvillea.'],
  ['crossing','Crossing','Follow the printed river across the folds and look for the shadows beneath the children.'],
  ['tejados','Tejados','A basket of three conchas sits under the awning. The route markers are still visible.'],
  ['bakery','Bakery','A woven rug marks the middle of the room. The lanterns and shelves frame the route.'],
  ['kites','Kites','Lantern light reaches the edges of the square, between painted flowerpots.'],
  ['paper','Paper in 2D','The illustrated boat carries the same map as the 3D hull.']
]
const pieces=[
  ['panera','Bread basket'],['maceta','Flowerpot'],['farol','Lantern'],['jardinera','Window box'],
  ['reloj','Clock'],['cantaro','Water jar'],['taza','Tin cup'],['campana','Bell'],['paloma','Dove'],
  ['sol','Sun'],['bolillo','Bread roll'],['abanico','Fan'],['llave','Key'],['banco','Stool']
]
const $=id=>document.getElementById(id)
const canvas=$('canvas'),hint=$('hint').textContent
const art='../../src/oficios/'
const reference=id=>['panera','maceta','farol','jardinera'].includes(id)?'images/'+id+'.webp':art+id+'.webp'

function select(el,index){
  Array.from(el.children).forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)))
}
function add(parent,name,fn,icon){
  const b=document.createElement('button')
  b.textContent=name
  b.type='button'
  b.onclick=fn
  if(icon){
    const im=new Image()
    im.alt=''
    im.src=icon
    b.prepend(im)
  }
  $(parent).append(b)
}
function move(value){
  $('range').value=value
  $('picture').style.setProperty('--split',value+'%')
}
function show(i){
  const [id,name,caption]=shots[i]
  for(const side of ['before','after']){
    $(side).src='images/'+id+'-'+side+'.webp'
    $(side).alt=name+' · '+side
  }
  $('sceneName').textContent=name
  $('description').textContent=caption
  select($('scenes'),i)
  move(i===0?14:26)
}
shots.forEach(([,name],i)=>add('scenes',name,()=>show(i)))
$('range').oninput=e=>move(e.target.value)
$('left').onclick=()=>move(100)
$('right').onclick=()=>move(0)
show(0)

// Render only on interaction. The comparison slider works without WebGL.
const loader=new GLTFLoader()
const scene=new T.Scene(),pivot=new T.Group()
const camera=new T.OrthographicCamera(-1,1,1,-1,.01,12)
camera.position.z=4
const key=new T.DirectionalLight(0xffeaca,2.15)
key.position.set(-4,6,4)
const rim=new T.DirectionalLight(0xb7ddff,2.3)
rim.position.set(1,4,-3)
scene.add(pivot,key,rim,new T.HemisphereLight(0xfff3e5,0x91add4,1.93))
let renderer,model,current=0,request=0,yaw=0,pitch=.13,drag
function render(){
  if(!renderer||$('models').hidden||canvas.hidden)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio())){
    renderer.setSize(w,h,false)
  }
  const side=Math.min(w,h)
  camera.top=h/side*.735
  camera.bottom=-camera.top
  camera.right=w/side*.735
  camera.left=-camera.right
  camera.updateProjectionMatrix()
  pivot.rotation.set(pitch,yaw,0,'XYZ')
  renderer.render(scene,camera)
}
function release(item){
  item.removeFromParent()
  item.traverse(o=>{
    if(!o.isMesh)return
    o.geometry.dispose()
    o.material.map?.dispose()
    o.material.dispose()
  })
}
function reset(){
  yaw=0
  pitch=.13
  render()
}
async function choose(i){
  current=(i+pieces.length)%pieces.length
  const ticket=++request,[id,label]=pieces[current]
  $('pieceName').textContent=label
  $('triangles').textContent='Loading…'
  $('reference').src=reference(id)
  $('reference').alt=label
  select($('choices'),current)
  canvas.hidden=true
  $('reference').hidden=false
  try{
    if(!renderer){
      const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
      if(!context)throw Error('WebGL 2 unavailable')
      renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
    }
    const {scene:asset}=await loader.loadAsync(art+id+'.glb')
    if(ticket!==request){release(asset);return}
    if(model)release(model)
    const bounds=new T.Box3().setFromObject(asset)
    const size=bounds.getSize(new T.Vector3())
    asset.position.sub(bounds.getCenter(new T.Vector3()))
    model=new T.Group()
    model.add(asset)
    model.scale.setScalar(1.1/Math.max(size.x,size.y,size.z))
    model.rotation.y=-Math.PI/2
    pivot.add(model)
    let faces=0
    asset.traverse(mesh=>{
      if(mesh.isMesh)faces+=(mesh.geometry.index||mesh.geometry.attributes.position).count/3
    })
    $('triangles').textContent=faces.toLocaleString('en-US')+' triangles'
    $('hint').textContent=hint
    $('reference').hidden=true
    canvas.hidden=false
    reset()
  }catch{
    if(ticket!==request)return
    canvas.hidden=true
    $('reference').hidden=false
    $('triangles').textContent='Art reference'
    $('hint').textContent='Showing the illustration. The 3D view needs WebGL 2 and the local model file.'
  }
}
pieces.forEach(([id,name],i)=>add('choices',name,()=>choose(i),reference(id)))
$('tabScene').onclick=()=>{
  $('models').hidden=true
  $('compare').hidden=false
  select($('modes'),0)
}
$('tabModels').onclick=()=>{
  $('models').hidden=false
  $('compare').hidden=true
  select($('modes'),1)
  if(!model)choose(current)
  else render()
}
canvas.onpointerdown=e=>{
  drag=[e.clientX,e.clientY,yaw,pitch]
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
  if(!drag)return
  yaw=drag[2]+(e.clientX-drag[0])*.013
  pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.013,-1.48,1.48)
  render()
}
canvas.onlostpointercapture=()=>{drag=null}
canvas.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.code))return
  e.preventDefault()
  if(e.code==='Home')return reset()
  if(e.code==='ArrowLeft'||e.code==='ArrowRight')yaw+=e.code==='ArrowLeft'?-.2:.2
  else pitch=T.MathUtils.clamp(pitch+(e.code==='ArrowUp'?-.2:.2),-1.48,1.48)
  render()
}
$('prev').onclick=()=>choose(current-1)
$('next').onclick=()=>choose(current+1)
$('reset').onclick=reset
window.addEventListener('resize',render)
