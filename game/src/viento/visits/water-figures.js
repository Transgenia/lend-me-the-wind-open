import {wing,whaleBack,flukePoint,turtlePaddle,fade} from './water-paths.js'

const {sin,cos,PI}=Math,tau=2*PI
const ink=0x212437,slate=0x385063,blue=0x256377,teal=0x359898,aqua=0x78cec5
const silver=0xc4e4dd,cream=0xffebc2,white=0xfff9e7,foam=0xc9fff3,gold=0xffc16b
const amber=0xdb7949,chestnut=0x863f34,ochre=0x9d6244,brown=0x704c42,olive=0x56806b
const darkWing=[0x545061,slate,ink],pearl=[white,0xe3dcbb,0xaaa2a2]

// Cross sections along the spine. Bands of different colour follow the
// curvature of the back, the lateral line and the pale belly.
function loft(p,rings,tones,n=8){
  let previous
  for(const [x,y,r,d,z=0] of rings){
    const row=[]
    for(let j=0;j<n;j++){
      const a=tau*j/n
      row.push([x,y+r*cos(a),z+d*sin(a)])
    }
    if(previous)for(let j=0;j<n;j++){
      const k=(j+1)%n,light=cos(tau*(j+.5)/n)
      p.face(tones[light>.57?0:light>-.3?1:2],previous[j],row[j],row[k],previous[k])
    }
    previous=row
  }
}
function gem(p,tone,x,y,z,w,h=w,d=w){
  const a=[x-w,y,z],b=[x+w,y,z],c=[x,y+h,z],e=[x,y-h,z]
  for(const s of [-1,1]){
    const m=[x,y,z+s*d]
    p.face(tone,a,c,m);p.face(tone,c,b,m)
    p.face(tone,b,e,m);p.face(tone,e,a,m)
  }
}
function limb(p,tone,a,b,r){
  const x=b[0]-a[0],y=b[1]-a[1],dist=Math.hypot(x,y)||1
  const u=-r*y/dist,v=r*x/dist
  const rim=t=>[[t[0]+u,t[1]+v,t[2]],[t[0],t[1],t[2]+r],[t[0]-u,t[1]-v,t[2]],[t[0],t[1],t[2]-r]]
  const near=rim(a),far=rim(b)
  for(let j=0;j<4;j++)p.face(tone,near[j],far[j],far[(j+1)%4],near[(j+1)%4])
}

function mullet(p,a){
  p.pose(a.height,a.pitch)
  const flick=.16*sin(a.phase),shine=a.shine>.73
  loft(p,[[-.74,0,.048,.05,flick],[-.58,.018,.09,.078,flick*.62],[-.16,.023,.176,.128],
    [.24,.013,.204,.137],[.512,.017,.165,.119],[.692,.03,.081,.078],[.75,.034,0,0]],
    [a.i%3===0?0x5adacc:0x60bad6,shine?white:0xcdfbf3,0x95bec4],8)
  const root=[-.681,.015,flick],tip=flick*1.88
  for(const k of [-1,1]){
    p.face(k<0?blue:aqua,root,[-1.049,.271*k,tip],[-.884,.018*k,tip*.81])
    p.face(k<0?teal:silver,root,[-.712,.073*k,flick],[-1.049,.271*k,tip])
    const z=k*.143
    p.face(shine?0xffd4a0:foam,[-.597,.035,z*.57+flick*.6],[-.177,.114,z],[.52,.072,z*.86],[-.1,.028,z])
    p.face(aqua,[.216,.005,z],[-.08,.025,z*1.63],[.04,-.101,z])
    gem(p,ink,.48,.074,z*.81,.041)
  }
  p.face(teal,[-.279,.139,0],[-.253,.314,flick*.32],[-.025,.176,0])
  p.face(blue,[-.603,.082,flick*.6],[-.508,.21,flick*.54],[-.354,.115,flick*.26])
}

function wings(p,a,pelican=false){
  for(const side of [-1,1]){
    const fold=a.fold||0
    const base=pelican?[0xab8a62,0x967055,0x745344,0x56434b]:[white,cream,0xe4dece,0xc5c6c5]
    const at=(v,b)=>wing(a,side,v,b)
    for(let k=0;k<6;k++){
      const v=k*.124,v1=(k+1)*.124
      for(let j=0;j<3;j++){
        const tone=k===5?darkWing[j]:base[j+(k%3===2?1:0)]
        p.face(tone,at(v,j/3),at(v1,j/3),at(v1,(j+1)/3),at(v,(j+1)/3))
      }
    }
    // Splayed primary feathers follow the moving wingtip instead of
    // opening and closing like a hinged paddle.
    for(let j=0;j<7;j++){
      const v=.933+.111*sin((j+1)*PI/8)
      const tip=at(v,j/7),tip2=at(v-.036,(j+.79)/7)
      tip[0]-=.036*j;tip2[0]-=.036*j
      p.face(j%2?ink:slate,at(.739,j/7),tip,tip2,at(.739,(j+1)/7))
    }
    if(fold>.35){
      p.face(brown,[.21,.227,.13*side],[-.709,.224,.19*side],[-.34,.025,.231*side],[.116,.015,.219*side])
      for(let j=0;j<4;j++){
        const x=.17-.118*j,z=side*(.223-.012*j)
        p.face(j%2?0xb99268:0x99715e,[x,.171,z],[x-.29,.066,z],[x-.12,.187,z])
      }
    }
  }
}

