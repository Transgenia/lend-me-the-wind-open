import {T,V,group,box,blob,fix,link,lantern,tree,house,pot,halo,flat,PI,sin,cos,seeded} from '../craft.js'
import {cast} from '../../art.js'
import {fadeAt} from '../mooring.js'

// The two ends of the same, very short crossing. A lantern framed between
// the parapets is visible to Lía all the way from the kitchen door.
export function build(root,{compact}){
 const pier=group(root),rnd=seeded(208)
 const {lia,nico,hull,lamp}=cast(root,true)
 const height=x=>.237+.515*Math.sin(PI*Math.min(1,Math.max(0,(x+1.63)/3.26)))
 const tile=[0xf8cd8c,0xd6976e,0xc66e52,0xe7b579,0xe7a06a]
 for(const side of [-1,1]){
   box(pier,0x704144,side*5.1,-.27,-1,7.03,.94,3.12)
   for(let j=0;j<19;j++){
     const x=side*(1.69+.188*j)
     box(pier,tile[j%5],x,.172,-1,.186,.129,3.18)
     box(pier,0xb07d75,x,.048,.545,.173,.104,.141)
   }
   for(let j=0;j<4;j++){
      box(pier,0xc29177,side*1.84,.15-j*.068,.71+j*.116,1.03,.131,.24)
      box(pier,0xffd184,side*1.84,.216-j*.068,.71+j*.116,1.055,.02,.244)
   }
 }
 for(let j=0;j<36;j++){
   const x=-1.64+(j+.5)*3.28/36,y=height(x),a=Math.atan2(height(x+.04)-height(x-.04),.08)
   const piece=group(pier,x,y-.06,-.12);piece.rotation.z=a
   box(piece,tile[(j+4)%5],0,0,0,.11,.122,.83)
   box(piece,0xbb7a5c,0,-.114,0,.108,.106,.781)
   if(j%4===0)box(piece,0x26838a,0,-.1,.399,.071,.074,.017)
   for(const side of [-1,1]){
     const z=side*.386
     box(piece,0xa15c47,0,.096,z,.108,.071,.065)
     if(side===-1||j<3||j>32){
       box(piece,0xb9714d,0,.407,z,.109,.052,.044)
       if(j%3===1)box(piece,0x94413b,0,.251,z,.043,.301,.043)
     }
   }
 }
 for(let j=0;j<14;j++){
   const x=(j-6.5)*1.28
   house(pier,x,-.1,-5.39+rnd()*.4,1.15,.29+rnd()*1.12,[0xb7634b,0xf9b65e,0x286361,0xc27f67][j%4])
   if(j%2)tree(pier,x-.48,0,-4.46,.96+rnd()*.64,j%3===1,j*9+1)
 }
 house(pier,-2.79,.226,-1.25,1.73,1.49,0xfbce92,.32)
 tree(pier,-3.32,.21,-.19,2.62,true,49)
 tree(pier,3.48,.21,-1.1,2.15,true,10)
 for(const side of [-1,1])for(let i=0;i<3;i++)pot(pier,side*(2.98+.252*i),.231,.214-i*.253,.72+i*.133,true)
 const glow=lantern(pier,2.595,.229,-.293,3.32)
 const flare=halo(glow,0xffcd7c,.98,0,.315,.091,.49)
 lantern(pier,-2.567,.218,.21,1.76)
 for(const x of [-1.49,-.514,.514,1.49])lantern(pier,x,height(x)+.032,-.516,.93)
 fix(pier)
 const water=box(root,new T.MeshStandardMaterial({color:0x125674,roughness:.275,metalness:.34,emissive:0x0a2940}),0,-.067,0,42,.119,21)
 water.receiveShadow=true
 const glint=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({side:T.DoubleSide}),compact?66:154),probe=new T.Object3D()
 glint.frustumCulled=false;root.add(glint)
 const ripples=Array.from({length:glint.count},(_,i)=>{
    const x=rnd()*10-5,z=.296+rnd()*3.207
    glint.setColorAt(i,new T.Color(Math.abs(x-2.56)<.36?0xffc672:i%4?0x34868f:0x80d3c2))
    return {x,z,phase:rnd()*6.28,r:.08+.26*rnd()}
 })
 const wake=flat(root,0x72b3b1,0,.01,0,.52,.008,42)
 hull.scale.setScalar(3.68);lamp.intensity=.033
 let lastOwner
 return ({part,u,t,still})=>{
   const reunited=part==='reunion',f=still?1:u,moment=still?0:t
   const dash=reunited?fadeAt(f,.084,.827):0,walking=sin(PI*dash)
   const x=-2.128+dash*3.74,other=reunited?2.17:-1.449
   const reach=fadeAt(f,.314,.59)*(1-fadeAt(f,.743,.991))
   const greeting=reunited?(1-fadeAt(f,.475,.925)):0
   const owner=reunited?lia:nico
   if(lastOwner!==owner){owner.actor.add(nico.fan);lastOwner=owner}
   const shipX=reunited?1.41:-1.16
   hull.position.set(shipX+.033*cos(moment*1.66),.044+.018*sin(moment*2.54),.95)
   hull.rotation.set(-.035*sin(moment*1.32),.076*sin(moment*.75),.035*sin(moment*1.25))
   wake.position.set(hull.position.x,.011,.926)
   wake.scale.set(.96+.066*sin(moment*2.54),.53,1)
   for(const [i,actor] of [lia,nico].entries()){
     const leading=i===0,here=leading?x:other
     const pace=leading?Math.sin(dash*28.6)*walking:0
     const waving=leading?0:greeting
     const hold=actor===owner?V(.224,.536-.081*walking+.044*reach,.174):null
     const hand=waving>.002?V(.15+.093*sin(moment*9.14)*waving,.403+.632*waving,-.176):null
     actor.pose(0,moment,.049+.042*walking,pace,null,0,false,hold,null,false,{
        natural:true,still,left:hand,headTilt:leading?-.067+.05*reach:.061+.035*reach,
        bodyTilt:-.134*walking-.031*reach,headYaw:(leading?-.08:.11)+.074*sin(1.13*moment)})
     actor.actor.position.set(here,height(here)+.013,-.105)
     actor.actor.rotation.set(0,leading?-.247:PI+.25,0)
     actor.actor.scale.multiplyScalar(.849)
     actor.shadow.position.set(here,height(here)+.020,-.094)
     actor.shadow.scale.setScalar(.78)
     if(leading)actor.shadow.visible=here<=-1.57||here>=1.57
   }
   nico.fan.position.copy(owner.hand.position);nico.fan.scale.setScalar(.62)
   nico.fan.rotation.z=.895+.173*walking+.049*sin(moment*2.18)
   flare.material.opacity=.24+.33*reach+.043*sin(moment*3.46)
   ripples.forEach(({x,z,r,phase},i)=>{
     probe.position.set(x+.12*sin(moment*1.63+phase),.009,z+.039*sin(moment+phase))
     probe.rotation.x=-PI*.5
     probe.scale.set(r*(.63+.35*sin(phase+2.62*moment)),.021,1)
     probe.updateMatrix();glint.setMatrixAt(i,probe.matrix)
   })
   glint.instanceMatrix.needsUpdate=true
 }
}
