// The slit of kitchen light follows one action. This also works in a paused
// frame or a replay, without a second clock or a delayed animation.
const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
export function kitchenLight(s,mode){
  if(mode==='intro')return 0
  if(s.done||mode==='outro')return 1
  const up=s.checked||s.notch?smooth((.93-(s.duck||0))/.76):0
  return .1*smooth(1-(s.heel||0)/.098)+.31*up+.59*smooth(s.ink||0)
}

// Normalized distance down the cotton, width from the jamb, and hem colour.
// Both editions cut the fabric from this pattern.
export const folds=[
  [0,.79],[.18,.69],[.41,.4],[.56,.23,'#a7473b'],
  [.60,.23],[.72,.36],[.87,.47,'#297778'],[.906,.49],
  [.929,.5,'#297778'],[.946,.51],[1,.53]
]
const cotton=['#cd8358','#ffe4aa','#e79e67','#fff0bd']
function panel(c,color,ax,ay,bx,by,cx,cy,dx,dy){
  c.fillStyle=color
  c.beginPath()
  c.moveTo(ax,ay);c.lineTo(bx,by);c.lineTo(cx,cy);c.lineTo(dx,dy)
  c.closePath();c.fill()
}

function windowGlass(c,x,light){
  c.save();c.translate(x,-145)
  // Keep the wooden crossbars and leave the alarm clock in the lower left pane.
  c.beginPath()
  for(let k=-21;k<21;k+=23){
    c.rect(k,0,19,33)
    if(x>0)c.rect(k,37,19,37)
  }
  c.clip()
  const glass=c.createLinearGradient(0,0,0,74)
  glass.addColorStop(0,'#ea8650');glass.addColorStop(.56,'#ffcc69');glass.addColorStop(1,'#ffed9d')
  c.fillStyle=glass;c.fillRect(-21,0,42,74)
  c.save();c.globalAlpha*=.68*light
  c.fillStyle='#fffbce';c.fillRect(-21,0,42,74);c.restore()
  for(let d=-1;d<=1;d+=2){
    const wide=-21*d*(d<0?1-.25*light:1),edge=d*21
    // Cut each length in one piece so the folds stay clean at phone scale.
    for(let k=3;k>=0;k--){
      c.fillStyle=cotton[k];c.beginPath();c.moveTo(edge,0)
      for(let j=0;j<folds.length;j++){
        c.lineTo(edge+wide*folds[j][1]*(k+1)/4,74*folds[j][0])
      }
      c.lineTo(edge,74);c.closePath();c.fill()
    }
    for(let j=0;j<folds.length-1;j++){
      const a=folds[j],b=folds[j+1]
      if(a[2])panel(c,a[2],edge,74*a[0],edge+wide*a[1],74*a[0],
        edge+wide*b[1],74*b[0],edge,74*b[0])
    }
  }
  c.restore()
}

function fadedPrint(c,x,y,w,h){
  c.fillStyle='#e7a765';c.fillRect(x-1,y-1,w+1,h+1)
  c.fillStyle='#ffe5ad';c.fillRect(x,y,w,h)
  c.fillStyle='#fff1c4';c.fillRect(x,y+h-1,w,1)
  c.fillStyle='#bd7451';c.fillRect(x+w*.5,y-4,1.4,4)
  c.fillStyle='#6b3b3a';c.beginPath();c.arc(x+w*.5,y-4,1.4,0,Math.PI*2);c.fill()
}

function lastBox(c,light){
  c.save();c.translate(114,25)
  c.fillStyle='#68363865';c.beginPath();c.ellipse(4,0,34,5,-.06,0,Math.PI*2);c.fill()
  // The band of brown packing tape continues into the last-box shot.
  panel(c,'#c88046',-22,-34,21,-34,23,-46,-21,-46)
  panel(c,'#f7c481',-21,-45,23,-45,23,-47,-21,-47)
  c.save();c.globalAlpha*=.095+.48*light
  c.fillStyle='#ffed9e';c.beginPath()
  c.moveTo(-21,-45);c.lineTo(5,-45);c.lineTo(-21,-35);c.fill()
  c.restore()
  panel(c,'#703738',-22,-34,21,-34,28,-25,-15,-25)
  panel(c,'#db8f4e',-22,-34,-28,-40,-20,-30,-15,-25)
  panel(c,'#ffcb83',21,-34,24,-42,32,-32,28,-25)
  panel(c,'#985033',-22,-34,-15,-25,-15,2,-22,-5)
  panel(c,'#e6a658',-15,-25,28,-25,28,2,-15,2)
  c.fillStyle='#ad593b';c.fillRect(4,-25,5,27)
  panel(c,'#f2b871',-15,-25,28,-25,30,-18,-13,-18)
  panel(c,'#bd6845',4,-25,9,-25,11,-18,6,-18)
  panel(c,'#8e5034',-13,-18,30,-18,28,-16,-13,-16)
  // A folded tea towel, the colour of the door, still hangs over the edge.
  panel(c,'#145661',-12,-30,-2,-31,1,-24,-10,-24)
  panel(c,'#298687',-10,-25,1,-25,2,-8,-9,-7)
  panel(c,'#ffedb4',-9.4,-14,1.6,-15,1.7,-13,-9.3,-12)
  panel(c,'#ffedb4',-9.2,-11,1.8,-12,1.9,-11,-9.1,-10)
  c.restore()
}

export function paper(c,s,t,mode){
  const light=kitchenLight(s,mode)
  fadedPrint(c,-145,-178,36,21)
  fadedPrint(c,113,-181,21,24)
  windowGlass(c,-124,0)
  windowGlass(c,124,light)
  c.save()
  c.globalAlpha*=.1+.5*light
  c.translate(20*(1-light),0)
  // Only the four panes reach the tiles. The soles end above this strip.
  for(let j=0;j<2;j++)for(let k=0;k<2;k++){
    const x=54+34*k-j*34,y=17+j*15
    panel(c,'#fff5b2',x,y,x+30,y,x+1,y+13,x-29,y+13)
  }
  c.restore()
  lastBox(c,light)
}
