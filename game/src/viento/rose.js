import {T,group,shape,fix,halo,stroke,PI,cos,sin} from './craft.js'

// Each sepal cups a curved, slightly notched petal. The three whorls unfurl
// at different rates and wind towards a tight spiral in the centre.
const layers=[
  [6,.342,.157,0,[0xa61639,0xd42e42,0xf2494c,0xff8270]],
  [5,.254,.222,.62,[0x9b103c,0xd82446,0xeb3855,0xff9c7b]],
  [3,.157,.284,.19,[0x9e1d40,0xc32042,0xe6324d,0xff8475]]
]
export function roseHead(parent){
  const bud=group(parent),rings=[]
  bud.name='One rose'
  for(const [count,r,h,offset,colours] of layers){
    const band=group(bud),positions=[],rgb=[]
    const pigments=colours.map(c=>new T.Color(c).toArray())
    for(let j=0;j<count;j++){
      const a=j*2*PI/count+offset
      const point=(u,v)=>{
        const theta=a+u*(1.2-.16*(1-v))*PI/count+.39*v
        const d=r*(.064+v*(1-.137*u*u)-.089*v**4)*(1+.04*cos(3*a))
        const l=h*(.06+1.072*v-.117*u*u*v-.13*v**6+.206*u*v)
        return [d*cos(theta),d*sin(theta),l+.019*cos(3.14*u)*sin(v*PI)]
      }
      for(let p=0;p<8;p++)for(let q=0;q<4;q++){
        const u=p/4-1,v=[0,.36,.75,.926,1]
        const a=point(u,v[q]),b=point(u+.25,v[q]),d=point(u,v[q+1]),e=point(u+.25,v[q+1])
        positions.push(...a,...b,...d,...b,...e,...d)
        for(let i=0;i<6;i++)rgb.push(...pigments[q])
      }
    }
    const mesh=new T.BufferGeometry()
    mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    mesh.computeVertexNormals()
    shape(band,mesh,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83}),0,0,0)
    rings.push(band)
  }
  const core=group(bud)
  const arc=Array.from({length:28},(_,j)=>{
    const u=j/27,a=PI*4*u,d=.008+u*.087
    return [cos(a)*d,sin(a)*d,.247-.022*u]
  })
  stroke(core,0xffaf81,arc,.012);fix(core)
  const light=halo(bud,0xff635e,.94,0,0,-.056,.09)
  return open=>{
    for(const [i,layer] of rings.entries()){
      const n=Math.max(0,Math.min(1,(open-i*.084)/.83))
      const a=.39+i*.076+(.61-i*.076)*n
      layer.scale.set(a,a,.99-.12*n)
      layer.rotation.z=(1-n)*(.37+i*.159)
    }
    core.scale.setScalar(.53+.47*open)
    light.material.opacity=.055+.165*open
  }
}
