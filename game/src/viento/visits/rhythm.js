import {shuffleSource,smoothCue} from '../../deck-life.js'

// Flight-time cues only. The exposed fields are screen composition and
// timing, never a steering command or a condition for opening a harbour.
export const encounters={
  water:[
    ['Silver mullet in the estuary',7.2],['A wood stork over the marsh',8.1],
    ['A humpback off the Marietas',9.2],['An olive ridley takes a breath',7.9],['The brown pelican dives',7.7]
  ],
  air:[
    ['The kite that brushed the bow',7.8],['A little plane over the valley',8.8],
    ['A wish before dusk',5.8],['Swallows in the slipstream',7.4],['A silk cotton seed',8.4]
  ],
  stars:[
    ['The comet’s wake',6.6],['A curious saucer',7.4],['Two stars, one dawn',7.8],
    ['The passing scout',7.1],['The manta of the Milky Way',8.4]
  ]
}

export function flightVisits(seed=7157){
  const {random,bag}=shuffleSource(seed)
  const draw={air:bag(5,0),stars:bag(5,0),water:bag(5,0)}
  let current='',rest=0,active=null
  return function sample(dt,j){
    const medium=j?.medium
    if(!j||j.solo||j.still||j.reveal||j.trial||j.leg==='arrive'||!Object.hasOwn(draw,medium)){
      current='';active=null
      return null
    }
    if(current!==medium){
      current=medium;active=null;rest=(medium==='water'?1.52:.83)+random()*.66
    }
    const cross=j.leg==='cross'
    if(active){
      active.elapsed+=dt
      if(active.elapsed>=active.duration){
        rest=7+random()*7
        active=null
      }
    }
    if(!active){
      rest-=dt
      if(rest>0||cross&&j.u>.57||j.idle)return null
      const index=draw[medium]()
      active={index,elapsed:0,duration:encounters[medium][index][1]}
    }
    const progress=active.elapsed/active.duration
    const entrance=smoothCue(progress/.121),exit=smoothCue((1-progress)/.145)
    const landfall=cross?smoothCue((.925-j.u)/.205):1
    const weight=entrance*exit*landfall*(1-.53*(j.idle?.weight||0))
    if(weight<=.0001)return null
    return {...active,medium,weight,progress,steer:j.steer||0}
  }
}
