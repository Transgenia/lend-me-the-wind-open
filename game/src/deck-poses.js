// Short, seated business between the longer idle performances. All distances
// are local to the child. Feet may swing or cross, but the pelvis stays on
// the same paper fold and none of these movements steer the boat.
export const deckNames=Object.freeze([
  'Paddle the air','A mosquito bite','Scratch behind the ear','An itchy knee',
  'Slip a heel back in','Inspect the sole','Rub the nape','Tuck a stray lock',
  'Bounce both knees','A tickle on the nose','Test the breeze','Trace the paper seam',
  'Listen to the hull','Settle on the edge','Straighten the collar','Flick a drop away',
  'Cross the ankles','Roll one ankle','Lean into the swell','Try a quiet whistle',
  'Smooth a trouser crease','Study a fingernail','Massage a wrist','Blow away a speck',
  'Straighten a cuff','Little hiccups','Watch the wake','An answering nod',
  'Pull a loose thread','Hug a knee','Shake out a sleepy foot','Swallow a giggle'
])

const {sin,cos,PI}=Math
const unit=n=>Math.max(0,Math.min(1,n))
function ease(n){
  const u=unit(n)
  return u*u*(3-2*u)
}

export function deckPose(cue,child,seated=0,hasFan=child==='nico'){
  const part=cue?.[child]??(Number.isInteger(cue?.index)?cue:null)
  if(!part||!(seated>0)||!(part.weight>0)||!deckNames[part.index])return null
  const nico=child==='nico',weight=unit(part.weight)*ease(seated)
  const u=unit(part.progress),t=u+(nico?-.018:.012)*sin(PI*u)
  const beat=(a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)))
  const bump=(at,span)=>beat(at-span,at,at+.005,at+span)
  const settle=beat(.018,.288,.691,.968),follow=beat(.145,.388,.744,.989)
  const tempo=nico?1.116:1,extent=nico?1.095:.971
  let tilt=0,nod=0,yaw=0,roll=0,twist=0,close=0,mouth=0,fan=0
  let near=null,far=null,left=null,right=null,face=false,paper=null,contact=null,gnat=null,mote=null,elbowArc=0
  const free=(x,y,z,a=settle,turn=.38)=>{
    if(a>0)left=[x,y,z,unit(a)*weight,turn]
  }
  const other=(x,y,z,a=settle,turn=.31)=>{
    if(a<=0)return
    // The fan pin travels with the palm, away from cheeks and legs.
    right=hasFan?[Math.max(.216,x),Math.max(.547,Math.min(.727,y)),Math.max(.18,z),unit(a)*weight,.31]:
      [x,y,z,unit(a)*weight,turn]
  }
  // Contact marks ride the solved joint, including the boat's small roll.
  const touch=(part,dx,dy,dz,a,turn=.27)=>{
    contact=[part,dx,dy,dz]
    free(.185,.46,-.145,a,turn)
  }
  const ankle=(dx,dy,toe,dz=0)=>[weight*dx,weight*dy,weight*toe,weight*dz]

  switch(part.index){
    case 0:{
      const paddle=sin(PI*(nico?4.65:4.15)*t)*settle
      const delay=sin(PI*(nico?4.65:4.15)*t-.33)*settle
      near=ankle(.072*paddle,.064*settle+.049*paddle,.32*delay)
      far=ankle(-.076*delay,.066*settle-.051*delay,-.34*paddle)
      tilt=.047*delay;nod=-.158*follow;twist=.083*paddle
      break
    }
    case 1:{
      // The insect settles on the other wrist just before the little jolt.
      const inFlight=1-ease((t-.033)/.226),escape=ease((t-.351)/.263)
      const nip=bump(.403,.085),pat=bump(.537,.131)+.61*bump(.715,.121)
      const turn=beat(.262,.414,.753,.974)
      other(.23,.595+.026*nip,.19,beat(.023,.235,.752,.969))
      free(.189,.739-.087*pat,.107+.061*pat,beat(.297,.509,.695,.953),1.29)
      close=.92*nip;mouth=.57*nip
      nod=-.231*turn+.142*nip;tilt=.104*nip-.115*turn
      yaw=-.227*turn;twist=-.143*turn;fan=.21*nip-.119*pat
      const fly=inFlight+escape,seconds=(part.duration||3)*t
      gnat=[.213+.203*inFlight+.274*escape,.637+.246*fly+.038*fly*sin(32*t),
        .208+.073*fly*cos(27*t),weight*beat(.01,.097,.492,.647),fly*sin(62*seconds)]
      paper={left:[18,-46+5*pat],right:[20,-38-2*nip]}
      break
    }
    case 2:{
      const itch=follow*sin(38*tempo*t)
      face=true;nod=-.113*settle;roll=.167*settle;close=.35*follow
      free(-.044+.013*itch,1.001+.017*itch,-.214,settle,2.23)
      paper={left:[-18+1.5*itch,-71-2*itch]}
      break
    }
    case 3:{
      const rub=sin(32*tempo*t)*beat(.287,.417,.711,.842)
      far=ankle(-.026*settle,.032*settle,.102*rub)
      touch('knee',.026*rub,.076,-.036,follow,.41)
      tilt=-.191*settle;nod=-.266*settle;roll=.056*rub
      break
    }
    case 4:{
      const lift=beat(.014,.316,.692,.965),tug=bump(.56,.151)
      far=ankle(-.039*lift,(.195+.019*tug)*lift,.246*lift-.231*tug)
      touch('shoe',-.069,.034+.018*tug,-.013,beat(.158,.396,.636,.811),.348)
      if(hasFan){other(.266,.561,.223,lift);fan=-.151*lift}
      tilt=-.323*lift;nod=-.207*settle;twist=.083*follow
      break
    }
    case 5:{
      const turn=beat(.192,.429,.631,.867)
      near=ankle(.091*settle,.15*settle,.84*turn,-.031*turn)
      far=ankle(-.036*turn,.008*turn,-.124*turn)
      nod=-.338*settle;tilt=-.103*follow;roll=-.158*turn
      free(.132,.526,-.196,settle)
      break
    }
    case 6:{
      const rub=follow*sin(20*tempo*t)
      face=true;tilt=-.084*settle;nod=-.256*settle;roll=.138*follow
      elbowArc=.131
      free(-.154,.887+.015*rub,-.129-.023*rub,settle,2.04)
      paper={left:[-18,-56+2*rub]}
      break
    }
    case 7:{
      const sweep=ease((t-.278)/.344)
      face=true;roll=.161*settle;nod=.096*follow;close=.6*bump(.326,.089)
      free(.084-.188*sweep,1.131-.091*sweep,-.203,settle,2.51-.67*sweep)
      paper={left:[5-22*sweep,-91+14*sweep]}
      break
    }
    case 8:{
      const bounce=bump(.245,.124)+.83*bump(.464,.122)+.55*bump(.742,.109)
      near=ankle(-.023*bounce,.062*bounce,-.12*bounce)
      far=ankle(-.027*bounce,.069*bounce,-.128*bounce)
      touch('knee',.008,.079,-.024,settle)
      tilt=-.082*settle;nod=.091*bounce-.089*settle
      break
    }
    case 9:{
      const wipe=ease((t-.312)/.241)
      face=true;roll=-.121*settle;close=.94*bump(.458,.166)
      nod=-.163*settle+.076*follow
      free(.231,.994-.023*wipe,.041-.143*wipe,beat(.077,.289,.531,.858),1.83)
      paper={left:[21-10*wipe,-68+3*wipe]}
      break
    }
    case 10:{
      const flutter=sin(19*t)*follow
      tilt=.078*settle;nod=.154*follow;yaw=.154*settle;close=.46*follow
      free(.267,.741+.038*flutter,-.313,settle,1.42+.41*flutter)
      paper={left:[33,-46-4*flutter]}
      break
    }
    case 11:{
      const slide=beat(.224,.525,.591,.882)
      free(.021+.169*slide,.441,-.186-.087*slide,settle,.26)
      tilt=-.107*settle;twist=.154*slide;nod=-.276*settle;yaw=.248*follow
      paper={left:[-8+21*slide,-25],point:[0,4]}
      break
    }
    case 12:{
      const listen=beat(.128,.432,.68,.923)
      tilt=-.206*settle;roll=.319*listen;nod=-.207*listen;twist=.162*listen
      close=.56*listen
      free(-.041,.453,-.219,settle,.39)
      paper={left:[-14,-25]}
      break
    }
    case 13:{
      const press=bump(.376,.226),back=bump(.633,.217)
      free(-.098,.444,-.179,settle,.164)
      if(!hasFan)other(-.076,.449,.191,settle,.149)
      tilt=-.177*press+.166*back;nod=.079*press-.129*back
      near=ankle(-.054*press+.038*back,.049*back,-.153*press)
      far=ankle(-.044*press+.029*back,.036*back,-.111*press)
      paper={left:[-16,-24],right:[13,-24]}
      break
    }
    case 14:{
      const tug=bump(.388,.128)+.72*bump(.638,.136)
      nod=.126*settle;roll=.093*tug
      free(.149+.033*tug,.804-.056*tug,-.071,settle,1.56)
      paper={left:[10+3*tug,-53+5*tug]}
      break
    }
    case 15:{
      const flick=bump(.391,.113)+.66*bump(.633,.101)
      free(.219+.103*flick,.652-.077*flick,-.209-.04*flick,settle,.975-.894*flick)
      nod=-.19*settle;twist=.111*flick;roll=-.112*follow
      const toss=unit((t-.391)/.25),b=t<.391?flick:1
      const fall=toss*(.221*toss-.052)
      mote=[.254+.103*b+.146*toss,.625-.077*b-fall,-.209-.04*b,weight*beat(.182,.297,.562,.641)]
      paper={left:[18+12*flick,-43+6*flick],point:[4*flick,4],mote:[22+12*b+10*toss,-39+6*b+65*fall]}
      break
    }
    case 16:{
      const cross=beat(.161,.418,.605,.886)
      const clear=beat(.021,.248,.759,.994)
      far=ankle(.041*cross,.133*clear-.014*cross,.211*cross,.165*cross)
      near=ankle(-.046*cross,.018*cross,-.173*cross,-.165*cross)
      tilt=.071*cross;roll=-.134*follow;nod=-.097*clear
      break
    }
    case 17:{
      const angle=PI*(nico?3.8:3.2)*t
      near=ankle(.047*settle*cos(angle),settle*(.055+.041*sin(angle)),
        .432*settle*sin(angle+.68),.039*settle*cos(angle))
      nod=-.211*settle;yaw=-.092*settle*cos(angle)
      break
    }
    case 18:{
      const rollIn=sin(PI*2*t)*settle,trail=sin(PI*2*t-.54)*settle
      tilt=.151*rollIn;roll=-.186*trail;twist=.138*trail
      free(.062,.555+.053*trail,-.288,settle,.77)
      other(.173,.561-.061*trail,.254,settle,.76)
      near=ankle(.032*rollIn,.039*settle,-.168*trail)
      far=ankle(.029*trail,.032*settle,-.147*rollIn)
      paper={left:[-23,-34-6*trail],right:[23,-34+6*trail]}
      break
    }
    case 19:{
      const note=bump(.336,.151)+.68*bump(.531,.11)+.91*bump(.713,.13)
      mouth=.22*settle+.21*note;nod=.174*settle+.07*note
      tilt=.056*settle;roll=.118*follow;close=.36*note
      near=ankle(0,.017*note,.136*note)
      break
    }
    case 20:{
      const sweep=beat(.243,.497,.616,.798)
      free(.065+.132*sweep,.518-.045*sweep,-.114,settle,.321+.61*sweep)
      tilt=-.142*settle;nod=-.218*follow
      far=ankle(.028*sweep,.038*sweep,-.121*sweep)
      paper={left:[2+14*sweep,-30+4*sweep]}
      break
    }
    case 21:{
      const turn=beat(.261,.47,.659,.831)
      free(.274-.024*turn,.814+.056*turn,-.125,settle,1.75+.872*turn)
      nod=-.196*settle;roll=.159*turn;yaw=.132*follow
      paper={left:[25-2*turn,-53-4*turn],point:[5-5*turn,-2-5*turn]}
      break
    }
    case 22:{
      const turn=sin(16*t)*follow
      other(.225,.593,.123,settle,.44-.39*turn)
      free(.181+.019*turn,.626,.124+.014*turn,follow,1.28)
      tilt=-.097*settle;nod=-.212*follow;twist=-.173*follow;fan=-.159*turn
      paper={left:[17+2*turn,-40],right:[18,-38]}
      break
    }
    case 23:{
      const puff=bump(.486,.199)
      free(.249+.073*puff,.829+.022*puff,-.071,settle,1.544)
      tilt=-.098*settle;nod=-.174*settle+.079*puff
      mouth=.65*puff;close=.62*puff;yaw=.117*follow
      const drift=unit((t-.486)/.362),b=t<.486?puff:1
      const rise=.104*drift+.022*sin(6*drift)
      mote=[.26+.073*b+.236*drift,.882+.022*b+rise,-.071-.049*drift,weight*beat(.193,.308,.718,.848)]
      paper={left:[21+8*puff,-53-3*puff],mote:[21+8*b+18*drift,-58-3*b-69*rise]}
      break
    }
    case 24:{
      const tug=bump(.446,.139)+.85*bump(.607,.104)
      far=ankle(.018*settle,.168*settle,-.145*settle)
      touch('shoe',-.012,.115+.03*tug,-.067,beat(.181,.377,.672,.86),.65)
      if(hasFan){other(.252,.56,.226,settle);fan=-.132*settle}
      tilt=-.278*settle;twist=.144*settle;nod=-.226*follow
      break
    }
    case 25:{
      const start=bump(.187,.089),again=.84*bump(.6,.078),hitch=start+again
      nod=.169*hitch-.132*follow;tilt=.121*hitch-.055*settle
      mouth=.708*hitch;close=.893*hitch;roll=.094*again
      free(.181,.711+.026*hitch,-.041,follow,1.37)
      far=ankle(-.033*hitch,.037*hitch,.218*hitch)
      paper={left:[6,-44-2*hitch]}
      break
    }
    case 26:{
      const trail=beat(.231,.619,.746,.976)
      yaw=.315*settle-.57*trail;twist=.213*settle-.268*trail
      tilt=-.154*settle;nod=-.211*settle-.091*trail
      free(-.061,.492,-.161,settle,.232)
      paper={left:[-15,-26],turn:.71*weight*trail}
      break
    }
    case 27:{
      const reply=bump(.44,.132)+.52*bump(.684,.129)
      nod=.094*settle-.193*reply;yaw=(nico?-.298:.268)*settle
      roll=(nico?-.106:.11)*follow;close=.821*bump(.359,.083)
      twist=(nico?-.086:.096)*settle
      paper={turn:.61*weight*settle}
      break
    }
    case 28:{
      const tug=beat(.288,.499,.564,.718),release=bump(.704,.107)
      free(.136+.106*tug,.642+.044*release,-.091-.137*tug,settle,1.04+.285*release)
      twist=.148*tug;nod=-.173*settle;tilt=.111*release-.078*tug
      paper={left:[5+15*tug,-38-5*release],point:[4*tug,-2]}
      break
    }
    case 29:{
      const hug=beat(.198,.435,.641,.829)
      far=ankle(-.025*settle,.216*settle,-.303*settle)
      touch('knee',.061,.023,-.024,hug,1.17)
      tilt=-.24*hug;nod=-.119*settle;close=.45*hug
      other(.17,.578,.141,hug)
      break
    }
    case 30:{
      const shake=sin(30*tempo*t)*follow
      far=ankle(.056*settle+.027*shake,.103*settle+.018*shake,.361*shake,-.024*shake)
      nod=-.16*settle;roll=.109*settle;tilt=.051*shake
      break
    }
    case 31:{
      const laugh=bump(.379,.097)+.79*bump(.504,.09)+.54*bump(.645,.111)
      face=true;close=.43*settle+.493*laugh;mouth=.34*settle+.36*laugh
      tilt=-.116*settle-.059*laugh;roll=.128*follow;nod=.102*laugh
      free(.183,.913+.022*laugh,-.098,settle,2.334)
      near=ankle(-.043*laugh,.047*laugh,.138*laugh)
      paper={left:[12,-56-2*laugh]}
      break
    }
    default:return null
  }
  return {weight,left,right,near,far,face,paper,contact,gnat,mote,elbowArc,rock:null,petal:null,
    tilt:tilt*weight*extent,nod:nod*weight*extent,yaw:yaw*weight,roll:roll*weight,
    twist:twist*weight,shift:0,sink:0,close:unit(close)*weight,mouth:unit(mouth)*weight,fan:fan*weight}
}
