import {T,V,group,shape,box,link,ring,stone,halo,tree,pot,lantern,fix,wood,ivory,clay,PI,sin,cos,seeded} from '../craft.js'
import {rooftopTabby} from '../tabby-space.js'
import {cast} from '../../art.js'

const plaster=0xcd6846,umber=0x6e3634,tiles=[0xcf5b3d,0xb84736,0xe26640,0xaf483d]
const bell=(time,width)=>Math.exp(-Math.pow(time/width,2))
const tapping=t=>Math.max(bell(t-.08,.115),bell(t-.4,.115))
function opening(root,side){
 const pane=group(root,1.23*side,0,0),g=group(pane)
 const colour=side===1?0x126967:0x244662
 // A recessed golden pane, divided only near the top so both faces are clear.
 const glass=new T.MeshStandardMaterial({color:0xffb957,emissive:0xff9838,emissiveIntensity:.42,roughness:.5})
 box(pane,glass,0,1.53,-.805,1.89,1.47,.058)
 for(let k=0;k<8;k++){
   const x=(k-3.5)*.223
   box(g,k%2?0xfabb75:0xf5ab68,x,.729,-.723,.218,.122,.075)
 }
 box(g,umber,0,1.956,-.716,1.838,.047,.052)
 box(g,umber,0,2.103,-.716,.052,.304,.061)
 for(const sign of [-1,1]){
   box(g,umber,sign*.93,1.505,-.015,.126,1.682,1.76)
   box(g,0xf7bb70,sign*.922,1.524,.89,.038,1.68,.074)
   box(g,colour,sign*.865,1.5,.813,.047,1.573,.088)
   box(g,0xffca89,sign*.965,2.26,.92,.249,.162,.219)
   box(g,ivory,sign*.946,.818,.947,.192,.102,.135)
   for(let k=0;k<4;k++){
     const edge=sign*(.72+k*.054)
     const veil=box(g,k%2?0xad4430:0xde6137,edge,1.56,-.591+.032*cos(k*PI),.093,1.412,.084)
     veil.rotation.z=-sign*.081
   }
   box(g,0xffc66c,sign*.756,1.332,-.516,.225,.095,.077)
 }
 box(g,0x6e3938,0,.709,.61,2.079,.127,1.08)
 box(g,0xfaad63,0,.783,.61,2.133,.065,1.15)
 box(g,ivory,0,.798,1.183,2.15,.047,.083)
 box(g,0xe97a47,0,2.364,.73,2.148,.139,.44)
 box(g,0xf7be7e,0,2.303,.977,2.13,.054,.099)
 for(let j=-3;j<=3;j++){
    const diamond=box(g,j%2?colour:ivory,j*.274,.57,1.004,.137,.137,.044)
    diamond.rotation.z=PI/4
 }
 const knock=group(pane,-side*.925,1.166,1.055)
 const echoes=[0,1].map(()=>{
   const material=new T.MeshBasicMaterial({color:0xfff7c9,transparent:true,depthWrite:false})
   return ring(knock,material,0,0,0,.15,.012,36)
 })
 const wash=halo(pane,0xffcf69,3,0,1.54,-.62,.21)
 fix(g)
 return (delay,still)=>{
   const answer=tapping(delay)
   glass.emissiveIntensity=.46+.72*answer
   wash.material.opacity=.24+.34*answer
   echoes.forEach((e,k)=>{
     const u=(delay-k*.32)/.76
     e.visible=!still&&u>=0&&u<=1
     if(e.visible){e.scale.setScalar(.47+u*1.33);e.material.opacity=.89*(1-u)}
   })
   return answer
 }
}
function house(root,compact,stamps,secret){
 const g=group(root),rnd=seeded(157)
 box(g,0x8e443b,0,1.27,-.97,5.36,2.63,.263)
 box(g,0x9f4b3b,0,.12,0,5.22,.33,1.95)
 box(g,plaster,0,.421,.83,5.28,.61,.286)
 box(g,0x683b3a,0,.14,.968,5.48,.21,.164)
 box(g,0xf7b16f,0,.31,.993,5.42,.054,.096)
 box(g,plaster,0,1.308,.39,.596,2.118,1.132)
 for(const side of [-1,1]){
   const x=side*2.398
   box(g,plaster,x,1.26,0,.52,2.5,1.929)
   box(g,0xebb277,x+side*.195,1.26,.969,.158,2.27,.13)
   for(let k=0;k<10;k++)box(g,k%2?0xc15a3b:0xde8255,side*(.064+.079*rnd()),.5+.181*k,.966,.207,.067,.018)
   lantern(g,x,.974,1.076,.912)
   const garden=tree(g,side*3.23,-.089,-.23,side===1?2.18:2.029,true,17+side*2)
   garden.rotation.z=side*.117
   pot(g,x,.071,1.31,1.114,true)
 }
 // Clay barrel tiles all fall in the same direction. A ridge joins them over
 // the two rooms. The folded map is pinned directly below the eaves.
 for(const sign of [-1,1]){
   const roof=group(g,0,2.786,sign*.61)
   roof.rotation.x=sign*.436
   box(roof,0x983f31,0,0,0,5.91,.122,1.47)
   for(let k=-17;k<=17;k++){
      const x=k*.166
      link(roof,tiles[(k+20)%4],[x,.054,-.743],[x,.054,.743],.087,.087,compact?6:10)
      if(sign>0)link(roof,0x883932,[x,.054,.744],[x,.054,.75],.053,.054,7)
   }
   for(let k=0;k<4;k++)box(roof,0xac4334,0,.123,-.691+.373*k,5.857,.023,.024)
 }
 box(g,wood,0,2.451,1.09,5.814,.114,.348)
 link(g,0xeb8956,[-2.976,3.14,0],[2.976,3.14,0],.102,.102)
 box(g,0xb25739,1.671,2.979,-.29,.37,.964,.389)
 box(g,0xf6a668,1.671,3.4,-.29,.463,.14,.461)
 box(g,0x6a3f32,0,2.419,1.322,2.776,.389,.075)
 stamps(root,0,2.423,1.367,2.692,.342)
 for(const x of [-1.315,1.315])stone(g,0xcf6a36,x,2.532,1.389,.042,.041,.031)
 // A path into the garden keeps the sill, bed of flowers and house on one ground plane.
 box(g,0x283f42,0,-.472,0,55,.801,25)
 for(let j=0;j<60;j++){
    const x=(rnd()-.5)*19,z=rnd()*6-2.24
    if(Math.abs(x)<2.7&&z<1.6)continue
    const r=.15+rnd()*.35
    stone(g,Math.abs(x)<.879?0xb58a70:j%2?0x285954:0x2f685a,x,-.037,z,r,.091,r*.72)
 }
 for(let j=-8;j<=8;j++){
   const x=j*.292
   if(Math.abs(x)<.81)continue
   stone(g,j%2?0x296353:0x427756,x,.054,1.19,.252,.135,.236)
   for(let k=0;k<5;k++)stone(g,k%2?0xf48660:0xffb957,x+.176*(rnd()-.5),.166+.091*rnd(),1.186+.16*rnd(),.052,.052,.056)
 }
 if(secret){
   for(const side of [-1,1])box(g,wood,side*.246,.167,1.409,.086,.413,.204)
   box(g,0xffc47b,0,.38,1.429,.728,.104,.389)
   for(let i=0;i<2;i++)stone(g,i?0xf4ae36:0xff8141,-.085+i*.17,.468,1.404,.126,.049,.059)
 }
 fix(g)
}
export function build(root,{compact,secret,stamps,tabby=false}){
 house(root,compact,stamps,secret)
 const panes=[opening(root,-1),opening(root,1)]
 const ledge=tabby?group(root,-1.775,.82,.997):null
 if(ledge)ledge.scale.setScalar(.878)
 const visitor=ledge?rooftopTabby(ledge,true):null
 const {lia,nico,hull,lamp}=cast(root,true)
 // The exchange happened at the canal. The fan stays on Lía’s side of the house.
 root.add(nico.fan)
 nico.fan.position.set(2.369,1.794,1.053);nico.fan.scale.setScalar(.73)
 const sheet=group(root,1.22,.829,.658)
 box(sheet,0xffebc5,0,0,0,.605,.017,.39)
 for(let k=0;k<5;k++)box(sheet,0x4c817c,.051*cos(k*4),.011,-.115+.052*k,.294,.009,.014)
 fix(sheet)
 const pencil=group(root)
 link(pencil,0x346b6f,[0,0,0],[.174,.33,.054],.029,.027)
 link(pencil,0x391d33,[0,0,0],[-.026,-.047,-.01],.016,.003)
 fix(pencil)
 hull.scale.setScalar(2.28);lamp.intensity=.014
 const petals=Array.from({length:compact?7:17},(_,j)=>{
    const p=stone(root,j%2?0xb085e9:0xeaa0da,0,0,0,.032,.066,.017)
    return p
 })
 return ({t,still,knock})=>{
    const now=still?0:t
    const delay=who=>knock?knock.elapsed-(knock.who===who?0:1.12):t-(who==='nico'?4.81:7.2)
    visitor?.({age:now,t:now,still,met:true,near:false,knock:Math.max(tapping(delay('nico')),tapping(delay('lia')))})
    for(const [k,actor] of [nico,lia].entries()){
      const big=k===1,side=big?1:-1,dt=delay(big?'lia':'nico')
      const answer=panes[k](dt,still)
      const turn=bell(dt-.26,.479)
      const nudge=turn*.62+answer*.38
      const x=side*(1.109-.364*turn)
      const y=big?.245:.246
      const motion=big?.113*sin(now*2.164):.094*sin(now*1.541)
      const hand=V(.247+.104*nudge+motion*(1-turn),.518+.24*nudge,(big?-1:1)*(.223+.081*turn))
      actor.pose(0,now,0,turn*.27,null,0,false,big?null:hand,null,false,{
         natural:true,still,left:big?hand:null,headYaw:side*(.15-.09*turn),headTilt:-.217+.244*turn+.022*sin(now*1.66),
         bodyTilt:-.035-.085*turn,bodyLean:.023*nudge})
      actor.actor.scale.multiplyScalar(big?1.218:1.392)
      actor.actor.rotation.set(0,(big?PI:0)+side*(.609-.478*turn),0)
      actor.actor.position.set(x,y,.21)
      actor.shadow.visible=false
      const wrist=hand.clone().multiplyScalar(actor.actor.scale.x).applyQuaternion(actor.actor.quaternion).add(actor.actor.position)
      if(big){
         pencil.position.set(wrist.x,.865+.043*turn,.661+motion*.385)
         pencil.rotation.z=-.055+.172*sin(now*2)
      }else{
         hull.position.set(-1.05+motion,.837,.664)
         hull.rotation.set(0,-.145,.043*sin(now*1.843))
      }
    }
    nico.fan.position.set(2.392,1.792,1.061);nico.fan.rotation.set(0,0,PI*.50)
    petals.forEach((p,i)=>{
       const f=(now*.073+i*.6317)%1
       p.position.set((i%2?1:-1)*(2.706+.475*sin(1.4*now+i)+.14*cos(i)),2.16-f*2.24,1.46+.46*sin(i*1.533))
       p.rotation.set(i+2*now,.46*now+3*i,i+1.25*now)
    })
 }
}
