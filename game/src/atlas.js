import {AREAS,SPOTS,WORKSHOP,spotAt,portalAt,inspectAt} from './sim.js'

const byId=id=>document.getElementById(id)
const streets=['The rooftops','The bakery','Glass bridge','Shadow lane']
const verbs=['Climb','Enter','Cross','Visit']
const names=[
  ['A sleepy cat','The red kite','Weather vane'],
  ['Brass bell','Sweet bread','The oven'],
  ['Blue glass','A paper skiff','Rainbow prism'],
  ['Moon moth','Shadow rabbit','Daybreak']
]
const tasks=[
  ['Wake the cat.','Let the kite rise.','Turn the weather vane.'],
  ['Ring for the baker.','Knead a little dough.','Open the oven door.'],
  ['Light the glass.','Call a boat across the sky.','Split a beam of light.'],
  ['Wake the moth.','Make a shadow on the screen.','Open the little shutter.']
]
const rewards=[
  ['You have a travelling companion.','A red thread holds the sky.','The rooster knows the way.'],
  ['Someone heard you.','A concha, made by hand.','Warmth spills into the street.'],
  ['Every pane remembers a footstep.','Another boat has found its way.','One light, so many colours.'],
  ['The moon has wings.','A rabbit made of darkness.','Morning fits inside a window.']
]
const mask=(a,i)=>1<<(a*3+i)
const count=value=>value.toString(2).replaceAll('0','').length
let entry=-1
export function journal(s,touch){
  const total=count(s.found)
  const door=byId('door'),leave=byId('leave'),finds=byId('finds')
  const area=s.phase==='roam'?AREAS.indexOf(s.area):-1,portal=AREAS.indexOf(portalAt(s))
  const local=area>=0?(s.found>>(area*3))&7:0
  const text=(el,line)=>{if(el.textContent!==line)el.textContent=line}
  door.hidden=portal<0
  leave.hidden=area<0
  if(portal>=0)text(door,'↑  '+verbs[portal]+' · '+streets[portal]+'   '+count((s.found>>(portal*3))&7)+'/3')
  if(area>=0)text(leave,(touch?'↩':'B  ·')+' Back to '+(area<2?'Tejados':'Ventanas'))
  finds.hidden=area<0
  if(area>=0)text(finds,[0,1,2].map(i=>local&(1<<i)?'✦':'✧').join('  ')+'    '+count(local)+' / 3')
  const book=byId('bookmarks')
  if(s.found!==entry){
    entry=s.found
    text(book.querySelector('summary'),'Little wonders · '+total+' / 12')
    const list=book.querySelector('div')
    list.replaceChildren()
    for(let a=0;a<4;a++){
      const place=document.createElement('p')
      const heading=document.createElement('b')
      heading.textContent=streets[a]+' · '+(a<2?'Tejados':'Ventanas')
      place.append(heading,document.createElement('br'),names[a].map((name,i)=>(s.found&mask(a,i)?'✓ ':'○ ')+name).join('   ·   '))
      list.append(place)
    }
  }
  if(s.phase==='end')text(byId('souvenirs'),total===12?'All twelve wonders came home with me.':total?total+' of 12 little wonders found.':'')
}
export function excursion(s,world,touch,toggle,help){
  const a=AREAS.indexOf(s.area),spot=spotAt(s)
  const key=touch?'the hand':'Space'
  const tap=touch?'Tap':'Press Space'
  const remaining=[0,1,2].filter(i=>!(s.found&mask(a,i)))
  const closest=remaining.sort((i,j)=>Math.hypot(s.x-SPOTS[i][0],s.z-SPOTS[i][1])-Math.hypot(s.x-SPOTS[j][0],s.z-SPOTS[j][1]))[0]
  const other=streets[a^1]
  let place=streets[a],title='Optional · Explore',action='Follow the little sparks.',keys=touch?'Walk with the four arrows.':'Use WASD or the four arrows.'
  let movement='Walk',button='',mark=null,badge='',fraction=0
  const workshop=inspectAt(s)
  const site=s.area==='tiles'||s.area==='bridge'
  const wind=s.area==='tiles'
  const finished=wind?s.byWind:s.byGlass===3
  const nearby=site&&Math.hypot(s.x-WORKSHOP[0],s.z-WORKSHOP[1])<=.84
  if(workshop){
    title=wind?'Optional · Wind lift':'Optional · Observatory'
    action=wind?'Can the wind lift a stone?':'Can one mirror light both crystals?'
    const extra=s.found&(wind?2:256)
    keys=(touch?'Tap Open.':'Press Space.')+(extra?' The wider path is already yours.':' Earn a wider path '+(wind?'to Ventanas.':'home.'))
    button='Open'
    if(help){mark=world.targets.bench;badge=wind?'Lift':'Mirror'}
  }else if(nearby&&finished){
    title=wind?'Wind lift · Complete':'Observatory · Complete'
    action=wind?'A wider current to Ventanas.':'The return current is wider.'
    keys='Keep exploring or head back.'
  }else if(spot>=0){
    title=names[a][spot]
    if(s.found&mask(a,spot)){
      action=rewards[a][spot]
      keys=remaining.length?'Look for another glow.':'The far arch leads to '+other.toLowerCase()+'.'
    }else{
      action=tasks[a][spot]
      button=spot===0?'Touch':toggle?(s.working?'Release':'Take'):'Hold'
      if(spot===0)keys=touch?'Tap the hand.':'Press Space.'
      else if(spot===1)keys=toggle?(s.working?'Give it a moment.':tap+' to begin.'):'Hold '+key+' for a moment.'
      else{
        movement='Turn'
        keys=toggle?(s.working?'Now hold →.':tap+', then turn →.'):'Hold '+key+' and turn →.'
      }
      fraction=s.effort
    }
  }else if(Math.abs(s.x)>=.8 && s.z<-2.32){
    title='Find the arch'
    action='Walk '+(s.x>0?'left ←':'right →')+' to the centre.'
    keys='The arch leads to '+other+'.'
  }else if(Math.abs(s.x)<.8 && s.z<-1.48){
    title='A passage through'
    action='Walk through to '+other+'.'
    keys='Keep walking ↑.'
  }else if(remaining.length===0||s.age>5){
    action=remaining.length?'Explore the glowing trail.':'All three wonders found.'
    keys='The far arch leads to '+other.toLowerCase()+'.'
  }
  if(!nearby&&spot<0&&site&&!finished&&s.z>-.8&&s.age<5){
    action=wind?'A little sail on the roof.':'A mirror among the glass.'
    keys='Look for the glowing ring.'
  }
  if(help&&!nearby&&s.z>-1.48&&(spot===-1||!button)){
    if(site&&!finished&&(closest===undefined||Math.hypot(s.x-WORKSHOP[0],s.z-WORKSHOP[1])<Math.hypot(s.x-SPOTS[closest][0],s.z-SPOTS[closest][1]))){
      action=wind?'Look for the little sail.':'Look for the little mirror.'
      keys='A workshop is waiting.'
      mark=world.targets.bench;badge='Workshop'
    }else if(closest!==undefined){
      const [x,z]=SPOTS[closest]
      const axis=Math.abs(x-s.x)>Math.abs(z-s.z)?(x>s.x?'right →':'left ←'):(z<s.z?'inward ↑':'back ↓')
      action='Try walking '+axis+'.'
      keys='Watch for a glint.'
      mark=world.targets.spots?.[closest];badge='Look'
    }
  }
  byId('journal').hidden=true
  byId('progress').hidden=!s.working
  if(s.working)byId('progress').style.width=(100*fraction)+'%'
  return {place,title,action,keys,button,mark,badge,walk:true,movement}
}
