// Blue Tarp Kite. The market cloth and the fan are made from the same offcuts.
// Both editions sample one set of folds so the breeze and the cut-outs match.
export const market={x:-5.65,z:-1.75}
export const workbench={x:-3.52,z:-3.04}
export const terrace={x:15.62,z:-3.24}
const {sin,cos,PI,abs,min,max}=Math
const sea=0x197a9f,blue=0x255983,lagoon=0x309fb6,sky=0x67c5ca
const cream=0xffebb9,yellow=0xf8b651,red=0xe6714d
const clamp=v=>max(0,min(1,v))
const smooth=v=>v*v*(3-2*v)
const arc=x=>x-12*PI*Math.round(x/(12*PI))

// A revisit, a change of room and reduced motion all show the settled result.
export function ageOf(r,bit,still){
  if(!(r.found&bit))return -1
  return !still&&r.effect?.bit===bit?min(4,max(0,r.effect.age)):4
}
export function sweep(age){
  if(age<0||age>=3.55)return 0
  return .32*sin((age-.24)*5.6)*smooth(clamp((age-.3)*3))*smooth(clamp((3.55-age)*.96))
}
// Arrival alone never opens the fan. The first gust unfurls it, then lets it
// sweep back through the shop before the paper pleats settle.
export function breeze(r,t,inside,still){
  const age=ageOf(r,inside?2:1,still)
  if(inside)return age<0?0:smooth(clamp(age/.68))*(.96+.04*sin(PI*min(1,age/1.4)))
  const dx=arc(r.x+5.15),dz=r.z+.38
  const near=smooth(clamp(1-(dx*dx+dz*dz)/20))
  const crest=still?.48:.5+.5*sin(t*1.12+.22+.32*sin(t*.37))
  const pulse=crest*crest*crest
  if(age<0)return .06+.06*near+.09*pulse
  const lift=smooth(clamp(age/.54)),kick=smooth(clamp((2.44-age)/1.72))
  return clamp(.06+.06*near+.09*pulse+lift*(.18+.37*pulse+.7*kick))
}

