import {T,group,shape,box,blob,rod,link,tri,stone,pot,fix,halo,wood,honey,clay,ivory,jade,sun,PI,sin,cos} from '../craft.js'

const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const shortest=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))

function balcony(root,compact){
  const fixed=group(root),flowers=[]
  box(fixed,0x92595a,0,.72,-.42,1.85,1.43,.28)
  box(fixed,0xb76d56,0,1.49,-.42,1.97,.16,.34)
  box(fixed,0x724751,0,.18,-.21,2.16,.22,.61)
  for(const x of [-.86,.86]){
    box(fixed,0x573f4a,x,.89,-.13,.13,1.22,.32)
    box(fixed,0xe5b578,x-.03,1.52,-.12,.28,.12,.39)
    link(fixed,0xe2bc89,[x-.07,.31,.28],[x-.07,1.31,.28],.023,.019,5)
    link(fixed,0xe2bc89,[x+.07,.31,.28],[x+.07,1.31,.28],.023,.019,5)
  }
  for(let j=0;j<5;j++){
    const x=-.69+j*.345
    box(fixed,j%2?0x6f4448:0x74484a,x,1.11,.26,.052,.46,.075)
    link(fixed,0xc29266,[x-.14,1.31,.29],[x+.14,1.31,.29],.015,.011,5)
  }
  box(fixed,0x67424a,-.39,.7,-.251,.51,.92,.05)
  box(fixed,0xffd88d,-.39,.7,-.218,.37,.75,.018)
  box(fixed,0x764650,.44,1.03,-.245,.52,.51,.05)
  box(fixed,0x73b7b2,.44,1.03,-.208,.38,.38,.018)
  link(fixed,wood,[.44,1.3,-.187],[.44,.76,-.187],.015,.01,5)
  for(const x of [-.77,.77])pot(fixed,x,.24,.39,.42,true)
  link(fixed,wood,[-1.03,1.82,-.07],[1.03,1.82,-.07],.017,.012,6)
  for(let j=0;j<5;j++){
    const x=-.8+j*.4
    link(fixed,wood,[x,1.82,-.07],[x,1.71,-.07],.009,.007,4)
  }
  fix(fixed)
  const clothRoot=group(root,-.03,1.77,.11)
  const width=1.48,height=.79,cols=compact?8:14,rows=compact?7:10
  const geo=new T.PlaneGeometry(width,height,cols,rows),uv=geo.attributes.uv
  const material=new T.MeshStandardMaterial({color:0xf0e2c3,roughness:.88,side:T.DoubleSide,transparent:true,depthWrite:false})
  const sheet=new T.Mesh(geo,material);sheet.position.y=-height*.5;clothRoot.add(sheet)
  // A narrow painted hem and its pins remain fixed at the clothesline.
  for(let j=0;j<4;j++)blob(clothRoot,0xd69b68,-.56+j*.37,.012,.115,.018,.026,.018)
  const catchPin=box(root,0x7d5147,.78,1.22,.32,.08,.27,.11)
  const pinWarm=halo(root,0xffcb74,.67,.78,1.24,.37,.12)
  return ({t,k,q,still})=>{
    const arrival=.25+.75*smooth(k),catching=smooth(q,.56,.99),wind=still?0:sin(t*2.1)*.5+sin(t*3.3+.4)*.24
    for(let j=0;j<geo.attributes.position.count;j++){
      const u=uv.getX(j),v=1-uv.getY(j),edge=Math.sin(PI*u),lift=catching*(.64*v*v)
      const gust=wind*Math.sin(PI*q)*edge*v*.34
      const x0=(u-.5)*width
      const y0=-v*height+lift+gust*.18
      const z0=.01+edge*v*(wind*.14*Math.sin(t*1.8+u*5)*(1-catching*.55)+catching*.045)
      geo.attributes.position.setXYZ(j,x0+gust+catching*v*.17,y0,z0)
    }
    geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()
    material.opacity=arrival
    catchPin.visible=q>.45
    pinWarm.material.opacity=catching*.62
  }
}

function mill(root,compact){
  const fixed=group(root)
  // A small stone drum sits on a pitched terracotta tower.
  const tower=shape(fixed,new T.CylinderGeometry(.39,.57,1.46,compact?7:10),0x875457,0,.78,-.12)
  tower.rotation.z=.035
  box(fixed,0x69444b,0,.11,-.12,1.13,.22,.76)
  box(fixed,0x9e5b48,0,1.47,-.12,1.2,.19,.82)
  const roof=shape(fixed,new T.ConeGeometry(.71,.5,8),0xb5583d,0,1.78,-.12)
  roof.rotation.y=PI/8
  for(const x of [-.23,.23]){
    box(fixed,0x5b3e49,x,.79,.29,.24,.55,.045)
    box(fixed,0xffd27c,x,.79,.322,.17,.4,.016)
  }
  box(fixed,0x573e48,0,.47,.292,.28,.72,.05)
  box(fixed,0x377d7f,0,.47,.329,.2,.55,.016)
  for(let j=-2;j<=2;j++){
    const x=j*.19
    link(fixed,0xd59965,[x,1.91,-.1],[x,2.17,-.1],.025,.02,5)
  }
  fix(fixed)
  const rotor=group(root,0,1.54,.425),blades=group(rotor)
  for(let j=0;j<4;j++){
    const vane=group(blades);vane.rotation.z=j*PI/2
    link(vane,0x674249,[0,0,0],[0,.52,0],.041,.029,6)
    box(vane,j%2?0xf0d4a0:0xd17a50,0,.36,.016,.26,.41,.03)
    tri(vane,0x8e5148,-.13,.53,.018,.13,.53,.018,0,.67,.018)
    box(vane,0x6c4649,-.06,.43,.039,.017,.28,.014)
  }
  stone(rotor,0xf0c478,0,0,.06,.13,.13,.085)
  fix(blades)
  const cap=halo(rotor,0xffca72,.73,0,0,.12,.24)
  return ({t,k,q,still})=>{
    const time=still?0:t,target=-PI/4,spin=time*.64+.2*sin(time*.31)
    blades.rotation.z=spin+shortest(spin,target)*smooth(q)
    cap.material.opacity=.18+.12*k+.34*q+.06*sin(time*2)
  }
}

export function build(root,side,compact){
  if(side<0)return balcony(root,compact)
  return mill(root,compact)
}
