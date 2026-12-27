// The actual small-size Transgenia asset, embedded in both editions.
import original from './GEN-minima.svg?raw'
let drawing
export const genURL='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(original)
export function inkTile(c,x,y,size){
  if(!drawing){
    drawing=new Image()
    drawing.src=genURL
  }
  c.save()
  c.fillStyle='#101820';c.fillRect(x-size*.53,y-size*.53,size*1.06,size*1.06)
  c.fillStyle='#FEFEEA';c.fillRect(x-size*.5,y-size*.5,size,size)
  if(drawing.naturalWidth)c.drawImage(drawing,x-size*.5,y-size*.5,size,size)
  c.restore()
  return drawing
}
