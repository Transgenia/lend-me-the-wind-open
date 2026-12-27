import * as T from 'three'
import {inkTile} from './maker-ink.js'
export function kilnMark(base,x,y,z,width){
  const tile=document.createElement('canvas')
  tile.width=tile.height=128
  const c=tile.getContext('2d')
  const stamp=inkTile(c,64,64,118)
  const paint=new T.CanvasTexture(tile)
  paint.colorSpace=T.SRGBColorSpace
  const finish=()=>{inkTile(c,64,64,118);paint.needsUpdate=true}
  if(!stamp.naturalWidth)stamp.addEventListener('load',finish,{once:true})
  const m=new T.MeshBasicMaterial({map:paint,toneMapped:false})
  m.addEventListener('dispose',()=>{stamp.removeEventListener('load',finish);paint.dispose()})
  const mark=new T.Mesh(new T.PlaneGeometry(width,width),m)
  mark.position.set(x,y,z)
  mark.name='GEN tile'
  base.add(mark)
  return mark
}
