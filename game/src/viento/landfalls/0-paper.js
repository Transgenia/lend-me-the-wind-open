// The two banks answer the same gust. At the last light the vendor lets go
// of the big kite, then the small one. Across the canal the vane swings round.
const {sin,cos,PI,min,max}=Math
function ease(v){v=max(0,min(1,v));return v*v*(3-2*v)}
export function gust(out,t,k,q,still){
  const a=still?0:1,first=ease(q*1.31),second=ease((q-.21)*1.27)
  const wave=sin(PI*first),delay=sin(PI*second)
  out.x=.345+.095*k+.385*first+.026*a*sin(t*1.78)
  out.y=1.31+.073*k+.453*first+.094*wave+.027*a*sin(t*1.46)
  out.angle=-.17-.24*wave+.07*a*sin(t*2.15)
  out.x2=-.73+.085*k+.692*second+.036*a*cos(t*1.65)
  out.y2=1.61+.034*k+.268*second+.06*delay+.025*a*sin(t*2.37)
  out.angle2=.07-.375*delay-.16*second+.06*a*cos(t*2.25)
  out.line=1-ease((q-.11)*3.2)
  out.line2=1-ease((q-.31)*3.4)
  out.tail=-.31-.6*first-.19*wave+.11*a*sin(3.13*t)
  out.tail2=-.27-.87*second+.18*a*cos(2.51*t+.43)
  out.vane=.31+2.68*ease((q-.12)*1.38)+.34*a*sin(PI*q)*sin(7.6*q)+.082*a*sin(1.52*t)
  out.boatX=-.28-.375*second-.041*k+.024*a*sin(t*1.43)
  out.boat2X=.65-.38*ease((q-.32)*1.48)+.026*a*cos(t*1.75)
  out.roll=.045*a*sin(t*1.94)-.115*delay
  out.roll2=.052*a*cos(t*2.47)-.064*wave
  out.sail=1+.21*wave+.062*a*sin(2.44*t)
  out.sail2=1+.18*delay+.073*a*cos(2.18*t+.66)
}

