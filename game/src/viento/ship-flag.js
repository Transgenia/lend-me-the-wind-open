import {group,link,box,wood,clay,ivory,fix} from './craft.js'

// Both sets use the same little streamer on the back of the sail.
export function shipFlag(hull){
  const flag=group(hull)
  flag.name='Sail flag'
  link(flag,wood,[0,.62,-.39],[0,1.885,-.39],.013)
  for(let j=0;j<4;j++)box(flag,j%2?clay:ivory,-.19,1.822-j*.071,-.39,.374,.077,.014)
  fix(flag)
  flag.scale.setScalar(1/11.4)
  return flag
}
