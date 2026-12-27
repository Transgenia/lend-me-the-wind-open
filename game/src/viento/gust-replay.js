// A memory on the back of the journal. Warm up the actual courtyard simulation
// with recorded controller inputs, then fork only the left/right input. Never
// import test tools, write fields on the live world, or advance its clock.
import {createSim,step,actionAt} from '../sim.js'
const launch=[
 [2,1],[3.5,1,true],[14],[14.2,0,true],[21],[22.5,1],[22.7,0,true],[23],
 [24.3,1],[24.5],[25.1,-1,true],[26.1,1,true],[26.5],[27.3,0,true],[28]
]
export function beforeGust(){
 const s=createSim()
 let tick=0
 for(const [until,move=0,grip=false] of launch){
   while(tick<Math.round(until*60)){step(s,{move,grip});tick++}
 }
 if(actionAt(s)!=='catch'||s.windMask||s.firstGift)throw Error('The wind is not ready at the sheet')
 return s
}
export function gustTape(base,side){
 if(![-1,0,1].includes(side))throw RangeError('Choose the left or right side')
 const s=structuredClone(base)
 const frames=[]
 const snap=()=>frames.push({x:s.x,cargo:s.cargo,phase:s.phase,first:s.firstGift,wind:s.windMask})
 snap()
 for(let n=0;n<151;n++){
    step(s,{grip:n<150,move:n>=42&&n<150?side:0})
    snap()
 }
 return frames
}
export const at=(tape,t)=>tape[Math.max(0,Math.min(tape.length-1,Math.floor(t*60)))]
