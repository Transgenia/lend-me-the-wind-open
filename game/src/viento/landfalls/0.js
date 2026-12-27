import {T,group,shape,link,box,disc,stone,tri,fix,wood,ivory,honey,clay,gold,jade,PI,sin} from '../craft.js'
import {gust} from './0-paper.js'

const iron=0x583139,cedar=0xb95a35,sea=0x207e9c,mint=0x69d5c9
function board(g,color,xy,z,d){
  const profile=new T.Shape()
  profile.moveTo(xy[0],xy[1])
  for(let i=2;i<xy.length;i+=2)profile.lineTo(xy[i],xy[i+1])
  profile.closePath()
  return shape(g,new T.ExtrudeGeometry(profile,{depth:d,bevelEnabled:false}),color,0,0,z)
}
function kite(root,small){
  const wing=group(root),w=small?.185:.247
  wing.scale.setScalar(small?.74:1)
  // A shallow ridge down the spine catches light from the canal.
  tri(wing,mint,0,.249,0,-w,.04,0,0,.02,.064)
  tri(wing,small?sea:jade,0,.249,0,w,.04,0,0,.02,.064)
  tri(wing,small?honey:0x4ccadc,w,.04,0,0,-.304,0,0,.02,.064)
  tri(wing,sea,-w,.04,0,0,-.304,0,0,.02,.064)
  for(const sign of [-1,1]){
    link(wing,ivory,[0,.02,.072],[sign*w,.04,.008],.006,.006,4)
    link(wing,ivory,[0,.02,.072],[0,sign===1?.249:-.304,.006],.006,.006,4)
  }
  fix(wing)
  const tail=group(wing,0,-.299,0)
  link(tail,ivory,[0,0,0],[-.055,-.35,0],.008,.006,4)
  for(let n=0;n<2;n++)for(const sign of [-1,1]){
    const y=-.111-.15*n,x=-.017-.024*n
    tri(tail,(n===1)===small?honey:clay,x,y,0,x+sign*.066,y+.031,.014,x+sign*.084,y-.046,.029)
  }
  fix(tail)
  const sx=small?-.857:.589,sy=small?1.062:.758,sz=small?.295:.4
  const line=link(root,ivory,[0,0,0],[0,1,0],.005,.005,4)
  return (x,y,angle,bend,unreeled)=>{
    wing.position.set(x,y,sz)
    wing.rotation.set(.037,bend*.165,angle)
    tail.rotation.z=bend
    line.visible=unreeled>.003
    if(line.visible){
      const dx=(x-sx)*unreeled,dy=(y-sy)*unreeled
      line.position.set(sx+dx*.5,sy+dy*.5,sz)
      line.rotation.z=-Math.atan2(dx,dy)
      line.scale.y=Math.hypot(dx,dy)
    }
  }
}
function guavaBoat(root,compact){
  const hull=group(root)
  board(hull,iron,[-1.14,.265,-.80,-.065,.76,-.065,1.14,.32,.74,.207,-.8,.207],-.312,.636)
  board(hull,cedar,[-1.045,.218,-.764,.044,.739,.044,1.037,.247,.72,.154,-.754,.154],.323,.008)
  for(const z of [-.313,.33]){
    link(hull,honey,[-1.118,.267,z],[-.8,.207,z],.018,.018,5)
    link(hull,honey,[-.8,.207,z],[.74,.207,z],.018,.018,5)
    link(hull,honey,[.74,.207,z],[1.12,.317,z],.018,.018,5)
  }
  for(const x of [-.864,.239])for(const z of [-.242,.232]){
    box(hull,wood,x,.646,z,.047,.895,.053)
    box(hull,ivory,x,.864,z,.07,.045,.075)
  }
  box(hull,0x244961,-.311,.694,-.239,1.084,.55,.036)
  for(let j=0;j<3;j++){
    const x=-.63+.452*j
    box(hull,wood,x,.334,.116,.424,.239,.446)
    for(let n=0;n<3;n++)box(hull,n===2?honey:0xde8751,x,.263+.083*n,.348,.415,.048,.025)
    for(let m=0;m<(compact?5:8);m++){
      const px=x+(m%3-1)*.129+(m>=6?.063:0),py=.481+(m>=6?.101:0),pz=m>=6?.137:.041+.146*Math.floor(m/3)
      stone(hull,(m+j)%3?honey:0xa0be48,px,py,pz,.076,.085,.076)
      if(m===4||m===6)stone(hull,0x4d8541,px+.029,py+.074,pz,.056,.019,.03).rotation.z=.41
    }
  }
  for(let j=0;j<8;j++){
    const x=-1.009+j*.17,u=x+.17,a=.996+.18*sin(PI*j/8),b=.996+.18*sin(PI*(j+1)/8)
    const fabric=j%2?0x48b4b2:sea
    tri(hull,fabric,x,a,-.31,u,b,-.31,x,a-.109,.3)
    tri(hull,fabric,u,b,-.31,u,b-.109,.3,x,a-.109,.3)
    tri(hull,j%2?ivory:honey,x,a-.109,.3,u,b-.109,.3,x+.085,(a+b)*.5-.209,.316)
    link(hull,ivory,[x,a,-.31],[x,a-.105,.306],.009,.008,4)
  }
  box(hull,wood,.589,.493,.284,.056,.58,.05)
  disc(hull,gold,.589,.751,.337,.088,.145,.069,7)
  for(const y of [.66,.84])disc(hull,iron,.589,y,.337,.094,.043,.087,7)
  fix(hull)
  const first=kite(root,false),second=kite(root,true)
  return state=>{
    first(state.x,state.y,state.angle,state.tail,state.line)
    second(state.x2,state.y2,state.angle2,state.tail2,state.line2)
  }
}
function paperBoat(root,scale,z,accent){
  const boat=group(root),hull=group(boat)
  boat.scale.setScalar(scale)
  board(hull,ivory,[-.36,.138,-.178,-.046,.21,-.046,.36,.138],-.091,.178)
  tri(hull,accent,-.36,.138,.09,-.178,-.044,.09,.119,.076,.119)
  tri(hull,honey,.36,.138,.09,.208,-.041,.09,-.014,-.037,.124)
  link(hull,wood,[0,.02,0],[0,.531,0],.008,.008,5)
  fix(hull)
  const sail=group(boat)
  tri(sail,ivory,-.017,.499,0,-.303,.149,.042,-.017,.149,0)
  tri(sail,0xfff7db,.022,.413,0,.22,.147,.051,.022,.147,0)
  tri(sail,accent,0,.532,0,.131,.482,.011,0,.461,0)
  fix(sail)
  return (x,roll,billow)=>{
    boat.position.set(x,.021+roll*.075,z)
    boat.rotation.z=roll
    sail.scale.x=billow
    sail.rotation.y=(billow-1)*.64
  }
}
function tileYard(root,compact){
  const wall=group(root)
  for(const z of [-.372,.17])for(let j=0;j<4;j++){
    const x=-.706+j*.536
    disc(wall,wood,x,.105,z,.068,.354,.073,6)
    disc(wall,honey,x,.198,z,.08,.034,.08,6)
  }
  box(wall,cedar,.12,.279,-.143,1.9,.12,.814)
  box(wall,0xeeb375,.12,.342,-.143,1.95,.04,.837)
  box(wall,0xcc845c,.108,.683,-.161,1.53,.701,.568)
  box(wall,wood,.335,.69,.131,.864,.655,.045)
  box(wall,gold,.335,.668,.161,.728,.45,.029)
  box(wall,wood,.332,.686,.188,.04,.519,.045)
  box(wall,wood,.33,.762,.188,.756,.031,.045)
  box(wall,cedar,.626,1.341,-.092,.235,.55,.265)
  box(wall,clay,.626,1.591,-.092,.331,.102,.352)
  box(wall,iron,.626,1.657,-.092,.284,.042,.295)
  const tiles=compact?9:13
  for(let j=0;j<tiles;j++){
    const a=j/(tiles-1),x=-.77+1.704*a,u=-.19+1.02*a,r=.90/tiles
    link(wall,j%2?0xd55a3e:0xe57947,[x,1.018,.244],[u,1.354,-.154],r,r*.68,7)
    link(wall,clay,[u,1.355,-.154],[x,1.02,-.526],r*.68,r,6)
  }
  link(wall,0xb1422e,[-.234,1.366,-.154],[.874,1.366,-.154],.053,.053,7)
  // The open kiln has a thick arch and a band of warm light at the sill.
  for(const [color,r,z] of [[cedar,.336,.166],[iron,.244,.227]]){
    box(wall,color,-.453,.516,z,2*r,.315,.067)
    disc(wall,color,-.453,.676,z,r,.065,r,compact?16:24).rotation.x=PI/2
  }
  box(wall,0xff873b,-.453,.5,.268,.427,.204,.023)
  const fire=stone(root,gold,-.453,.52,.294,.18,.134,.024)
  for(let j=0;j<6;j++){
    const x=.066+.259*(j%3),y=.396+.12*Math.floor(j/3)
    shape(wall,new T.TorusGeometry(.087,.026,4,compact?6:9,PI),j%2?clay:0xd16649,x,y,.266)
    box(wall,wood,x,y+.023,.206,.152,.05,.046)
  }
  link(wall,iron,[.626,1.629,-.092],[.626,2.02,-.092],.014,.014,6)
  fix(wall)
  const arrow=group(root,.626,1.951,-.092)
  link(arrow,iron,[-.445,0,0],[.449,0,0],.017,.017,6)
  tri(arrow,honey,.47,0,0,.206,.11,0,.217,-.1,0)
  board(arrow,jade,[-.458,.15,-.287,.112,-.192,0,-.288,-.094,-.438,-.12,-.364,.02],-.016,.031)
  stone(arrow,honey,0,0,0,.056,.056,.056)
  fix(arrow)
  const lead=paperBoat(root,1,.473,clay),other=paperBoat(root,.69,.365,jade)
  return state=>{
    arrow.rotation.y=state.vane
    lead(state.boatX,state.roll,state.sail)
    other(state.boat2X,state.roll2,state.sail2)
    fire.scale.y=.134*(1+state.roll*.64)
  }
}
export function build(root,side,compact){
  const state={},move=side<0?guavaBoat(root,compact):tileYard(root,compact)
  return ({t,k,q,still})=>{
    gust(state,t,k,q,still)
    move(state)
  }
}
