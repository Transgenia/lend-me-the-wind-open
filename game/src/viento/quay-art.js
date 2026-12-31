import {piece} from '../oficios/pieces.js'
import {kilnMark} from './maker-tile.js'
import {baker} from '../neighbours.js'
import {breadCue} from './home-cues.js'
import {firstBreeze} from './first-breeze.js'
import {T,V,group,box,blob,link,flat,disc,ring,halo,fix,pot,lantern,house,ivory,honey,ice,gold,sun,wood,jade,clay,PI,sin,cos} from './craft.js'
import {mark} from './ink.js'
import {fadeAt} from './mooring.js'

// Fixtures are tied to the very same longitudes as their controls. No new
// camera, duplicate street or scene load is needed for any of the four tasks.
function washing(globe,point,update){
 const rig=point(globe,8,0,-.925),fixed=group(rig)
 for(const d of [-1,1]){
    link(fixed,wood,[1.36*d,-.08,0],[1.36*d,1.876,0],.046)
    blob(fixed,honey,d*1.36,1.875,0,.084,.095,.084)
 }
 link(fixed,wood,[-1.36,1.74,0],[1.36,1.74,0],.023)
 ring(fixed,honey,-.96,1.683,.068,.114,.033)
 fix(fixed)
 const sheet=new T.Mesh(new T.PlaneGeometry(1,1,20,13),new T.MeshStandardMaterial({color:0xffe9c6,roughness:.84,side:T.DoubleSide}))
 sheet.frustumCulled=false;rig.add(sheet)
 const pos=sheet.geometry.attributes.position,uv=sheet.geometry.attributes.uv
 const grip=group(rig,-.96,.747,.11)
 const cord=disc(grip,wood,0,.426,0,.013,.871,.013,6)
 blob(grip,honey,0,0,0,.071,.111,.071)
 const glow=halo(grip,0xffcd65,.89,0,.031,0,.54)
 const folds=[]
 for(let k=0;k<3;k++)folds.push(box(rig,k===0?0xed9f4e:0x47a497,-.323+.531*k,1.755,.058,.058,.14,.061))
 const goods=point(globe,8,2.67,-.24)
 const counter=point(globe,8,3.57,-.05),serve=baker(counter,true)
 const stand=group(goods)
 box(stand,0x874139,0,.322,0,1.32,.64,.555)
 box(stand,0xffdb8c,0,.66,.045,1.46,.067,.62)
 box(stand,0x563140,0,.319,.287,.98,.465,.055)
 const basket=piece(stand,'panera',.304,.694,.014,.518,-.22)
 for(let j=0;j<(basket?3:6);j++){
    const x=(j-2.5)*.196
    blob(stand,0xf4ad56,x,.757,0,.102,.096,.18)
    for(let n=0;n<3;n++)box(stand,0xffdea0,x,.838,(n-1)*.072,.089,.013,.021).rotation.y=-.24
 }
 for(const side of [-1,1])link(stand,wood,[side*.663,0,-.23],[side*.663,1.79,-.23],.032)
 for(let j=0;j<8;j++){
    const x=(j-3.5)*.187,m=j%2?clay:ivory
    box(stand,m,x,1.643,0,.185,.056,.766).rotation.x=.333
    box(stand,m,x,1.475,.36,.184,.159,.043)
    blob(stand,m,x,1.41,.36,.094,.069,.035)
 }
 fix(stand)
 kilnMark(goods,-.567,.328,.337,.184)
 const warmth=halo(goods,0xffb05a,2.24,0,.43,.376,.08)
 // Let the dark rim and cuts in the bread stay visible through the glow.
 const breadGlow=group(goods,0,.318,.338)
 box(breadGlow,0xa84d25,0,0,0,.865,.312,.019)
 box(breadGlow,0x602e22,0,.004,.011,.806,.236,.013)
 for(const x of [-.245,0,.245]){
   blob(breadGlow,0xe79541,x,-.017,.027,.106,.068,.054)
   for(const n of [-1,0,1])box(breadGlow,ivory,x+n*.043,.016,.072,.012,.042,.012).rotation.z=-.29
 }
 box(breadGlow,honey,0,-.091,.057,.777,.023,.047)
 fix(breadGlow)
 const vapor=[]
 for(let k=0;k<4;k++)vapor.push(halo(goods,0xffebba,.45,0,1,.12,.1))
 const mill=point(globe,8,-3.28,.22)
 const lanternGlow=halo(mill,0xffd367,2.66,.335,1.058,-.478,.04)
 update.push((r,t)=>{
    const d=r.quay?.d
    if(!d)return
    const free=d.freed?1:0,pull=d.pull||0,loose=d.slack||0
    const width=.46+1.16*free+.541*loose+.62*pull
    for(let j=0;j<pos.count;j++){
       const u=uv.getX(j),v=1-uv.getY(j)
       const push=v*(.047+.217*free)*sin(2.37*t+u*5+v)
       pos.setXYZ(j,-.756+width*u+push*.49,1.713-v*(.713+.27*free)+push*.21-.125*loose*sin(PI*u),.032+push+.05*sin(15*u+t*.7))
    }
    pos.needsUpdate=true;sheet.geometry.computeVertexNormals()
    grip.position.y=.748+.34*loose-.545*pull
    cord.scale.y=(1.683-grip.position.y)/.871
    cord.position.y=cord.scale.y*.435
    glow.material.opacity=d.windMask===3?.07:.48+.27*sin(3*t)
    const cue=breadCue(r,t)
    serve(cue,cue.hand)
    const {mill:turning,baker:hot,heat}=firstBreeze(r.quay)
    breadGlow.visible=hot
    breadGlow.scale.x=.42+.58*heat
    warmth.material.opacity=.055+heat*(.248+.034*sin(2*t))
    lanternGlow.material.opacity=turning?.86+.13*cos(t*2):.03
    vapor.forEach((g,j)=>{
       const u=(j/4+t*.55)%1
       g.position.set(-.36+.195*j+.113*sin(u*4+j),.77+.87*u,.123)
       g.material.opacity=.29*heat*sin(PI*u)
    })
 })
}