function stork(p,a){
  p.pose(a.height,a.pitch)
  loft(p,[[-.76,.04,0,0],[-.461,.013,.118,.139],[-.18,0,.195,.18],
    [.158,-.017,.18,.179],[.33,.01,.13,.137],[.443,.096,.087,.084],
    [.81,.159,.072,.074],[.936,.136,.066,.074]],pearl)
  p.face(ink,[-.824,.09,-.164],[-.815,.09,.164],[-.434,.025,.141],[-.434,.025,-.141])
  loft(p,[[.81,.159,.068,.076],[.93,.154,.121,.114],[1.018,.15,.124,.111],
    [1.106,.124,.072,.084]],darkWing)
  loft(p,[[1.026,.114,.054,.063],[1.31,.068,.041,.038],
    [1.515,-.003,.028,.028],[1.595,-.104,0,0]],[0x65544b,brown,ink],6)
  for(const k of [-1,1]){
    gem(p,cream,1.005,.178,.109*k,.024)
    gem(p,ink,1.01,.178,.13*k,.014)
  }
  wings(p,a)
  p.pose(a.height)
  for(const {x,y,z,k} of a.toes){
    const knee=[-.648+.34*a.touch+.105*k*a.touch,-.214-.201*a.touch,k*.08],ankle=[x,y,z]
    limb(p,ink,[-.19,-.09,k*.062],knee,.026)
    limb(p,0x59434a,knee,ankle,.023)
    for(const s of [-1,1])limb(p,0xe79b84,ankle,[x-.149+.272*a.touch,y+.002,z+s*.04],.014)
  }
}

function humpback(p,a){
  const h=x=>whaleBack(a,x)
  loft(p,[[-1.066,h(-1),.04,.069],[-.81,h(-.81),.131,.151],
    [-.56,h(-.56),.218,.218],[-.27,h(-.27),.284,.312],[.107,h(.107),.321,.356],
    [.481,h(.481),.294,.32],[.763,h(.763),.231,.298],[1.128,h(1.128),.164,.181],
    [1.23,h(1.23),.081,.088],[1.274,h(1.274),0,0]],
    [0x40566a,0x253a50,0x8ca2a9],12)
  const top=h(-.423)
  p.face(slate,[-.62,top+.163,0],[-.55,top+.372,.01],[-.451,top+.336,.015],[-.245,top+.182,0])
  for(const k of [-1,1]){
    const z=k*.29
    p.face(silver,[.513,h(.51)+.035,z],[.155,h(.17)+.021,k*.621],
      [-.482,h(-.37)+.047,k*.883],[-.286,h(-.17)+.007,k*.626],[.322,h(.46)-.069,z])
    for(let j=0;j<6;j++){
      const x=.616+j*.094
      gem(p,0x879b9e,x,h(x)+.238-j*.016,k*(.122-.009*j),.022,.022,.022)
    }
  }
  // The peduncle rolls away as the scalloped, pale underside of the flukes
  // turns towards the viewer. The two tips meet at a deep central notch.
  if(a.fluke<=0)return
  let prior
  for(const [x,y,z,rx,rz] of [[-.396,-.21,.174,.361,.27],[-.52,.039,.078,.241,.219],
    [-.623,.265,.021,.166,.146],[-.726,.58,-.01,.114,.105],[-.811,1,-.071,.107,.081]]){
    const ring=[]
    for(let j=0;j<10;j++){
      const angle=tau*j/10
      ring.push([x+cos(angle)*rx,y>0?a.stem*y:y,z+sin(angle)*rz])
    }
    if(prior)for(let j=0;j<10;j++){
      const k=(j+1)%10
      p.face(j===1?0x536d7a:j===2?0x3b5665:0x223d51,prior[j],ring[j],ring[k],prior[k])
    }
    prior=ring
  }
  for(const side of [-1,1])for(let k=0;k<18;k++){
    const at=(i,b)=>flukePoint(a,side,i/18,b)
    const inner=i=>.187+.083*sin(i*1.8+side)+.06*cos(i*.71)
    const outer=i=>.828+.068*cos(i*1.59)
    const rim=i=>.924+.076*sin(i*1.4)
    p.face(0x24374b,at(k,0),at(k+1,0),at(k+1,inner(k+1)),at(k,inner(k)))
    p.face(k<2||k>15?0x24374b:k===4||k===14?0xa5c6c2:0xebe3ca,
      at(k,inner(k)),at(k+1,inner(k+1)),at(k+1,outer(k+1)),at(k,outer(k)))
    p.face(0x213751,at(k,outer(k)),at(k+1,outer(k+1)),at(k+1,rim(k+1)),at(k,rim(k)))
    if(k===5||k===8||k===13){
      const [x,y,z]=at(k,.51)
      gem(p,slate,x,y,z+.012,.023,.017,.016)
    }
  }
}

