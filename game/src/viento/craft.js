import {piece} from '../oficios/pieces.js'
// The courtyard materials, characters and folds are shared with the first journey.
import * as T from 'three'
import {V,box,blob,group,shape,rod,tri,bake,halo,seeded,lit} from '../art.js'
export {T,V,box,blob,group,shape,rod,tri,bake,halo,seeded,lit}
export const {sin,cos,PI}=Math, tau=2*PI
export const dark=0x302139,wood=0x763c31,clay=0xd75437,honey=0xfab447,ivory=0xffe5b6,
 jade=0x138880,blue=0x30527b,petal=0xb48bf4,leaf=0x26604a
export const gold=lit(0xffd77a),sun=lit(0xfff3ba),ice=lit(0x97fff2),rose=lit(0xff8772)
export function fix(g){
  bake(g)
  return g
}
export function link(p,c,a,b,r,r2=r,n=7){
  return rod(p,c,V(...a),V(...b),r,r2,n)
}
export function disc(p,c,x,y,z,r,h,r0=r,n=48){
  return shape(p,new T.CylinderGeometry(r,r0,h,n),c,x,y,z)
}
export function ring(p,c,x,y,z,r,w,n=48){
  return shape(p,new T.TorusGeometry(r,w,6,n),c,x,y,z)
}
export function flat(p,c,x,y,z,r,w,n){const m=ring(p,c,x,y,z,r,w,n);m.rotation.x=PI/2;return m}
export function stroke(p,c,pts,w=.014){
  return shape(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),Math.max(10,pts.length*2),w,5),c,0,0,0)
}
const gem=new T.IcosahedronGeometry(1,0)
export const stone=(p,c,...a)=>shape(p,gem,c,...a)
export function star(p,c,x,y,z,r=.1){
  const s=group(p,x,y,z)
  for(let j=0;j<4;j++){
    const a=j*PI/2
    tri(s,c,r*cos(a),r*sin(a),0,.17*r*cos(a+.78),.17*r*sin(a+.78),0,.17*r*cos(a-.78),.17*r*sin(a-.78),0)
  }
  return s
}
export function lantern(p,x,y,z,size=1,detailed=true){
  const g=group(p,x,y,z);g.scale.setScalar(size)
  disc(g,wood,0,.11,0,.013,.25,.02,7)
  if(!detailed||size<.96||!piece(g,'farol',0,.175,0,.394,.13)){
    disc(g,gold,0,.33,0,.095,.215,.068,8)
    disc(g,dark,0,.48,0,.024,.1,.128,6)
    disc(g,wood,0,.218,0,.092,.035,.089,8)
    for(const k of [-1,1])box(g,wood,k*.065,.335,.05,.012,.2,.016)
  }
  halo(g,0xff942d,1.4,0,.33,.05,.7)
  return g
}
export function pot(p,x,y,z,scale=1,flowers=false,detailed=true){
  const g=group(p,x,y,z);g.scale.setScalar(scale)
  if(!detailed||scale<.78||!piece(g,'maceta',0,0,0,.387,x+z)){
    disc(g,clay,0,.135,0,.18,.27,.108,10)
    disc(g,honey,0,.25,0,.195,.05,.195,10)
    disc(g,dark,0,.278,0,.16,.016,.16,10)
  }
  for(let j=0;j<10;j++){
    const a=j*2.4,h=.25+.16*sin(j*.79)
    const b=stone(g,[0x008578,0x45805a,0x71a94d][j%3],.12*cos(a),.34+h*.35,.12*sin(a),.048,h*.62,.068)
    b.rotation.order='YXZ';b.rotation.y=PI/2-a;b.rotation.x=.4+(j%4)*.24
    if(flowers&&j%2===0)stone(g,j%3?0xff7139:0xffbd3e,.195*cos(a),.355+h*.85,.195*sin(a),.091,.095,.092)
  }
}
export function tree(p,x,y,z,h,flower=false,seed=13){
  const rnd=seeded(seed),g=group(p,x,y,z);g.scale.setScalar(h)
  const bark=0x573744
  link(g,bark,[0,0,0],[-.066,.43,.015],.092,.054)
  for(let j=0;j<8;j++){
    const a=j*2.4,s=.11+.25*rnd(),a1=[-.066,.37+.03*rnd(),.014],b=[cos(a)*s*.65,.48+.16*rnd(),sin(a)*s*.65],d=[cos(a)*s,.65+.28*rnd(),sin(a)*s]
    link(g,bark,a1,b,.044,.028);link(g,bark,b,d,.032,.017)
    const palette=flower?[0x583989,0x8562d5,0xaf82ea,0xd29af6,0xf3a7fe]:[0x114353,0x145e5a,0x328160,0x69944e,0x9dbb59]
    for(let k=0;k<(flower?21:9);k++){
      const r=.055+rnd()*.1,dy=(rnd()-.42)*.215
      const col=palette[Math.min(4,Math.max(0,Math.floor(1.75+dy*14+rnd())))]
      stone(g,col,d[0]+(rnd()-.5)*.32,d[1]+dy,d[2]+(rnd()-.5)*.33,r,r*.84,r).rotation.y=a
    }
  }
  return g
}
export function arch(p,x,y,z,w,h,c=ivory){
  const g=group(p,x,y,z),r=w*.5,t=.12
  for(const k of [-1,1]){
    box(g,c,k*(r+.065),(h-r)/2,0,t*1.2,h-r,.28)
    for(const py of [.09,h-r])box(g,c,k*(r+.065),py,0,.24,.135,.35)
  }
  for(let j=0;j<19;j++){
    const a=PI*(j+.5)/19
    box(g,j===9?honey:c,(r+.062)*cos(a),h-r+(r+.062)*sin(a),0,.138,(r+.09)*PI/19,.29).rotation.z=a
  }
  return g
}
export function house(p,x,y,z,w,h,color,yaw=0){
  const g=group(p,x,y,z);g.rotation.y=yaw
  const d=w*.78
  box(g,color,0,h*.5,0,w,h,d)
  box(g,wood,0,.08,0,w+.03,.16,d+.03)
  box(g,wood,0,h-.039,0,w+.066,.057,d+.077)
  box(g,0xffc475,0,h-.088,d*.5,.99*w,.038,.047)
  const count=Math.max(1,Math.floor(w/.39))
  for(let i=0;i<count;i++){
    const u=(i+.5-count/2)*w/count,v=h*.61
    box(g,dark,u,v,d*.5,.235,.4,.056)
    box(g,0xffbd58,u,v,d*.5+.035,.18,.35,.027)
    box(g,wood,u,v,d*.5+.053,.02,.35,.02)
    box(g,wood,u,v+.036,d*.5+.053,.2,.022,.02)
    box(g,ivory,u,v-.21,d*.5+.047,.268,.043,.101)
    box(g,wood,u,v+.215,d*.5+.047,.276,.043,.093)
    box(g,0xffc77f,u,v+.238,d*.5+.056,.305,.022,.084)
    for(const k of [-1,1])box(g,0x944537,u+k*.134,v-.239,d*.5+.036,.041,.074,.08)
  }
  for(const k of [-1,1]){
    const roof=group(g,0,h+.1,k*d*.27);roof.rotation.x=k*.43
    box(roof,clay,0,0,0,w+.21,.097,d*.69)
    for(let j=0;j<w*8+1;j++){
      const a=j*.125-w*.5
      link(roof,j%2?0xcb472d:0xe86a37,[a,.04,-d*.348],[a,.04,d*.348],.047,.047,6)
    }
  }
  link(g,0x99432b,[-w*.5-.12,h+.13+d*.137,0],[w*.5+.12,h+.13+d*.137,0],.065)
  return g
}
export function fiesta(p,a,b,dip=.45,n=11){
  const cols=[0xee5744,0xffad26,0x06b09b,0xff79a6,0xffe197]
  const point=t=>a.map((v,i)=>v+(b[i]-v)*t-(i===1?dip*sin(PI*t):0))
  stroke(p,wood,Array.from({length:9},(_,j)=>point(j/8)),.012)
  for(let j=0;j<n;j++){
    const g=group(p,...point((j+.5)/n));g.rotation.z=(j/n-.5)*.55
    const w=Math.min(.25,Math.abs(b[0]-a[0])/n*.82),c=cols[j%5]
    box(g,c,0,-w*.52,0,w,w,.013)
    for(const k of [-1,0,1])tri(g,c,w*(k/3-.165),-w,0,w*(k/3+.165),-w,0,k*w/3,-1.24*w,0)
    box(g,ivory,0,-w*.53,.012,w*.28,w*.28,.008).rotation.z=.785
  }
}
export function kite(p,x,y,z,scale=1,c=0xeb483e){
  const g=group(p,x,y,z);g.scale.setScalar(scale)
  for(const k of [-1,1]){
    tri(g,k>0?c:ivory,0,.51,0,k*.42,.08,0,0,.08,.075)
    tri(g,k>0?honey:c,k*.42,.08,0,0,-.55,0,0,.08,.075)
    link(g,wood,[0,.51,.01],[.42*k,.08,.01],.014)
    link(g,wood,[0,-.55,.01],[.42*k,.08,.01],.014)
  }
  link(g,wood,[0,.53,.021],[0,-.56,.021],.013)
  box(g,ivory,0,.08,.085,.128,.128,.02).rotation.z=.785
  const tail=group(g,0,-.54,0)
  stroke(tail,ivory,[[0,0,0],[.02,-.25,0],[-.17,-.51,0],[-.12,-.88,0]],.012)
  for(let j=0;j<3;j++)for(const k of [-1,1]){
    const u=[.02,-.065,-.171][j],v=-.2-.204*j
    tri(tail,[c,jade,honey][j],u,v,0,u+.12*k,v+.067,0,u+.12*k,v-.067,0)
  }
  fix(tail);tail.removeFromParent();fix(g);g.add(tail);return {g,tail}
}
