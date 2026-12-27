import {T,group,disc,ring,link,box,stone,tri,shape,fix,PI,tau,cos,sin} from '../craft.js'
import {exposure} from './3-paper.js'

const ink=0x36223b,oak=0x78333a,brass=0xffb853,copper=0xd46535,teal=0x10666b,cream=0xffedb3

function coin(root,color,x,y,z,r,h,n=20){
  disc(root,color,x,y,z,r,h,r,n).rotation.x=PI/2
}
function wheel(root,x,y,count,compact){
  const axis=group(root,x,y,-.105),rim=group(axis),r=.022*count
  const n=compact?16:count*2
  for(let j=0;j<count;j++){
    const a=tau*j/count
    box(rim,copper,r*cos(a),r*sin(a),0,.063,.064,.09).rotation.z=a
    box(rim,brass,(r+.017)*cos(a),(r+.017)*sin(a),.047,.023,.056,.009).rotation.z=a
  }
  for(let j=0;j<5;j++){
    const a=tau*j/5
    link(rim,copper,[0,0,0],[(r-.029)*cos(a),(r-.029)*sin(a),0],.026,.021,5)
  }
  ring(rim,oak,0,0,0,r-.042,.036,n)
  ring(rim,brass,0,0,.026,r-.033,.02,n)
  coin(rim,copper,0,0,0,.068,.089,12);coin(rim,cream,0,0,.053,.031,.025,8)
  fix(rim);return axis
}
function clock(root,compact){
  const casework=group(root,.09,1.44,0),body=group(casework),n=compact?24:42
  link(body,oak,[-.13,-.12,-.19],[-.75,-.5,-.19],.069)
  link(body,oak,[-.75,-.5,-.19],[-.93,-.004,-.19],.043)
  link(body,oak,[-.93,-.004,-.19],[-.28,.12,-.19],.05)
  ring(body,copper,0,.69,0,.098,.023,18)
  box(body,brass,0,.619,0,.196,.077,.16)
  coin(body,oak,0,0,0,.64,.224,n)
  coin(body,copper,0,0,.115,.618,.064,n)
  coin(body,teal,0,0,.158,.572,.036,n)
  coin(body,brass,0,0,.185,.52,.03,n)
  coin(body,cream,0,0,.205,.487,.024,n)
  ring(body,0xe39852,0,0,.218,.293,.006,n)
  for(let j=0;j<60;j++){
    if(compact&&j%5)continue
    const a=tau*j/60,big=j%5===0,r=big?.408:.437
    box(body,big?ink:copper,r*sin(a),r*cos(a),.223,big?.034:.012,big?.092:.026,.014).rotation.z=-a
    if(big)stone(body,brass,.545*sin(a),.545*cos(a),.186,.021,.024,.012)
  }
  const minute=group(casework,0,0,.244),hour=group(casework,0,0,.276)
  box(minute,ink,0,.16,0,.04,.418,.022)
  box(hour,0xaf3431,0,.102,0,.063,.309,.023)
  coin(body,ink,0,0,.303,.067,.032,15);coin(body,brass,0,0,.327,.035,.027,12)
  const big=wheel(casework,-.75,-.5,14,compact),small=wheel(casework,-.93,-.004,10,compact)
  const key=group(casework,.87,0,0),winder=group(key)
  link(body,copper,[.56,0,0],[.889,0,0],.046)
  for(const d of [-1,1])ring(winder,brass,0,d*.071,0,.071,.021,compact?10:16)
  fix(winder)
  // A brass bob with a four-petal ceramic inlay clears the winding train.
  const pivot=group(casework,0,-.47,.08),bob=group(pivot,0,-.73,0)
  link(bob,oak,[0,0,0],[0,.707,0],.039)
  link(bob,brass,[-.01,0,.03],[-.01,.707,.03],.017)
  coin(bob,oak,0,0,0,.211,.114,n)
  coin(bob,brass,0,0,.06,.185,.052,n)
  coin(bob,teal,0,0,.091,.145,.028,n)
  for(let j=0;j<4;j++){
    const a=j*PI/2
    stone(bob,cream,.057*sin(a),.057*cos(a),.118,.037,.071,.024).rotation.z=-a
  }
  coin(bob,brass,0,0,.146,.03,.015,10)
  fix(bob);fix(body)
  return s=>{
    big.rotation.z=s.wheel;small.rotation.z=s.pinion
    key.rotation.x=s.key;pivot.rotation.z=s.pendulum
    minute.rotation.z=s.minute;hour.rotation.z=s.hour
  }
}