function mirrorQuay(globe,point,update){
 const center=point(globe,7,0,-.919)
 const parchment=document.createElement('canvas');parchment.width=580;parchment.height=348
 const c=parchment.getContext('2d')
 c.fillStyle='#ffe8aa';c.fillRect(0,0,580,348);c.strokeStyle='#ae6c42';c.lineWidth=4;c.strokeRect(6,6,568,336)
 c.fillStyle='#65353a';c.font='italic 44px Georgia';c.fillText('Tepic',26,63)
 for(let j=0;j<7;j++){
   const x=61+j*77,y=167+31*cos(j*1.438)
   c.beginPath();c.moveTo(x-27,y);c.lineTo(x,y-24);c.lineTo(x+27,y);c.lineTo(x+27,y+40);c.lineTo(x-27,y+40);c.closePath();c.stroke()
   c.fillRect(x-13,y+13,9,11);c.fillRect(x+6,y+13,9,11)
 }
 mark(c,7,314,79,1.85,0)
 c.strokeStyle='#33847b';c.beginPath()
 for(let i=0;i<28;i++)c.lineTo(15+20*i,264+13*sin(i*.44))
 c.stroke()
 const tex=new T.CanvasTexture(parchment);tex.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.82})
 mat.addEventListener('dispose',()=>tex.dispose())
 const map=new T.Mesh(new T.PlaneGeometry(2.066,1.231),mat)
 map.position.set(0,1.32,.033);center.add(map)
 for(const x of [-1.176,1.176])link(center,wood,[x,0,0],[x,2.08,0],.041)
 link(center,honey,[-1.185,1.963,0],[1.185,1.963,0],.037)
 const mirrors=[]
 for(const side of [-1,1]){
   const base=point(globe,7,3.28*side,-.14)
   disc(base,wood,0,.51,0,.075,1.02,.101,10)
   disc(base,honey,0,.106,0,.21,.19,.257,16)
   if(side===-1)kilnMark(base,0,.28,.111,.151)
   const head=group(base,0,1.179,0)
   ring(head,honey,0,0,0,.405,.043,36)
   disc(head,side===1?sun:ice,0,0,.005,.374,.071,.374,36).rotation.x=PI/2
   for(let k=0;k<4;k++){
      const a=k*PI/2
      blob(head,ivory,.396*cos(a),.396*sin(a),.03,.043,.043,.043)
   }
   const mote=halo(head,side<0?0x5bffff:0xffcc74,1.812,0,0,.14,.32)
   const glow=halo(center,side<0?0x51f5ff:0xffcc71,1.422,.72*side,1.392,.188,.48)
   const line=new T.Mesh(new T.CylinderGeometry(.015,.006,1,7),new T.MeshBasicMaterial({color:side<0?0x86fefe:0xffe489,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
   line.frustumCulled=false;globe.add(line)
   mirrors.push({side,head,line,mote,glow})
 }
 const stars=[-1,0,1].map((x,j)=>{
    const g=group(center,.65*x,1.291,.152)
    const ball=new T.Mesh(new T.OctahedronGeometry(.077),j===1?ice:sun)
    g.add(ball);halo(g,0xffc14a,.981,0,0,0,.88);return g
 })
 const from=V(),to=V(),axis=V(),up=V(0,1,0)
 update.push((r,t)=>{
    const d=r.quay?.d
    if(!d)return
    map.scale.x=.182+.818*d.light
    for(const {side,head,line,mote,glow} of mirrors){
       const on=d.lensMask&(side===-1?1:2),turn=d.phase==='lens'&&d.lensSide===side
       const a=on?side*.63:turn?d.aim:0
       head.rotation.y=-side*.47+.24*a;head.rotation.z=1.2*a
       const strength=on?.85:turn?.63:.115
       mote.material.opacity=.184+strength*.641
       line.material.opacity=strength
       glow.material.opacity=strength
       glow.position.set(side*(.104+d.light*.54),1.47+side*(a-side*.63)*1.48,.117)
       head.getWorldPosition(from);globe.worldToLocal(from)
       glow.getWorldPosition(to);globe.worldToLocal(to)
       axis.copy(to).sub(from)
       line.position.lerpVectors(from,to,.5);line.scale.y=axis.length();line.quaternion.setFromUnitVectors(up,axis.normalize())
    }
    stars.forEach((star,j)=>{
       const shot=r.cinematic
       star.visible=d.light>.65
       const u=shot?.kind==='glass'?fadeAt(shot.u,.11+.071*j,.85):shot?.kind==='leave'?1:0
       const bank=d.firstGift===2?1:-1
       const q=shot?.kind==='leave'?shot.u:0
       star.position.set((j-1)*(.65+.911*u)*bank,1.222+u*1.121+.09*sin(t*2+j)+q*3,.119+u*1.835+q*.56)
       star.rotation.y=t+j
    })
 })
}
export function fixtures(globe,i,point,animate){
 if(i===8)washing(globe,point,animate)
 if(i===7)mirrorQuay(globe,point,animate)
}
