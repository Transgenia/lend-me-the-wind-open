// Each page is indexed by the same island and bit as the save file. Some
// drawings share a plate. Keep the paper paths usable if the art is offline.
const brisa=new URL('../oficios/brisa.webp',import.meta.url).href
const memoria=new URL('../oficios/memoria.webp',import.meta.url).href
const luz=new URL('../oficios/luz.webp',import.meta.url).href
const regreso=new URL('../oficios/regreso.webp',import.meta.url).href
const pages=[
  [[brisa,0],[new URL('../oficios/abanico.webp',import.meta.url).href],[brisa,1]],
  [[new URL('../oficios/campana.webp',import.meta.url).href],[new URL('../oficios/llave.webp',import.meta.url).href],[new URL('../oficios/paloma.webp',import.meta.url).href]],
  [[new URL('../oficios/cantaro.webp',import.meta.url).href],[new URL('../oficios/taza.webp',import.meta.url).href],[new URL('../oficios/sol.webp',import.meta.url).href]],
  [[new URL('../oficios/reloj.webp',import.meta.url).href],[memoria,0],[memoria,1]],
  [[brisa,2],[new URL('../oficios/bolillo.webp',import.meta.url).href],[brisa,3]],
  [[new URL('../oficios/banco.webp',import.meta.url).href],[luz,0],[luz,1]],
  [],
  [[luz,2],[memoria,2],[memoria,3]],
  [[luz,3],[regreso,0],[regreso,1]]
]
export function drawing(island,bit){
  const page=pages[island]?.[Math.log2(bit)]
  if(!page)return
  const [url,cell]=page
  return {url,cols:cell===undefined?1:2,x:(cell||0)%2,y:(cell||0)>>1}
}

export function stamp(parent,island,bit){
  const d=drawing(island,bit)
  if(!d)return
  const mount=document.createElement('span'),image=new Image()
  mount.className='keepsake-print'
  mount.setAttribute('aria-hidden','true')
  image.alt='';image.decoding='async'
  image.style.width=d.cols*100+'%'
  image.style.left=-d.x*100+'%'
  image.style.top=-d.y*100+'%'
  image.onerror=()=>mount.remove()
  image.src=d.url
  mount.append(image)
  if(parent.id==='paper')parent.querySelector('.tag').after(mount)
  else parent.prepend(mount)
}

const images=new Map()
export function drawFind(c,island,bit,size,edge){
  if(typeof Image==='undefined')return false
  const d=drawing(island,bit)
  if(!d)return false
  if(!images.has(d.url)){
    const img=new Image()
    img.src=d.url
    images.set(d.url,img)
  }
  const img=images.get(d.url)
  if(!img.complete||!img.naturalWidth)return false
  const s=img.naturalWidth/d.cols
  c.save()
  c.translate(0,-size*.13)
  c.beginPath();c.arc(0,0,size*.554,0,Math.PI*2)
  c.fillStyle='#fff2ce';c.fill()
  c.strokeStyle=edge;c.lineWidth=size*.057;c.stroke()
  c.globalCompositeOperation='multiply'
  c.drawImage(img,d.x*s,d.y*s,s,s,-size*.428,-size*.428,size*.856,size*.856)
  c.restore()
  return true
}