function turtle(p,a){
  p.pose(a.height)
  const shell=(v,u)=>{
    const x=.641*v*cos(u)
    return [x,.069+.261*(1-v*v),.552*v*sin(u)*(1+.24*x)]
  }
  for(let j=0;j<16;j++){
    const u=tau*j/16,v=tau*(j+1)/16
    p.face(0xe6c682,shell(1,u),shell(1,v),shell(.919,v),shell(.919,u))
    for(let k=0;k<3;k++){
      const m=k*.312,n=(k+1)*.312
      const hue=[0x739a6b,0x638967,0x4e755d,0x638858][(Math.floor(j/2)+k)%4]
      p.face(hue,shell(m,u),shell(m,v),shell(n-.016,v),shell(n-.016,u))
      p.face(0x385b50,shell(n-.016,u),shell(n-.016,v),shell(n,v),shell(n,u))
    }
  }
  const head=.119+.331*a.breath
  loft(p,[[.372,.048,.115,.144],[.58,.089,.138,.134],[.658,head*.77,.172,.158],
    [.761,head,.187,.183],[.884,head+.019,.138,.149],[.982,head,.069,.082],
    [1.014,head,0,0]],[0xa0b374,0x6d955d,0xe9ce87])
  for(const k of [-1,1]){
    gem(p,cream,.809,head+.052,k*.168,.064,.063*a.blink,.024)
    gem(p,ink,.816,head+.054,k*.182,.044,.045*a.blink,.022)
    gem(p,white,.824,head+.069,k*.203,.014)
    gem(p,ink,.972,head+.049,k*.052,.016)
    const tip=turtlePaddle(a,k,1),mid=turtlePaddle(a,k,.54)
    const [x,y,z]=mid
    p.face(olive,[.437,.036,k*.26],[x+.141,y,z],[tip[0]+.051,tip[1],tip[2]],tip,
      [x-.169,y,z],[.169,-.011,k*.346])
    p.face(0xc0bd78,[.437,.044,k*.26],[x+.153,y+.012,z],[tip[0]+.051,tip[1],tip[2]],
      [x+.083,y+.009,z])
    p.face(olive,[-.457,.012,k*.24],[-.695,.027,k*.459],[-.566,.052,k*.172])
  }
}

function pelican(p,a){
  p.pose(a.height,a.pitch)
  loft(p,[[-.84,.093,0,0],[-.512,.012,.138,.153],[-.237,.03,.204,.216],[.191,.024,.237,.193],
    [.43,.036,.16,.166],[.481,.065,0,0]],[0xd4ae7e,brown,0x8c6858])
  wings(p,a,true)
  p.pose(a.height,a.pitch+a.shake)
  loft(p,[[.103,.184,.101,.097],[.207,.296,.211,.129],[.307,.378,.177,.126],
    [.45,.419,.113,.109]],[cream,chestnut,ochre])
  loft(p,[[.267,.472,.133,.124],[.399,.49,.162,.154],[.529,.458,.118,.131],
    [.593,.427,.082,.092]], [cream,gold,white])
  for(const k of [-1,1]){
    gem(p,navyEye,.465,.503,k*.153,.039)
    gem(p,white,.478,.513,k*.18,.012)
    const z=.086*k
    p.face(amber,[.436,.392,z],[1.253,.298,z*.41],[.876,.143,z],[.539,.197,z])
    p.face(0xe3aa6e,[.574,.365,z*1.08],[1.211,.306,z*.54],[.876,.177,z*1.05])
  }
  loft(p,[[.509,.421,.057,.086],[.91,.381,.044,.075],
    [1.242,.332,.04,.051],[1.291,.261,0,0]],[cream,gold,amber],6)
}
const navyEye=0x172538

export const waterAnimals=[mullet,stork,humpback,turtle,pelican]

