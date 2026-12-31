import * as T from 'three'

// One transparent pass per floor. The pigment, window light and contact
// shadows share the same projection, including when an island rotates.
const clay=new URL('./barro.webp',import.meta.url).href
let earth
export function firedClay(){
  if(!earth)earth=new Promise(resolve=>{
    const image=new Image()
    image.onload=()=>resolve(image)
    image.onerror=()=>resolve(null)
    image.src=clay
  })
  return earth
}
function pool(c,x,z,w,h,colour){
  c.save();c.translate(x,z);c.scale(w,h)
  const paint=c.createRadialGradient(0,0,0,0,0,1)
  paint.addColorStop(0,colour)
  paint.addColorStop(1,colour.slice(0,7)+'00')
  c.fillStyle=paint;c.fillRect(-1,-1,2,2);c.restore()
}
export function terrace(parent,side,patio=false){
  const w=side*2,h=patio?2.79:w
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=patio?384:768
  const c=canvas.getContext('2d')
  c.scale(canvas.width/w,canvas.height/h)
  c.translate(patio?6.19:side,patio?1.89:side)
  const map=new T.CanvasTexture(canvas)
  map.name='Tepic · Barro';map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false})
  const floor=new T.Mesh(patio?new T.PlaneGeometry(w,h):new T.CircleGeometry(side,64),mat)
  floor.rotation.x=-Math.PI/2
  floor.position.set(patio?-6.19+side:0,patio?.048:.020,patio?-.495:0)
  parent.add(floor)
  let released=false
  mat.addEventListener('dispose',()=>{released=true;map.dispose()})
  if(patio){
    for(const x of [-5.55,-3.64,-1.75]){
      c.save();c.transform(1,0,-.33,1,x,-1.83)
      const g=c.createLinearGradient(0,0,0,2.52)
      for(const [d,a] of [[0,'#ffd48170'],[.64,'#ffcd6b42'],[1,'#ffbb4c00']])g.addColorStop(d,a)
      c.fillStyle=g
      for(const i of [-1,1])for(let j=0;j<3;j++)c.fillRect(i*.29-.273,j*.834,.546,.806)
      c.restore()
    }
    for(const x of [-5.94,-4.18,-2.42,-.66])pool(c,x,-1.45,1,.92,'#2b183a96')
    for(const [x,z] of [[-2,-.8],[-2.68,-.74],[-2.11,-.85]])pool(c,x,z,.73,.58,'#34132688')
    pool(c,-1.45,.64,1.85,.49,'#ffb64e44')
  }else{
    const ring=c.createRadialGradient(0,0,side*.61,0,0,side)
    ring.addColorStop(0,'#40152c00');ring.addColorStop(1,'#36132e91')
    c.fillStyle=ring;c.fillRect(-side,-side,w,h)
    if(side>3)for(const k of [-1,1]){
      pool(c,k*2.53,1.16,.59,1.48,'#361337cd')
      pool(c,k*2.16,2.05,.89,.76,'#ffb24c90')
      pool(c,k*2.16,2.05,.128,.108,'#44192bc2')
      for(let j=0;j<5;j++)pool(c,k*Math.sin(.294*j)*3,-Math.cos(.294*j)*3,.89,.84,'#3116367f')
    }
  }
  firedClay().then(image=>{
    if(released||!image)return
    c.globalCompositeOperation='destination-over'
    c.globalAlpha=.24
    for(let i=-3;i<2;i++)for(let j=-2;j<2;j++)c.drawImage(image,i*2.4,j*2.4,2.4,2.4)
    map.needsUpdate=true
  })
}

// A translucent curtain, orange light and a few silhouettes behind the glass.
export function windowLight(){
  const canvas=document.createElement('canvas')
  canvas.width=192;canvas.height=320
  const c=canvas.getContext('2d')
  const amber=c.createRadialGradient(91,121,9,96,130,209)
  for(const [at,col] of [[0,'#fff8c0'],[.5,'#ffcb69'],[1,'#d15b28']])amber.addColorStop(at,col)
  c.fillStyle=amber;c.fillRect(0,0,192,320)
  for(const side of [0,1]){
    c.save()
    if(side){c.translate(192,0);c.scale(-1,1)}
    for(let j=0;j<4;j++){
      c.fillStyle=j%2?'#ffeed132':'#ab311a40'
      c.beginPath();c.moveTo(0,0);c.lineTo(88-j*15,0)
      c.quadraticCurveTo(97-18*j,85,20-3*j,200)
      c.lineTo(44-j*8,320);c.lineTo(0,320);c.fill()
    }
    c.fillStyle='#98362988';c.fillRect(0,198,25,7)
    c.restore()
  }
  c.fillStyle='#862f23aa'
  c.beginPath();c.moveTo(32,316);c.lineTo(26,277);c.lineTo(73,277);c.lineTo(67,316);c.fill()
  c.fillRect(24,273,51,8)
  for(let i=-2;i<=2;i++){
    c.beginPath();c.ellipse(49+i*9,263,5,20,i*.48,0,Math.PI*2);c.fill()
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshBasicMaterial({map,toneMapped:false})
}

// A single plane carries the whole repeated border. Keep the underlying
// painted geometry visible until the optional finish is available.
export function inlay(parent,url,x,y,z,w,h,repeat=1,opacity=1){
  const mat=new T.MeshStandardMaterial({roughness:.82,metalness:.015,opacity,transparent:opacity<1,depthWrite:opacity===1})
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  panel.position.set(x,y,z)
  panel.visible=false
  const map=new T.TextureLoader().load(url,()=>{panel.visible=true})
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  map.wrapS=T.RepeatWrapping;map.repeat.x=repeat
  if(repeat>1){mat.emissiveMap=map;mat.emissive.setHex(0x595154)}
  mat.map=map
  mat.addEventListener('dispose',()=>map.dispose())
  parent.add(panel)
  return panel
}
export const tile=new URL('./azulejo.webp',import.meta.url).href