const cedar='#994a39',wood='#5b3036',cream='#ffebbe',gold='#ffbc51',tile='#c64c36',teal='#128a8e'
const pose={}
function box(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function stroke(c,col,x,y,u,v,width){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
function face(c,col,x,y,u,v,a,b,m,n,p,q,r,s){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineTo(a,b)
  if(m!==undefined)c.lineTo(m,n)
  if(p!==undefined)c.lineTo(p,q)
  if(r!==undefined)c.lineTo(r,s)
  c.closePath();c.fillStyle=col;c.fill()
}
function oval(c,col,x,y,w,h,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,PI*2);c.fillStyle=col;c.fill()
}
function kite(c,x,y,angle,scale,tail,small){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
  const half=small?.185:.247
  c.save();c.translate(0,-.304);c.rotate(tail)
  stroke(c,cream,0,0,-.054,-.35,.014)
  face(c,small?gold:tile,-.027,-.163,-.132,-.131,-.121,-.205,.057,-.13,.067,-.22)
  c.restore()
  face(c,small?'#006f8b':teal,0,.249,half,.04,0,-.304,-half,.04)
  face(c,'#91eed8',0,.249,-half,.04,0,.021)
  face(c,small?'#ec984a':'#35c3cd',0,.021,half,.04,0,-.304)
  stroke(c,'#fff0be',0,.246,0,-.3,.011)
  stroke(c,'#fff0be',-half,.04,half,.04,.012)
  c.restore()
}
function barge(c,g){
  face(c,wood,-1.14,.265,-.8,.014,.76,.014,1.14,.32,.74,.207,-.8,.207)
  face(c,cedar,-1.045,.218,-.764,.048,.739,.048,1.037,.247,.72,.153,-.754,.153)
  stroke(c,gold,-1.11,.271,-.8,.211,.032);stroke(c,gold,-.8,.211,.75,.211,.032)
  stroke(c,gold,.75,.211,1.125,.318,.032)
  for(let j=0;j<2;j++){
    const x=-.89+j*1.103
    box(c,wood,x,.207,.051,.87)
    box(c,cream,x-.012,.855,.075,.068)
  }
  box(c,'#224e63',-.85,.435,1.08,.54)
  for(let j=0;j<3;j++){
    const x=-.63+.452*j
    box(c,wood,x-.213,.221,.424,.24)
    box(c,'#d87c42',x-.202,.247,.404,.061)
    box(c,'#ea9b54',x-.202,.334,.404,.06)
    for(let m=0;m<5;m++){
      const px=x+(m%3-1)*.129+(m>2?.068:0),py=.49+(m>2?.096:0)
      oval(c,(m+j)%3?'#fbb643':'#adc74e',px,py,.079,.083)
      if(m===3||m===4)oval(c,'#478559',px+.031,py+.074,.061,.025,.47)
    }
    box(c,'#f2c174',x-.216,.414,.433,.043)
  }
  for(let j=0;j<8;j++){
    const x=-1.009+j*.17,u=x+.17,a=.996+.18*sin(PI*j/8),b=.996+.18*sin(PI*(j+1)/8)
    face(c,j%2?'#40aeb1':'#267d9a',x,a,u,b,u,b-.18,x,a-.18)
    face(c,j%2?'#ffe1ad':'#f39d55',x,a-.18,u,b-.18,u-.084,(a+b)*.5-.256)
  }
  box(c,wood,.565,.213,.055,.568)
  oval(c,gold,.594,.753,.089,.1)
  box(c,cream,.542,.721,.099,.073)
  stroke(c,cream,.583,.768,.583+(g.x-.583)*g.line,.768+(g.y-.768)*g.line,.009)
  stroke(c,cream,-.857,1.062,-.857+(g.x2+.857)*g.line2,1.062+(g.y2-1.062)*g.line2,.009)
  kite(c,g.x2,g.y2,g.angle2,.74,g.tail2,true)
  kite(c,g.x,g.y,g.angle,1,g.tail,false)
}
function skiff(c,x,roll,size,billow,col){
  c.save();c.translate(x,.045);c.rotate(roll);c.scale(size,size)
  face(c,cream,-.36,.138,-.178,-.04,.21,-.04,.36,.138)
  face(c,col,-.36,.138,-.178,-.04,.12,.073)
  face(c,'#dc9556',.36,.138,.21,-.04,-.015,-.035)
  box(c,wood,-.009,.076,.018,.456)
  c.scale(billow,1)
  face(c,cream,-.017,.499,-.305,.15,-.017,.15)
  face(c,'#fff8da',.022,.413,.22,.147,.022,.147)
  face(c,col,0,.532,.131,.482,0,.461)
  c.restore()
}
function workshop(c,g){
  for(let j=0;j<4;j++)box(c,wood,-.759+.553*j,-.03,.086,.31)
  box(c,cedar,-.836,.227,1.909,.118);box(c,'#d38d56',-.853,.322,1.945,.051)
  box(c,'#d99268',-.653,.37,1.533,.686)
  box(c,wood,-.095,.367,.845,.659)
  box(c,'#ffc061',-.035,.451,.702,.46)
  stroke(c,cedar,.314,.444,.314,.918,.049)
  box(c,'#f09841',.509,1.106,.229,.498)
  box(c,cedar,.452,1.594,.346,.088)
  face(c,wood,-.864,.994,-.207,1.372,.817,1.372,1.021,.994)
  for(let j=0;j<13;j++)stroke(c,j%2?tile:'#e57041',-.77+j*.142,1.027,-.19+j*.085,1.343,.111)
  stroke(c,'#a63b2f',-.22,1.36,.876,1.36,.058)
  oval(c,cedar,-.456,.693,.332,.335)
  box(c,cedar,-.79,.362,.666,.337)
  oval(c,wood,-.456,.683,.234,.242);box(c,wood,-.692,.365,.47,.316)
  oval(c,'#ff8039',-.458,.541,.188,.167)
  oval(c,'#ffe894',-.462,.501,.14,.115)
  for(let n=0;n<6;n++){
    const x=-.018+n%3*.258,y=.405+Math.floor(n/3)*.11
    oval(c,tile,x+.083,y,.12,.079)
    oval(c,wood,x+.083,y-.021,.081,.043)
  }
  stroke(c,wood,.627,1.678,.627,1.986,.026)
  c.save();c.translate(.627,1.955);c.scale(cos(g.vane),1)
  stroke(c,wood,-.444,0,.446,0,.037)
  face(c,gold,.47,0,.206,.103,.23,-.092)
  face(c,teal,-.458,.158,-.287,.109,-.19,0,-.289,-.095,-.437,-.112,-.364,.021)
  c.restore()
  oval(c,gold,.627,1.954,.052,.057)
  skiff(c,g.boat2X,g.roll2,.69,g.sail2,teal)
  skiff(c,g.boatX,g.roll,1,g.sail,tile)
}
export function draw(c,side,{t,k,q,still}){
  gust(pose,t,k,q,still)
  c.scale(100,-100)
  c.lineJoin='round';c.lineCap='round'
  if(side<0)barge(c,pose)
  else workshop(c,pose)
}
