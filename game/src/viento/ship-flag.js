import {T,group,link,wood,clay,ivory,honey,blob,fix,PI,sin,cos} from './craft.js'

// A sewn edge holds the four stripes to one pole. Integrate the same
// length of cloth at each step so the free edge never stretches.
export function shipFlag(hull){
  const flag=group(hull)
  flag.name='Sail flag'
  link(flag,wood,[0,.62,-.39],[0,1.885,-.39],.013)
  blob(flag,honey,0,1.893,-.39,.027,.026,.027)
  fix(flag)
  flag.scale.setScalar(1/11.4)
  const n=12,stride=(n+1)*2
  const fabric=new T.BufferGeometry(),index=[],colors=[]
  for(let j=0;j<4;j++){
    const dye=new T.Color(j%2?clay:ivory)
    for(let i=0;i<=n;i++){
      const k=j*stride+i*2
      colors.push(...dye.toArray(),...dye.toArray())
      if(i<n)index.push(k,k+1,k+2,k+2,k+1,k+3)
    }
  }
  const pos=new T.BufferAttribute(new Float32Array(colors.length),3).setUsage(T.DynamicDrawUsage)
  fabric.setAttribute('position',pos)
  fabric.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  fabric.setIndex(index)
  const cloth=new T.Mesh(fabric,new T.MeshLambertMaterial({
    side:T.DoubleSide,vertexColors:true,emissive:0x471c0e
  }))
  cloth.frustumCulled=false
  flag.add(cloth)
  function flutter(t){
    flag.rotation.x=.056*sin(t*2.3)
    let x=0,z=-.39
    for(let i=0;i<=n;i++){
      const u=i/n,phase=2.38*PI*u-4.4*t
      const angle=(.14+.44*u)*sin(phase)+.12*sin(t*1.9)
      const y=1.86+u*(.029*sin(phase-.5)+.014*cos(2*t))
      for(let j=0;j<4;j++)for(let b=0;b<2;b++){
        const v=(j+b)*.071
        pos.setXYZ(j*stride+i*2+b,x+v*u*.064,y-v,z+v*u*.128*sin(phase+.35))
      }
      x-=cos(angle)*.395/n;z+=sin(angle)*.395/n
    }
    pos.needsUpdate=true
    fabric.computeVertexNormals()
  }
  flutter(0)
  return {flag,flutter}
}