// Each end of the film curls in a different direction. Sprocket holes and
// the two little exposures follow the same curved surface as the stock.
function curl(root,d){
  const pin=group(root,0,d*.535,-.174),tail=group(pin)
  const point=(x,y,z)=>[x+d*.48*y,d*y,z-d*1.18*y*y]
  function patch(col,x,y,w,h,z=0){
    const a=point(x-w/2,y-h/2,z),b=point(x+w/2,y-h/2,z)
    const e=point(x-w/2,y+h/2,z),f=point(x+w/2,y+h/2,z)
    tri(tail,col,...a,...b,...e);tri(tail,col,...e,...f,...b)
  }
  for(let j=0;j<8;j++){
    const u=(j+.5)*.057
    patch(ink,0,u,1.48,.057)
    patch(j===0||j===7?copper:0x4e3e62,0,u,1.14,.057,.008)
    for(let k=-1;k<=1;k+=2){
      patch(copper,k*.729,u,.023,.057,.008)
      if(j%2===0)patch(cream,k*.662,u+.026,.066,.061,.013)
    }
  }
  const moon=point(-.29*d,.273,.04)
  coin(tail,0xffb763,...moon,.09,.024,14)
  for(let j=-2;j<=2;j++){
    const h=.108+((j+2)*7)%15*.01
    patch(teal,.218*j,.064+h*.5,.219,h,.049)
    patch(cream,.218*j+.019,.068+h*.5,.046,.063,.074)
  }
  fix(tail);return pin
}
function shutter(root,d){
  const hinge=group(root,d*.56,0,0),leaf=group(hinge)
  box(leaf,teal,-d*.28,0,0,.554,.96,.038)
  box(leaf,0x203953,-d*.28,0,.024,.48,.871,.019)
  box(leaf,brass,-d*.52,0,.042,.018,.913,.016)
  const stroke=(x,y,a,b,w)=>link(leaf,0xa5e9c7,[-d*x,y,.045],[-d*a,b,.045],w,w,5)
  stroke(.09,.05,.548,.31,.021);stroke(.17,.07,.17,-.29,.016)
  stroke(.17,-.29,.549,-.29,.016)
  box(leaf,brass,-d*.38,-.07,.041,.142,.19,.018)
  box(leaf,teal,-d*.38,-.07,.054,.019,.2,.009)
  box(leaf,teal,-d*.38,-.07,.054,.15,.017,.009)
  for(let j=-1;j<=1;j++)box(leaf,0x338e83,-d*.28,j*.27,-.026,.412,.036,.019)
  fix(leaf);return hinge
}
function film(root,compact){
  const slide=group(root,0,1.12,0),frame=group(slide),n=compact?15:24
  const above=curl(slide,1),below=curl(slide,-1)
  box(frame,ink,0,0,-.326,1.51,1.131,.064)
  box(frame,0x493755,0,0,-.275,1.15,.97,.023)
  for(let d=-1;d<=1;d+=2){
    box(frame,ink,d*.675,0,-.164,.169,1.114,.32)
    box(frame,copper,d*.584,0,-.16,.049,1.1,.326)
    for(let j=-4;j<=4;j++)box(frame,cream,d*.68,.12*j,.005,.069,.061,.024)
    link(frame,brass,[-.773,d*.54,-.09],[.773,d*.54,-.09],.035,.035,9)
    for(let j=-1;j<=1;j+=2)box(frame,brass,.56*d,.29*j,.027,.063,.125,.042)
  }
  // A layered cut-paper house is tucked inside the negative.
  coin(frame,0xffda88,.348,.275,-.239,.139,.031,n)
  coin(frame,0x865c77,-.305,-.099,-.232,.263,.024,n)
  coin(frame,0x73536a,.301,-.105,-.226,.244,.024,n)
  box(frame,0xe98a51,0,-.154,-.159,.799,.505,.087)
  box(frame,oak,0,-.381,-.119,.899,.083,.094)
  tri(frame,0xf2b660,-.426,.09,-.116,.426,.09,-.116,0,.32,-.116)
  for(let d=-1;d<=1;d+=2){
    link(frame,0xb84036,[0,.325,-.103],[d*.47,.084,-.103],.047,.048,8)
    link(frame,0xff9152,[0,.362,-.079],[d*.472,.121,-.079],.013)
  }
  box(frame,teal,-.21,-.174,-.103,.182,.354,.033)
  stone(frame,brass,-.154,-.184,-.071,.023,.023,.018)
  box(frame,oak,.15,-.13,-.116,.35,.306,.056)
  const resin=new T.MeshBasicMaterial({color:0xffce7d,toneMapped:false})
  shape(slide,new T.PlaneGeometry(.298,.25),resin,.15,-.13,-.084)
  box(frame,oak,.15,-.13,-.067,.027,.275,.014)
  box(frame,oak,.15,-.13,-.067,.319,.027,.014)
  box(frame,cream,.15,-.289,-.063,.387,.033,.061)
  fix(frame)
  const right=shutter(slide,1),left=shutter(slide,-1)
  return s=>{
    slide.rotation.z=-.048+s.turn
    above.rotation.x=.09+2.1*s.turn;below.rotation.x=.126-1.92*s.turn
    right.rotation.y=s.door;left.rotation.y=-s.door
    resin.color.setRGB(.58+.42*s.light,.31+.57*s.light,.11+.33*s.light)
  }
}
export function build(root,side,compact){
  const play=side<0?clock(root,compact):film(root,compact),pose={}
  return state=>{exposure(pose,state);play(pose)}
}
