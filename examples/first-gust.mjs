// The kite crossing a hoop is necessary but not sufficient. Force a
// release at a precise boundary and let the actual integrator decide.
import assert from 'node:assert/strict'
import {fresh,press,release,simulate,tick,tension,ribbons} from '../game/src/viento/tide.js'
const trials=[]
for(const charge of [tension.low-.001,tension.low,.74,tension.high,tension.high+.001]){
  for(const dx of [0,.96]){
    const s=fresh(0)
    s.x=ribbons[0][0]+dx
    press(s);s.charge=charge;release(s)
    const grade=s.launch.grade
    let n=0
    while(s.flight&&n++<240)simulate(s,0)
    assert.ok(!s.flight)
    if(grade!=='ready'||dx)assert.equal(s.phase,0)
    trials.push({charge,dx,grade,time:(n*tick).toFixed(3),caught:s.phase===1})
  }
}
assert.ok(trials.some(x=>x.caught))
console.table(trials)
