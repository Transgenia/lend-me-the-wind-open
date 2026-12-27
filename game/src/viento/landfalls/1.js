import {T,group,shape,box,stone,disc,link,stroke,fix,halo,wood,honey,jade,ivory,PI,sin,cos} from '../craft.js'
import {solo,choir,glass,tissue,tilt,flash} from './1-paper.js'
const bracket=b=>b.s>.8?.151:.291

// Jewel-cut fanlight. The two colours on each pane meet along a diagonal
// and keep the glass legible even against the orange part of the sky.
function fan(root,stonework,b){
  const {x,y,r,hit}=b,wide=r>.4,n=wide?9:5
  const points=[],colors=[],ink=new T.Color()
  const vertex=(a,d,v)=>{
    points.push(d*cos(a),d*sin(a),.018)
    colors.push(ink.r*v,ink.g*v,ink.b*v)
  }
  for(let j=0;j<n;j++){
    const a=PI*j/n,m=PI*(j+.5)/n,z=PI*(j+1)/n
    const rr=r-.018
    ink.set(glass[(j+(wide?0:2))%glass.length])
    vertex(a,0,1.15);vertex(a,rr,.74);vertex(m,rr,1.07)
    vertex(m,rr,.91);vertex(z,rr,.61);vertex(a,0,1.12)
    link(stonework,wood,[x,y,.034],[x+rr*cos(a),y+rr*sin(a),.034],wide?.011:.007)
    const blocks=wide?2:1
    for(let k=0;k<blocks;k++){
      const angle=a+(k+.5)*(z-a)/blocks
      const tint=j===(n>>1)?honey:(j+k)%2?ivory:0xf0bd84
      const u=x+r*cos(angle),v=y+r*sin(angle)
      box(stonework,tint,u,v,0,wide?.134:.092,r*(z-a)/blocks*1.035,.187).rotation.z=angle
    }
  }
  box(stonework,wood,x,y,.013,2*r+.052,.073,.181)
  box(stonework,honey,x,y+.025,.108,2*r,.021,.025)
  // The little bells hang farther out so their lips clear the narrow piers.
  link(stonework,wood,[x,y,.078],[x,y,bracket(b)],.038,.029)
  stone(stonework,honey,x,y,bracket(b),.048,.041,.044)
  stone(stonework,0xf4a13c,x,y+r,.101,.074,.087,.026)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const mat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide})
  shape(root,geo,mat,x,y,0)
  return (k,q,still)=>mat.color.setScalar(.67+.18*k+.29*q+.83*flash(hit,q,still))
}

function archway(parent,row,span){
  for(let i=0;i<=row.length;i++){
    const x=span*(2*i/row.length-1),outer=i===0||i===row.length
    const y=Math.max(row[Math.max(0,i-1)].y,row[Math.min(i,row.length-1)].y)
    link(parent,ivory,[x,.428,0],[x,y,0],.067,.058,8)
    link(parent,0xd2915a,[x-.023,.5,.055],[x-.023,y-.06,.055],.012)
    for(const h of [.482,y-.043]){
      box(parent,wood,x,h,0,.166,.094,.195)
      box(parent,honey,x,h+.032,0,.184,.032,.211)
    }
    stone(parent,jade,x,.319,0,.089,.143,.09)
    stone(parent,0x7ad6b9,x,.31,.07,.045,.068,.021)
    if(outer){
      link(parent,wood,[x,.262,0],[x,.138,0],.012)
      stone(parent,honey,x,.143,0,.045,.086,.048)
    }
  }
  if(row.length===1)stone(parent,jade,0,2.156,.046,.077,.098,.079)
  else{
    box(parent,wood,0,1.958,0,.379,.115,.198)
    box(parent,0xd96539,0,2.012,0,.487,.067,.25)
    stone(parent,0x196c6a,0,2.094,.03,.178,.14,.14)
    stone(parent,honey,0,2.094,.151,.082,.081,.026)
  }
}