// A face is either a triangle or a quad. The WebGL/WebGPU version expands
// these once into a single mesh, while the canvas paints each as a paper facet.
export function folds(inside,compact=false){
  const faces=[]
  let count=0
  function add(color,...indices){
    faces.push({color,ink:'#'+color.toString(16).padStart(6,'0'),indices})
  }
  function put(k,x,y,z){
    const i=3*k
    positions[i]=x;positions[i+1]=y;positions[i+2]=z
  }
  const panels=compact?6:8,rows=compact?3:5,links=compact?6:10
  const wings=compact?8:12
  let hem,tabs,tails
  if(inside){
    // The ribs hinge together. A notch between pairs of folds leaves a
    // scalloped outer edge and a broken band of gold around the unfurling fan.
    count=1+3*(wings+1)
    for(let j=0;j<wings;j++){
      const a=1+j*3,b=a+3
      add(j%2?blue:sea,0,a,b)
      add(j%2?lagoon:sky,a,a+1,b+1,b)
      add(j%2?yellow:cream,a+1,a+2,b+2,b+1)
    }
  }else{
    const width=panels+1
    count=width*(rows+1)
    hem=count;count+=width
    tabs=count;count+=8*panels
    tails=count;count+=4*(links+1)
    for(let y=0;y<rows;y++)for(let j=0;j<panels;j++){
      const a=y*width+j,b=a+width
      const shade=j%2===0
      add(shade?sea:lagoon,a,b,b+1)
      add(shade?lagoon:sky,a,b+1,a+1)
    }
    for(let j=0;j<panels;j++){
      const edge=rows*width+j,a=tabs+8*j
      add(cream,edge,hem+j,hem+j+1,edge+1)
      // Four pieces around a genuine diamond aperture. The negative space
      // shows the guavas, or the warm storefront on the other side.
      add(j%2?sea:blue,a,a+4,a+7,a+3)
      add(j%2?lagoon:sea,a,a+1,a+5,a+4)
      add(j%2?sea:blue,a+1,a+2,a+6,a+5)
      add(j%2?lagoon:sea,a+2,a+3,a+7,a+6)
    }
    for(let k=0;k<2;k++)for(let j=0;j<links;j++){
      const i=tails+2*(k*(links+1)+j)
      add(k?(j%3?yellow:cream):(j%3?red:yellow),i,i+1,i+3,i+2)
    }
  }
  const positions=new Float32Array(count*3)
  function openFan(t,p,swipe=0){
    put(0,0,1.29,.04)
    const span=.074+1.17*p,tilt=-.25*(1-p)+.027*p*sin(t*1.4)+swipe
    for(let j=0;j<=wings;j++){
      const a=(j/wings*2-1)*span+tilt,u=sin(a),v=cos(a)
      const k=1+j*3,h=j%2?.057:-.014,size=j%2?.704:.76
      put(k,u*.36,1.29+v*.36,.04+h*.5)
      put(k+1,u*(size-.046),1.29+v*(size-.046),.04+h)
      put(k+2,u*size,1.29+v*size,.04+h)
    }
  }
  function inflate(t,p){
    const width=panels+1
    for(let j=0;j<=panels;j++){
      const u=2*j/panels-1,free=1-u*u
      const lift=p*(.91+.09*sin(2.71*t-1.55*u))
      for(let i=0;i<=rows;i++){
        const v=i/rows
        const stress=sin(PI*v)
        const billow=free*(stress*(.24+.12*lift)+v*(.85*lift-.11))
        const pleat=(j%2?.044:-.009)*stress*(1-.54*p)
        const x=u*1.11-.09*v*lift*free
        const y=2.06-.4*v+billow+pleat+.027*free*v*sin(3.4*t+u*4.3)
        const z=-.41+v*(.93-.16*lift*free)
        put(i*width+j,x,y,z)
        if(i===rows)put(hem+j,x,y-.045,z+.013)
      }
    }
    for(let j=0;j<panels;j++){
      const a=3*(hem+j),b=a+3,k=tabs+j*8
      const ax=positions[a],ay=positions[a+1],az=positions[a+2]
      const bx=positions[b],by=positions[b+1],bz=positions[b+2]
      const x=(ax+bx)*.5,y=(ay+by)*.5,z=(az+bz)*.5
      const flap=.046+.082*p+.024*sin(3.3*t-.79*j)
      const h=.227-.055*p
      // Keep the cut in its own cloth panel, even when the seam tilts steeply.
      const dx=(bx-ax)*.2,dy=(by-ay)*.2,dz=(bz-az)*.2
      put(k,ax,ay,az);put(k+1,bx,by,bz)
      put(k+2,bx-.025,by-h,bz+flap);put(k+3,ax+.025,ay-h,az+flap)
      put(k+4,x,y-h*.16,z+flap*.16)
      put(k+5,x+dx,y-h*.48+dy,z+flap*.48+dz)
      put(k+6,x,y-h*.83,z+flap*.83)
      put(k+7,x-dx,y-h*.48-dy,z+flap*.48-dz)
    }
    // Constant segment lengths. As the cloth fills, the dangling streamers
    // straighten in the direction of travel, then ripple from root to tip.
    for(let k=0;k<2;k++){
      let x=k?1.11:-1.11,y=1.66,z=.52
      const length=(k?.67:.98)/links
      for(let j=0;j<=links;j++){
        const v=j/links,delay=t*3.09-v*4.1-k*.44
        const angle=.07+p*1.46+(.08+.39*v)*sin(delay)*(1-.43*p)
        const bend=.19+.17*sin(2.25*t-v*3.7)
        if(j){
          x-=length*sin(angle)*cos(bend)
          y-=length*cos(angle)
          z+=length*sin(angle)*sin(bend)
        }
        const w=(.046-.022*v)*(1+.14*cos(delay))
        const u=w*cos(angle),v2=w*sin(angle),index=tails+2*(k*(links+1)+j)
        put(index,x-u,y+v2,z+.018);put(index+1,x+u,y-v2,z-.009)
      }
    }
  }
  return {positions,faces,update:inside?openFan:inflate}
}

