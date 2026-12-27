import {actionAt} from './sim.js'

const el=id=>document.getElementById(id)
export function showChapter(s,world,touch,toggle,help){
  const {phase,x,freed,age,windMask,lensMask}=s
  const near=actionAt(s)
  const key=touch?'the hand':'Space'
  const tap=touch?'Tap':'Press Space'
  const grip=toggle?(touch?'Tap the hand':'Press Space'):'Hold '+key
  const hold=toggle?'':touch?'Keep holding the hand. ':'Keep holding Space. '
  const ahead=(target,label)=>x>target?'Walk left to '+label+'.':'Walk right to '+label+'.'
  let place='Tejados',title='The rooftops',action='',keys='',badge='',mark=null,button='',fraction=0
  let movement='Walk',walk=true
  switch(phase){
    case 'arrived':
      walk=false
      title='The wind has stopped'
      action='Step onto the aqueduct.'
      button='Land'
      keys=world.ready?tap+' to step ashore.':world.failed?'Press again to reload the rooftops.':'Opening the path…'
      badge='Land'
      mark=world.targets.exit
      break
    case 'windowLanding':
    case 'disembark':
      place=phase==='windowLanding'?'Ventanas':'Tejados'
      walk=false
      break
    case 'roofs':
    case 'windows': {
      const night=phase==='windows'
      place=night?'Ventanas':'Tejados'
      if(night){
        const joined=lensMask===3
        const left=!(lensMask&1)&&(lensMask===2||x<=0)
        const goal=joined?0:left?-3.28:3.28
        const name=joined?'the map':left?'the west mirror':'the east mirror'
        title=joined?'The lights have met':'Bring the lights together'
        action=ahead(goal,name)
        if(!joined)keys=lensMask?'One reflection is missing.':'A mirror stands at each end of the harbour.'
        if(help){mark=joined?world.targets.puzzle:left?world.targets.west:world.targets.east;badge=joined?'Map':'Mirror'}
      }else if(!freed){
        title='Find a new wind'
        action=ahead(0,'the clothesline')
        keys='The sheet is caught in the pulley.'
        if(help){mark=world.targets.puzzle;badge='Rope'}
      }else if(windMask){
        title=windMask===3?'Two gifts of wind':'The way is open'
        action=ahead(4,'the boat')
        if(windMask!==3)keys='Or return to the sheet to help '+(windMask===1?'the baker.':'the mill.')
        if(help){mark=world.targets.exit;badge='Boat'}
      }else{
        title='A wind to lend'
        action=ahead(0,'the sheet')
        keys=s.drops?'The breeze came back. Try again.':'Gather a gust and take it to someone.'
        if(help){mark=world.targets.puzzle;badge='Wind'}
      }
      if(near==='bell'){
        button='Ring';keys=(touch?'Tap Ring':'Space')+' · Ring the bell (optional)'
      }else if(near==='rope'){
        action='Take the tangled rope.'
        keys=grip+' to take it.'
        button=toggle?'Take':'Hold'
      }else if(near==='catch'){
        title=windMask?'One more gift?':'Who needs the wind?'
        action=windMask?'Catch another gust.':'Cup the wind in your hands.'
        button=toggle?'Catch':'Hold'
        keys=grip+' to catch it.'+(windMask?' Or walk right to sail.':'')
        mark=world.targets.puzzle;badge='Catch'
      }else if(near==='lens'){
        action='Turn this mirror.'
        keys=grip+' to take the handle.'
        mark=x<0?world.targets.west:world.targets.east
        badge='Mirror';button=toggle?'Turn':'Hold'
      }else if(near==='map'){
        action='Catch the light on your map.'
        keys=grip+' to take it.'
        button=toggle?'Take':'Hold'
      }else if(near==='depart'){
        action='Make room for Nico.'
        button='Sail'
        keys=tap+' to sail together.'
      }
      if(near==='depart'){mark=world.targets.exit;badge='Sail'}
      if(near==='map'||near==='rope'){mark=world.targets.puzzle;badge=night?'Map':'Rope'}
      break
    }
    case 'carry':{
      const there=s.targetBit&&s.cargo>=.5
      title=there?'You found a home for it':'A handful of wind'
      movement='Carry'
      const mill=x<-3.28?'right':'left',baker=x>2.67?'left':'right'
      if(there)action=s.targetBit===1?'Set the mill turning.':'Cool the baker’s bread.'
      else if(windMask===1)action='Carry it '+baker+' to the baker.'
      else if(windMask===2)action='Carry it '+mill+' to the mill.'
      else action=mill===baker?'Both are to your '+mill+'.':'Mill to the left. Baker to the right.'
      const offer=toggle?(touch?'Tap Give':'Press Space again'):(touch?'Lift your finger':'Release Space')
      keys=there?offer+' to give the wind.':toggle?'Walk to your choice before letting go.':touch?'Hold the hand. Walk with another finger.':'Keep holding Space as you walk.'
      button=there?'Give':toggle?'Drop':'Hold'
      fraction=s.cargo
      if(there){mark=world.targets.cargo;badge='Give'}
      break
    }
    case 'lens':{
      title=s.lensSide<0?'West mirror':'East mirror'
      place='Ventanas'
      movement='Aim'
      const dir=s.aim<s.goal?'→':'←'
      action=s.lock>0?'Let the light settle.':'Aim at the star on the map.'
      keys=s.lock>0?(toggle?'Wait for the chime.':'Keep your grip until the chime.'):hold+'Turn '+dir+' toward the light.'
      button=toggle?'Let go':'Hold'
      fraction=s.lock>0?.75+.25*s.lock:.75*Math.max(0,1-Math.abs(s.aim-s.goal)/.63)
      break
    }
    case 'rope':
      title='A knot in the wind'
      action=s.slack<1?'Give the rope some slack.':'Pull the loose end.'
      movement=s.slack<1?'Loosen':'Pull'
      keys=hold+(s.slack<1?'Hold ← to loosen.':'Now hold → to pull.')
      fraction=(s.slack+s.pull)/2
      button=toggle?'Let go':'Hold'
      break
    case 'crossing':
    case 'homebound':
      place=phase==='crossing'?'The wind between worlds':'The way home'
      title=phase==='crossing'?'Bound for Ventanas':'Bound for Tepic'
      // The helm shows the next lantern, even while the boat waits for a correction.
      movement='Steer'
      break
    case 'map':
      place='Ventanas'
      title='The sleeping windows'
      action='Open the folds to the light.'
      keys=hold+'Hold → to spread the map.'
      movement='Unfold'
      button=toggle?'Let go':'Hold'
      fraction=s.light
      break
    case 'reveal':
      place='Ventanas';title='A light in every window'
      if(near){action='Three lights on our map.';button='Sail';keys=tap+' to follow them.'}
      walk=false
      break
    case 'home':
      place='Tepic · Before dawn';title='A promise to Nico'
      action=near?'Take the fan from Nico.':'Walk left to Nico.'
      if(near){keys=tap+' to trade places.';button='Trade'}
      if(help||near){badge='Nico';mark=world.targets.nico}
      break
    case 'gift':
      place='The canal at home';title='His turn'
      action=near?'Send him to the lantern.':'Take the fan to the water.'
      if(near){keys=toggle?tap+' to fan the boat.':'Hold '+key+' to fan the boat.';button='Fan'}
      fraction=s.breath
      if(help||near){badge='Fan';mark=world.targets.boat}
      break
    case 'ending':
    case 'end':
      place=phase==='ending'?'Nico’s crossing':'Tepic · First light'
      walk=false
      break
  }
  const progress=el('progress')
  progress.hidden=!['rope','map','carry','lens'].includes(phase)&&fraction===0
  const inPort=['windows','lens','map'].includes(phase)
  const inTown=s.freed&&['roofs','carry'].includes(phase)
  el('journal').hidden=!inPort&&!inTown
  if(inPort||inTown){
    const value=inPort?s.lensMask:s.windMask
    for(const [name,bit,label] of [['west',1,inPort?'West mirror':'Mill'],['east',2,inPort?'East mirror':'Baker']]){
      const node=el(name)
      const text=(value&bit?'✓ ':'○ ')+label
      if(node.textContent!==text)node.textContent=text
      node.classList.toggle('answered',!!(value&bit))
    }
  }
  progress.style.width=Math.max(2,100*fraction)+'%'
  return {title,action,keys,badge,mark,button,walk,movement,place}
}