function cutPaper(root,span){
  const cord=group(root,0,.491,-.014),n=span>.8?9:7
  const sheet=new T.Shape()
  sheet.moveTo(-.5,0);sheet.lineTo(.5,0);sheet.lineTo(.5,-1);sheet.lineTo(.2,-.86)
  sheet.lineTo(0,-1.12);sheet.lineTo(-.2,-.86);sheet.lineTo(-.5,-1);sheet.closePath()
  const hole=new T.Path()
  hole.moveTo(0,-.18);hole.lineTo(-.21,-.44);hole.lineTo(0,-.73);hole.lineTo(.21,-.44);hole.closePath()
  sheet.holes.push(hole)
  const paper=new T.ShapeGeometry(sheet)
  const curve=u=>[span*(2*u-1),-.52*u*(1-u),0]
  stroke(cord,wood,Array.from({length:11},(_,i)=>curve(i/10)),.009)
  for(let j=0;j<n;j++){
    const u=(j+.5)/n
    shape(cord,paper,parseInt(tissue[j%7].slice(1),16),...curve(u),span*1.62/n,.185,1).rotation.z=.186*(2*u-1)
  }
  return fix(cord)
}

function bell(root,b,compact){
  const pivot=group(root,b.x,b.y-.037,bracket(b))
  pivot.scale.setScalar(b.s)
  const shell=group(pivot),tongue=group(pivot,0,-.31,0)
  const sides=compact?10:b.s>.8?20:14
  const profile=[[.325,-.755],[.414,-.742],[.408,-.681],[.311,-.591],[.266,-.508],
    [.221,-.258],[.156,-.153],[.067,-.115],[.051,-.014],[0,0]]
  shape(shell,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),sides),0xcf6a33)
  disc(shell,0x69323a,0,-.752,0,.36,.023,.352,sides)
  disc(shell,honey,0,-.706,0,.423,.042,.426,sides)
  disc(shell,0xffcb6d,0,-.281,0,.237,.034,.243,sides)
  disc(shell,wood,0,-.039,0,.083,.086,.051,8)
  stone(shell,0x874332,0,-.46,.256,.092,.127,.034)
  stone(shell,0x62d6b3,0,-.46,.288,.053,.092,.028)
  if(!compact){
    link(shell,0xffcb6f,[-.137,-.243,.179],[-.177,-.529,.213],.016,.026)
    for(const k of [-1,1])stone(shell,0xfdb349,k*.114,-.46,.224,.029,.049,.027)
  }
  link(tongue,wood,[0,0,0],[0,-.501,0],.019)
  stone(tongue,0x9e4526,0,-.512,0,.096,.105,.094)
  fix(shell);fix(tongue)
  const metal=shell.children.find(m=>m.isMesh).material
  metal.metalness=.17;metal.roughness=.49;metal.emissive.setHex(0xff772b)
  const glow=halo(pivot,0xffb945,.99,0,-.659,.13,.15)
  return (t,k,q,still)=>{
    const pulse=flash(b.hit,q,still),a=tilt(b,t,k,q,still)
    pivot.rotation.z=a
    tongue.rotation.z=-1.51*a
    metal.emissiveIntensity=.064+.088*q+.73*pulse
    glow.material.opacity=.16+.13*q+.6*pulse
  }
}

export function build(root,side,compact){
  const left=side<0,row=left?solo:choir,span=left?.73:.993
  const frame=group(root)
  archway(frame,row,span)
  const fans=row.map(b=>fan(root,frame,b))
  fix(frame)
  const cord=cutPaper(root,span)
  const bells=row.map(b=>bell(root,b,compact))
  return ({t,k,q,still})=>{
    cord.rotation.x=still?0:.14*sin(1.79*t+side)+.46*flash(left?.12:.55,q,false)
    for(let i=0;i<row.length;i++){
      fans[i](k,q,still);bells[i](t,k,q,still)
    }
  }
}