function wave(p,a,x,z,r,strength,angle=0){
  const sample=(t,d)=>[x+(r+d)*cos(t),.012,z+(r+d)*sin(t)]
  for(let k=0;k<28;k++){
    if((k+2)%8===0)continue
    const l=angle+k*tau/28,b=l+tau/28
    const opacity=strength*(.62+.34*cos(l*3+a.t*1.4)),d=Math.min(.018,.17*r)
    p.wash(k%4?foam:cream,opacity,sample(l,-d),sample(l,d),sample(b,d),sample(b,-d))
  }
}
function wake(p,x,z,length,opening,strength,t){
  for(const k of [-1,1]){
    const at=(v,d)=>[x-v*length,.013,z+k*(.056+opening*v+d+.023*sin(7*v+t))]
    for(let j=0;j<8;j++){
      const u=j/8,v=(j+1)/8
      p.wash(j%3?foam:cream,strength*(1-u),at(u,0),at(u,.033),at(v,.033),at(v,0))
    }
  }
}
function drop(p,x,y,z,r,strength){
  p.wash(foam,strength,[x-.77*r,y,z],[x-.31*r,y+1.19*r,z],[x+.32*r,y+1.48*r,z],
    [x+.67*r,y+.42*r,z],[x+.41*r,y-.67*r,z],[x-.45*r,y-.72*r,z])
}
function breath(p,a){
  if(!a.blow)return
  const x=.535,y=whaleBack(a,x)+.262
  for(let k=-2;k<=2;k++){
    const at=(v,d)=>{
      const life=v*(.72+.28*a.blow)
      return [x+.057*k*life+.071*k*life*life+d*(.023+.082*v)+.049*life*life,
        y+life*(.684-.032*k*k)-.076*v*v,.048*k*v]
    }
    for(let j=0;j<9;j++){
      const u=j/9,v=(j+1)/9
      p.wash(k?foam:cream,a.blow*(1-u)*.31,at(u,-1),at(u,1),at(v,1),at(v,-1))
    }
  }
  for(let k=0;k<19;k++){
    const v=(a.t*1.21+k*.618)%1
    drop(p,x+.243*v*sin(1.63*k)+.066*v*v,y+.644*v-.114*v*v,
      .051*sin(k),.009+.009*(k%3),a.blow*sin(PI*v)*.65)
  }
}
export function waterMarks(p,a,f){
  for(const r of a.rings)wave(p,a,r.x,r.z,r.r,r.opacity,r.v*.28)
  if(f.index===0){
    wake(p,-.259,0,.912,.221,.53+.27*a.shine,a.phase)
    if(p.pose){
      p.pose(a.height,a.pitch)
      p.wash(foam,.53+.43*a.shine,[-.539,.142,.104],[.041,.24,.042],[.442,.157,.102],[.099,.144,.14])
      p.pose()
    }
    if(a.toss)for(let j=0;j<4;j++)drop(p,-.562-.192*j,.244*a.toss+.06*sin(j),.026*j,.034,a.toss*.67)
  }else if(f.index===1){
    if(a.touch>.38)wake(p,-.179,0,1.01,.233,a.touch*.62,a.t)
  }else if(f.index===2){
    breath(p,a)
    if(a.rise>.09)wake(p,.58,0,1.69,.43,a.rise*.52,a.t)
    const drain=fade(a.u,.578,.726)*(1-fade(a.u,.771,.88))
    if(drain)for(let j=0;j<10;j++){
      const v=(a.t*1.08+j*.232)%1
      const q=flukePoint(a,j%2?1:-1,.55+.38*cos(j*7.63),1)
      drop(p,q[0],q[1]-.36*v*v,q[2],.011,drain*(1-v))
    }
    if(a.fluke>.25)wake(p,-.401,.051,.757,.219,a.fluke*.67,a.t)
  }else if(f.index===3){
    if(a.rise>.1)wake(p,.071,0,.916,.743,.38*a.rise,a.t)
    if(a.breath>.05)for(let j=0;j<3;j++)wave(p,a,.926+j*.082,.123*cos(5*j),.051-.008*j,.58*a.breath)
  }else{
    const v=fade(a.u,.43,.573)
    if(a.splash)for(let j=0;j<21;j++){
      const phase=j*2.399,extent=.206+.571*v
      const x=.27+extent*cos(phase),z=extent*sin(phase),y=a.splash*(.26+.37*(.5+.5*sin(j*4)))
      drop(p,x,y,z,.018+.009*(j%3),a.splash*.91)
      if(j%2){
        const jet=(s,d)=>[x+cos(phase)*s*.138+s*s*.049+d*(1-.93*s),
          .009+y*(.89*s-.383*s*s),z+sin(phase)*s*.19]
        for(let k=0;k<4;k++){
          const t=k/4,b=t+.25
          p.wash(k%2?foam:cream,.52*(1-t)*a.splash,jet(t,-.084),jet(t,.084),jet(b,.084),jet(b,-.084))
        }
      }
    }
    if(a.u>.603)wake(p,.16,0,.843,.38,.49*fade(a.u,.603,.723),a.t)
  }
}