// Sky, shop and terrace all leave a physical object behind. Build the paper
// facets once, then bend the same vertices in the drawn and mesh editions.
export function response(bit){
  const faces=[]
  let count=0
  const face=(color,...indices)=>faces.push({indices,color,ink:'#'+color.toString(16).padStart(6,'0')})
  function band(n,color){
    const start=count
    count+=2*(n+1)
    for(let j=0;j<n;j++){
      const i=start+j*2
      face(color,i,i+1,i+3,i+2)
    }
    return start
  }
  function put(index,x,y,z){
    const i=index*3
    positions[i]=x;positions[i+1]=y;positions[i+2]=z
  }
  function edge(start,j,x,y,z,dx,dy){
    const n=start+2*j
    put(n,x-dx,y-dy,z);put(n+1,x+dx,y+dy,z)
  }
  let update
  if(bit===1){
    const line=band(8,cream),tail=band(10,yellow),wing=count
    count+=5
    face(lagoon,wing,wing+1,wing+2);face(blue,wing,wing+2,wing+3)
    face(cream,wing,wing+3,wing+4);face(sky,wing,wing+4,wing+1)
    const spar=band(1,0x854228)
    update=(t,age)=>{
      const rise=smooth(clamp((age-.18)/1.5))
      const arc=sin(PI*rise),pull=.96+.04*sin(t*2.36)
      const x=-1.11-rise*(.78+.12*cos(t*1.7))-.25*arc
      const y=1.66+rise*(.73+.11*sin(t*1.9))+.27*arc,z=.54+.1*arc
      const size=.035+.36*smooth(clamp(age*1.72))
      const tilt=.24+.14*sin(t*1.23)+.42*arc
      const a=cos(tilt)*size,b=sin(tilt)*size
      for(let i=0;i<=8;i++){
        const f=i/8
        edge(line,i,-1.11+(x+1.11)*f,1.66+(y-1.66)*f-.092*sin(f*PI)*pull,.52+(z-.52)*f,.009,.004)
      }
      put(wing,x,y,z+size*.21)
      put(wing+1,x-b,y+a,z)
      put(wing+2,x+a*.8,y+b*.8,z)
      put(wing+3,x+1.24*b,y-1.24*a,z)
      put(wing+4,x-a*.8,y-b*.8,z)
      edge(spar,0,x-b,y+a,z+.097,.009,0)
      edge(spar,1,x+1.24*b,y-1.24*a,z+.097,.009,0)
      let tx=x+1.24*b,ty=y-1.24*a
      for(let i=0;i<=10;i++){
        const v=i/10,angle=.58+.42*rise+.47*sin(3.35*t-v*4.9)
        if(i){tx-=size*.18*sin(angle);ty-=size*.18*cos(angle)}
        edge(tail,i,tx,ty,z+.016*sin(3.7*v),.016*cos(angle),-.016*sin(angle))
      }
    }
  }else if(bit===2){
    const breeze=band(32,0x9adddb),knots=count
    for(let k=0;k<5;k++){
      const a=knots+k*5
      face(k%2?red:yellow,a,a+1,a+2);face(k%2?cream:sky,a,a+3,a+4)
    }
    count+=25
    // The travelling crest lifts the bows in the order of the five display
    // kites. A narrow thread remains below the display after the sweep.
    const wave=(x,t,age)=>{
      const u=age-.54-x*.31
      return 1.48+.04*sin(3.9*x+t*1.16)+.36*sin(u*6.4)*smooth(clamp(u*5))*smooth(clamp(1.55-u))
    }
    update=(t,age)=>{
      const span=.03+5.08*smooth(clamp((age-.31)/1.72))
      for(let i=0;i<=32;i++){
        const x=i/32*span
        const u=age-.54-x*.31
        const w=.012+.024*smooth(clamp(u*6))*smooth(clamp(1.35-u))
        edge(breeze,i,x,wave(x,t,age)+.14*max(0,1-x),.18-.055*x,0,w)
      }
      for(let k=0;k<5;k++){
        const x=1.96+.78*k,y=wave(x,t,age),u=clamp((span-x+.18)*3.6)
        const a=knots+k*5,z=.203-.055*x
        const tilt=.18*sin(t*2.2-k)+.74*sin(PI*u)
        const dx=.002+.116*u,dy=dx*tilt
        put(a,x,y,z)
        put(a+1,x-dx,y-dy+.67*dx,z+.023);put(a+2,x-dx,y-dy-.67*dx,z)
        put(a+3,x+dx,y+dy+.67*dx,z);put(a+4,x+dx,y+dy-.67*dx,z+.023)
      }
    }
  }else{
    // The released feather catches on the terrace mast and becomes its vane.
    const plume=band(9,cream),barb=band(9,sky),spine=band(9,0x945137),tie=band(8,red)
    update=(t,age)=>{
      const f=smooth(clamp(age/1.57)),gust=.5+.5*sin(t*1.51+.4*sin(t*.81))
      const x=-1.1*(1-f)-.24*sin(PI*f)
      const y=.78+.66*f+.65*sin(PI*f)
      const z=.52-.51*f
      const angle=(1-f)*1.12+.08+.23*gust+.37*sin(3*PI*f)
      const length=.55+.36*f,a=cos(angle),b=sin(angle)
      for(let i=0;i<=9;i++){
        const v=i/9
        const width=.006+(.132+.027*f)*sin(PI*v)*(i===5?.61:1)
        const bend=.105*sin(PI*v)*sin(2.4*t+v*2.7)
        const px=x+a*length*v-b*bend,py=y+b*length*v+a*bend
        edge(plume,i,px-b*width*.5,py+a*width*.5,z,-b*width*.5,a*width*.5)
        edge(barb,i,px+b*width*.45,py-a*width*.45,z,-b*width*.45,a*width*.45)
        edge(spine,i,px,py,z+.009,-b*.011,a*.011)
      }
      let tx=x,ty=y
      for(let i=0;i<=8;i++){
        const v=i/8,turn=-.81+.61*gust+.29*sin(3.1*t-4*v)
        if(i){tx+=cos(turn)*(.012+.111*f);ty+=sin(turn)*(.012+.111*f)}
        edge(tie,i,tx,ty,z-.014,-sin(turn)*(.003+.023*f),cos(turn)*(.003+.023*f))
      }
    }
  }
  const positions=new Float32Array(count*3)
  return {positions,faces,update}
}
const cloth=folds(false),fan=folds(true),launch=response(1),gust=response(2),quill=response(4)
function timber(c,x,y,w,h,col){
  c.fillStyle=col;c.fillRect(x,y,w,h)
}
function stall(c){
  const wood='#643745',oak='#a9573a',edge='#edaf64'
  c.fillStyle='#35183146';c.beginPath();c.ellipse(0,0,1.28,.18,0,0,PI*2);c.fill()
  for(const side of [-1,1]){
    timber(c,side*1.11-.036,-2.18,.072,2.18,wood)
    timber(c,side*1.11-.054,-2.12,.108,.058,edge)
  }
  timber(c,-1.18,-2.15,2.36,.073,oak)
  // The drawn scenery behind this stall includes a flowering tree. A rolled
  // reed shade separates its crown from the fruit instead of painting it inside.
  timber(c,-1.1,-1.59,2.2,1.14,'#283952')
  for(let n=0;n<5;n++)timber(c,-1.09,-1.46+n*.121,2.18,.088,'#32465b')
  timber(c,-1.11,-1.625,2.22,.081,wood)
  for(const side of [-1,1]){
    timber(c,side*.79,-1.64,.027,.43,'#a86b48')
    timber(c,side*.79-.017,-1.25,.063,.075,edge)
  }
  timber(c,-1.06,-.53,2.12,.12,wood)
  for(let j=-1;j<=1;j++){
    const x=j*.644
    timber(c,x-.306,-.77,.612,.69,wood)
    for(let n=0;n<4;n++){
      timber(c,x-.293,-.72+n*.161,.586,.128,n%2?oak:'#c97243')
      timber(c,x-.284,-.72+n*.161,.568,.019,edge)
    }
    for(let k=0;k<8;k++){
      const a=x+(k%4-1.5)*.127+(k>3?.045:0),b=-.79-(k>3?.103:0)+.028*sin(2.1*k+j)
      c.fillStyle=(k+j)%3?'#f5b549':'#9eb347'
      c.beginPath();c.ellipse(a,b,.086,.092,.2*k,0,PI*2);c.fill()
      c.fillStyle='#487957';c.beginPath();c.ellipse(a+.035,b-.085,.054,.019,-.67,0,PI*2);c.fill()
    }
    timber(c,x-.32,-.755,.64,.079,edge)
  }
  for(const side of [-1,1]){
    timber(c,side*1.11-.031,-1.54,.062,1.53,oak)
    timber(c,side*1.11-.047,-1.535,.094,.057,creamInk)
  }
}
const creamInk='#ffeabc'
function bench(c){
  c.fillStyle='#39193638';c.beginPath();c.ellipse(0,0,.74,.088,0,0,PI*2);c.fill()
  timber(c,-.66,-.89,1.32,.087,'#794338')
  timber(c,-.67,-.93,1.34,.055,'#e69552')
  timber(c,-.55,-.31,1.1,.051,'#874442')
  for(const side of [-1,1]){
    timber(c,side*.53-.039,-.85,.078,.87,'#874442')
    timber(c,side*.53-.021,-.83,.031,.84,'#d98b50')
  }
  timber(c,-.037,-1.3,.074,.39,'#643745')
  for(let j=0;j<3;j++){
    const x=j*.181+.073
    timber(c,x,-1.12,.127,.167,['#257b9e','#dd6746','#55b3b8'][j])
    timber(c,x-.015,-1.145,.157,.035,creamInk)
    timber(c,x-.015,-.966,.157,.036,creamInk)
    timber(c,-.49+.017*j,-.963-.033*j,.33,.033,['#5fc3c7','#e69844','#257b9e'][j])
  }
}
function drawFolds(c,rig){
  const pos=rig.positions
  c.lineJoin='round';c.lineWidth=.005
  for(let j=0;j<rig.faces.length;j++){
    const face=rig.faces[j],indices=face.indices
    c.beginPath()
    for(let k=0;k<indices.length;k++){
      const a=indices[k]*3,x=pos[a]+pos[a+2]*.104,y=-pos[a+1]+pos[a+2]*.315
      if(k)c.lineTo(x,y);else c.moveTo(x,y)
    }
    c.closePath();c.fillStyle=c.strokeStyle=face.ink;c.fill();c.stroke()
  }
}
function roofWind(c,r,t,w,point,still){
  const distance=abs(arc(r.x-terrace.x))
  if(distance>7)return
  const age=ageOf(r,4,still)
  if(age<0)return
  const q=point(terrace.x,terrace.z)
  c.save()
  if(distance>6.1)c.globalAlpha*=smooth((7-distance)/.9)
  if(q.depth>-.1&&abs(q.x-w*.5)<q.unit*.7)c.globalAlpha*=.22
  c.translate(q.x,q.y);c.scale(q.unit,q.unit)
  const height=smooth(clamp(age/.87))*1.44
  timber(c,-.03,-height,.06,height,'#754638')
  timber(c,-.052,-height-.03,.104,.084,'#edb452')
  quill.update(t,age)
  drawFolds(c,quill)
  c.restore()
}
// The mesh edition already has a five-kite display on this wall. Hang its
// paper counterparts above the thread, one small kite per catching bow.
const shopColors=['#dd6146','#137b81','#e5a243','#317796','#d15c6e']
function display(c,t,age){
  timber(c,1.68,-2.237,3.67,.046,'#794338')
  for(let j=0;j<5;j++){
    const x=1.96+j*.78,lag=age-.54-x*.31
    const catchWind=sin(lag*6.4)*smooth(clamp(lag*5))*smooth(clamp(1.55-lag))
    c.save()
    c.translate(x,-2.21)
    c.rotate(.024*sin(1.15*t-j)+.52*catchWind)
    timber(c,-.008,0,.016,.561,creamInk)
    c.translate(0,.276)
    c.beginPath();c.moveTo(0,-.184);c.lineTo(.171,-.027)
    c.lineTo(0,.253);c.lineTo(-.171,-.027);c.closePath()
    c.fillStyle=shopColors[j];c.fill()
    c.beginPath();c.moveTo(0,-.184);c.lineTo(.171,-.027);c.lineTo(0,.003)
    c.lineTo(0,.253);c.lineTo(-.171,-.027);c.lineTo(0,.003)
    c.fillStyle=creamInk;c.fill()
    c.restore()
  }
}
export function paper(c,r,t,{w,h,interior,point,still}){
  const hour=still?0:t
  if(!interior)roofWind(c,r,hour,w,point,still)
  const at=interior?workbench:market
  const distance=abs(interior?r.x-at.x:arc(r.x-at.x))
  if(distance>7)return
  const q=point(at.x,at.z)
  if(q.x<-q.unit*1.5||q.x>w+q.unit*1.5||q.y<0||q.y>h+q.unit*2.7)return
  const rig=interior?fan:cloth,age=ageOf(r,interior?2:1,still)
  rig.update(hour,breeze(r,hour,interior,still),interior?sweep(age):0)
  c.save()
  if(distance>6.1)c.globalAlpha*=smooth((7-distance)/.9)
  // The same counter stays in the background as the camera comes around.
  if(q.depth>-.2&&abs(q.x-w*.5)<q.unit*1.76)c.globalAlpha*=.18
  // Compress the storefront with longitude at the far lip of the globe.
  // The span between its posts follows the visible width of the market lane.
  const edge=interior?0:smooth(clamp((distance-2.2)/4))
  c.translate(q.x+(q.x<w*.5?1:-1)*q.unit*.13*edge,q.y)
  c.scale(q.unit*(1-.39*edge),q.unit*(1-.13*edge))
  if(interior)bench(c);else stall(c)
  drawFolds(c,rig)
  if(interior){
    timber(c,-.082,-1.33,.164,.093,'#f2b555')
    timber(c,-.033,-1.32,.066,.088,'#843a30')
  }
  if(age>=0||interior){
    const extra=interior?gust:launch
    if(interior){
      const end=point(1.56,-3.42,1.48)
      // Carry the gust along the shop wall, also in the tangent view.
      c.transform((end.x-q.x)/(5.08*q.unit),((end.y-q.y)/q.unit+1.48)/5.08,0,1,0,0)
      display(c,hour,age)
    }
    if(age>=0){
      extra.update(hour,age)
      drawFolds(c,extra)
    }
  }
  c.restore()
}
