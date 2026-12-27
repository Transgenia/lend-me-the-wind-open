// Find a shortest solution in the finite state graph. Only legal completed
// transfers become edges. Run with node examples/cisterns.mjs from the root.
import {measure,balanced,capacity,goal} from '../game/src/viento/cisterns.js'
import {fresh} from '../game/src/viento/tide.js'
import assert from 'node:assert/strict'

const queue=[{levels:fresh(2).levels,steps:[]}]
const visited=new Set()
let shortest
while(queue.length){
  const {levels,steps}=queue.shift()
  if(visited.has(levels.join(',')))continue
  visited.add(levels.join(','))
  if(balanced({levels})&&!shortest)shortest=steps
  for(let id=0;id<capacity.length;id++){
    const {from,to,amount}=measure(levels,id)
    if(!amount)continue
    const copy=[...levels]
    copy[from]-=amount
    copy[to]+=amount
    assert.equal(copy.reduce((a,b)=>a+b),goal*capacity.length)
    assert.ok(copy.every((n,k)=>Number.isInteger(n)&&n>=0&&n<=capacity[k]))
    queue.push({levels:copy,steps:[...steps,{gate:'ABC'[id],litres:amount,levels:copy.join(' / ')}]})
  }
}
assert.ok(shortest)
console.log(visited.size,'states, shortest solution in',shortest.length,'moves')
console.table(shortest)
