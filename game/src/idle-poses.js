import {deckPose} from './deck-poses.js'

// One clock drives the paper cutouts and the articulated cast. Hand marks are
// in the trunk's bind space (+X forward, +Y up, hip .47, shoulder .778).
// [x,y,z,mix,wrist] hands and [dx,dy,toe] shoes never move a gameplay anchor.
export const gestureNames=Object.freeze([
  'Cover a yawn','Nudge a pebble','Reach for the sky','Rub a sleepy eye',
  'Tap a toe','Shade the horizon','Scratch the crown','Check a shoe',
  'Rock on heels','Brush a sleeve','Look back','Trace a spiral',
  'Count the stars','Walk a tightrope','Rest chin in palm','Shrug',
  'Catch a petal','Cool warm cheeks','Listen closely','Stifle a sneeze',
  'Unwind shoulders','Drum on knees','Warm cold hands','Nod off'
])
const {sin,cos,PI}=Math
const unit=x=>Math.max(0,Math.min(1,x))
function smooth(x){
  const t=unit(x)
  return t*t*(3-2*t)
}

export function idlePose(idle,child,seated=0,hasFan=child==='nico',deck=null){
  // The longer performance owns the whole body until its fade finishes.
  if(!idle)return deck?deckPose(deck,child,seated,hasFan):null
  if(!(idle.weight>0)||!gestureNames[idle[child]])return null
  const nico=child==='nico',seat=unit(seated),land=1-seat,w=unit(idle.weight)
  // Nico winds up a little longer and then commits more briskly. Neither
  // child's motion depends on the render rate or the previous animation.
  const u=unit(idle.progress)
  const t=u+(nico?-.022:.014)*sin(PI*u)+(nico?.017:-.011)*sin(2*PI*u)
  const hold=(a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)))
  const beat=(at,span)=>hold(at-span,at,at+.008,at+span)
  const reach=hold(.045,.308,.692,.948),late=hold(.145,.392,.726,.977)
  const extent=nico?1.08:.97,tempo=nico?1.14:1
  let tilt=0,nod=0,yaw=0,roll=0,twist=0,shift=0,sink=0,close=0,mouth=0,fan=0
  let left=null,right=null,near=null,far=null,rock=null,petal=null,face=false
  // Marks for gestures that would collapse or cover the eyes when viewed
  // in strict profile. Their timing comes from the same arm weights as 3D.
  let paper=null
  const hand=(side,x,y,z,a,wrist)=>{
    if(!a)return
    if(side===1&&hasFan){
      // The pleats open ahead of this hand. Keep them clear of cheeks and
      // knees even when the other hand reaches up to the child's hair.
      x=Math.max(.208,x)
      y=Math.max(.53,Math.min(.759,y))
      z=Math.max(.181,z)
      wrist=.29
    }
    const mark=[x,Math.max(y,seat*.502),z,w*unit(a),wrist]
    if(side<0)left=mark
    else right=mark
  }
  const free=(x,y,z,a=reach,wrist=.46)=>hand(-1,x,y,z,a,wrist)
  const other=(x,y,z,a=reach,wrist=.34)=>hand(1,x,y,z,a,wrist)
  const shoe=(side,x,y,angle)=>{
    const delta=[w*x,w*y,w*angle]
    if(side>0)near=delta
    else far=delta
  }
  switch(idle[child]){
    case 0:{ // A breath in, a covered yawn, a slow exhale.
      face=true
      const open=hold(.144,.357,.563,.792),sigh=beat(.77,.191)
      tilt=.105*open-.131*sigh
      nod=.187*open-.168*sigh
      roll=(nico?-.072:.096)*reach
      mouth=open*(.93+.07*sin(33*t))
      close=hold(.233,.375,.587,.74)
      free(.225,.915+.043*open,-.041,hold(.058,.284,.658,.892),2.63)
      paper={left:[19,-57-3*open]}
      other(.162,.626,.145,late)
      break
    }
    case 1:{ // The shoe crosses the pebble at .43. On deck only flick a toe.
      const back=hold(.155,.302,.346,.451),kick=hold(.382,.495,.54,.776)
      const look=hold(.036,.236,.653,.913),lift=hold(.418,.517,.548,.776)
      nod=-.49*look+.197*kick
      shift=-.03*look
      tilt=-.17*back+.122*kick
      twist=.124*back-.139*kick
      free(.175*back-.109*kick,.504+kick*.061,-.254,look)
      shoe(1,land*(-.107*back+.201*kick)+seat*(-.067*back+.081*kick),
        .061*back+(.102+.09*seat)*lift,-.31*back+.36*lift)
      if(!seat&&!idle.aboard){
        const a=unit((t-.43)/.454)
        const arc=(start,end,h)=>{
          const f=unit((a-start)/(end-start))
          return h*4*f*(1-f)
        }
        rock=[.264+.83*a*(1-.227*a),.037+arc(0,.54,.197)+arc(.54,.838,.062)+arc(.838,1,.016),
          -.18-a*9,w*hold(.025,.15,.786,.93),.104]
      }
      break
    }
    case 2:{
      const stretch=hold(.123,.41,.641,.9),release=beat(.794,.155)
      tilt=.127*stretch-.081*release
      nod=.316*stretch
      roll=(nico?-.132:.153)*stretch
      close=.94*stretch
      free(.029+.043*release,1.157+.009*sin(12*t),-.236,stretch,2.96)
      other(.082,1.142,.249,late,2.91)
      paper={left:[24+2*release,-90+sin(12*t)],right:[-22,-88]}
      fan=.17*late
      break
    }
    case 3:{
      face=true
      const rub=sin(30*tempo*t)*hold(.22,.32,.672,.81)
      nod=-.135*reach
      roll=-.201*reach
      close=hold(.152,.31,.717,.827)+.87*beat(.892,.048)
      free(.214,1.011+.017*rub,-.093+.017*rub,reach,2.79)
      paper={left:[11+rub,-73+1.4*rub]}
      break
    }
    case 4:{
      const tap=beat(.225,.112)+beat(.394,.117)+beat(nico?.547:.671,.123)+.67*beat(.81,.092)
      nod=-.189*reach+.069*tap
      twist=.108*reach
      shift=-.023*tap
      shoe(1,-.044*seat*tap,.026*tap,.404*tap)
      other(.071,.6,.208,reach,.62)
      break
    }
    case 5:{
      face=true
      const scan=hold(.095,.283,.373,.596)-hold(.43,.659,.776,.948)
      yaw=.438*scan
      twist=.196*scan
      tilt=-.168*reach
      nod=.266*reach
      close=.29*reach
      // Rest the palm over the near temple. If it crossed the bridge of
      // the nose the outward sweep of the head would outrun the forearm.
      free(.174,1.092,-.123-.016*scan,reach,1.89)
      paper={left:[17+3*scan,-82]}
      other(.051,.588,.211)
      break
    }
    case 6:{
      face=true
      const scratch=sin(35*tempo*t)*late
      nod=-.265*reach
      yaw=-.142*reach
      roll=.152*reach
      free(-.094+.024*scratch,1.138+.011*scratch,-.191,reach,2.65)
      paper={left:[-16+2*scratch,-91+scratch]}
      break
    }
    case 7:{
      // Balance on one leg and lift the shoe towards the hand. A child on
      // the gunwale can simply fold forward over an already bent knee.
      const check=hold(.158,.389,.611,.835)
      tilt=-.641*check
      shift=-.048*late
      sink=.073*check
      nod=-.253*reach
      roll=.11*check
      shoe(-1,(.186*land+.015*seat)*reach,(.161*land+.119*seat)*reach,.193*reach)
      free(.323,.559+.02*beat(.54,.102),-.146,check,.04)
      other(-.063,.533,.276,reach)
      break
    }
    case 8:{
      const rockBack=hold(.021,.224,.291,.487)+.78*hold(.474,.65,.7,.938)
      tilt=.24*rockBack-.074*reach
      shift=-.046*rockBack
      nod=.189*rockBack
      for(const side of [-1,1])shoe(side,seat*.058*rockBack, (.027+.063*seat)*rockBack,.353*rockBack)
      free(.192,.589,-.231,rockBack)
      other(.184,.567,.213,rockBack)
      break
    }
    case 9:{
      const dust=beat(.352,.136)+beat(.598,.134)
      twist=-.273*reach
      yaw=-.26*reach
      nod=-.371*reach
      free(.157+.058*dust,.747-.103*dust,.145+.036*dust,late,1.53)
      other(.283,.589,.207)
      break
    }
    case 10:{
      const turn=hold(.025,.347,.603,.919)
      twist=(nico?-.541:.515)*turn
      yaw=(nico?-.816:.775)*hold(.014,.24,.667,.871)
      nod=.067*turn-.153*beat(.612,.159)
      free(-.128,.543,-.208,turn)
      other(.143,.586,.231,turn)
      paper={left:[-24,-37],turn:w*turn}
      break
    }
    case 11:{
      const a=(nico?-1:1)*PI*3.4*smooth((t-.2)/.61),radius=.129*late
      const x=cos(a)*radius,y=sin(a)*radius
      nod=y*.88
      yaw=x*1.42
      tilt=-.122*reach
      free(.323+.49*x,.805+y,-.155+x,reach,1.635+.58*sin(a))
      paper={left:[27+67*x,-51-78*y],point:[4*cos(a),4*sin(a)]}
      break
    }
    case 12:{
      const second=hold(.29,.435,.548,.676),third=hold(.564,.709,.833,.961)
      const point=beat(.241,.122)+beat(.489,.113)+beat(.759,.114)
      nod=.355*reach+.113*second+.116*point
      yaw=reach*.38-second*.39-third*.676
      twist=.25*reach-.402*third
      mouth=.313*point
      free(.204+.049*point,1.023+.087*second,-.239+.11*second+.185*third,
        hold(.018,.258,.732,.979),2.21)
      paper={left:[37-5*second-3*third,-65-9*second-3*point],point:[4-2*second,-7]}
      break
    }
    case 13:{
      const balance=sin(t*PI*(nico?3.5:3))*reach
      roll=-.265*balance
      tilt=-.115*reach
      twist=.185*balance
      free(.056,.81+.125*balance,-.497,reach,1.4)
      other(.073,.8-.106*balance,.471,late,1.4)
      paper={left:[hasFan?-35:36,-52-11*balance],right:[-37,-51+10*balance]}
      shoe(-1,(-.145*land+.047*seat)*late,.107*late,-.274*late)
      break
    }
    case 14:{
      face=true
      tilt=-.179*reach
      nod=-.083*reach+.234*late
      yaw=.198*late
      roll=.142*reach
      free(.17,.824+.036*late,-.048,reach,2.31)
      other(.153,.572,.026,reach,1.15)
      break
    }
    case 15:{
      const shrug=beat(.401,.242)+(nico?.82:.54)*beat(.658,.181)
      nod=.129*shrug
      roll=-.234*reach
      sink=.029*shrug
      mouth=.36*shrug
      free(.19,.685+.185*shrug,-.361,reach,1.53)
      other(.198,.684+.151*shrug,.362,late,1.55)
      paper={left:[hasFan?-28:28,-42-12*shrug],right:[-28,-43-10*shrug]}
      break
    }
    case 16:{
      // A loose petal alights for half a beat, then blows off the palm.
      const fall=1-smooth((t-.06)/.354),rise=smooth((t-.578)/.361)
      const dip=.044*beat(.45,.078)
      const x=.33+fall*.071*sin(18*t)+.326*rise
      const y=.81+.481*fall+.365*rise-dip
      nod=reach*(.352*fall-.109+.377*rise)
      yaw=.21*reach
      tilt=-.15*late
      free(.33,.756-dip+.046*rise,-.19,hold(.036,.345,.642,.912),1.52)
      mouth=.34*beat(.485,.178)
      petal=[x,y,.102+6*fall-4*rise,w*hold(.025,.166,.759,.958),-.194]
      break
    }
    case 17:{
      const air=sin(23*tempo*t)*reach
      tilt=.072*reach
      nod=.189*reach-.049*air
      close=.633*late
      free(.274+.051*air,.824+.062*air,-.14,reach,2.38+.476*air)
      fan=.32*air
      break
    }
    case 18:{
      face=true
      const listen=hold(.099,.345,.638,.924)
      nod=.155*listen
      roll=.327*listen
      yaw=-.428*listen
      twist=-.24*listen
      free(-.041,1.003,-.233,listen,2.88)
      paper={left:[-15,-71]}
      other(.112,.533,.251,late)
      break
    }
    case 19:{
      face=true
      const inhale=hold(.06,.294,.377,.472),sneeze=beat(.473,.127)+.4*beat(.614,.096)
      tilt=.138*inhale-.394*sneeze
      nod=.231*inhale-.361*sneeze
      sink=.071*sneeze
      close=hold(.354,.413,.646,.74)
      mouth=.72*inhale+.8*sneeze
      free(.213,.931-.066*sneeze,-.061,hold(.163,.37,.661,.877),2.69)
      other(.085,.553,.276,reach)
      break
    }
    case 20:{
      const wind=hold(.016,.221,.302,.525)-hold(.388,.645,.703,.949)
      twist=.562*wind
      yaw=-.293*wind
      roll=.167*wind
      tilt=.078*reach
      free(.077+.175*wind,.547+.147*wind,-.246,reach,.67)
      other(.094-.146*wind,.59-.126*wind,.239,late,.76)
      break
    }
    case 21:{
      const a=beat(.259,.095)+beat(.511,.11)+beat(.635,.077)
      const b=beat(.378,.097)+beat(.772,.107)
      tilt=-.26*reach
      nod=-.184*reach+.051*(a+b)
      sink=.041*reach
      free(.143,.551+.114*a,-.16,reach,.161)
      other(.156,.56+.108*b,.16,reach,.164)
      fan=.16*b
      break
    }
    case 22:{
      const puff=beat(.356,.141)+beat(.663,.133)
      nod=-.231*reach+.087*puff
      tilt=-.122*reach
      close=.57*puff
      mouth=.64*puff
      free(.232+.051*puff,.846,-.067,reach,2.155)
      other(.239+.039*puff,.83,.065,reach,2.17)
      break
    }
    case 23:{
      const drift=hold(.021,.566,.646,.734),wake=beat(.745,.13)
      tilt=-.224*drift+.115*wake
      roll=(nico?.231:-.182)*drift
      nod=-.379*drift+.286*wake
      close=hold(.041,.355,.617,.683)+.97*beat(.847,.048)
      mouth=.291*drift+.529*wake
      sink=.058*drift
      free(.192,.735,-.256,wake,1.12)
      other(.191,.722,.253,wake,1.06)
      break
    }
  }
  return {left,right,near,far,rock,petal,face,paper,
    tilt:w*tilt*extent*(1-.14*seat),nod:w*nod*extent,yaw:w*yaw,roll:w*roll,
    twist:w*twist*(1-.36*seat),shift:w*shift*land,sink:w*sink*land,
    close:w*unit(close),mouth:w*unit(mouth),fan:w*fan}
}
